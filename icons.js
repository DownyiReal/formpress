/* Minimal encoders for a small, deterministic favicon archive. */
(function (root) {
  function assemble(parts) {
    const bytes = new Uint8Array(parts.reduce((size, p) => size + p.byteLength, 0));
    let offset = 0;
    for (const part of parts) {
      bytes.set(part, offset);
      offset += part.byteLength;
    }
    return bytes;
  }

  // Icon directory entries point at PNG data, including its alpha channel.
  function ico(frames) {
    if (!Array.isArray(frames) || !frames.length || frames.length > 256)
      throw new RangeError('Provide one to 256 PNG icons.');
    const header = new Uint8Array(6 + frames.length * 16);
    const v = new DataView(header.buffer);
    v.setUint16(2, 1, true);
    v.setUint16(4, frames.length, true);
    let offset = header.length;
    const seen = new Set();
    frames.forEach(({size, png}, i) => {
      if (!Number.isInteger(size) || size < 1 || size > 256 || seen.has(size) ||
          !(png instanceof Uint8Array) || !png.length)
        throw new RangeError('Expected distinct square icons up to 256 px.');
      seen.add(size);
      const pos = 6 + 16 * i;
      // A zero in either one-byte dimension represents 256 px.
      header[pos] = header[pos + 1] = size % 256;
      v.setUint16(pos + 4, 1, true);
      v.setUint16(pos + 6, 32, true);
      v.setUint32(pos + 8, png.length, true);
      v.setUint32(pos + 12, offset, true);
      offset += png.length;
    });
    return assemble([header, ...frames.map(f => f.png)]);
  }

  function crc32(bytes) {
    let v = -1;
    for (const byte of bytes) {
      v ^= byte;
      for (let bit = 0; bit < 8; bit++)
        v = (v >>> 1) ^ (v & 1 ? 0xedb88320 : 0);
    }
    return (v ^ -1) >>> 0;
  }

  // Stored entries. Our PNGs are already compressed.
  function zip(files) {
    const encoder = new TextEncoder();
    const local = [], directory = [];
    let start = 0, length = 0;
    const list = Object.entries(files);
    if (!list.length || list.length > 32) throw new RangeError('Expected a small icon set.');
    for (const [filename, value] of list) {
      const file = typeof value === 'string' ? encoder.encode(value) : value;
      if (!/^[a-z0-9][a-z0-9.-]{0,80}$/i.test(filename) ||
          !(file instanceof Uint8Array) || file.length > 4 * 1024 * 1024)
        throw new TypeError('Expected a simple filename and a small file.');
      const name = encoder.encode(filename);
      const header = new Uint8Array(30), central = new Uint8Array(46);
      const h = new DataView(header.buffer), d = new DataView(central.buffer);
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(12, 33, true); // Fixed ZIP epoch, 1980-01-01
      h.setUint32(14, crc32(file), true);
      h.setUint32(18, file.length, true);
      h.setUint32(22, file.length, true);
      h.setUint16(26, name.length, true);
      d.setUint32(0, 0x02014b50, true);
      d.setUint16(4, 20, true);
      central.set(header.subarray(4), 6);
      d.setUint32(42, start, true);
      local.push(header, name, file);
      directory.push(central, name);
      start += header.length + name.length + file.length;
      length += central.length + name.length;
    }
    const footer = new Uint8Array(22), end = new DataView(footer.buffer);
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, list.length, true);
    end.setUint16(10, list.length, true);
    end.setUint32(12, length, true);
    end.setUint32(16, start, true);
    return assemble([...local, ...directory, footer]);
  }

  const api = {ico, zip};
  if (typeof module !== 'undefined') module.exports = api;
  else root.FormpressIcons = api;
})(globalThis);
