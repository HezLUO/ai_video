// Throwaway silent GIF study. Run with node examples/square-reveal-prototype.cjs.
const {chromium}=require('playwright-core')
const {execFileSync}=require('node:child_process')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 await page.goto('file://'+__dirname+'/square-prototype.html')
 const frames=await page.evaluate(async()=>{
 const result=[], red='#ff6969', blue='#51deff', yellow='#ffe322'
 const canvas=document.createElement('canvas')
 canvas.width=540;canvas.height=960
 const ctx=canvas.getContext('2d')
 const text=(s,y,c='white',size=24)=>`<text x="180" y="${y}" text-anchor="middle" font-family="PingFang SC,sans-serif" font-weight="700" fill="${c}" font-size="${size}">${s}</text>`
 const puzzle=(b,y)=>`<g transform="translate(24 ${y}) scale(24)">`+shapes.map((p,i)=>`<polygon transform="translate(${positions[b][i].join(' ')})" points="${p}" fill="${[red,blue,'#a58aff','#4fdb91'][i]}" stroke="#090909" stroke-width=".06"/>`).join('')+(b?'<rect x="10" y="3" width="1" height="1" stroke="#ffe322" stroke-width=".15"/>':'')+'</g>'
 const edge=(y,b,h=0)=>`<path d="M24 ${y+120} L${b?144:216} ${y+(b?72-h:48+h)} L336 ${y}" fill="none" stroke="${b?blue:red}" stroke-width="3.2" stroke-linejoin="round"/>`
 async function frame(body,repeat){
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 360 640"><rect width="360" height="640" fill="#090909"/>'+body+'</svg>')
 await img.decode();ctx.drawImage(img,0,0)
 result.push([canvas.toDataURL().split(',')[1],repeat])
 }
 const pair=text('原来',120,red,20)+puzzle(0,135)+text('重拼后',345,blue,20)+puzzle(1,360)
 await frame(text('同样四块，怎么多了个洞？',61)+pair+text('看右下角的黄框',553,yellow),32)
 await frame(text('盯住两条斜边',61)+pair+edge(135,0)+edge(360,1)+text('红线是原来的边',545,red)+text('蓝线是重拼后的边',582,blue),33)
 const legend=text('原来的边',135,red,19)+text('重拼后的边',499,blue,19)
 for(let i=0;i<=20;i++){
 const t=i/20
 await frame(text('把两端对齐',61)+legend+edge(135+115*t,0)+edge(360-110*t,1)+text('看起来几乎重合',560),i===20?16:1)
 }
 for(let i=0;i<=20;i++){
 const h=i*2.4
 const overlay=`<polygon points="24,370 144,${322-h} 336,250 216,${298+h}" fill="${yellow}"/>`+edge(250,0,h)+edge(250,1,h)
 await frame(text('放大两条线之间的缝',61)+overlay+text('蓝线向外鼓',172,blue)+text('红线向内凹',443,red)+text('两段斜边的陡度不同',538)+text('弯折已夸张显示',581,'#c7c7c7',17),i===20?33:1)
 if(i===20){
 await frame(text('多出的面积藏在这里',61)+overlay+text('黄色部分的面积正好是一格',165,yellow)+text('外框多了一格',464)+text('四块拼图的面积没变',510)+text('所以空出一格',562,yellow,29)+text('弯折已夸张显示',605,'#c7c7c7',16),46)
 }
 }
 return result
 })
 const input=Buffer.concat(frames.flatMap(([data,n])=>Array(n).fill(Buffer.from(data,'base64'))))
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','10','-f','image2pipe','-vcodec','png','-i','-','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none','-loop','0',__dirname+'/square-reveal.gif'],{input})
 }finally{await browser.close()}
})()
