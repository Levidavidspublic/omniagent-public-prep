import assert from "node:assert/strict";
import { after, test } from "node:test";
import type {
  FirestoreDocumentReference,
  FirestoreDocumentSnapshot,
  FirestoreQuery,
  FirestoreQuerySnapshot,
  FirestoreTransaction,
  PersonaFirestore,
} from "./firestoreRepository.ts";
import type { PersonaRepository, PersonaRepositorySnapshot, StoredTurn } from "./repository.ts";

const originalFetch = globalThis.fetch;
let networkCalls = 0;
globalThis.fetch = Object.assign(
  async () => {
    networkCalls += 1;
    throw new Error("network forbidden in repository fixture");
  },
  {
    preconnect() {
      networkCalls += 1;
      throw new Error("network forbidden in repository fixture");
    },
  }
);
const { getPersona, listPersonas } = await import("./catalog.ts");
const { createInMemoryPersonaRepository, MAX_CONTEXT_TURNS, MAX_CONVERSATIONS } = await import(
  "./repository.ts"
);
const { createFirestorePersonaRepository } = await import("./firestoreRepository.ts");
after(() => {
  globalThis.fetch = originalFetch;
  assert.equal(networkCalls, 0);
});

const ROOT = "users/alice/personas/assistant";
const CONVERSATION = `${ROOT}/conversations/shared`;

function example(overrides: Partial<StoredTurn> = {}): StoredTurn {
  return {
    id: "request-1",
    modelId: "fixture-model",
    mode: "fixture",
    userText: "Explain a triangle",
    assistantText: "A triangle has three sides.",
    createdAt: 100,
    ...overrides,
  };
}

function snapshot(path: string, data: unknown): FirestoreDocumentSnapshot {
  return {
    id: path.split("/").at(-1)!,
    exists: data !== undefined,
    data: () => structuredClone(data),
  };
}

class FixtureQuery implements FirestoreQuery {
  path: string;
  field = "";
  count = 0;

  constructor(path: string) {
    this.path = path;
  }

  orderBy(field: string, direction: "desc"): FixtureQuery {
    assert.equal(direction, "desc");
    assert.equal(this.field, "");
    const query = new FixtureQuery(this.path);
    query.field = field;
    return query;
  }

  limit(count: number): FixtureQuery {
    assert.ok(Number.isSafeInteger(count) && count > 0 && count <= 50);
    const query = new FixtureQuery(this.path);
    query.field = this.field;
    query.count = count;
    return query;
  }
}

/** Optimistic, rollback-capable fixture: concurrent writers retry against the new snapshot. */
class FixtureFirestore implements PersonaFirestore {
  documents = new Map<string, Record<string, unknown>>();
  version = 0;
  retries = 0;
  writes = 0;
  failCommit = false;
  beforeCommit: (() => void) | undefined;
  queries: { path: string; field: string; count: number }[] = [];
  gets: string[] = [];

  doc(path: string): FirestoreDocumentReference {
    return { path };
  }

  collection(path: string): FixtureQuery {
    return new FixtureQuery(path);
  }

