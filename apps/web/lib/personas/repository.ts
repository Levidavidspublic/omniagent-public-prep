import { getPersona, type PersonaDefinition, type PersonaId } from "./catalog.ts";

export type MemorySnapshot = Readonly<{
  text: string;
  soul: string;
  revision: number;
  updatedAt: number;
}>;

export type ConversationSummary = Readonly<{
  id: string;
  personaId: PersonaId;
  title: string;
  createdAt: number;
  updatedAt: number;
}>;

export type StoredTurn = Readonly<{
  id: string;
  modelId: string;
  mode: "fixture" | "live";
  userText: string;
  assistantText: string;
  createdAt: number;
}>;

export type ChatContext = Readonly<{
  persona: PersonaDefinition;
  memory: MemorySnapshot;
  conversation: ConversationSummary | null;
  turns: readonly StoredTurn[];
}>;

export type MemoryUpdate = Readonly<{ text: string; soul: string; expectedRevision: number }>;
export type CommittedTurn = Readonly<{ conversation: ConversationSummary; turn: StoredTurn }>;

/** Callers supply a verified server uid after fresh authorization; this port is not an auth gate. */
export interface PersonaRepository {
  readContext(uid: string, personaId: PersonaId, conversationId?: string): Promise<ChatContext>;
  readTurn(
    uid: string,
    personaId: PersonaId,
    conversationId: string,
    turnId: string
  ): Promise<StoredTurn | null>;
  saveMemory(
    uid: string,
    personaId: PersonaId,
    update: MemoryUpdate,
    now: number
  ): Promise<MemorySnapshot>;
  listConversations(uid: string, personaId: PersonaId): Promise<readonly ConversationSummary[]>;
  commitTurn(
    uid: string,
    personaId: PersonaId,
    conversationId: string,
    turn: StoredTurn
  ): Promise<CommittedTurn>;
}

export const MAX_CONTEXT_TURNS = 20;
export const MAX_CONVERSATIONS = 50;

export class PersonaRepositoryError extends Error {
  readonly code: "invalid-input" | "conflict" | "corrupt-data";

  constructor(code: PersonaRepositoryError["code"]) {
    super(code);
    this.name = "PersonaRepositoryError";
    this.code = code;
  }
}

export type StoredDocument = Readonly<{ id: string; data: unknown }>;

/** Minimal transactional port. Reads (including queries) must precede writes and be atomic. */
export interface PersonaTransaction {
  get(path: string): Promise<unknown | undefined>;
  list(
    path: string,
    orderField: "updatedAt" | "createdAt",
    limit: number
  ): Promise<readonly StoredDocument[]>;
  set(path: string, data: Record<string, unknown>): void;
}

export interface PersonaStore {
  runTransaction<T>(work: (transaction: PersonaTransaction) => Promise<T>): Promise<T>;
}

function fail(code: PersonaRepositoryError["code"]): never {
  throw new PersonaRepositoryError(code);
}

function record(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null
    ? (value as Record<string, unknown>)
    : null;
}

function exact(value: unknown, fields: readonly string[]): Record<string, unknown> | null {
  const data = record(value);
  return data &&
    Object.keys(data).length === fields.length &&
    fields.every((field) => Object.hasOwn(data, field))
    ? data
    : null;
}

function id(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(value);
}

function ownerUid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    value.trim() === value &&
    value !== "." &&
    value !== ".." &&
    !value.includes("/") &&
    Array.from(value).every((character) => {
      const code = character.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
  );
}

