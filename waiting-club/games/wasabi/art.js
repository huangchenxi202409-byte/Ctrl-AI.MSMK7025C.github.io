import {beltOffset, belts, board, foods, settings, tip} from './rules.js';

const ink='#523B2E';
let padX=0; // 畫面比遊戲區寬時，兩邊多出的寬度（遊戲單位）
const otter=new Image();
otter.src='./assets/otter.png';

function oval(ctx,x,y,rx,ry,fill,stroke) {
 ctx.beginPath();
 ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 ctx.fillStyle=fill;
 ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
function line(ctx,coords,color,width) {
 ctx.beginPath();
 ctx.moveTo(...coords[0]);
 for(const point of coords.slice(1)) ctx.lineTo(...point);
 ctx.strokeStyle=color;
 ctx.lineWidth=width;
 ctx.stroke();
}
function box(ctx,x,y,w,h,r,fill,stroke) {
 ctx.beginPath();
 ctx.roundRect(x,y,w,h,r);
 ctx.fillStyle=fill;
 ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
function star(ctx,x,y,size,color) {
 ctx.beginPath();
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4-Math.PI/2;
  const radius=i%2?size*.32:size;
  const point=[x+Math.cos(angle)*radius,y+Math.sin(angle)*radius];
  if(!i) ctx.moveTo(...point);
  else ctx.lineTo(...point);
 }
 ctx.closePath();
 ctx.fillStyle=color;
 ctx.fill();
}
function sushi(ctx,type,x,y,elapsed,label=true) {
 const food=foods[type],r=food.radius;
 ctx.save();
 ctx.translate(x,y);
 ctx.lineWidth=1.6;
 oval(ctx,0,r*.48,r*1.03,r*.48,'#95634535');
 if(type==='bomb'){
  line(ctx,[[4,-10],[8,-18],[13,-19]],'#9A612E',2.8);
  star(ctx,14,-19,4,'#FFC347');
  oval(ctx,0,-1,r*.75,r*.73,food.color,ink);
  oval(ctx,-5,-6,3,4,'#847481');
 } else if(type==='smoke'){
  box(ctx,-7,-17,14,7,3,'#C2B2CE',ink);
  box(ctx,-10,-12,20,24,6,food.color,ink);
  line(ctx,[[-6,2],[-2,-1],[2,1],[6,-2]],'#F1E7F3',2.5);
 } else if(type==='heavy'){
  for(const height of [6,1,-4]) oval(ctx,0,height,r,r*.39,food.color,ink);
  oval(ctx,0,-5,r*.76,r*.24,'#BFC7D0','#515A66');
 } else if(type==='plate'){
  oval(ctx,0,0,r,r*.57,food.color,ink);
  oval(ctx,0,-1,r*.74,r*.37,'#E6E9E8','#687C86');
  line(ctx,[[-9,0],[-2,3],[8,1]],'#A5B5BC',1.4);
 } else {
  box(ctx,-r*.86,-r*.15,r*1.72,r*.86,r*.27,'#FFF8E7',ink);
  line(ctx,[[-r*.47,r*.36],[-r*.25,r*.40]],'#DBC09F',1.4);
  line(ctx,[[r*.23,r*.42],[r*.44,r*.34]],'#DBC09F',1.4);
  box(ctx,-r,-r*.68,r*2,r*.93,r*.36,food.color,ink);
  if(type==='shrimp') {
   for(const offset of [-.60,-.18,.22]) line(ctx,[[r*offset,-r*.56],[r*(offset+.18),0]],'#FFF0DE',2.5);
   ctx.beginPath();
   ctx.moveTo(r*.75,-r*.5);ctx.lineTo(r*1.13,-r*.69);ctx.lineTo(r*1.02,-r*.16);ctx.closePath();
   ctx.fillStyle='#E88273';ctx.fill();
  } else if(type==='tuna') {
   line(ctx,[[-r*.68,-r*.23],[-r*.25,-r*.37],[r*.57,-r*.4]],'#F3A0A2',1.8);
  } else if(type==='gold') {
   line(ctx,[[-r*.72,-r*.34],[0,-r*.54],[r*.57,-r*.37]],'#FFF2B4',2.2);
   star(ctx,r*.72,-r*.78,4+Math.sin(elapsed*7)*2,'#FFF2B4');
   star(ctx,-r*.7,-r*.68,4,'#FFE475');
  } else {
   for(const offset of [-.57,-.1,.38]) line(ctx,[[r*offset,-r*.55],[r*(offset+.23),r*.08]],'#FFD0AE',type==='giant'?3:2);
  }
 }
 if(label){
  const text=food.smokeSeconds?'煙霧':type==='heavy'?'重碟':food.secondsLost?'−'+food.secondsLost+' 秒':String(food.points);
  box(ctx,-14,r*.72,28,12,5,type==='gold'?'#FDE58C':type==='bomb'?'#F8C6B4':type==='smoke'?'#E8DCEE':type==='heavy'?'#DEE3EB':'#FFF1D7');
  ctx.fillStyle=ink;
  ctx.font='bold 9px system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,0,r*.72+6.4);
 }
 ctx.restore();
}

function drawTable(ctx,game){
 const gradient=ctx.createLinearGradient(0,0,0,board.height);
 gradient.addColorStop(0,'#F9D8A7');gradient.addColorStop(1,'#EAB985');
 ctx.fillStyle=gradient;ctx.fillRect(-padX,0,board.width+padX*2,board.height);
 const stage=settings(game.level);
 for(let row=0;row<belts.rows;row++){
  const y=belts.firstY-18+row*belts.spacing;
  ctx.save();
  ctx.translate(beltOffset(stage,row,game.elapsed),0);
  box(ctx,17-padX,y-9,326+padX*2,62,11,row%2?'#E7B683':'#F1C699','#C99869');
  line(ctx,[[24-padX,y+41],[336+padX,y+41]],'#CE9D73',1.2);
  if(stage.beltRate){
   for(let x=25-Math.ceil(padX/20)*20;x<336+padX;x+=20) line(ctx,[[x,y+43],[x,y+49]],'#B38464',1.4);
  }
  ctx.restore();
 }
 box(ctx,-padX,0,360+padX*2,66,0,'#BC3034');
 for(let x=-Math.ceil(padX/24)*24;x<360+padX;x+=24) line(ctx,[[x,0],[x,66]],'#AB2B31',1);
 box(ctx,-padX,61,360+padX*2,8,0,'#813A31');
 oval(ctx,180,79,57,12,'#784C3E50');
}

function mascot(ctx,game,tone,reduced) {
 const effort=['giant','heavy'].includes(game.target?.type);
 const lean=reduced?0:game.mode==='extend'?5:effort?-7:Math.sin(game.elapsed*2.5)*1.2;
 if(otter.complete&&otter.naturalWidth) ctx.drawImage(otter,129,4+lean,102,69);
 else {
  oval(ctx,180,39,32,27,'#BF885E',ink);
  oval(ctx,180,46,23,15,'#FFE7CB',ink);
 }
 if(tone==='happy'||tone==='gold'){
  ctx.beginPath();ctx.arc(207,52,6,0,Math.PI);ctx.fillStyle='#D6565B';ctx.fill();
  star(ctx,231,34,6,'#FFDD69');
 }
 if(effort) {
  oval(ctx,223,38,3,6,'#B0E7F1','#497D85');
  oval(ctx,231,46,2,4,'#B0E7F1','#497D85');
 }
 if(tone==='plate'){
  line(ctx,[[203,55],[207,52],[211,55]],ink,2);
  oval(ctx,225,49,2.5,5,'#B0E7F1','#497D85');
 }
}
function chopsticks(ctx,game) {
 const end=tip(game);
 const cross={x:Math.cos(game.angle),y:-Math.sin(game.angle)};
 const spread=game.target?3:6;
 for(const side of [-1,1]){
  const coords=[[board.x+side*3,board.y-3],[end.x+side*spread*cross.x,end.y+side*spread*cross.y]];
  line(ctx,coords,'#60372B',5);
  line(ctx,coords,'#F9D28D',2.5);
 }
 oval(ctx,board.x-7,board.y-3,6,4,'#D19B73',ink);
 oval(ctx,board.x+7,board.y-3,6,4,'#D19B73',ink);
 if(game.target) sushi(ctx,game.target.type,end.x,end.y+7,game.elapsed,false);
}

export function onMascotReady(callback) {
 if(!otter.complete) otter.addEventListener("load",callback,{once:true});
 redraw=callback;
}
let redraw=null, watched=null;
// 讓畫布跟畫框一樣大小，避免兩邊留空
function fitCanvas(canvas){
 if(watched!==canvas && typeof ResizeObserver!=='undefined'){
  watched=canvas;
  new ResizeObserver(()=>{ if(redraw) redraw(); }).observe(canvas.parentElement||canvas);
 }
 const box=(canvas.parentElement||canvas).getBoundingClientRect();
 if(!box.width||!box.height) return;
 const dpr=Math.min(window.devicePixelRatio||1,3);
 const w=Math.round(box.width*dpr), h=Math.round(box.height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
}

function drawSmoke(ctx,game,reduced) {
 const remaining=game.smokeUntil-game.elapsed;
 if(remaining<=0) return;
 const opacity=Math.min(1,remaining/.35);
 const fog=ctx.createLinearGradient(0,103,0,205);
 fog.addColorStop(0,'rgba(225,217,233,0)');
 fog.addColorStop(1,'rgba(225,217,233,.89)');
 ctx.save();
 ctx.globalAlpha=opacity;
 ctx.fillStyle=fog;
 ctx.fillRect(-padX,103,board.width+padX*2,board.height-103);
 for(let i=0;i<9;i++){
  const x=20+(i%3)*155+(reduced?0:Math.sin(game.elapsed*2+i)*22);
  const y=184+Math.floor(i/3)*85;
  oval(ctx,x,y,86,49,'rgba(248,241,250,.28)');
 }
 ctx.restore();
}

export function render(ctx,game,tone,reduced) {
 fitCanvas(ctx.canvas);
 const scale=Math.min(ctx.canvas.width/board.width,ctx.canvas.height/board.height);
 padX=Math.max(0,(ctx.canvas.width/scale-board.width)/2);
 const extraY=Math.max(0,ctx.canvas.height/scale-board.height);
 ctx.setTransform(scale,0,0,scale,padX*scale,extraY*scale/2);
 if(extraY){ctx.fillStyle='#EAB985';ctx.fillRect(-padX,-extraY,board.width+padX*2,board.height+extraY*2);}
 ctx.lineJoin='round';
 ctx.lineCap='round';
 drawTable(ctx,game);
 for(const item of game.items) sushi(ctx,item.type,item.x,item.y,reduced?0:game.elapsed);
 drawSmoke(ctx,game,reduced);
 chopsticks(ctx,game);
 mascot(ctx,game,tone,reduced);
 if(tone==='gold') {
  const beat=reduced?0:Math.sin(game.elapsed*19)*3;
  star(ctx,108,87,10+beat,'#FFE47C');
  star(ctx,244,102,13-beat,'#FFE47C');
  star(ctx,267,57,7+beat,'#F9C945');
 }
}
