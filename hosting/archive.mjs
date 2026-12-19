// Both trusted encoders write stored ZIPs (no compression/data descriptors).
// Index local records without decompressing uploads or buffering hundreds of assets in a Worker.
export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export async function readLimited(message, max) {
  const length = Number(message.headers.get('content-length'));
  if (!message.body || !Number.isSafeInteger(length) || length < 0 || length > max)
    throw new Problem(413, `Expected a ZIP of at most ${max} bytes.`);
  const reader = message.body.getReader();
  let bytes = new Uint8Array(length || 65536);
  let used = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return bytes.subarray(0, used);
    if (used + value.length > max) {
      await reader.cancel();
      throw new Problem(413, `ZIP exceeds ${max} bytes.`);
    }
    if (used + value.length > bytes.length) {
      const larger = new Uint8Array(Math.min(max, Math.max(bytes.length * 2, used + value.length)));
      larger.set(bytes);
      bytes = larger;
    }
    bytes.set(value, used);
    used += value.length;
  }
}

export function indexZip(data) {
  const files = Object.create(null);
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let pos = 0, count = 0;
  const invalid = () => { throw new Problem(400, 'Expected a standard Langscape export ZIP.'); };
  while (pos + 30 <= data.length && view.getUint32(pos, true) === 0x04034b50) {
    const size = view.getUint32(pos + 18, true);
    const length = view.getUint16(pos + 26, true);
    const start = pos + 30 + length + view.getUint16(pos + 28, true);
    if (++count > 750 || length > 768 || start + size > data.length ||
        (view.getUint16(pos + 6, true) & ~0x800) || view.getUint16(pos + 8, true) !== 0 ||
        view.getUint32(pos + 22, true) !== size) invalid();
    let path;
    try { path = decoder.decode(data.subarray(pos + 30, pos + 30 + length)); }
    catch { invalid(); }
    if (path in files || /[\\:\0-\x1f]/.test(path) || path.split('/').some(p => !p || p === '.' || p === '..')) invalid();
    files[path] = [start, size];
    pos = start + size;
  }
  if (!count || pos + 22 > data.length || view.getUint32(pos, true) !== 0x02014b50) invalid();
  return files;
}
