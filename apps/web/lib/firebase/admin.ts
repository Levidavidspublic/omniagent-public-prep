import { Firestore } from "@google-cloud/firestore";
import { type App, getApps, initializeApp } from "firebase-admin/app";
import { type Auth, getAuth } from "firebase-admin/auth";
import { tokenExpiresInSeconds } from "@/lib/firebase/tokenExpiry";
import { previewAuthClient, requirePreviewEnv } from "@/lib/firebase/wif";

export { previewAccessToken, publicError, WifConfigError } from "@/lib/firebase/wif";

function adminApp(): App {
  const existing = getApps()[0];
  if (existing) {
    return existing;
  }
  const env = requirePreviewEnv();
  return initializeApp({
    projectId: env.GCP_PROJECT_ID,
    credential: {
      getAccessToken: async () => {
        const authClient = previewAuthClient();
        const token = await authClient.getAccessToken();
        if (!token.token) {
          throw new Error("WIF access token missing");
        }
        return {
          access_token: token.token,
          expires_in: tokenExpiresInSeconds(authClient.credentials.expiry_date, Date.now()),
        };
      },
    },
  });
}

export function adminAuth(): Auth {
  return getAuth(adminApp());
}

let firestore: Firestore | null = null;

export function adminDb(): Firestore {
  if (firestore) {
    return firestore;
  }
  const env = requirePreviewEnv();
  firestore = new Firestore({
    projectId: env.GCP_PROJECT_ID,
    preferRest: true,
    authClient: previewAuthClient(),
  });
  return firestore;
}
