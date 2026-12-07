type AssignedAccountVersion = "restricted" | "regular";
type AccountVersion = AssignedAccountVersion | "unset";

// EXTRAPOLATED labels. The Firestore field name and stored strings are UNKNOWN (SPEC §2).
export function parseAccountVersion(raw: unknown): AccountVersion {
  if (raw === "restricted" || raw === "regular") {
    return raw;
  }
  return "unset";
}

export function accountVersionView(raw: unknown): {
  version: AccountVersion;
  visibleVersions: [AssignedAccountVersion] | [];
  chatAllowed: boolean;
} {
  const version = parseAccountVersion(raw);
  if (version === "unset") {
    return { version, visibleVersions: [], chatAllowed: false };
  }
  return { version, visibleVersions: [version], chatAllowed: true };
}
