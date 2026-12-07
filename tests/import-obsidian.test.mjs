import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync,writeFileSync,readFileSync,existsSync,mkdtempSync } from 'node:fs';
import { resolve,join } from 'node:path';
import { planImport,writeImport } from '../scripts/import-obsidian.mjs';
function fixture(){mkdirSync('.tools/test-imports',{recursive:true});const root=mkdtempSync(resolve('.tools/test-imports/case-')),vault=join(root,'vault');mkdirSync(vault);return {root,vault,contentRoot:join(root,'posts')};}
test('dry run preserves source, strips metadata, creates a draft and copies media only on write',()=>{
  const options=fixture();writeFileSync(join(options.vault,'note.md'),'---\ndraft: false\nsecret: private\n---\n# 笔记\n![[图.gif]]\n> [!info] 提示\n[[未导入笔记|下一课]]\n```text\n[[keep-code]]\n```');writeFileSync(join(options.vault,'图.gif'),'GIF89a');
  const before=readFileSync(join(options.vault,'note.md'),'utf8');const plan=planImport({...options,note:'note.md',slug:'note'});
  assert.equal(existsSync(plan.output),false);assert.ok(plan.markdown.includes('draft: true'));assert.ok(!plan.markdown.includes('secret: private'));assert.ok(plan.markdown.includes('**提示**'));assert.ok(plan.markdown.includes('[[keep-code]]'));assert.equal(plan.assets.length,1);assert.equal(plan.unresolved.length,1);
  writeImport(plan);assert.ok(existsSync(join(plan.output,plan.assets[0].destination)));assert.equal(readFileSync(join(options.vault,'note.md'),'utf8'),before);assert.throws(()=>writeImport(plan),/already exists/);
});
test('ambiguous attachment names and parent traversal are reported instead of guessed',()=>{
 const options=fixture();for(const folder of ['a','b']){mkdirSync(join(options.vault,folder));writeFileSync(join(options.vault,folder,'image.png'),'image');}writeFileSync(join(options.vault,'note.md'),'# Note\n![[image.png]]\n![[../outside.png]]');
 const plan=planImport({...options,note:'note.md',slug:'note'});assert.equal(plan.assets.length,0);assert.equal(plan.unresolved.length,2);assert.ok(!plan.markdown.includes('../outside'));assert.throws(()=>planImport({...options,note:'note.md',slug:'../escape'}),/slug/);
});
test('relative Markdown images, video embeds and explicitly selected code retain usable bundle links',()=>{
 const options=fixture();writeFileSync(join(options.vault,'note.md'),'# Note\n![picture](image.png)\n![[clip.mp4]]');writeFileSync(join(options.vault,'image.png'),'png');writeFileSync(join(options.vault,'clip.mp4'),'mp4');writeFileSync(join(options.vault,'run.py'),'print(1)');
 const plan=planImport({...options,note:'note.md',slug:'note',code:['run.py']});assert.equal(plan.assets.length,3);assert.ok(plan.markdown.includes('type="video"'));assert.ok(plan.assets.some(a=>a.destination.startsWith('code/')));assert.equal(plan.unresolved.length,0);
});

test('imported public-site drafts are excluded from source upload while existing ignore rules survive',()=>{
 const options=fixture();writeFileSync(join(options.vault,'note.md'),'# 待校对');
 writeFileSync(join(options.root,'.gitignore'),'public/\n');
 const plan=planImport({...options,contentRoot:join(options.root,'content/posts'),note:'note.md',slug:'private-note'});
 writeImport(plan,{repoRoot:options.root});
 assert.equal(readFileSync(join(options.root,'.gitignore'),'utf8'),'public/\n/content/posts/private-note/\n');
 assert.ok(existsSync(join(plan.output,'index.md')));
 assert.ok(plan.markdown.includes('draft: true'));
});