  async runTransaction<T>(work: (tx: FirestoreTransaction) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const version = this.version;
      const state = structuredClone(this.documents);
      const pending = new Map<string, Record<string, unknown>>();
      const db = this;
      async function get(ref: FirestoreDocumentReference): Promise<FirestoreDocumentSnapshot>;
      async function get(query: FirestoreQuery): Promise<FirestoreQuerySnapshot>;
      async function get(
        target: FirestoreDocumentReference | FirestoreQuery
      ): Promise<FirestoreDocumentSnapshot | FirestoreQuerySnapshot> {
        assert.equal(pending.size, 0, "all transaction reads precede writes");
        await Promise.resolve();
        if (!(target instanceof FixtureQuery)) {
          assert.ok("path" in target);
          db.gets.push(target.path);
          return snapshot(target.path, state.get(target.path));
        }
        assert.ok(target.field === "updatedAt" || target.field === "turn.createdAt");
        db.queries.push({ path: target.path, field: target.field, count: target.count });
        const rows = [...state].filter(
          ([path]) =>
            path.startsWith(`${target.path}/`) &&
            path.split("/").length === target.path.split("/").length + 1
        );
        const orderValue = (data: Record<string, unknown>) =>
          target.field === "turn.createdAt"
            ? (data.turn as StoredTurn).createdAt
            : (data.updatedAt as number);
        rows.sort(
          ([pathA, dataA], [pathB, dataB]) =>
            orderValue(dataB) - orderValue(dataA) || (pathA < pathB ? 1 : pathA > pathB ? -1 : 0)
        );
        return { docs: rows.slice(0, target.count).map(([path, data]) => snapshot(path, data)) };
      }
      const result = await work({
        get,
        set(ref, data) {
          pending.set(ref.path, structuredClone(data));
        },
      });
      const hook = this.beforeCommit;
      this.beforeCommit = undefined;
      hook?.();
      if (version !== this.version) {
        this.retries += 1;
        continue;
      }
      if (this.failCommit && pending.size > 0) {
        this.failCommit = false;
        throw new Error("fixture atomic commit failure");
      }
      if (pending.size > 0) {
        for (const [path, data] of pending) {
          this.documents.set(path, data);
        }
        this.writes += pending.size;
        this.version += 1;
      }
      return result;
    }
    throw new Error("fixture retry budget exceeded");
  }
}

function fixture() {
  const db = new FixtureFirestore();
  return { db, repository: createFirestorePersonaRepository(db) };
}

async function isolation(repository: PersonaRepository) {
  for (const uid of ["alice", "bob"]) {
    for (const personaId of ["assistant", "tutor"] as const) {
      const memory = await repository.saveMemory(
        uid,
        personaId,
        {
          text: `${uid}/${personaId} memory`,
          soul: `${uid}/${personaId} soul`,
          expectedRevision: 0,
        },
        10
      );
      assert.equal(memory.revision, 1);
      await repository.commitTurn(
        uid,
        personaId,
        "shared",
        example({
          userText: `${uid}/${personaId} question`,
          assistantText: `${uid}/${personaId} answer`,
        })
      );
    }
  }
  for (const uid of ["alice", "bob"]) {
    for (const personaId of ["assistant", "tutor"] as const) {
      const context = await repository.readContext(uid, personaId, "shared");
      assert.equal(context.memory.text, `${uid}/${personaId} memory`);
      assert.equal(context.memory.soul, `${uid}/${personaId} soul`);
      assert.equal(context.persona.id, personaId);
      assert.equal(context.turns.length, 1);
      assert.equal(context.turns[0].assistantText, `${uid}/${personaId} answer`);
      assert.deepEqual(await repository.listConversations(uid, personaId), [context.conversation]);
      assert.deepEqual(
        await repository.readTurn(uid, personaId, "shared", "request-1"),
        context.turns[0]
      );
    }
  }
  assert.equal((await repository.readContext("charlie", "assistant", "shared")).conversation, null);
  assert.equal(await repository.readTurn("charlie", "assistant", "shared", "request-1"), null);
  assert.equal((await repository.readContext("alice", "assistant", "missing")).turns.length, 0);
}

test("only neutral assistant/tutor definitions and isolated default memory exist", async () => {
  assert.deepEqual(
    listPersonas().map((persona) => persona.id),
    ["assistant", "tutor"]
  );
  assert.equal(getPersona("restricted"), null);
  assert.ok(Object.isFrozen(listPersonas()));
  const repository = createInMemoryPersonaRepository();
  const assistant = await repository.readContext("alice", "assistant");
  const tutor = await repository.readContext("alice", "tutor");
  assert.equal(assistant.memory.soul, getPersona("assistant")!.defaultSoul);
  assert.equal(tutor.memory.soul, getPersona("tutor")!.defaultSoul);
  assert.equal(assistant.memory.revision, 0);
  assert.equal(assistant.memory.updatedAt, 0);
  assert.deepEqual(assistant.turns, []);
  assert.deepEqual(await repository.listConversations("alice", "assistant"), []);
});

