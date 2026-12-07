export async function readJsonOrError<T extends { error?: string }>(res: Response): Promise<T> {
  if (!res.ok) {
    return { error: "request failed" } as T;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return { error: "request failed" } as T;
  }
}

export function fetchFailed<T extends { error?: string }>(): T {
  return { error: "request failed" } as T;
}
