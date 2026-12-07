import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(process.argv[2] ?? 'public');
assert.ok(existsSync(join(root, 'index.html')), 'Build the site first');
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) walk(file); else files.push(file);
  }
}
walk(root);
const homepage = readFileSync(join(root, 'index.html'), 'utf8');
const canonical = homepage.match(/<link[^>]+rel=["']?canonical["']?[^>]+href=["']?([^"'\s>]+)/)?.[1];
assert.ok(canonical, 'Homepage has canonical URL');
const siteURL = new URL(canonical);
const basePath = siteURL.pathname.replace(/\/$/, '');
const errors = [];
let checked = 0;
for (const file of files.filter(f => f.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  assert.ok(!html.includes('草稿 · 整理中'), 'Draft headers must be excluded');
  assert.ok(!html.includes('实验室') && !html.includes('playground.mjs'), 'Retired lab removed');
  for (const match of html.matchAll(/(?:href|src|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    const raw = match[1] ?? match[2] ?? match[3];
    if (!raw || /^(#|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    let url;
    try {
      const relative = file.slice(root.length).replaceAll('\\', '/');
      url = new URL(raw.replaceAll('&amp;', '&'), siteURL.origin + basePath + relative);
    } catch { errors.push(`${file}: invalid URL ${raw}`); continue; }
    if (url.origin !== siteURL.origin) continue;
    if (basePath && !(url.pathname === basePath || url.pathname.startsWith(basePath + '/'))) {
      errors.push(`Link escaped project base path: ${raw}`); continue;
    }
    const relative = decodeURIComponent(url.pathname.slice(basePath.length));
    const target = resolve(root, '.' + relative);
    if (!(target === root || target.startsWith(root + (process.platform === 'win32' ? '\\' : '/')))) {
      errors.push(`Link escaped output: ${raw}`); continue;
    }
    if (!existsSync(target) || (statSync(target).isDirectory() && !existsSync(join(target, 'index.html')))) errors.push(`${file}: ${raw}`);
    checked++;
  }
}
const search = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
for (const slug of ['coordinate-transforms', 'frame-inverse-bug', 'scalar-kalman', 'planar-arm', 'depth-backprojection', 'lab-retrospective','stewart-leg-lengths','media-guide']) {
  assert.ok(existsSync(join(root, 'posts', slug, 'index.html')), `Missing article: ${slug}`);
  assert.ok(search.some(p => p.permalink.includes(`/posts/${slug}/`)), `Missing search entry: ${slug}`);
}
assert.ok(homepage.includes('娃仔'), 'Owner identity configured');
assert.ok(['机械臂','Stewart 平台','具身智能','机器视觉','机器学习','规划与避障','控制算法','软件与工具'].every(term => homepage.includes(term)), 'Eight directions visible');
assert.ok(!existsSync(join(root,'lab/index.html')), 'Lab page removed');
for(const folder of readdirSync('content/posts',{withFileTypes:true}).filter(e=>e.isDirectory())){
  const index=join('content/posts',folder.name,'index.md');if(!existsSync(index))continue;
  const markdown=readFileSync(index,'utf8');if(!/^draft:\s*true\s*$/m.test(markdown))continue;
  const slug=markdown.match(/^slug:\s*["']?([a-z0-9-]+)/m)?.[1]??folder.name;
  assert.ok(!existsSync(join(root,'posts',slug,'index.html')),`Draft rendered: ${slug}`);
  assert.ok(!search.some(p=>p.permalink.includes(`/posts/${slug}/`)),`Draft indexed: ${slug}`);
}
const mediaPage=readFileSync(join(root,'posts/media-guide/index.html'),'utf8');
assert.ok(mediaPage.includes('<video') && mediaPage.includes('motion.gif') && mediaPage.includes('controls'), 'Image/GIF/video presentation');
assert.ok(mediaPage.includes('learning-record.mjs') && mediaPage.includes('download'), 'Downloadable source file');
const mathPage = readFileSync(join(root, 'posts/coordinate-transforms/index.html'), 'utf8');
assert.ok(mathPage.includes('tex-chtml.js') && mathPage.includes('begin{bmatrix}'), 'Math loader and matrix markup');
assert.ok(mathPage.includes('\\(T_{WB}\\)'), 'Inline math delimiters preserved');
assert.ok(/href=["']?[^\s>"']*downloads\/robotics-examples.zip/.test(mathPage), 'Source download is a real link');
assert.ok(!mathPage.includes('### 运行实验'), 'Shared run instructions rendered as HTML');
if (errors.length) throw new Error(`Broken local links (${errors.length}):\n${errors.join('\n')}`);
console.log(`Validated ${files.filter(f => f.endsWith('.html')).length} HTML pages, ${checked} local links, eight topics, media, source attachments, math and Obsidian draft isolation.`);