function timestamp(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function text(value: unknown, max: number, empty = true): value is string {
  return (
    typeof value === "string" &&
    value.length <= max &&
    (empty || value.trim().length > 0) &&
    Array.from(value).every((character) => {
      const code = character.charCodeAt(0);
      return (
        (code >= 32 && code !== 127) ||
        character === "\n" ||
        character === "\r" ||
        character === "\t"
      );
    })
  );
}

function scope(uid: string, personaId: PersonaId) {
  const persona = getPersona(personaId);
  if (!ownerUid(uid) || !persona) {
    fail("invalid-input");
  }
  return { persona, path: `users/${uid}/personas/${persona.id}` };
}

function defaultMemory(persona: PersonaDefinition): MemorySnapshot {
  return Object.freeze({ text: "", soul: persona.defaultSoul, revision: 0, updatedAt: 0 });
}

function memory(value: unknown): MemorySnapshot {
  const data = exact(value, ["text", "soul", "revision", "updatedAt"]);
  if (
    !data ||
    !text(data.text, 4000) ||
    !text(data.soul, 2000) ||
    !timestamp(data.revision) ||
    !timestamp(data.updatedAt)
  ) {
    fail("corrupt-data");
  }
  return Object.freeze({
    text: data.text,
    soul: data.soul,
    revision: data.revision,
    updatedAt: data.updatedAt,
  });
}

function owned(value: unknown, uid: string, personaId: PersonaId, fields: readonly string[]) {
  const data = exact(value, ["ownerUid", "personaId", ...fields]);
  if (!data || data.ownerUid !== uid || data.personaId !== personaId) {
    fail("corrupt-data");
  }
  return data;
}

function rootMemory(value: unknown, uid: string, persona: PersonaDefinition): MemorySnapshot {
  return value === undefined
    ? defaultMemory(persona)
    : memory(owned(value, uid, persona.id, ["memory"]).memory);
}

function conversation(
  value: unknown,
  uid: string,
  personaId: PersonaId,
  conversationId: string
): ConversationSummary {
  const data = owned(value, uid, personaId, ["id", "title", "createdAt", "updatedAt"]);
  if (
    !id(conversationId) ||
    data.id !== conversationId ||
    !text(data.title, 80, false) ||
    !timestamp(data.createdAt) ||
    !timestamp(data.updatedAt) ||
    data.updatedAt < data.createdAt
  ) {
    fail("corrupt-data");
  }
  return Object.freeze({
    id: conversationId,
    personaId,
    title: data.title,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  });
}

function turn(value: unknown, code: PersonaRepositoryError["code"]): StoredTurn {
  const data = exact(value, ["id", "modelId", "mode", "userText", "assistantText", "createdAt"]);
  if (
    !data ||
    !id(data.id) ||
    typeof data.modelId !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(data.modelId) ||
    (data.mode !== "fixture" && data.mode !== "live") ||
    !text(data.userText, 4000, false) ||
    !text(data.assistantText, 12000, false) ||
    !timestamp(data.createdAt)
  ) {
    fail(code);
  }
  return Object.freeze({
    id: data.id,
    modelId: data.modelId,
    mode: data.mode,
    userText: data.userText,
    assistantText: data.assistantText,
    createdAt: data.createdAt,
  });
}

function storedTurn(
  value: unknown,
  uid: string,
  personaId: PersonaId,
  conversationId: string,
  turnId: string
): StoredTurn {
  const data = owned(value, uid, personaId, ["conversationId", "turn"]);
  const result = turn(data.turn, "corrupt-data");
  if (data.conversationId !== conversationId || result.id !== turnId) {
    fail("corrupt-data");
  }
  return result;
}

function sameRequest(a: StoredTurn, b: StoredTurn): boolean {
  return a.id === b.id && a.modelId === b.modelId && a.mode === b.mode && a.userText === b.userText;
}

/** All ownership checks and CAS decisions happen inside the store's transaction. No deletes. */
export function createPersonaRepository(store: PersonaStore): PersonaRepository {
  return Object.freeze({
    async readContext(
      uid: string,
      personaId: PersonaId,
      conversationId?: string
    ): Promise<ChatContext> {
      const { persona, path } = scope(uid, personaId);
      if (conversationId !== undefined && !id(conversationId)) {
        fail("invalid-input");
      }
      return store.runTransaction(async (tx) => {
        const root = await tx.get(path);
        const currentMemory = rootMemory(root, uid, persona);
        let currentConversation: ConversationSummary | null = null;
        let turns: readonly StoredTurn[] = Object.freeze([]);
        if (conversationId !== undefined) {
          const conversationPath = `${path}/conversations/${conversationId}`;
          const data = await tx.get(conversationPath);
          if (data !== undefined) {
            if (root === undefined) {
              fail("corrupt-data");
            }
            currentConversation = conversation(data, uid, personaId, conversationId);
            const rows = await tx.list(`${conversationPath}/turns`, "createdAt", MAX_CONTEXT_TURNS);
            if (rows.length > MAX_CONTEXT_TURNS) {
              fail("corrupt-data");
            }
            turns = Object.freeze(
              rows
                .map((row) => storedTurn(row.data, uid, personaId, conversationId, row.id))
                .reverse()
            );
            if (
              turns.some(
                (item) =>
                  item.createdAt < currentConversation!.createdAt ||
                  item.createdAt > currentConversation!.updatedAt
              )
            ) {
              fail("corrupt-data");
            }
          }
        }
        return Object.freeze({
          persona,
          memory: currentMemory,
          conversation: currentConversation,
          turns,
        });
      });
    },

    async readTurn(
      uid: string,
      personaId: PersonaId,
      conversationId: string,
      turnId: string
    ): Promise<StoredTurn | null> {
      const { persona, path } = scope(uid, personaId);
      if (!id(conversationId) || !id(turnId)) {
        fail("invalid-input");
      }
      return store.runTransaction(async (tx) => {
        const root = await tx.get(path);
        rootMemory(root, uid, persona);
        const conversationData = await tx.get(`${path}/conversations/${conversationId}`);
        const data = await tx.get(`${path}/conversations/${conversationId}/turns/${turnId}`);
        if (
          ((conversationData !== undefined || data !== undefined) && root === undefined) ||
          (data !== undefined && conversationData === undefined)
        ) {
          fail("corrupt-data");
        }
        const parent =
          conversationData === undefined
            ? null
            : conversation(conversationData, uid, personaId, conversationId);
        if (data === undefined) {
          return null;
        }
        const persisted = storedTurn(data, uid, personaId, conversationId, turnId);
        if (persisted.createdAt < parent!.createdAt || persisted.createdAt > parent!.updatedAt) {
          fail("corrupt-data");
        }
        return persisted;
      });
    },

    async saveMemory(
      uid: string,
      personaId: PersonaId,
      update: MemoryUpdate,
      now: number
    ): Promise<MemorySnapshot> {
      const { persona, path } = scope(uid, personaId);
      const data = exact(update, ["text", "soul", "expectedRevision"]);
      if (
        !data ||
        !text(data.text, 4000) ||
        !text(data.soul, 2000) ||
        !timestamp(data.expectedRevision) ||
        !timestamp(now)
      ) {
        fail("invalid-input");
      }
      // Copy primitives before the first await, including when a transaction is retried.
      const nextText = data.text;
      const soul = data.soul;
      const expectedRevision = data.expectedRevision;
      return store.runTransaction(async (tx) => {
        const current = rootMemory(await tx.get(path), uid, persona);
        if (
          current.revision !== expectedRevision ||
          current.revision === Number.MAX_SAFE_INTEGER ||
          now < current.updatedAt
        ) {
          fail("conflict");
        }
        const saved = Object.freeze({
          text: nextText,
          soul,
          revision: current.revision + 1,
          updatedAt: now,
        });
        tx.set(path, { ownerUid: uid, personaId, memory: saved });
        return saved;
      });
    },

    async listConversations(
      uid: string,
      personaId: PersonaId
    ): Promise<readonly ConversationSummary[]> {
      const { persona, path } = scope(uid, personaId);
      return store.runTransaction(async (tx) => {
        const root = await tx.get(path);
        rootMemory(root, uid, persona);
        const rows = await tx.list(`${path}/conversations`, "updatedAt", MAX_CONVERSATIONS);
        if (rows.length > MAX_CONVERSATIONS || (rows.length > 0 && root === undefined)) {
          fail("corrupt-data");
        }
        return Object.freeze(rows.map((row) => conversation(row.data, uid, personaId, row.id)));
      });
    },

    async commitTurn(
      uid: string,
      personaId: PersonaId,
      conversationId: string,
      input: StoredTurn
    ): Promise<CommittedTurn> {
      const { persona, path } = scope(uid, personaId);
      if (!id(conversationId)) {
        fail("invalid-input");
      }
      const candidate = turn(input, "invalid-input");
      const conversationPath = `${path}/conversations/${conversationId}`;
      const turnPath = `${conversationPath}/turns/${candidate.id}`;
      return store.runTransaction(async (tx) => {
        const root = await tx.get(path);
        const currentMemory = rootMemory(root, uid, persona);
        const currentData = await tx.get(conversationPath);
        const currentTurnData = await tx.get(turnPath);
        if (
          ((currentData !== undefined || currentTurnData !== undefined) && root === undefined) ||
          (currentTurnData !== undefined && currentData === undefined)
        ) {
          fail("corrupt-data");
        }
        const current =
          currentData === undefined
            ? null
            : conversation(currentData, uid, personaId, conversationId);
        if (currentTurnData !== undefined) {
          const persisted = storedTurn(
            currentTurnData,
            uid,
            personaId,
            conversationId,
            candidate.id
          );
          if (
            persisted.createdAt < current!.createdAt ||
            persisted.createdAt > current!.updatedAt
          ) {
            fail("corrupt-data");
          }
          if (!sameRequest(candidate, persisted)) {
            fail("conflict");
          }
          return Object.freeze({ conversation: current!, turn: persisted });
        }
        if (current && candidate.createdAt < current.createdAt) {
          fail("conflict");
        }
        const savedConversation: ConversationSummary = Object.freeze({
          id: conversationId,
          personaId,
          title: current?.title ?? candidate.userText.trim().replace(/\s+/g, " ").slice(0, 80),
          createdAt: current?.createdAt ?? candidate.createdAt,
          updatedAt: Math.max(current?.updatedAt ?? candidate.createdAt, candidate.createdAt),
        });
        if (root === undefined) {
          tx.set(path, { ownerUid: uid, personaId, memory: currentMemory });
        }
        tx.set(conversationPath, { ownerUid: uid, ...savedConversation });
        tx.set(turnPath, { ownerUid: uid, personaId, conversationId, turn: candidate });
        return Object.freeze({ conversation: savedConversation, turn: candidate });
      });
    },
  });
}

export type PersonaRepositorySnapshot = Readonly<{
  version: 1;
  documents: readonly Readonly<{ path: string; data: unknown }>[];
}>;

export interface InMemoryPersonaRepository extends PersonaRepository {
  /** JSON-serializable fixture only; no claim of actual database persistence. */
  snapshot(): Promise<PersonaRepositorySnapshot>;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function freezeDeep(value: unknown): void {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeDeep(child);
    }
    Object.freeze(value);
  }
}

