export const WIF_ENV_NAMES = [
  "GCP_PROJECT_ID",
  "GCP_PROJECT_NUMBER",
  "GCP_WORKLOAD_IDENTITY_POOL_ID",
  "GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID",
  "GCP_SERVICE_ACCOUNT_EMAIL",
] as const;

export function missingWifNames(env: Record<string, string | undefined>): string[] {
  return WIF_ENV_NAMES.filter((name) => !env[name]);
}

export class WifConfigError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(`gcp wif env incomplete: ${missing.join(", ")}`);
    this.name = "WifConfigError";
    this.missing = missing;
  }
}

export function publicError(_error: unknown): string {
  return "request failed";
}
