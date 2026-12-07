export function baselineEndpoint(baseUrl: string): string | null {
  const value = baseUrl.trim().replace(/\/+$/, "");
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
      return null;
    }
    return `${value}/chat/completions`;
  } catch {
    return null;
  }
}
