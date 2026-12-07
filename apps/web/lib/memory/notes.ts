export type MemoryNote = {
  id: string;
  text: string;
  createdAt: number;
};

// UNKNOWN: final limits are Amit's
// Leave room for separators within the alpha store's 2,000-character limit.
export const MAX_NOTES = 10;
export const MAX_NOTE_CHARS = 190;

type Rejected<Code extends string> = { ok: false; code: Code };
type InvalidText = "empty" | "too-long";
type NormalizedNote = { ok: true; text: string } | Rejected<InvalidText>;
type NoteChange<Code extends string> = { ok: true; notes: MemoryNote[] } | Rejected<Code>;

function normalizeWhitespace(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function normalizeNote(raw: string): NormalizedNote {
  const text = normalizeWhitespace(raw);
  if (text.length === 0) {
    return { ok: false, code: "empty" };
  }
  if (text.length > MAX_NOTE_CHARS) {
    return { ok: false, code: "too-long" };
  }
  return { ok: true, text };
}

function hasDuplicateText(list: readonly MemoryNote[], text: string, ignoredIndex = -1): boolean {
  const key = text.toLowerCase();
  return list.some(
    (note, index) => index !== ignoredIndex && normalizeWhitespace(note.text).toLowerCase() === key
  );
}

export function addNote(
  list: readonly MemoryNote[],
  raw: string,
  id: string,
  nowMs: number
): NoteChange<InvalidText | "duplicate" | "full"> {
  const result = normalizeNote(raw);
  if (!result.ok) {
    return result;
  }
  if (list.some((note) => note.id === id) || hasDuplicateText(list, result.text)) {
    return { ok: false, code: "duplicate" };
  }
  if (list.length >= MAX_NOTES) {
    return { ok: false, code: "full" };
  }

  return { ok: true, notes: [...list, { id, text: result.text, createdAt: nowMs }] };
}

export function editNote(
  list: readonly MemoryNote[],
  id: string,
  raw: string
): NoteChange<InvalidText | "duplicate" | "not-found"> {
  const index = list.findIndex((note) => note.id === id);
  if (index === -1) {
    return { ok: false, code: "not-found" };
  }
  const result = normalizeNote(raw);
  if (!result.ok) {
    return result;
  }
  if (hasDuplicateText(list, result.text, index)) {
    return { ok: false, code: "duplicate" };
  }

  const notes = [...list];
  notes[index] = { ...notes[index], text: result.text };
  return { ok: true, notes };
}

export function deleteNote(list: readonly MemoryNote[], id: string): NoteChange<"not-found"> {
  const notes = list.filter((note) => note.id !== id);
  if (notes.length === list.length) {
    return { ok: false, code: "not-found" };
  }
  return { ok: true, notes };
}

export function notesForPrompt(list: readonly MemoryNote[]): string[] {
  const newestFirst = [...list].sort((a, b) => b.createdAt - a.createdAt);
  const seen = new Set<string>();
  const notes: string[] = [];

  for (const note of newestFirst) {
    const result = normalizeNote(note.text);
    if (!result.ok) {
      continue;
    }
    const key = result.text.toLowerCase();
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    notes.push(result.text);
    if (notes.length === MAX_NOTES) {
      break;
    }
  }

  return notes;
}
