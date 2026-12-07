import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const version = '0.171.1';
const platform = process.platform === 'win32' ? 'windows' : process.platform;
const arch = process.arch === 'x64' ? 'amd64' : process.arch === 'arm64' ? 'arm64' : null;
if (!['windows', 'linux', 'darwin'].includes(platform) || !arch) throw new Error('Unsupported platform');
const extension = platform === 'windows' ? 'zip' : 'tar.gz';
const filename = `hugo_extended_${version}_${platform}-${arch}.${extension}`;
const origin = `https://github.com/gohugoio/hugo/releases/download/v${version}`;
const directory = resolve('.tools/hugo');
const archive = resolve('.tools', filename);
mkdirSync(directory, { recursive: true });
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed: HTTP ${response.status} (${url})`);
  return Buffer.from(await response.arrayBuffer());
}
const checksums = (await download(`${origin}/hugo_${version}_checksums.txt`)).toString('utf8');
const checksum = checksums.split(/\r?\n/).find(line => line.trim().endsWith(` ${filename}`))?.trim().split(/\s+/)[0];
if (!checksum) throw new Error('Missing official checksum');
const bytes = existsSync(archive) ? readFileSync(archive) : await download(`${origin}/${filename}`);
const actual = createHash('sha256').update(bytes).digest('hex');
if (actual !== checksum) throw new Error('Hugo archive checksum mismatch; remove the archive and retry');
writeFileSync(archive, bytes);
execFileSync('tar', ['-xf', archive, '-C', directory], { stdio: 'inherit' });
console.log(`Verified SHA-256; installed Hugo Extended ${version}`);
