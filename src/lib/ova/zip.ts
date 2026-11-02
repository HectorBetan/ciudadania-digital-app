/** Small, uncompressed ZIP writer. UTF-8 names, CRC32 and a real central directory. */
export function zipFiles(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const chunks: Uint8Array[] = []; const central: Uint8Array[] = []; let offset = 0;
  const u16 = (view: DataView, at: number, value: number) => view.setUint16(at, value, true);
  const u32 = (view: DataView, at: number, value: number) => view.setUint32(at, value >>> 0, true);
  const crc32 = (bytes: Uint8Array) => { let crc = 0xffffffff; for (const byte of bytes) { crc ^= byte; for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); } return (crc ^ 0xffffffff) >>> 0; };
  for (const file of files) {
    if (!/^[a-zA-Z0-9_./-]+$/.test(file.name) || file.name.includes("..") || file.name.startsWith("/")) throw new Error("Nombre de archivo ZIP inválido.");
    const name = new TextEncoder().encode(file.name); const crc = crc32(file.data);
    const header = new Uint8Array(30 + name.length); const h = new DataView(header.buffer);
    u32(h, 0, 0x04034b50); u16(h, 4, 20); u16(h, 6, 0x800); u16(h, 12, 23585); u32(h, 14, crc); u32(h, 18, file.data.length); u32(h, 22, file.data.length); u16(h, 26, name.length); header.set(name, 30);
    const index = new Uint8Array(46 + name.length); const c = new DataView(index.buffer);
    u32(c, 0, 0x02014b50); u16(c, 4, 20); u16(c, 6, 20); u16(c, 8, 0x800); u16(c, 14, 23585); u32(c, 16, crc); u32(c, 20, file.data.length); u32(c, 24, file.data.length); u16(c, 28, name.length); u32(c, 42, offset); index.set(name, 46);
    chunks.push(header, file.data); central.push(index); offset += header.length + file.data.length;
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = new Uint8Array(22); const e = new DataView(end.buffer);
  u32(e, 0, 0x06054b50); u16(e, 8, files.length); u16(e, 10, files.length); u32(e, 12, centralSize); u32(e, 16, offset);
  const output = new Uint8Array(offset + centralSize + end.length); let cursor = 0;
  for (const chunk of [...chunks, ...central, end]) { output.set(chunk, cursor); cursor += chunk.length; }
  return output;
}
