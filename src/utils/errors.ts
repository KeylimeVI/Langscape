/** Format an unknown thrown value into a readable message. */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
