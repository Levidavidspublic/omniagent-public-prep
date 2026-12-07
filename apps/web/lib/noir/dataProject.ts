// Which Firebase project holds the coming-soon data for a deployment.
// Pinned in code so a preview can never write to production data, and the
// production deployment can never write to the preview project.

export const PREVIEW_DATA_PROJECT = "omniagent-preview-20261106";
export const PRODUCTION_DATA_PROJECT = "omniagent-production";

export function expectedDataProject(vercelEnv: string | undefined): string {
  return vercelEnv === "production" ? PRODUCTION_DATA_PROJECT : PREVIEW_DATA_PROJECT;
}

export function dataProjectMatches(vercelEnv: string | undefined, projectId: string): boolean {
  return projectId === expectedDataProject(vercelEnv);
}
