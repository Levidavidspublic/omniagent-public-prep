import { getVercelOidcToken } from "@vercel/oidc";
import { type BaseExternalAccountClient, ExternalAccountClient } from "google-auth-library";
import { PREVIEW_PROJECT_ID } from "@/lib/firebase/paths";
import { missingWifNames, type WIF_ENV_NAMES, WifConfigError } from "@/lib/firebase/wifEnv";

export { publicError, WifConfigError } from "@/lib/firebase/wifEnv";

export function requirePreviewEnv(): Record<(typeof WIF_ENV_NAMES)[number], string> {
  const missing = missingWifNames(process.env);
  if (missing.length > 0) {
    throw new WifConfigError(missing);
  }
  const projectId = process.env.GCP_PROJECT_ID ?? "";
  if (projectId !== PREVIEW_PROJECT_ID) {
    throw new Error("Refusing to use a non-preview Firebase project");
  }
  return {
    GCP_PROJECT_ID: projectId,
    GCP_PROJECT_NUMBER: process.env.GCP_PROJECT_NUMBER ?? "",
    GCP_WORKLOAD_IDENTITY_POOL_ID: process.env.GCP_WORKLOAD_IDENTITY_POOL_ID ?? "",
    GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID:
      process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID ?? "",
    GCP_SERVICE_ACCOUNT_EMAIL: process.env.GCP_SERVICE_ACCOUNT_EMAIL ?? "",
  };
}

let wifClient: BaseExternalAccountClient | null = null;

function client(): BaseExternalAccountClient {
  if (wifClient) {
    return wifClient;
  }
  const env = requirePreviewEnv();
  const created = ExternalAccountClient.fromJSON({
    type: "external_account",
    audience: `//iam.googleapis.com/projects/${env.GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${env.GCP_WORKLOAD_IDENTITY_POOL_ID}/providers/${env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID}`,
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${env.GCP_SERVICE_ACCOUNT_EMAIL}:generateAccessToken`,
    scopes: [
      "https://www.googleapis.com/auth/cloud-platform",
      "https://www.googleapis.com/auth/firebase",
      "https://www.googleapis.com/auth/identitytoolkit",
    ],
    subject_token_supplier: {
      getSubjectToken: async () => getVercelOidcToken(),
    },
  });
  if (!created) {
    throw new Error("WIF client was not created");
  }
  wifClient = created;
  return created;
}

export function previewAuthClient(): BaseExternalAccountClient {
  return client();
}

export async function previewAccessToken(): Promise<string> {
  const token = await client().getAccessToken();
  if (!token.token) {
    throw new Error("WIF access token missing");
  }
  return token.token;
}


