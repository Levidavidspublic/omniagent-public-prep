import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const matrixPath = new URL("./PROVIDER-GPU-MATRIX.md", import.meta.url);
const columns = [
  "Provider",
  "Text (regular)",
  "Text (adult, unrestricted)",
  "Image",
  "Video",
  "Voice / realtime",
  "GPU rental: what fits",
  "Content terms",
  "Source + date",
  "Status (known / UNKNOWN)",
];

function readMatrix() {
  return readFileSync(matrixPath, "utf8");
}

function tableRows() {
  const table = readMatrix().match(/^\| Provider \|[^\r\n]*(?:\r?\n\|[^\r\n]*)*/m);
  assert.ok(table, "Provider matrix table is missing");

  return table[0].split(/\r?\n/).map((line) => {
    const row = line.trimEnd();
    assert.ok(row.endsWith("|"), "Each matrix row must end with a pipe");
    return row.slice(1, -1).split("|").map((cell) => cell.trim());
  });
}

test("provider matrix document exists", () => {
  assert.ok(existsSync(matrixPath));
});

test("provider matrix has the ten specified columns", () => {
  const [header, separator] = tableRows();
  assert.deepEqual(header, columns);
  assert.ok(separator, "Provider matrix table separator is missing");
  assert.equal(separator.length, columns.length);
  assert.ok(separator.every((cell) => /^:?-{3,}:?$/.test(cell)));
});

test("every provider row has ten cells and a non-empty source", () => {
  const rows = tableRows().slice(2);
  assert.ok(rows.length > 0, "Provider matrix has no data rows");

  const sourceColumn = columns.indexOf("Source + date");
  for (const row of rows) {
    assert.equal(row.length, columns.length, `Column count for ${row[0]}`);
    assert.ok(row[sourceColumn], `Missing source for ${row[0]}`);
  }
});

test("unknown details use UNKNOWN instead of placeholders", () => {
  assert.doesNotMatch(readMatrix(), /\b(?:TBD|TODO)\b/i);
});
