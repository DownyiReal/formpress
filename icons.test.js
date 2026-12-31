const test = require('node:test');
const assert = require('node:assert/strict');
const {ico, zip} = require('./icons.js');

test('ICO stores 32-bit entries and offsets relative to the file start', () => {
  const result = ico([{size:16, png:Uint8Array.of(1,2,3)}, {size:256, png:Uint8Array.of(4,5)}]);
  const index = Buffer.from(result);
  assert.deepEqual([...result.slice(0,8)], [0,0,1,0,2,0,16,16]);
  assert.equal(index.readUInt16LE(12), 32);
  assert.equal(index.readUInt32LE(14), 3);
  assert.equal(index.readUInt32LE(18), 38);
  assert.deepEqual([...result.slice(22,24)], [0,0]);
  assert.equal(index.readUInt32LE(34), 41);
  assert.deepEqual([...result.slice(38)], [1,2,3,4,5]);
});
test('ZIP has the standard check value and matching central directory', () => {
  const archive = Buffer.from(zip({'a.txt':'123456789','b.png':Uint8Array.of(1)}));
  assert.equal(archive.readUInt32LE(14),0xcbf43926);
  assert.equal(archive.readUInt16LE(archive.length-12),2);
  const directory = archive.readUInt32LE(archive.length-6);
  assert.equal(archive.readUInt32LE(directory),0x02014b50);
  assert.equal(archive.readUInt32LE(directory+16),0xcbf43926);
  assert.equal(archive.readUInt32LE(directory+46+5+42),30+5+9);
  assert.equal(archive.length, directory+2*(46+5)+22);
});
test('unsupported filenames, empty sets and repeated frame sizes are refused', () => {
  assert.throws(() => zip({'../icon.png':'content'}));
  assert.throws(() => zip({}));
  const single={size:16,png:Uint8Array.of(10)};
  assert.throws(() => ico([single, single]));
  assert.throws(() => ico([{...single,size:257}]));
});
