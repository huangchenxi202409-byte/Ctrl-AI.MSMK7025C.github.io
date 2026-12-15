export const board = { width:360, height:438, x:180, y:78, reach:28, swing:75 * Math.PI / 180 };
export const foods = {
 salmon: {name:'迷你三文魚', points:20, radius:14, weight:.85, chance:18, color:'#F18E6F'},
 shrimp: {name:'甜蝦', points:30, radius:16, weight:.95, chance:20, color:'#F7B6A1'},
 tuna: {name:'赤身吞拿魚', points:50, radius:19, weight:1.25, chance:25, color:'#C64E60'},
 giant: {name:'巨型三文魚', points:100, radius:24, weight:2.2, chance:23, color:'#EC7957'},
 gold: {name:'限定黃金壽司', points:200, radius:22, weight:1.45, chance:14, color:'#E7B536'},
 plate: {name:'空碟', points:0, radius:20, weight:2.7, chance:0, color:'#94A5B1'},
 bomb: {name:'炸彈', points:0, radius:17, weight:1.2, secondsLost:4, color:'#484047'},
 heavy: {name:'重空碟', points:0, radius:23, weight:4.6, color:'#6C7888'},
 smoke: {name:'煙霧彈', points:0, radius:18, weight:1.15, smokeSeconds:3, color:'#80748C'}
};
export const belts = {rows:4, firstY:151, spacing:75, travel:14, rates:[.78,1.03,1.31,1.62], phases:[0,2,3.6,5.2]};
const stages = [
 {seconds:35, goal:330, plates:1, bombs:1, beltRate:0, speed:1.6},
 {seconds:36, goal:380, plates:1, bombs:1, beltRate:.8, speed:1.68},
 {seconds:38, goal:430, plates:1, bombs:1, beltRate:1, speed:1.75},
 {seconds:42, goal:490, plates:0, bombs:1, heavy:1, smoke:1, beltRate:1.32, speed:1.98},
 {seconds:45, goal:540, plates:0, bombs:2, heavy:2, smoke:1, beltRate:1.54, speed:2.23}
];
export function settings(level) {
 const extra = level - stages.length;
 if (extra <= 0) return stages[level - 1];
 return {seconds:Math.max(38,45-extra), goal:Math.min(620,540+extra*25), plates:0, bombs:2, heavy:2, smoke:1,
  beltRate:Math.min(2,1.54+extra*.08), speed:Math.min(3.05,2.23+extra*.1)};
}
export function beltOffset(stage,row,elapsed) {
 if(!stage.beltRate) return 0;
 return belts.travel*Math.sin(elapsed*stage.beltRate*belts.rates[row]+belts.phases[row]);
}
export const retrievalSpeed = item => 385 / (item ? foods[item.type].weight : .78);
const frontFish = ['salmon','shrimp','tuna'];
function shuffle(list, random) {
 for (let i=list.length-1; i>0; i--) {
  const j=Math.floor(random()*(i+1));
  [list[i],list[j]]=[list[j],list[i]];
 }
 return list;
}
function weightedFood(random, pool) {
 let draw=random()*pool.reduce((sum,type)=>sum+foods[type].chance,0);
 for (const type of pool) {
  draw-=foods[type].chance;
  if (draw<0) return type;
 }
 return pool.at(-1);
}

export function spawn(level, random = Math.random) {
 const stage=settings(level);
 const front=[...frontFish,...Array(stage.plates).fill('plate'),...Array(stage.bombs).fill('bomb'),
  ...Array(stage.heavy??0).fill('heavy'),...Array(stage.smoke??0).fill('smoke')];
 while(front.length<9) front.push(weightedFood(random,frontFish));
 shuffle(front,random);
 const rear=level<3?['gold','giant','giant']:level<5?['gold','gold','giant']:level<7?['gold','gold','giant','giant']:['gold','gold','gold','giant'];
 const rows=[front.slice(0,3),front.slice(3,6),front.slice(6,9),shuffle(rear,random)];
 return rows.flatMap((types,row)=>{
  const columns=shuffle([0,1,2,3,4],random);
  return types.map((type,index)=>{
   const home=44+columns[index]*68+(random()-.5)*4;
   const y=belts.firstY+row*belts.spacing+(random()-.5)*5;
   return {type, x:home+beltOffset(stage,row,0), y, home, row};
  });
 });
}