test("two users and two personas survive JSON snapshot/restore with independent memory and history", async () => {
  const first = createInMemoryPersonaRepository();
  await isolation(first);
  const persisted = JSON.stringify(await first.snapshot());
  const restored = createInMemoryPersonaRepository(JSON.parse(persisted));
  for (const uid of ["alice", "bob"]) {
    for (const personaId of ["assistant", "tutor"] as const) {
      assert.deepEqual(
        await restored.readContext(uid, personaId, "shared"),
        await first.readContext(uid, personaId, "shared")
      );
    }
  }
  await restored.saveMemory(
    "alice",
    "assistant",
    { text: "changed after reload", soul: "new soul", expectedRevision: 1 },
    200
  );
  assert.equal((await restored.readContext("alice", "tutor")).memory.text, "alice/tutor memory");
  assert.equal(
    (await first.readContext("alice", "assistant")).memory.text,
    "alice/assistant memory"
  );
  assert.equal(
    (
      await createInMemoryPersonaRepository(
        JSON.parse(JSON.stringify(await restored.snapshot()))
      ).readContext("alice", "assistant")
    ).memory.revision,
    2
  );
});

test("in-memory inputs, outputs, snapshots and restored state cannot mutate each other", async () => {
  const repository = createInMemoryPersonaRepository();
  const update = { text: "original", soul: "original soul", expectedRevision: 0 };
  const saving = repository.saveMemory("alice", "assistant", update, 10);
  update.text = "mutated";
  await saving;
  const candidate = { ...example() };
  const committing = repository.commitTurn("alice", "assistant", "shared", candidate);
  candidate.assistantText = "mutated";
  await committing;
  const context = await repository.readContext("alice", "assistant", "shared");
  assert.throws(() => {
    (context.memory as { text: string }).text = "mutated";
  }, TypeError);
  assert.throws(() => {
    (context.turns[0] as { assistantText: string }).assistantText = "mutated";
  }, TypeError);
  assert.throws(() => {
    (context.turns as StoredTurn[]).push(example());
  }, TypeError);
  assert.equal(context.memory.text, "original");
  assert.equal(context.turns[0].assistantText, example().assistantText);
  const persisted = await repository.snapshot();
  assert.ok(Object.isFrozen(persisted.documents[0].data));
  const mutable = structuredClone(persisted) as {
    version: 1;
    documents: { path: string; data: Record<string, unknown> }[];
  };
  const restored = createInMemoryPersonaRepository(mutable);
  (mutable.documents[0].data.memory as { text: string }).text = "mutated";
  assert.equal((await restored.readContext("alice", "assistant")).memory.text, "original");
});

test("injected Firestore adapter satisfies two-user/two-persona isolation without any SDK or fetch", async () => {
  const { db, repository } = fixture();
  await isolation(repository);
  assert.ok(
    [...db.documents.keys()].every((path) =>
      /^users\/(alice|bob)\/personas\/(assistant|tutor)(\/|$)/.test(path)
    )
  );
  assert.ok(
    db.queries.every((query) =>
      query.path.endsWith("/turns")
        ? query.field === "turn.createdAt" && query.count === 20
        : query.path.endsWith("/conversations") && query.field === "updatedAt" && query.count === 50
    )
  );
});

