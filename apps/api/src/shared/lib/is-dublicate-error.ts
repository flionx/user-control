export function isDuplicateError(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;

  const e = err as { code?: string; cause?: unknown };
  if (e.code === "23505") return true;

  if (typeof e.cause === "object" && e.cause !== null) {
    const c = e.cause as { code?: string };
    if (c.code === "23505") return true;
  }
  return false;
}
