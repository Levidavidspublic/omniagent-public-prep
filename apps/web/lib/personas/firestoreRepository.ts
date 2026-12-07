import { createPersonaRepository, type PersonaRepository } from "./repository.ts";

export interface FirestoreDocumentReference {
  readonly path: string;
}

export interface FirestoreDocumentSnapshot {
  readonly id: string;
  readonly exists: boolean;
  data(): unknown;
}

export interface FirestoreQuery {
  orderBy(field: string, direction: "desc"): FirestoreQuery;
  limit(count: number): FirestoreQuery;
}

export interface FirestoreQuerySnapshot {
  readonly docs: readonly FirestoreDocumentSnapshot[];
}

export interface FirestoreTransaction {
  get(ref: FirestoreDocumentReference): Promise<FirestoreDocumentSnapshot>;
  get(query: FirestoreQuery): Promise<FirestoreQuerySnapshot>;
  set(ref: FirestoreDocumentReference, data: Record<string, unknown>): unknown;
}

/** Inject a server Admin database. This module has no SDK initialization, credentials or network. */
export interface PersonaFirestore {
  doc(path: string): FirestoreDocumentReference;
  collection(path: string): FirestoreQuery;
  runTransaction<T>(work: (transaction: FirestoreTransaction) => Promise<T>): Promise<T>;
}

export function createFirestorePersonaRepository(db: PersonaFirestore): PersonaRepository {
  return createPersonaRepository({
    runTransaction: (work) =>
      db.runTransaction(async (transaction) =>
        work({
          async get(path) {
            const snapshot = await transaction.get(db.doc(path));
            return snapshot.exists ? snapshot.data() : undefined;
          },
          async list(path, field, limit) {
            // One field within one owner/persona collection: no collection groups or compound index.
            const query = db
              .collection(path)
              .orderBy(field === "createdAt" ? "turn.createdAt" : field, "desc")
              .limit(limit);
            const snapshot = await transaction.get(query);
            return snapshot.docs.map((document) => ({ id: document.id, data: document.data() }));
          },
          set(path, data) {
            transaction.set(db.doc(path), data);
          },
        })
      ),
  });
}
