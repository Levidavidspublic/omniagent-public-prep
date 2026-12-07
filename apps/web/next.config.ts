import path from "node:path";
import type { NextConfig } from "next";

const workspaceRoot = path.join(__dirname, "../..");

const nextConfig: NextConfig = {
  ...(process.env.NEXT_STANDALONE === "true"
    ? { output: "standalone" as const, outputFileTracingRoot: workspaceRoot }
    : {}),
  transpilePackages: ["@app/backend"],
  serverExternalPackages: [
    "firebase-admin",
    "@google-cloud/firestore",
    "google-auth-library",
    "@vercel/oidc",
  ],
  // Force Turbopack root to this app so sibling lockfiles elsewhere on disk
  // don't confuse Next's workspace detection.
  turbopack: {
    root: workspaceRoot,
  },
};

export default nextConfig;
