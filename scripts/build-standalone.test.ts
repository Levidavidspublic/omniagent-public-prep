import { expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertSafeOutDir, nestedServerLauncher } from "./build-standalone";

function repo(): string {
	return fs.mkdtempSync(path.join(os.tmpdir(), "omni-out-"));
}

test("rejects the filesystem root", () => {
	expect(() => assertSafeOutDir("/", repo())).toThrow(/filesystem root/);
});

test("rejects a path outside the repository", () => {
	const root = repo();
	const outside = fs.mkdtempSync(path.join(os.tmpdir(), "omni-out-other-"));
	expect(() => assertSafeOutDir(outside, root)).toThrow(
		/outside the repository/,
	);
});

test("rejects the repository root", () => {
	const root = repo();
	expect(() => assertSafeOutDir(root, root)).toThrow(/repository/);
});

test("accepts dist/hostinger", () => {
	const root = repo();
	fs.mkdirSync(path.join(root, "dist"), { recursive: true });
	expect(() =>
		assertSafeOutDir(path.join(root, "dist", "hostinger"), root),
	).not.toThrow();
});


test("the nested standalone server listens from the entry process", async () => {
	const root = repo();
	const nestedDirectory = path.join(root, "apps", "web");
	fs.mkdirSync(nestedDirectory, { recursive: true });
	fs.writeFileSync(
		path.join(nestedDirectory, "server.js"),
		`const server = require("node:net").createServer();
server.listen(0, "127.0.0.1", () => {
	process.stdout.write(String(process.pid));
	server.close();
});
`,
	);
	const launcher = path.join(root, "server.js");
	fs.writeFileSync(launcher, nestedServerLauncher("apps/web/server.js"));

	const child = spawn("node", [launcher], { stdio: ["ignore", "pipe", "pipe"] });
	let listeningPid = "";
	child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
		listeningPid += chunk;
	});
	const [exitCode] = await once(child, "close");

	expect(exitCode).toBe(0);
	expect(listeningPid).toBe(String(child.pid));
});
