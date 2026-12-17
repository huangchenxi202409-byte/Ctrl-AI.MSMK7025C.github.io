import {advance, beginLevel, launch, newGame} from './rules.js';
import {onMascotReady, render} from './art.js';

const el=id=>document.getElementById(id);
const ctx=el('board').getContext('2d');
const overlay=el('overlay');
const catchButton=el('catch');
const action=el('panel-action');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const bestKey='sushiro-sushi-catch-best';
const soundKey='sushiro-sushi-catch-sound';
const read=key=>{try{return localStorage.getItem(key);}catch{return null;}};
const write=(key,value)=>{try{localStorage.setItem(key,String(value));}catch{/* Storage is optional. */}};
let game=newGame();
let best=Math.max(0,Number(read(bestKey))||0);
let sound=read(soundKey)==='true';
let audio;
let screen='start';
let frame=null;
let previous=null;
let messageUntil=0;
let reaction='';

function stats(){
 el('level').textContent=String(game.level).padStart(2,'0');
 el('score').textContent=game.levelScore;
 el('goal').textContent=game.goal;
 el('time').firstChild.textContent=Math.ceil(game.time);
 const smoke=Math.ceil(game.smokeUntil-game.elapsed);
 el('hint').textContent=screen==='play'&&smoke>0?'煙霧散去倒數：'+smoke+' 秒':game.level>=4?'避開重碟和煙霧彈，再瞄準後排。':'等筷子對準想夾的壽司，再點一下。';
 catchButton.disabled=screen!=='play'||game.mode!=='aim';
 catchButton.textContent=game.mode==='return'&&screen==='play'?'回收中…':'夾壽司！';
}
function draw(){render(ctx,game,reaction,reduced.matches);}
function stop(){
 if(frame!==null) cancelAnimationFrame(frame);
 frame=null;
 previous=null;
}
function panel(page){
 stop();
 screen=page;
 overlay.hidden=false;
 const copy={
  start:['壽司郎小遊戲','海獺準備開餐！','看準筷子的方向再落筷。高分壽司在最後一排，夾到炸彈會扣 4 秒。','開始遊戲'],
  pause:['遊戲暫停','休息一下','倒數已暫停，準備好就繼續。','繼續遊戲'],
  passed:['目標達成','通關！','本關獲得 '+game.levelScore+' 分。'+(game.level===3?' 下一關會出現重碟和煙霧彈。':''),'下一關'],
  over:['本輪完結','時間到！','本關獲得 '+game.levelScore+'／'+game.goal+' 分。'+(el('feedback').textContent.startsWith('夾到炸彈')?' 炸彈扣了 4 秒。':''),'再玩一次'],
  lobby:['壽司郎小遊戲','遊戲大廳','選一款遊戲開始。','玩《壽司大捕撈！》']
 }[page];
 [el('panel-label').textContent,el('panel-title').textContent,el('panel-copy').textContent,action.textContent]=copy;
 const summary=page==='passed'||page==='over';
 const results=el('results');
 results.hidden=!summary;
 if(summary){
  const fields=[['累計總分',game.total],['歷史最高',best],['到達關卡',game.bestLevel],['抓到壽司',game.caught],['黃金壽司',game.gold]];
  results.innerHTML=fields.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
 }
 el('retry').hidden=page!=='passed';
 el('lobby').hidden=page==='lobby'||page==='pause';
 el('wasabi').hidden=page!=='lobby';
 stats();
 draw();
 if(page!=='start') el('panel-title').focus({preventScroll:true});
}

function show(text,tone='happy'){
 el('feedback').textContent=text;
 el('feedback').dataset.tone=tone==='plate'?'miss':tone;
 reaction=tone;
 messageUntil=game.elapsed+1.1;
}
function updateSound(){
 el('sound').textContent=sound?'音效開':'音效關';
 el('sound').setAttribute('aria-pressed',String(sound));
}
function unlock(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!sound||!Audio) return;
 try {
  audio ||= new Audio();
  if(audio.state==='suspended') audio.resume().catch(()=>{});
 } catch {/* Device audio support is optional. */}
}
function tone(frequency){
 if(!sound||audio?.state!=='running') return;
 const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 oscillator.frequency.setValueAtTime(frequency,now);
 oscillator.frequency.exponentialRampToValueAtTime(frequency*1.3,now+.12);
 gain.gain.setValueAtTime(.07,now);
 gain.gain.exponentialRampToValueAtTime(.001,now+.17);
 oscillator.connect(gain).connect(audio.destination);
 oscillator.start(now);oscillator.stop(now+.18);
}
function step(now){
 frame=null;
 if(screen!=='play'||document.hidden) return;
 const seconds=previous===null?0:(now-previous)/1000;
 previous=now;
 const events=advance(game,seconds);
 if(game.elapsed>=messageUntil&&reaction){
  reaction='';el('feedback').textContent='';
 }
 for(const event of events){
  if(event.kind==='grab'&&['giant','heavy'].includes(event.type)) show('好重呀！');
  if(event.kind==='miss') show('差一點！','miss');
  if(event.kind==='score'){
   if(game.total>best){
    best=game.total;write(bestKey,best);
   }
   if(event.type==='gold') show('太幸運了！ +200','gold');
   else if(event.type==='bomb') show('夾到炸彈！ −'+event.secondsLost+' 秒','miss');
   else if(event.type==='smoke') show('煙霧來了！ '+event.smokeSeconds+' 秒','miss');
   else if(event.type==='heavy') show('夾到重空碟！','plate');
   else if(event.type==='plate') show('白忙一場！','plate');
   else show('夾到了！ +'+event.points);
   tone(event.points?(event.type==='gold'?680:460):180);
  }
  if(event.kind==='passed'||event.kind==='over'){
   panel(event.kind);
   return;
  }
 }
 stats();draw();
 frame=requestAnimationFrame(step);
}
function play(reset=false){
 if(reset) game=newGame();
 screen='play';
 overlay.hidden=true;
 reaction='';el('feedback').textContent='';
 previous=null;
 stats();draw();
 if(!document.hidden) frame=requestAnimationFrame(step);
 catchButton.focus({preventScroll:true});
}
action.addEventListener('click',()=>{
 unlock();
 if(screen==='passed'){
  game.level++;
  beginLevel(game);
  play();
 } else play(screen!=='pause');
});
el('retry').addEventListener('click',()=>play(true));
el('lobby').addEventListener('click',()=>panel('lobby'));
catchButton.addEventListener('click',()=>{
 if(screen!=='play'||document.hidden) return;
 if(launch(game)){stats();draw();}
});
el('sound').addEventListener('click',()=>{
 sound=!sound;write(soundKey,sound);updateSound();unlock();
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&screen==='play') panel('pause');
});
window.addEventListener('pagehide',()=>{
 if(screen==='play') panel('pause');
});
window.addEventListener('resize',draw);
updateSound();
panel('start');
onMascotReady(draw);