export function newGame() {
 const game={level:1,total:0,caught:0,gold:0,bestLevel:1};
 beginLevel(game);
 return game;
}
export function beginLevel(game, random = Math.random) {
 game.goal=settings(game.level).goal;
 game.time=settings(game.level).seconds;
 game.levelScore=0;
 game.elapsed=0;
 game.smokeUntil=0;
 game.items=spawn(game.level,random);
 game.mode='aim';
 game.angle=0;
 game.direction=1;
 game.length=board.reach;
 game.target=null;
 game.bestLevel=Math.max(game.bestLevel,game.level);
}
export function launch(game) {
 if(game.mode!=='aim') return false;
 game.mode='extend';
 return true;
}
export function tip(game, length=game.length) {
 return {x:board.x+Math.sin(game.angle)*length,y:board.y+Math.cos(game.angle)*length};
}
function boundary(angle) {
 const x=Math.sin(angle);
 const y=Math.cos(angle);
 const horizontal=(board.width/2-5)/Math.max(Math.abs(x),.00001);
 return Math.min(horizontal,(board.height-board.y-5)/y);
}
function hitFraction(from,to,item,oldX) {
 const x=from.x-oldX,y=from.y-item.y;
 const dx=to.x-from.x-(item.x-oldX),dy=to.y-from.y;
 const radius=foods[item.type].radius+3;
 const c=x*x+y*y-radius*radius;
 if(c<=0) return 0;
 const a=dx*dx+dy*dy;
 if(!a) return Infinity;
 const b=x*dx+y*dy;
 const discriminant=b*b-a*c;
 if(discriminant<0) return Infinity;
 const fraction=(-b-Math.sqrt(discriminant))/a;
 return fraction>=0 && fraction<=1 ? fraction : Infinity;
}
function slice(game,dt,events) {
 const stage=settings(game.level);
 game.elapsed+=dt;
 const oldPositions=game.items.map(item=>item.x);
 const offsets=belts.rates.map((_,row)=>beltOffset(stage,row,game.elapsed));
 for(const item of game.items) item.x=item.home+offsets[item.row];
 if(game.mode==='aim') {
  game.angle+=game.direction*stage.speed*dt;
  if(Math.abs(game.angle)>board.swing) {
   game.direction=-game.direction;
   game.angle=Math.sign(game.angle)*2*board.swing-game.angle;
  }
 } else if(game.mode==='extend'){
  const limit=boundary(game.angle);
  const nextLength=Math.min(limit,game.length+640*dt);
  const from=tip(game),to=tip(game,nextLength);
  let closest=Infinity,index=-1;
  for(let i=0;i<game.items.length;i++){
   const fraction=hitFraction(from,to,game.items[i],oldPositions[i]);
   if(fraction<closest) {closest=fraction;index=i;}
  }
  if(index!==-1){
   game.length+=(nextLength-game.length)*closest;
   [game.target]=game.items.splice(index,1);
   game.mode='return';
   events.push({kind:'grab',type:game.target.type});
  } else {
   game.length=nextLength;
   if(game.length>=limit) game.mode='return';
  }
 } else if(game.mode==='return'){
  game.length=Math.max(board.reach,game.length-retrievalSpeed(game.target)*dt);
  if(game.length<=board.reach){
   const target=game.target;
   if(target){
    const {points,secondsLost=0,smokeSeconds=0}=foods[target.type];
    if(smokeSeconds) game.smokeUntil=game.elapsed+smokeSeconds;
    game.time=Math.max(0,game.time-secondsLost);
    game.total+=points;
    game.levelScore+=points;
    game.caught+=Number(points>0);
    game.gold+=Number(target.type==='gold');
    events.push({kind:'score',type:target.type,points,secondsLost,smokeSeconds});
   } else events.push({kind:'miss'});
   game.target=null;
   game.mode='aim';
  }
 }
}
export function advance(game,seconds) {
 const events=[];
 while(seconds>0 && game.time>0) {
  const dt=Math.min(seconds,game.time,1/100);
  slice(game,dt,events);
  game.time=Math.max(0,game.time-dt);
  seconds-=dt;
  if(game.time<1e-8) game.time=0;
 }
 if(game.time===0 && !['passed','over'].includes(game.mode)){
  game.mode=game.levelScore>=game.goal?'passed':'over';
  events.push({kind:game.mode});
 }
 return events;
}