function restore(snapshot?: PersonaRepositorySnapshot): Map<string, Record<string, unknown>> {
  const documents = new Map<string, Record<string, unknown>>();
  if (snapshot === undefined) {
    return documents;
  }
  const envelope = exact(snapshot, ["version", "documents"]);
  if (!envelope || envelope.version !== 1 || !Array.isArray(envelope.documents)) {
    fail("corrupt-data");
  }
  for (const item of envelope.documents) {
    const entry = exact(item, ["path", "data"]);
    if (!entry || typeof entry.path !== "string" || documents.has(entry.path)) {
      fail("corrupt-data");
    }
    const parts = entry.path.split("/");
    const [users, uid, personas, personaId, conversations, conversationId, turns, turnId] = parts;
    const persona = getPersona(personaId);
    if (users !== "users" || !ownerUid(uid) || personas !== "personas" || !persona) {
      fail("corrupt-data");
    }
    if (parts.length === 4) {
      memory(owned(entry.data, uid, persona.id, ["memory"]).memory);
    } else if (parts.length === 6 && conversations === "conversations" && id(conversationId)) {
      conversation(entry.data, uid, persona.id, conversationId);
    } else if (
      parts.length === 8 &&
      conversations === "conversations" &&
      id(conversationId) &&
      turns === "turns" &&
      id(turnId)
    ) {
      storedTurn(entry.data, uid, persona.id, conversationId, turnId);
    } else {
      fail("corrupt-data");
    }
    documents.set(entry.path, clone(entry.data as Record<string, unknown>));
  }
  for (const [path, data] of documents) {
    const parts = path.split("/");
    if (
      (parts.length >= 6 && !documents.has(parts.slice(0, 4).join("/"))) ||
      (parts.length === 8 && !documents.has(parts.slice(0, 6).join("/")))
    ) {
      fail("corrupt-data");
    }
    if (parts.length === 8) {
      const parent = documents.get(parts.slice(0, 6).join("/"))!;
      const stored = data.turn as StoredTurn;
      if (
        stored.createdAt < (parent.createdAt as number) ||
        stored.createdAt > (parent.updatedAt as number)
      ) {
        fail("corrupt-data");
      }
    }
  }
  return documents;
}

