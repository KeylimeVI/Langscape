// Both trusted encoders write stored ZIPs (no compression/data descriptors, 0-byte extra fields).
// Index records without decompressing uploads or buffering hundreds of assets in a Worker.
export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const MAX_TAIL_READ = 256 * 1024;
const invalidZip = () => { throw new Problem(400, 'Expected a standard Langscape export ZIP.'); };

function assertValidArchivePath(path, files) {
  if (!path || path in files || /[\\:\0-\x1f]/.test(path) || path.split('/').some(p => !p || p === '.' || p === '..')) {
    invalidZip();
  }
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

export function indexZip(data, maxFiles = 750) {
  const files = Object.create(null);
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let pos = 0, count = 0;
  while (pos + 30 <= data.length && view.getUint32(pos, true) === 0x04034b50) {
    const size = view.getUint32(pos + 18, true);
    const length = view.getUint16(pos + 26, true);
    const start = pos + 30 + length + view.getUint16(pos + 28, true);
    if (++count > maxFiles || length > 768 || start + size > data.length ||
        (view.getUint16(pos + 6, true) & ~0x800) || view.getUint16(pos + 8, true) !== 0 ||
        view.getUint32(pos + 22, true) !== size) invalidZip();
    let path;
    try { path = decoder.decode(data.subarray(pos + 30, pos + 30 + length)); }
    catch { invalidZip(); }
    assertValidArchivePath(path, files);
    files[path] = [start, size];
    pos = start + size;
  }
  if (!count || pos + 22 > data.length || view.getUint32(pos, true) !== 0x02014b50) invalidZip();
  return files;
}

export async function indexZipFromR2(bucket, key, totalSize, maxFiles = 750) {
  if (!Number.isSafeInteger(totalSize) || totalSize < 22) invalidZip();
  const tailLen = Math.min(totalSize, MAX_TAIL_READ);
  const tailOffset = totalSize - tailLen;
  const tailObj = await bucket.get(key, { range: { offset: tailOffset, length: tailLen } });
  if (!tailObj) invalidZip();
  const tail = new Uint8Array(await tailObj.arrayBuffer());
  if (tail.length !== tailLen) invalidZip();

  const tailView = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  const eocdPos = tailLen - 22;
  if (tailView.getUint32(eocdPos, true) !== 0x06054b50 ||
      tailView.getUint32(eocdPos + 4, true) !== 0 ||
      tailView.getUint16(eocdPos + 20, true) !== 0) invalidZip();

  const count = tailView.getUint16(eocdPos + 10, true);
  const cdSize = tailView.getUint32(eocdPos + 12, true);
  const cdOffset = tailView.getUint32(eocdPos + 16, true);
  if (!count || count > maxFiles || count !== tailView.getUint16(eocdPos + 8, true) ||
      cdOffset + cdSize !== totalSize - 22 || cdSize > maxFiles * 1024) invalidZip();

  let cd;
  if (cdOffset >= tailOffset) {
    cd = tail.subarray(cdOffset - tailOffset, cdOffset - tailOffset + cdSize);
  } else {
    const cdObj = await bucket.get(key, { range: { offset: cdOffset, length: cdSize } });
    if (!cdObj) invalidZip();
    cd = new Uint8Array(await cdObj.arrayBuffer());
  }
  if (cd.length !== cdSize) invalidZip();

  const view = new DataView(cd.buffer, cd.byteOffset, cd.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const files = Object.create(null);
  let pos = 0;
  let expectedLocal = 0;

  for (let i = 0; i < count; i++) {
    if (pos + 46 > cdSize || view.getUint32(pos, true) !== 0x02014b50) invalidZip();
    const flags = view.getUint16(pos + 8, true);
    const method = view.getUint16(pos + 10, true);
    const size = view.getUint32(pos + 20, true);
    const uncompSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);

    // Require contiguous stored records with 0-byte extra/comment fields so dataStart is exact.
    if ((flags & ~0x800) || method !== 0 || size !== uncompSize ||
        !nameLen || nameLen > 768 || extraLen !== 0 || commentLen !== 0 ||
        view.getUint32(pos + 38, true) !== 0 ||
        pos + 46 + nameLen > cdSize || localOffset !== expectedLocal) invalidZip();

    const dataStart = localOffset + 30 + nameLen;
    if (dataStart + size > cdOffset) invalidZip();

    let path;
    try { path = decoder.decode(cd.subarray(pos + 46, pos + 46 + nameLen)); }
    catch { invalidZip(); }
    assertValidArchivePath(path, files);

    files[path] = [dataStart, size];
    expectedLocal = dataStart + size;
    pos += 46 + nameLen;
  }
  if (pos !== cdSize || expectedLocal !== cdOffset) invalidZip();
  return files;
}

export async function readZipEntryFromR2(bucket, key, entry, maxBytes) {
  if (!entry) return null;
  const [offset, size] = entry;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || offset < 0 || size < 0) {
    invalidZip();
  }
  if (maxBytes !== undefined && size > maxBytes) {
    throw new Problem(413, `Archive entry exceeds ${maxBytes} bytes.`);
  }
  if (size === 0) return new Uint8Array(0);
  const obj = await bucket.get(key, { range: { offset, length: size } });
  if (!obj) throw new Problem(400, 'Missing archive entry.');
  const bytes = new Uint8Array(await obj.arrayBuffer());
  if (bytes.length !== size) throw new Problem(400, 'Truncated archive entry.');
  return bytes;
}
