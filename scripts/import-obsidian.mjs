import { existsSync,readFileSync,readdirSync,realpathSync,mkdirSync,writeFileSync,copyFileSync,statSync } from 'node:fs';
import { resolve,relative,dirname,basename,extname,join,isAbsolute,sep } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const mediaExtensions=new Set(['.png','.jpg','.jpeg','.gif','.svg','.webp','.mp4','.webm','.ogv']);
const codeExtensions=new Set(['.py','.m','.mjs','.js','.cpp','.c','.h','.hpp','.xml','.urdf','.json','.yaml','.yml','.txt','.csv','.zip','.pdf']);
const inside=(root,path)=>path===root || path.startsWith(root+sep);
function indexVault(root){const files=[];function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(e.name.startsWith('.'))continue;const p=join(dir,e.name);if(e.isDirectory())walk(p);else if(e.isFile())files.push(p);}}walk(root);return files;}
function plainLabel(value){return value.replace(/[\[\]<>\r\n]/g,'');}

export function planImport({vault,note,slug,title,topic='软件与工具',kind='学习笔记',tools=[],code=[],contentRoot='content/posts'}){
  if(!/^[a-z0-9][a-z0-9-]*$/.test(slug??''))throw new Error('Use an explicit lowercase ASCII slug');
  const root=realpathSync(vault),source=realpathSync(resolve(root,note));
  if(!inside(root,source)||extname(source).toLowerCase()!=='.md')throw new Error('Note must be a Markdown file inside the vault');
  const output=resolve(contentRoot,slug),allowedOutput=resolve(contentRoot);
  if(!inside(allowedOutput,output))throw new Error('Invalid output path');
  if(existsSync(output))throw new Error('Destination already exists; existing posts are never overwritten');
  let text=readFileSync(source,'utf8').replace(/^\uFEFF/,'').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'');
  const firstHeading=text.match(/^#\s+(.+)$/m)?.[1];
  title=title||firstHeading||basename(source,'.md');
  if(firstHeading===title)text=text.replace(/^#\s+.+\r?\n/m,'');
  const files=indexVault(root),assets=new Map(),unresolved=[];
  function find(target){
    if(isAbsolute(target)||/^[a-z]+:/i.test(target)||target.split(/[\\/]/).includes('..'))return null;
    const candidates=[resolve(dirname(source),target),resolve(root,target)];
    for(const candidate of candidates)if(existsSync(candidate)&&statSync(candidate).isFile()){const actual=realpathSync(candidate);if(inside(root,actual))return actual;}
    const normalized=target.replaceAll('\\','/').toLowerCase();
    const matches=files.filter(f=>relative(root,f).replaceAll('\\','/').toLowerCase()===normalized||basename(f).toLowerCase()===basename(target).toLowerCase());
    return matches.length===1?realpathSync(matches[0]):null;
  }
  function addAsset(target){
    const file=find(target),extension=extname(target).toLowerCase();
    if(!file||!inside(root,file)||(!mediaExtensions.has(extension)&&!codeExtensions.has(extension))||statSync(file).size>25*1024*1024){unresolved.push({type:'attachment',target});return null;}
    if(assets.has(file))return assets.get(file).destination;
    const safeName=basename(file).replace(/[<>:"/\\|?*\x00-\x1f]/g,'-');
    const hash=createHash('sha256').update(relative(root,file)).digest('hex').slice(0,8);
    const destination=`${mediaExtensions.has(extension)?'assets':'code'}/${hash}-${safeName}`;
    assets.set(file,{source:file,destination});return destination;
  }
  const pieces=text.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/g);
  text=pieces.map((part,i)=>{
    if(i%2)return part;
    part=part.replace(/(!?)\[\[([^\]]+)\]\]/g,(_,embed,raw)=>{
      const [pathAndHeading,alias]=raw.split('|'),[target]=pathAndHeading.split('#');
      const label=plainLabel(alias||basename(target||pathAndHeading));
      if(!target){unresolved.push({type:'heading',target:raw});return label;}
      if(!extname(target)||extname(target).toLowerCase()==='.md'){unresolved.push({type:embed?'note-embed':'note-link',target:pathAndHeading});return label;}
      const asset=addAsset(target);if(!asset)return `（附件待整理：${label}）`;
      const extension=extname(target).toLowerCase();
      if(embed&&['.mp4','.webm','.ogv'].includes(extension))return `\n{{< media src=${JSON.stringify(asset)} type="video" alt=${JSON.stringify(label)} >}}\n`;
      return embed&&mediaExtensions.has(extension)?`![${label}](${encodeURI(asset)})`:`[${label}](${encodeURI(asset)})`;
    });
    part=part.replace(/(!?)\[([^\]]*)\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g, (original,embed,label,url)=>{
      if(/^(https?:|mailto:|#)/i.test(url))return original;
      const target=decodeURIComponent(url.split('#')[0]);
      if([...assets.values()].some(a=>a.destination===target))return original;
      if(extname(target).toLowerCase()==='.md'){unresolved.push({type:'note-link',target});return plainLabel(label);}
      const asset=addAsset(target);return asset?`${embed}[${label}](${encodeURI(asset)})`:plainLabel(label);
    });
    return part.replace(/^>\s*\[!([^\]]+)\][+-]?\s*(.*)$/gm,(_,type,label)=>`> **${plainLabel(label||type)}**`);
  }).join('');
  for(const file of code)addAsset(file);
  const metadata={title,date:new Date().toISOString(),slug,draft:true,description:'从 Obsidian 整理的课程与学习记录；代码和结果待校对。',categories:[topic],tags:tools,recordType:kind,sourceType:'Obsidian',media:[...new Set([...assets.values()].map(a=>{const x=extname(a.source).toLowerCase();return x==='.gif'?'GIF':['.mp4','.webm','.ogv'].includes(x)?'视频':mediaExtensions.has(x)?'图片':'代码';}))]};
  const front=Object.entries(metadata).map(([k,v])=>`${k}: ${JSON.stringify(v)}`).join('\n');
  const banner='> 整理中：本文从个人 Obsidian 笔记选择性导入，尚未完成公开版本校对；代码片段与运行结论仍需确认。\n\n';
  return {output,source,vault:root,metadata,assets:[...assets.values()],unresolved,markdown:`---\n${front}\n---\n\n${banner}${text.trim()}\n`};
}
export function writeImport(plan,{repoRoot=process.cwd()}={}){
  if(existsSync(plan.output))throw new Error('Destination already exists');
  // Hugo draft metadata hides rendered pages, but not source in a public repository.
  const bundle=relative(resolve(repoRoot),plan.output).split(sep).join('/');
  if(/^content\/posts\/[a-z0-9][a-z0-9-]*$/.test(bundle)){
    const ignore=resolve(repoRoot,'.gitignore'),rule=`/${bundle}/`;
    const existing=existsSync(ignore)?readFileSync(ignore,'utf8'):'';
    if(!existing.split(/\r?\n/).includes(rule))writeFileSync(ignore,`${existing}${existing&&!existing.endsWith('\n')?'\n':''}${rule}\n`);
  }
  mkdirSync(plan.output,{recursive:true});
  for(const asset of plan.assets){const target=resolve(plan.output,asset.destination);if(!inside(plan.output,target))throw new Error('Attachment escaped bundle');mkdirSync(dirname(target),{recursive:true});copyFileSync(asset.source,target);}
  writeFileSync(join(plan.output,'index.md'),plan.markdown);
  const reports=resolve('.tools/imports');mkdirSync(reports,{recursive:true});
  writeFileSync(join(reports,`${plan.metadata.slug}.json`),JSON.stringify({source:plan.source,assets:plan.assets,unresolved:plan.unresolved},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const options={tools:[],code:[]};let write=false;
    for(let i=2;i<process.argv.length;i++){const key=process.argv[i];if(key==='--write'){write=true;continue;}if(!['--vault','--note','--slug','--title','--topic','--kind','--tool','--code'].includes(key)||!process.argv[i+1])throw new Error(`Unknown or missing option: ${key}`);const v=process.argv[++i];if(key==='--tool')options.tools.push(v);else if(key==='--code')options.code.push(v);else options[key.slice(2)]=v;}
    if(!options.vault||!options.note||!options.slug)throw new Error('Required: --vault --note --slug. Default is dry run; add --write to create a draft.');
    const plan=planImport(options);if(write)writeImport(plan);
    console.log(JSON.stringify({mode:write?'draft-created':'dry-run',title:plan.metadata.title,draft:true,output:plan.output,attachments:plan.assets.length,unresolved:plan.unresolved.length,reviewReport:write?`.tools/imports/${options.slug}.json`:null},null,2));
  }catch(error){console.error(error.message);process.exitCode=1;}
}
