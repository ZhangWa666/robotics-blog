// A minimal, deterministic ZIP writer (stored entries, UTF-8 names, CRC-32).
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const paths = [
  ['experiments/robotics-lab/math.mjs', 'experiments/robotics-lab/math.mjs'],
  ['experiments/robotics-lab/run.mjs', 'experiments/robotics-lab/run.mjs'],
  ['experiments/robotics-lab/LICENSE', 'LICENSE'],
  ['experiments/robotics-lab/README.md', 'README.md'],
  ['tests/robotics.test.mjs', 'tests/robotics.test.mjs']
];
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
const chunks = [], central = [];
let offset = 0;
for (const [source, name] of paths) {
  const data = readFileSync(source), filename = Buffer.from(name), crc = crc32(data);
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50); header.writeUInt16LE(20, 4); header.writeUInt16LE(0x800, 6);
  header.writeUInt16LE(0x5821, 12); header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(data.length, 18); header.writeUInt32LE(data.length, 22); header.writeUInt16LE(filename.length, 26);
  chunks.push(header, filename, data);
  const entry = Buffer.alloc(46);
  entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(20, 4); entry.writeUInt16LE(20, 6);
  entry.writeUInt16LE(0x800, 8); entry.writeUInt16LE(0x5821, 14); entry.writeUInt32LE(crc, 16);
  entry.writeUInt32LE(data.length, 20); entry.writeUInt32LE(data.length, 24); entry.writeUInt16LE(filename.length, 28);
  entry.writeUInt32LE(offset, 42);
  central.push(entry, filename); offset += header.length + filename.length + data.length;
}
const directory = Buffer.concat(central), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50); end.writeUInt16LE(paths.length, 8); end.writeUInt16LE(paths.length, 10);
end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
mkdirSync('static/downloads', { recursive: true });

writeFileSync('static/downloads/robotics-examples.zip', Buffer.concat([...chunks, directory, end]));
console.log('Packaged standalone experiment sources, tests, README and license.');