for (const kind of ["memory", "firestore"] as const) {
  test(`${kind}: CAS races commit one memory revision and preserve existing conversation`, async () => {
    const repository = kind === "memory" ? createInMemoryPersonaRepository() : fixture().repository;
    await repository.commitTurn("alice", "assistant", "shared", example());
    const results = await Promise.allSettled([
      repository.saveMemory(
        "alice",
        "assistant",
        { text: "first", soul: "first", expectedRevision: 0 },
        101
      ),
      repository.saveMemory(
        "alice",
        "assistant",
        { text: "second", soul: "second", expectedRevision: 0 },
        102
      ),
    ]);
    assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
    const rejected = results.find(
      (result) => result.status === "rejected"
    ) as PromiseRejectedResult;
    assert.equal(rejected.reason.code, "conflict");
    const current = await repository.readContext("alice", "assistant", "shared");
    assert.equal(current.memory.revision, 1);
    assert.equal(current.turns.length, 1);
    await assert.rejects(
      repository.saveMemory(
        "alice",
        "assistant",
        { text: "stale", soul: "", expectedRevision: 0 },
        200
      ),
      { code: "conflict" }
    );
    await assert.rejects(
      repository.saveMemory(
        "alice",
        "assistant",
        { text: "past", soul: "", expectedRevision: 1 },
        0
      ),
      { code: "conflict" }
    );
    const saved = await repository.saveMemory(
      "alice",
      "assistant",
      { text: "", soul: "", expectedRevision: 1 },
      200
    );
    assert.equal(saved.revision, 2);
    assert.equal((await repository.readContext("alice", "assistant", "shared")).turns.length, 1);
  });

  test(`${kind}: stable replay returns original answer/time; changed caller payload conflicts`, async () => {
    const repository = kind === "memory" ? createInMemoryPersonaRepository() : fixture().repository;
    const original = await repository.commitTurn("alice", "assistant", "shared", example());
    const replay = await repository.commitTurn(
      "alice",
      "assistant",
      "shared",
      example({ assistantText: "different retry output", createdAt: 999 })
    );
    assert.deepEqual(replay, original);
    for (const changed of [
      { modelId: "other" },
      { mode: "live" as const },
      { userText: "another question" },
    ]) {
      await assert.rejects(
        repository.commitTurn("alice", "assistant", "shared", example(changed)),
        { code: "conflict" }
      );
    }
    assert.equal((await repository.readContext("alice", "assistant", "shared")).turns.length, 1);
    const results = await Promise.all([
      repository.commitTurn(
        "alice",
        "assistant",
        "race",
        example({ assistantText: "first response" })
      ),
      repository.commitTurn(
        "alice",
        "assistant",
        "race",
        example({ assistantText: "second response", createdAt: 101 })
      ),
    ]);
    assert.deepEqual(results[0], results[1]);
  });

  test(`${kind}: bounded history remains chronological and older replay uses a point read`, async () => {
    const repository = kind === "memory" ? createInMemoryPersonaRepository() : fixture().repository;
    for (let index = 0; index < MAX_CONTEXT_TURNS + 5; index += 1) {
      await repository.commitTurn(
        "alice",
        "assistant",
        "shared",
        example({ id: `turn-${index.toString().padStart(3, "0")}`, createdAt: index })
      );
    }
    const context = await repository.readContext("alice", "assistant", "shared");
    assert.equal(context.turns.length, 20);
    assert.equal(context.turns[0].createdAt, 5);
    assert.equal(context.turns.at(-1)!.createdAt, 24);
    assert.equal(context.conversation!.createdAt, 0);
    assert.equal(context.conversation!.updatedAt, 24);
    const old = await repository.readTurn("alice", "assistant", "shared", "turn-000");
    assert.equal(old!.createdAt, 0);
    const replay = await repository.commitTurn(
      "alice",
      "assistant",
      "shared",
      example({ id: "turn-000", createdAt: 999 })
    );
    assert.deepEqual(replay.turn, old);
    assert.equal(replay.conversation.updatedAt, 24);
    for (let index = 0; index < MAX_CONVERSATIONS + 3; index += 1) {
      await repository.commitTurn(
        "alice",
        "assistant",
        `conversation-${index}`,
        example({ createdAt: index + 100 })
      );
    }
    const listed = await repository.listConversations("alice", "assistant");
    assert.equal(listed.length, 50);
    assert.equal(listed[0].updatedAt, 152);
    assert.equal(listed.at(-1)!.updatedAt, 103);
    assert.equal(
      (await repository.readTurn("alice", "assistant", "shared", "turn-000"))!.createdAt,
      0
    );
  });
}

