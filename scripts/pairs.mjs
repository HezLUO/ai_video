import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, renameSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';

import '../examples/pairs/lesson.js';

const selected=process.argv[2];
if (selected && !/^[1-5]$/.test(selected)) throw Error('Expected scene 1–5');
const {cues, seconds}=lesson.plan();
const scenes=seconds.map((_,i)=>i).filter(i=>!selected || i===Number(selected)-1);
const duration=scenes.reduce((sum,i)=>sum+seconds[i],0);
const output='renders/pairs'+(selected?'-'+selected:'')+'.mp4';
mkdirSync('renders',{recursive:true});

const rate=48000;
const audio=Buffer.alloc(rate*duration*2);

// Original short impact sounds. Each starts on the corresponding animation cue.
function pop(time,hz) {
  const start=Math.round(time*rate);
  for(let i=0;i<rate*.16;i++) {
    const t=i/rate;
    const wave=Math.sin(2*Math.PI*hz*t*(1-1.8*t));
    audio.writeInt16LE(Math.round(16000*wave*Math.exp(-34*t)),2*(start+i));
  }
}
let offset=0;
for(const i of scenes) {
  for(const time of cues[i]) pop(offset+time,i===4?740:i===2?520:320);
  offset+=seconds[i];
}

const browser=await chromium.launch({channel:'chrome'});
const tmp=mkdtempSync('renders/.pairs-');
try {
  writeFileSync(tmp+'/sound.raw',audio);
  const page=await browser.newPage();
  await page.goto(new URL('../examples/pairs/index.html',import.meta.url).href);
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  const movie=tmp+'/movie.mp4';
  const encoder=spawn('ffmpeg',['-v','error','-f','image2pipe','-framerate','30',
    '-c:v','mjpeg','-i','pipe:0','-f','s16le','-ar',String(rate),'-ac','1','-i',tmp+'/sound.raw',
    '-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',
    '-c:a','aac','-movflags','+faststart',movie],{stdio:['pipe','ignore','inherit']});
  const done=once(encoder,'close');
  try {
    for(const scene of scenes) {
      for(let frame=0;frame<seconds[scene]*30;frame++) {
        const jpeg=await page.evaluate(([i,t])=>{
          draw(i,t);
          return canvas.toDataURL('image/jpeg',.97).split(',')[1];
        },[scene,frame/30]);
        if(!encoder.stdin.write(Buffer.from(jpeg,'base64'))) await once(encoder.stdin,'drain');
      }
    }
  } finally {
    encoder.stdin.end();
    if((await done)[0]!==0) throw Error('Encoding failed');
  }
  execFileSync(process.execPath,['scripts/video.mjs',movie],{stdio:'inherit'});
  renameSync(movie,output);
  console.log(output,duration,'seconds');
} finally {
  await browser.close();
  rmSync(tmp,{recursive:true,force:true});
}
