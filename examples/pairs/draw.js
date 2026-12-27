const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d', {alpha:false});
c.scale(3,3);
const ink='#182343', paper='#fff7e4', red='#ff724e', mint='#54e0c0', yellow='#ffe053';
const {rows,total,double,seconds,cues} = lesson.plan();
const n=rows.length, pair=rows[0].sum;
const question=rows[0].left+' + '+rows[1].left+' + … + '+rows.at(-1).left;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>1-(1-clamp(x))**3;
function rect(x,y,w,h,r,color,stroke=0) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  c.fillStyle=color;
  c.fill();
  if(stroke) {
    c.strokeStyle=ink;
    c.lineWidth=stroke;
    c.stroke();
  }
}
function text(s,x,y,size,color=ink,max=280) {
  c.fillStyle=color;
  c.font='900 '+size+'px Arial,"PingFang HK",sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillText(s,x,y+size*.04,max);
}
function card(x,y,value,color,w=64,h=26,size=20,angle=0) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  rect(2-w/2,3-h/2,w,h,5,ink);
  rect(-w/2,-h/2,w,h,5,color,1.6);
  text(value,0,0,size,ink,w-5);
  c.restore();
}
function seal(x,y,t,value) {
  c.save();
  c.translate(x,y);
  c.rotate(-.13+.05*Math.sin(t*4));
  c.beginPath();
  for(let i=0;i<40;i++) {
    const a=i*Math.PI/20, r=i%2?70:79;
    c.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  c.closePath();
  c.fillStyle=yellow;
  c.fill();
  c.lineWidth=3;
  c.strokeStyle=ink;
  c.stroke();
  text(value,0,0,74,ink,120);
  c.restore();
}
function draw(scene,t) {
  rect(0,0,360,640,0,paper);
  for(let x=0;x<360;x+=16)
    for(let y=0;y<640;y+=16) rect(x,y,1.5,1.5,0,'#dfd7c4');
  for(let i=0;i<5;i++) rect(36+i*53,77,48,4,2,i<=scene?ink:'#ded8c9');
  text('S1   /   等差數列求和',110,101,14);
  text('0'+(scene+1)+'   /   05',263,101,13);
  const titles=['猜猜總和！','多抄一份，倒轉排','為何每對都一樣？','兩份合起來','只求原來的一份'];
  text(titles[scene],166,136,scene===0?39:29);
  if(scene===0) {
    text(question,166,207,31);
    for(let i=0;i<3;i++) {
      const offset=32*(1-ease((t-cues[0][i])/.55));
      card(75+i*90,290+offset+4*Math.sin(t*3+i),rows[[0,1,n-1][i]].left,
        mint,77,96,48,(i-1)*.16);
    }
    seal(166,419,t,'?');
    text('一共 '+n+' 項，每次加 '+lesson.step,166,520,21);
  } else if(scene<4) {
    const reveal=scene===1?ease((t-cues[1][0])/.75):1;
    const flip=scene===1?clamp((t-cues[1][1])/(cues[1][2]-cues[1][1])):1;
    const shown=scene===2?cues[2].filter(time=>time<=t).length:n;
    const left=76+86*(1-reveal);
    const y=i=>328+(i-(n-1)/2)*31;
    text('原來',left,165,14);
    if(reveal===1) text(flip===1?'倒序':'副本',166,165,14);
    if(scene>1) text('每對',256,165,14);
    rows.forEach(({left:value,sum},i)=>{
      card(left,y(i),value,mint);
      if(scene>=3 || (scene===2 && i<shown)) {
        text('+',121,y(i),20);
        text('=',211,y(i),20);
        card(256,y(i),sum,yellow);
      }
    });
    if(reveal>0) rows.forEach(({left:value},i)=>{
      const arc=Math.sin(flip*Math.PI);
      const x=162+4*reveal+arc*(i*19-26);
      c.globalAlpha=reveal;
      card(x,y(i)+(y(n-1-i)-y(i))*flip,value,red,64-48*arc,26,20,arc*.05);
      c.globalAlpha=1;
    });
    if(scene===1) text('次序變了，總和不變',166,514,21);
    if(scene===2) {
      text('左邊 +'+lesson.step+'，右邊 −'+lesson.step,166,500,20);
      text('一加一減，和仍是 '+pair,166,524,19);
    }
    if(scene===3) text(n+' 對 × '+pair+' = '+double,166,515,27);
  } else {
    text('兩份共 '+double,166,201,25);
    const split=ease(t/.85);
    card(105-6*split,259,'原來',mint,115,56,24,-.06*split);
    card(224+6*split,259,'副本',red,115,56,24,.06*split);
    text(double+' ÷ 2 =',166,319,32);
    if(t>=cues[4][1]) seal(166,418+25*(1-ease((t-cues[4][1])/.35)),t,total);
    if(t>=1.8) text(question+' = '+total,166,514,23);
  }
}
let elapsed=0, start;
function preview(now) {
  if(start===undefined) return;
  let time=(elapsed+(now-start)/1000)%seconds.reduce((a,b)=>a+b);
  let i=0;
  while(time>=seconds[i]) time-=seconds[i++];
  draw(i,time);
  requestAnimationFrame(preview);
}
draw(0,0);
canvas.onclick=()=>{
  if(start===undefined) {
    start=performance.now();
    requestAnimationFrame(preview);
  } else {
    elapsed+=(performance.now()-start)/1000;
    start=undefined;
  }
};