/** Serialized, rollback-capable fixture using the same contract as the injected Firestore adapter. */
export function createInMemoryPersonaRepository(
  snapshot?: PersonaRepositorySnapshot
): InMemoryPersonaRepository {
  let documents = restore(snapshot);
  let queue: Promise<unknown> = Promise.resolve();
  const store: PersonaStore = {
    runTransaction<T>(work: (tx: PersonaTransaction) => Promise<T>): Promise<T> {
      const result = queue.then(async () => {
        const pending = new Map(documents);
        let writing = false;
        const tx: PersonaTransaction = {
          async get(path) {
            if (writing) {
              fail("corrupt-data");
            }
            return clone(pending.get(path));
          },
          async list(path, field, limit) {
            if (writing) {
              fail("corrupt-data");
            }
            const rows: StoredDocument[] = [];
            for (const [documentPath, data] of pending) {
              if (
                documentPath.startsWith(`${path}/`) &&
                documentPath.split("/").length === path.split("/").length + 1
              ) {
                rows.push({ id: documentPath.slice(path.length + 1), data: clone(data) });
              }
            }
            const orderValue = (row: StoredDocument) => {
              const data = row.data as Record<string, unknown>;
              return field === "createdAt" && data.turn
                ? (data.turn as StoredTurn).createdAt
                : (data[field] as number);
            };
            rows.sort(
              (a, b) => orderValue(b) - orderValue(a) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0)
            );
            return rows.slice(0, limit);
          },
          set(path, data) {
            writing = true;
            pending.set(path, clone(data));
          },
        };
        const result = await work(tx);
        documents = pending;
        return result;
      });
      queue = result.then(
        () => undefined,
        () => undefined
      );
      return result;
    },
  };
  return Object.freeze({
    ...createPersonaRepository(store),
    async snapshot(): Promise<PersonaRepositorySnapshot> {
      await queue;
      const result = {
        version: 1 as const,
        documents: [...documents].map(([path, data]) => ({ path, data: clone(data) })),
      };
      freezeDeep(result);
      return result;
    },
  });
}