test("Firestore retries bind ownership and CAS to the transaction snapshot", async () => {
  const { db, repository } = fixture();
  const results = await Promise.allSettled([
    repository.saveMemory(
      "alice",
      "assistant",
      { text: "first", soul: "", expectedRevision: 0 },
      1
    ),
    repository.saveMemory(
      "alice",
      "assistant",
      { text: "second", soul: "", expectedRevision: 0 },
      2
    ),
  ]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.ok(db.retries > 0);
  const writes = db.writes;
  db.beforeCommit = () => {
    db.documents.set(ROOT, { ...db.documents.get(ROOT), ownerUid: "bob" });
    db.version += 1;
  };
  await assert.rejects(repository.commitTurn("alice", "assistant", "shared", example()), {
    code: "corrupt-data",
  });
  assert.equal(db.writes, writes);
  assert.equal(db.documents.has(CONVERSATION), false);
});

test("Firestore conversation and complete turn commit atomically and roll back on failure", async () => {
  const { db, repository } = fixture();
  db.failCommit = true;
  await assert.rejects(
    repository.commitTurn("alice", "assistant", "shared", example()),
    /atomic commit failure/
  );
  assert.equal(db.documents.size, 0);
  await repository.commitTurn("alice", "assistant", "shared", example());
  const before = structuredClone(db.documents);
  db.failCommit = true;
  await assert.rejects(
    repository.commitTurn(
      "alice",
      "assistant",
      "shared",
      example({ id: "second", createdAt: 200 })
    ),
    /atomic commit failure/
  );
  assert.deepEqual(db.documents, before);
  const context = await repository.readContext("alice", "assistant", "shared");
  assert.equal(context.turns.length, 1);
  assert.equal(context.conversation!.updatedAt, 100);
});

test("malformed stored ownership, persona, IDs and unknown fields are rejected without writes", async () => {
  for (const suffix of ["", "/conversations/shared", "/conversations/shared/turns/request-1"]) {
    for (const patch of [{ ownerUid: "bob" }, { personaId: "tutor" }, { extra: true }]) {
      const { db, repository } = fixture();
      await repository.commitTurn("alice", "assistant", "shared", example());
      const path = `${ROOT}${suffix}`;
      db.documents.set(path, { ...db.documents.get(path), ...patch });
      const before = structuredClone(db.documents);
      await assert.rejects(repository.readContext("alice", "assistant", "shared"), {
        code: "corrupt-data",
      });
      await assert.rejects(repository.readTurn("alice", "assistant", "shared", "request-1"), {
        code: "corrupt-data",
      });
      await assert.rejects(repository.commitTurn("alice", "assistant", "shared", example()), {
        code: "corrupt-data",
      });
      if (suffix === "") {
        await assert.rejects(
          repository.saveMemory(
            "alice",
            "assistant",
            { text: "overwrite", soul: "", expectedRevision: 0 },
            200
          ),
          { code: "corrupt-data" }
        );
      }
      assert.deepEqual(db.documents, before);
    }
  }
  const { db, repository } = fixture();
  await repository.commitTurn("alice", "assistant", "shared", example());
  db.documents.set(CONVERSATION, { ...db.documents.get(CONVERSATION), id: "other" });
  await assert.rejects(repository.listConversations("alice", "assistant"), {
    code: "corrupt-data",
  });
});

test("snapshot restore rejects wrong owners, path traversal, duplicates, missing parents and malformed fields", async () => {
  const repository = createInMemoryPersonaRepository();
  await repository.commitTurn("alice", "assistant", "shared", example());
  const valid = await repository.snapshot();
  const altered = (
    mutate: (documents: { path: string; data: Record<string, unknown> }[]) => void
  ) => {
    const copy = structuredClone(valid) as {
      version: 1;
      documents: { path: string; data: Record<string, unknown> }[];
    };
    mutate(copy.documents);
    return copy;
  };
  for (const invalid of [
    altered((docs) => {
      docs[0].data.ownerUid = "bob";
    }),
    altered((docs) => {
      docs[0].path = "users/../personas/assistant";
    }),
    altered((docs) => {
      docs.push(docs[0]);
    }),
    altered((docs) => {
      docs.shift();
    }),
    altered((docs) => {
      docs[0].data.memory = { text: "", soul: "", revision: -1, updatedAt: 0 };
    }),
    altered((docs) => {
      docs[0].data = undefined as unknown as Record<string, unknown>;
    }),
    altered((docs) => {
      (docs.at(-1)!.data.turn as { createdAt: number }).createdAt = 999;
    }),
    { version: 2, documents: [] },
  ]) {
    assert.throws(() => createInMemoryPersonaRepository(invalid as PersonaRepositorySnapshot), {
      code: "corrupt-data",
    });
  }
});

test("invalid and oversized caller data never reaches injected storage", async () => {
  const { db, repository } = fixture();
  for (const value of ["", "../alice", "a/b", ".", "..", "a b", "a\u0000", "a".repeat(129)]) {
    if (value !== "a b") {
      await assert.rejects(repository.readContext(value, "assistant"), { code: "invalid-input" });
    }
    await assert.rejects(repository.commitTurn("alice", "assistant", value, example()), {
      code: "invalid-input",
    });
    await assert.rejects(repository.readTurn("alice", "assistant", "shared", value), {
      code: "invalid-input",
    });
  }
  await assert.rejects(repository.readContext("alice", "unknown" as "assistant"), {
    code: "invalid-input",
  });
  for (const changes of [
    { text: "a".repeat(4001) },
    { soul: "a".repeat(2001) },
    { text: "bad\u0000text" },
    { expectedRevision: -1 },
    { expectedRevision: 0.5 },
    { ownerUid: "bob" },
  ]) {
    await assert.rejects(
      repository.saveMemory(
        "alice",
        "assistant",
        { text: "", soul: "", expectedRevision: 0, ...changes },
        1
      ),
      { code: "invalid-input" }
    );
  }
  for (const changes of [
    { userText: "a".repeat(4001) },
    { assistantText: "a".repeat(12001) },
    { userText: " \t\n" },
    { assistantText: "bad\u007f" },
    { mode: "other" },
    { modelId: "../model" },
    { createdAt: Infinity },
    { createdAt: -1 },
    { ownerUid: "bob" },
  ]) {
    await assert.rejects(
      repository.commitTurn("alice", "assistant", "shared", {
        ...example(),
        ...changes,
      } as StoredTurn),
      { code: "invalid-input" }
    );
  }
  for (const now of [NaN, Infinity, -1, 0.1, Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(
      repository.saveMemory("alice", "assistant", { text: "", soul: "", expectedRevision: 0 }, now),
      { code: "invalid-input" }
    );
  }
  assert.equal(db.gets.length, 0);
  assert.equal(db.writes, 0);
});

test("verified custom UIDs follow existing auth rules independently of conversation IDs", async () => {
  for (const uid of ["custom:alice@example.com", "a b", "משתמש"]) {
    const repository = createInMemoryPersonaRepository();
    await repository.commitTurn(uid, "assistant", "shared", example());
    const persisted = await repository.snapshot();
    const restored = createInMemoryPersonaRepository(JSON.parse(JSON.stringify(persisted)));
    assert.equal((await restored.readContext(uid, "assistant", "shared")).turns.length, 1);
  }
  const repository = createInMemoryPersonaRepository();
  for (const uid of [" alice", "alice ", "alice\n", "alice\u007f"]) {
    await assert.rejects(repository.readContext(uid, "assistant"), { code: "invalid-input" });
  }
});

test("maximum supported text lengths persist exactly with no caller context-history injection", async () => {
  const { repository } = fixture();
  await repository.saveMemory(
    "alice",
    "assistant",
    { text: "a".repeat(4000), soul: "s".repeat(2000), expectedRevision: 0 },
    0
  );
  const candidate = example({ userText: "u".repeat(4000), assistantText: "a".repeat(12000) });
  await repository.commitTurn("alice", "assistant", "shared", candidate);
  const context = await repository.readContext("alice", "assistant", "shared");
  assert.equal(context.memory.text.length, 4000);
  assert.equal(context.memory.soul.length, 2000);
  assert.equal(context.turns[0].userText.length, 4000);
  assert.equal(context.turns[0].assistantText.length, 12000);
  assert.equal(context.conversation!.title.length, 80);
  assert.deepEqual(Object.keys(context).sort(), ["conversation", "memory", "persona", "turns"]);
});
