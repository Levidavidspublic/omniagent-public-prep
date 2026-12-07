import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addNote,
  deleteNote,
  editNote,
  MAX_NOTE_CHARS,
  MAX_NOTES,
  normalizeNote,
  notesForPrompt,
  type MemoryNote,
} from "./notes.ts";

test("normalizeNote trims and collapses whitespace", () => {
  assert.deepEqual(normalizeNote("  Prefers\t short\n\nanswers  "), {
    ok: true,
    text: "Prefers short answers",
  });
});

test("addNote rejects whitespace-only text", () => {
  assert.deepEqual(addNote([], " \t\n ", "n1", 1), { ok: false, code: "empty" });
});

test("addNote applies the character limit after normalizing", () => {
  const text = "x".repeat(MAX_NOTE_CHARS);
  assert.deepEqual(addNote([], ` ${text} `, "n1", 1), {
    ok: true,
    notes: [{ id: "n1", text, createdAt: 1 }],
  });
  assert.deepEqual(addNote([], `${text}x`, "n1", 1), { ok: false, code: "too-long" });
});

test("addNote rejects case-insensitive duplicates of normalized saved text", () => {
  const list = [{ id: "n1", text: "  Prefers short\tanswers ", createdAt: 1 }];
  assert.deepEqual(addNote(list, "PREFERS\n SHORT ANSWERS", "n2", 2), {
    ok: false,
    code: "duplicate",
  });
});

test("addNote rejects a reused id", () => {
  const list = [{ id: "n1", text: "Original", createdAt: 1 }];
  assert.deepEqual(addNote(list, "Different text", "n1", 2), { ok: false, code: "duplicate" });
});

test("addNote accepts the last slot and rejects a new note at capacity", () => {
  const list = Array.from({ length: MAX_NOTES - 1 }, (_, i) => ({
    id: `n${i}`,
    text: `Note ${i}`,
    createdAt: i,
  }));
  const result = addNote(list, "Last note", "last", MAX_NOTES);
  assert.ok(result.ok);
  assert.equal(result.notes.length, MAX_NOTES);
  assert.deepEqual(addNote(result.notes, "Another note", "extra", MAX_NOTES + 1), {
    ok: false,
    code: "full",
  });
});

test("editNote preserves the id and timestamp and accepts the note's own text", () => {
  const list = [{ id: "n1", text: "Original text", createdAt: 5 }];
  assert.deepEqual(editNote(list, "n1", "  ORIGINAL\ttext "), {
    ok: true,
    notes: [{ id: "n1", text: "ORIGINAL text", createdAt: 5 }],
  });
});

test("editNote rejects invalid text and duplicates of another note", () => {
  const list = [
    { id: "n1", text: "Original", createdAt: 1 },
    { id: "n2", text: "Saved note", createdAt: 2 },
  ];
  assert.deepEqual(editNote(list, "n1", " saved\tNOTE "), { ok: false, code: "duplicate" });
  assert.deepEqual(editNote(list, "n1", "  "), { ok: false, code: "empty" });
  assert.deepEqual(editNote(list, "n1", "x".repeat(MAX_NOTE_CHARS + 1)), {
    ok: false,
    code: "too-long",
  });
});

test("editing or deleting a missing id returns not-found", () => {
  const list = [{ id: "n1", text: "Original", createdAt: 1 }];
  assert.deepEqual(editNote(list, "missing", "Updated"), { ok: false, code: "not-found" });
  assert.deepEqual(deleteNote(list, "missing"), { ok: false, code: "not-found" });
});

test("notesForPrompt returns the newest distinct, valid notes up to the cap", () => {
  const list = Array.from({ length: MAX_NOTES + 2 }, (_, i) => ({
    id: `n${i}`,
    text: `Note ${i}`,
    createdAt: i,
  }));
  list.splice(
    2,
    0,
    { id: "newest", text: ` NOTE\t${MAX_NOTES + 1} `, createdAt: MAX_NOTES + 2 },
    { id: "blank", text: "\t", createdAt: MAX_NOTES + 3 },
    { id: "long", text: "x".repeat(MAX_NOTE_CHARS + 1), createdAt: MAX_NOTES + 4 }
  );
  assert.deepEqual(notesForPrompt(list), [
    `NOTE ${MAX_NOTES + 1}`,
    ...Array.from({ length: MAX_NOTES - 1 }, (_, i) => `Note ${MAX_NOTES - i}`),
  ]);
});

test("note changes and prompt rendering leave the input list and notes untouched", () => {
  const older = Object.freeze({ id: "old", text: "Older", createdAt: 1 });
  const newer = Object.freeze({ id: "new", text: "Newer", createdAt: 2 });
  const list: readonly MemoryNote[] = Object.freeze([older, newer]);

  const added = addNote(list, "Added", "added", 3);
  const edited = editNote(list, "old", "Edited");
  const deleted = deleteNote(list, "old");
  assert.ok(added.ok && edited.ok && deleted.ok);
  assert.notEqual(added.notes, list);
  assert.notEqual(edited.notes, list);
  assert.notEqual(deleted.notes, list);
  assert.deepEqual(deleted.notes, [newer]);
  assert.deepEqual(notesForPrompt(list), ["Newer", "Older"]);
  assert.deepEqual(list, [older, newer]);
});
