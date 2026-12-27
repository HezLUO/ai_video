import React from 'react';
import {AbsoluteFill, Composition, Html5Audio, Sequence, Series, registerRoot,
  staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/noto-sans-hk/700.css';
import {lesson} from './lesson.mjs';

const {rows, total, double, last} = lesson.plan();
const {count, step, seconds} = lesson;
const fps = 30;
const ink = '#091831', yellow = '#ffdc60', mint = '#60f3bb', white = '#f4f8ff';
const sum = rows[0].sum;
const titles = ['點樣快啲加？', '複製一份，再倒排', '點解每對都一樣？', '一共加咗幾次？', '只要其中一份'];
const ease = t => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
const pairFrame = i => i === 0 ? 0 : 40 + (i - 1) * 10;

function Cue({at, sound = 'pop'}) {
  return <Sequence from={at} durationInFrames={8} layout="none">
    <Html5Audio src={staticFile(sound + '.wav')}/>
  </Sequence>;
}

function Reveal({at = 0, children}) {
  const p = ease((useCurrentFrame() - at) / 12);
  return <div style={{opacity:p, transform:'translateY(' + (1-p)*45 + 'px)'}}>
    {at >= 0 && <Cue at={at}/>}{children}
  </div>;
}

function Card({value, color, width = 166}) {
  return <div style={{background:color, color:ink, width, borderRadius:19,
    lineHeight:'78px', fontSize:58, boxShadow:'0 5px 0 #0005'}}>{value}</div>;
}

function Expression() {
  return <div style={{fontSize:65, whiteSpace:'nowrap', color:yellow}}>
    {rows[0].left} ＋ {rows[1].left} ＋ ⋯ ＋ {last}
  </div>;
}

function Question() {
  const frame = useCurrentFrame();
  return <div style={{marginTop:145}}>
    <Reveal><Expression/></Reveal>
    <div style={{display:'grid', gridTemplateColumns:'repeat(5, 132px)',
      justifyContent:'center', gap:26, margin:'95px auto'}}>
      {rows.map(({left}, i) => <div key={left} style={{
        transform:'scale(' + ease((frame-15-i*4)/9) + ')'}}>
        <Card value={left} color={yellow} width={132}/>
      </div>)}
    </div>
    <Reveal at={60}>每次加 {step}，共有 {count} 項</Reveal>
    <div style={{color:mint, fontSize:84}}><Reveal at={78}>總和係幾多？</Reveal></div>
  </div>;
}

function Pairs({compare}) {
  const f = useCurrentFrame();
  const reverseAt = 52;
  const copy = compare ? 1 : ease(f/26);
  const reverse = compare ? 1 : ease((f-reverseAt)/44);
  return <>
    {!compare && <><Cue at={0}/><Cue at={reverseAt}/></>}
    <div style={{display:'flex', justifyContent:'center', gap:120, fontSize:51, margin:'24px 0 16px'}}>
      <span style={{color:yellow, width:166}}>{compare ? '↓ ＋' + step : '原式'}</span>
      <span style={{color:mint, width:166, opacity:copy}}>{compare ? '↓ −' + step : f < reverseAt ? '副本' : '倒排'}</span>
      {compare && <span style={{width:166}}>每對</span>}
    </div>
    {rows.map(({left, right}, i) => {
      const at = pairFrame(i);
      const flip = ease((reverse*1.5 - i*0.05));
      const show = ease((f-at)/8);
      return <div key={left} style={{display:'flex', height:87, alignItems:'center',
        justifyContent:'center', gap:34, fontSize:52}}>
        <Card value={left} color={yellow}/>
        <span style={{opacity:compare ? 1 : 0}}>＋</span>
        <div style={{opacity:copy, transform:'translateX(' + (copy-1)*286 +
          'px) scaleY(' + Math.abs(1-2*flip) + ')'}}>
          <Card value={flip < 0.5 ? left : right} color={mint}/>
        </div>
        {compare && <><Cue at={at} sound="tap"/>
          <span style={{opacity:show}}>＝</span>
          <div style={{transform:'scale(' + show + ')'}}><Card value={sum} color={white}/></div>
        </>}
      </div>;
    })}
    <div style={{fontSize:48, marginTop:22}}>
      {compare ? '一邊加 ' + step + '，另一邊減 ' + step + '，和不變' :
        f < reverseAt ? '同一條算式' : '次序反轉，總和不變'}
    </div>
  </>;
}

function Result({halve}) {
  const frame = useCurrentFrame();
  // Keep the working in place when switching from two copies to one.
  const revealAt = at => halve ? -12 : at;
  const answerAt = halve ? 36 : 75;
  return <div style={{marginTop:100}}>
    <Reveal at={revealAt(0)}><Expression/></Reveal>
    <div style={{margin:'75px auto', fontSize:70}}>
      <span style={{color:yellow}}>原式</span> ＋ <span style={{color:mint}}>倒排</span>
      <div style={{fontSize:54, marginTop:22}}>兩份相同的總和</div>
    </div>
    <Reveal at={revealAt(30)}>{count} 對，每對都是 {sum}</Reveal>
    <div style={{fontSize:85, marginTop:25}}><Reveal at={revealAt(48)}>{count} × {sum} ＝ {double}</Reveal></div>
    <div style={{background:halve ? mint : yellow, color:ink, borderRadius:36,
      margin:'70px 30px', padding:'35px 0', fontSize:halve ? 78 : 62, opacity:ease((frame-answerAt)/12)}}>
      <Cue at={answerAt}/>{halve ? double + ' ÷ 2 ＝ ' + total : '原式計了兩次！'}
    </div>
  </div>;
}

function Scene({index = 0}) {
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 25%, #19345a, #071329 75%)',
    color:white, textAlign:'center', font:'700 60px "Noto Sans HK", sans-serif',
    fontVariantNumeric:'tabular-nums', padding:'208px 152px 0 72px'}}>
    <div style={{display:'flex', alignItems:'center', gap:15, fontSize:35, color:mint}}>
      S1　等差數列求和
      {titles.map((title,i) => <div key={title} style={{flex:1, height:10,
        background:i<=index ? mint : '#ffffff30', borderRadius:8}}/>)}
      0{index+1}
    </div>
    <div style={{fontSize:82, marginTop:30}}>{titles[index]}</div>
    <div>{index===0 ? <Question/> : index<3 ? <Pairs compare={index===2}/> : <Result halve={index===4}/>}</div>
  </AbsoluteFill>;
}

function Reel() {
  return <Series>{seconds.map((s,i) => <Series.Sequence key={i} durationInFrames={s*fps}>
    <Scene index={i}/>
  </Series.Sequence>)}</Series>;
}

registerRoot(() => <>
  <Composition id="Sum" component={Reel} width={1080} height={1920} fps={fps}
    durationInFrames={seconds.reduce((a,b) => a+b)*fps}/>
  {seconds.map((s,index) => <Composition key={index} id={'Step'+(index+1)}
    component={Scene} defaultProps={{index}} width={1080} height={1920} fps={fps}
    durationInFrames={s*fps}/>)}
</>);
