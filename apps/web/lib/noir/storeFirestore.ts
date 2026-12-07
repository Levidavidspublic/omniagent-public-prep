import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import { getVercelOidcToken } from "@vercel/oidc";
import { type BaseExternalAccountClient, ExternalAccountClient } from "google-auth-library";
import { WifConfigError } from "@/lib/firebase/wif";
import { missingWifNames } from "@/lib/firebase/wifEnv";
import { dataProjectMatches } from "@/lib/noir/dataProject";
import type { Lang } from "@/lib/noir/lang";
import {
  advancePatch,
  MAX_WATCHERS,
  type NoirStore,
  type PaymentRecord,
  type WaitlistEntry,
  type WaitlistLookup,
} from "@/lib/noir/store";

// Keyless: the Vercel deployment proves who it is with its OIDC token and Google
// swaps that for a short-lived service-account token (workload identity). There
// is no key file and no secret value in this app.

let db: Firestore | null = null;

function authClient(): { client: BaseExternalAccountClient; projectId: string } {
  const missing = missingWifNames(process.env);
  if (missing.length > 0) {
    throw new WifConfigError(missing);
  }
  const projectId = process.env.GCP_PROJECT_ID ?? "";
  if (!dataProjectMatches(process.env.VERCEL_ENV, projectId)) {
    throw new Error("Refusing to use a Firebase project that does not belong to this deployment");
  }
  const client = ExternalAccountClient.fromJSON({
    type: "external_account",
    audience: `//iam.googleapis.com/projects/${process.env.GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${process.env.GCP_WORKLOAD_IDENTITY_POOL_ID}/providers/${process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID}`,
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${process.env.GCP_SERVICE_ACCOUNT_EMAIL}:generateAccessToken`,
    scopes: [
      "https://www.googleapis.com/auth/cloud-platform",
      "https://www.googleapis.com/auth/firebase",
      "https://www.googleapis.com/auth/identitytoolkit",
    ],
    subject_token_supplier: {
      getSubjectToken: async () => getVercelOidcToken(),
    },
  });
  if (!client) {
    throw new Error("WIF client was not created");
  }
  return { client, projectId };
}

function firestore(): Firestore {
  if (db) {
    return db;
  }
  const { client, projectId } = authClient();
  db = new Firestore({ projectId, preferRest: true, authClient: client });
  return db;
}

function alreadyExists(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  const message = error instanceof Error ? error.message : "";
  return code === 6 || /already.?exists/i.test(message);
}

function asEntry(id: string, data: FirebaseFirestore.DocumentData): WaitlistEntry {
  return {
    id,
    email: String(data.email ?? ""),
    lang: data.lang === "he" ? "he" : "en",
    status: data.status === "approved" ? "approved" : "waiting",
    useCase: typeof data.useCase === "string" ? data.useCase : null,
    visitorHash: String(data.visitorHash ?? ""),
    watchers: Array.isArray(data.watchers) ? data.watchers.map(String) : [],
    createdAt: Number(data.createdAt ?? 0),
    updatedAt: Number(data.updatedAt ?? 0),
  };
}

export function firestoreStore(): NoirStore {
  return {
    async joinWaitlist(input: {
      id: string;
      email: string;
      lang: Lang;
      visitorHash: string;
      now: number;
    }) {
      const ref = firestore().collection("waitlist").doc(input.id);
      try {
        await ref.create({
          email: input.email,
          lang: input.lang,
          status: "waiting",
          useCase: null,
          visitorHash: input.visitorHash,
          watchers: [],
          source: "landing",
          createdAt: input.now,
          updatedAt: input.now,
        });
        return { created: true };
      } catch (error) {
        if (!alreadyExists(error)) {
          throw error;
        }
      }
      const snap = await ref.get();
      const entry = asEntry(input.id, snap.data() ?? {});
      const known =
        entry.visitorHash === input.visitorHash || entry.watchers.includes(input.visitorHash);
      if (!known && entry.watchers.length < MAX_WATCHERS) {
        await ref.update({ watchers: FieldValue.arrayUnion(input.visitorHash) });
      }
      return { created: false };
    },

    async waitlistByVisitor(hash): Promise<WaitlistLookup | null> {
      const list = firestore().collection("waitlist");
      const own = await list.where("visitorHash", "==", hash).limit(1).get();
      const first = own.docs[0];
      if (first) {
        return { entry: asEntry(first.id, first.data()), owner: true };
      }
      const watched = await list.where("watchers", "array-contains", hash).limit(1).get();
      const other = watched.docs[0];
      if (other) {
        return { entry: asEntry(other.id, other.data()), owner: false };
      }
      return null;
    },

    async saveUseCase(hash, useCase, now) {
      const own = await firestore()
        .collection("waitlist")
        .where("visitorHash", "==", hash)
        .limit(1)
        .get();
      const first = own.docs[0];
      if (!first) {
        return false;
      }
      await first.ref.update({ useCase, updatedAt: now });
      return true;
    },

    async allow(key, limit, windowMs, now) {
      const ref = firestore().collection("rateLimits").doc(key);
      return firestore().runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const data = snap.data();
        const start = Number(data?.start ?? 0);
        const count = Number(data?.count ?? 0);
        if (!snap.exists || now - start >= windowMs) {
          // A real timestamp, so a Firestore TTL policy on `expiresAt` can clear old windows.
          tx.set(ref, { start: now, count: 1, expiresAt: Timestamp.fromMillis(now + windowMs) });
          return true;
        }
        if (count >= limit) {
          return false;
        }
        tx.update(ref, { count: count + 1 });
        return true;
      });
    },

    async createPayment(record: PaymentRecord) {
      const { id, ...data } = record;
      await firestore().collection("payments").doc(id).create(data);
    },

    async getPayment(id) {
      const snap = await firestore().collection("payments").doc(id).get();
      if (!snap.exists) {
        return null;
      }
      return { ...(snap.data() as Omit<PaymentRecord, "id">), id };
    },

    async updatePayment(id, patch) {
      const { id: _ignored, ...data } = patch;
      await firestore().collection("payments").doc(id).update(data);
    },

    async advancePayment(id, incoming) {
      const ref = firestore().collection("payments").doc(id);
      return firestore().runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) {
          return null;
        }
        const record = { ...(snap.data() as Omit<PaymentRecord, "id">), id };
        const patch = advancePatch(record, incoming);
        if (!patch) {
          return { record, changed: false };
        }
        const { id: _ignored, ...fields } = patch;
        tx.update(ref, fields);
        return { record: { ...record, ...patch }, changed: true };
      });
    },

    async paymentsByVisitor(hash) {
      const found = await firestore()
        .collection("payments")
        .where("visitorHash", "==", hash)
        .limit(20)
        .get();
      return found.docs.map((doc) => ({
        ...(doc.data() as Omit<PaymentRecord, "id">),
        id: doc.id,
      }));
    },

    async recordEvent(paymentId, eventId, event) {
      const ref = firestore()
        .collection("payments")
        .doc(paymentId)
        .collection("events")
        .doc(eventId);
      try {
        await ref.create(event);
        return true;
      } catch (error) {
        if (alreadyExists(error)) {
          return false;
        }
        throw error;
      }
    },
  };
}
