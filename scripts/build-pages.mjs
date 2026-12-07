import { spawnSync } from 'node:child_process';
const url = process.env.BLOG_BASE_URL;
if (!url || !/^https:\/\//.test(url)) throw new Error('BLOG_BASE_URL must be an HTTPS URL');
const result = spawnSync(process.execPath, ['scripts/hugo.mjs', '--minify', '--baseURL', url], { stdio: 'inherit' });
process.exit(result.status ?? 1);
