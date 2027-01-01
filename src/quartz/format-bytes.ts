/** Compact human-readable byte sizes for publishing UI and errors. */
export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000_000) {
    return `${Number((bytes / 1_000_000_000).toFixed(2))} GB`;
  }
  if (bytes >= 1_000_000) {
    const mb = bytes / 1_000_000;
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  if (bytes >= 1_000) {
    const kb = bytes / 1_000;
    return `${Number.isInteger(kb) ? kb : kb.toFixed(1)} KB`;
  }
  return `${bytes} B`;
}
