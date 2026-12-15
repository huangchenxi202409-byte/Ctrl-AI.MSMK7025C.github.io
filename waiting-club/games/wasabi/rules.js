export function newGame(){
 const game={total:0,level:1,gold:0,caught:0};
 beginLevel(game);
 return game;
}
export function beginLevel(g){
 Object.assign(g,{bestLevel:g.level,time:35,elapsed:0,smokeUntil:0,goal:330+50*(g.level-1),levelScore:0,mode:'aim',angle:0,reach:94,held:null,items:[]});
 const rows=[['salmon','plate','tamago'],['shrimp','bomb','tuna','saba'],['ikura','gold','unagi','gold','kani']];
 if(g.level>=4){rows[0][1]='heavy';rows[1][2]='smoke'}
 rows.forEach((row,i)=>row.forEach((type,j)=>{
   const x=360+(j-(row.length-1)/2)*139,y=333+227*i;
   g.items.push({x,y,type,points:type==='gold'?200:['plate','heavy','bomb','smoke'].includes(type)?0:60+45*i});
 }));
}
export function launch(g){
 if(g.mode!=='aim')return false;
 g.mode='out';
 return true;
}
export function advance(g,dt){
 if(g.mode==='done')return [];
 const events=[];
 g.time=Math.max(0,g.time-dt);
 g.elapsed+=dt;
 if(g.mode==='aim')g.angle=.73*Math.sin(g.elapsed*Math.min(2.2,1.25+g.level*.08));
 if(g.mode==='out'){
  const dx=Math.sin(g.angle),dy=Math.cos(g.angle);
  g.reach+=dt*910;
  for(const item of g.items){
   const x=item.x-360,y=item.y-81,projection=x*dx+y*dy;
   if(Math.abs(x*dy-y*dx)<52 && projection<=g.reach){
    g.held=item;
    g.items.splice(g.items.indexOf(item),1);
    g.reach=projection;
    g.mode='return';
    events.push({kind:'grab',type:item.type});
    break;
   }
  }
  if(!g.held&&(Math.abs(dx*g.reach)>330||dy*g.reach>762)){
   g.mode='return';events.push({kind:'miss'});
  }
 }else if(g.mode==='return'){
  g.reach=Math.max(94,g.reach-dt*(g.held?.type==='heavy'?170:640));
  if(g.reach===94){
   if(g.held){
    const {type,points}=g.held;
    g.total+=points;g.levelScore+=points;
    if(points)g.caught++;
    if(type==='gold')g.gold++;
    if(type==='bomb')g.time=Math.max(0,g.time-4);
    if(type==='smoke')g.smokeUntil=g.elapsed+2;
    events.push({kind:'score',type,points,secondsLost:4});
    g.held=null;
   }
   g.mode='aim';
  }
 }
 if(g.levelScore>=g.goal||g.time<=0){
  g.mode='done'; events.push({kind:g.levelScore>=g.goal?'passed':'over'});
 }else if(!g.held&&!g.items.some(t=>t.points))g.items=newGame().items;
 return events;
}
