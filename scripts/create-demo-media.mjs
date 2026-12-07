// Generates original code-native teaching graphics for the media-format guide.
// Optional authoring helper; generated media are committed, CI needs no ffmpeg.
import { mkdirSync,writeFileSync,existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const encoder = process.env.FFMPEG_PATH ?? '.tools/media/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
if (!existsSync(encoder)) throw new Error('Set FFMPEG_PATH to an installed ffmpeg executable');
const width=480,height=260,frames=48,dir='.tools/media-frames',out='content/posts/media-guide';
mkdirSync(dir,{recursive:true});
for(let frame=0;frame<frames;frame++){
 const pixels=Buffer.alloc(width*height*3);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const color=x%25===0||y%25===0?[229,226,217]:[249,247,241];for(let k=0;k<3;k++)pixels[(y*width+x)*3+k]=color[k];}
 function dot(x,y,r,color){for(let yy=Math.max(0,Math.floor(y-r));yy<=Math.min(height-1,y+r);yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<=Math.min(width-1,x+r);xx++){if((xx-x)**2+(yy-y)**2<=r*r)for(let k=0;k<3;k++)pixels[(yy*width+xx)*3+k]=color[k];}}
 function line(a,b,r,color){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let i=0;i<=n;i++)dot(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r,color);}
 const q=.7+.4*Math.sin(frame/frames*2*Math.PI),b=.8+.5*Math.cos(frame/frames*2*Math.PI);
 const origin=[150,210],joint=[150+110*Math.cos(q),210-110*Math.sin(q)],end=[joint[0]+100*Math.cos(q+b),joint[1]-100*Math.sin(q+b)];
 line([90,220],[390,220],1,[169,169,155]);line(origin,joint,6,[104,108,104]);line(joint,end,6,[157,160,150]);for(const p of [origin,joint,end])dot(...p,8,[233,81,21]);
 writeFileSync(`${dir}/frame${String(frame).padStart(3,'0')}.ppm`,Buffer.concat([Buffer.from(`P6\n${width} ${height}\n255\n`),pixels]));
}
function encode(args){const r=spawnSync(encoder,['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});if(r.status!==0)throw new Error('Media encoding failed');}
encode(['-i',`${dir}/frame000.ppm`,'-frames:v','1',`${out}/cover.png`]);
encode(['-framerate','12','-i',`${dir}/frame%03d.ppm`,'-vf','split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse','-loop','0',`${out}/motion.gif`]);
encode(['-framerate','12','-i',`${dir}/frame%03d.ppm`,'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',`${out}/motion.mp4`]);
console.log('Generated original PNG, animated GIF and 4-second MP4 teaching media.');
