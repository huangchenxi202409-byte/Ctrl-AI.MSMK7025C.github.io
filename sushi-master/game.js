const $=id=>document.getElementById(id);
const make=(tag,cls='',content='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=content;return el};
const button=(label,action,cls='')=>{const el=make('button',cls,label);el.type='button';el.onclick=action;return el};
const saveKey='sushiro-day-master:v1';
const defaults={name:'新手店長',coins:0,level:1,records:{},up:{},dishes:[],learned:[],practiceLearned:null,badges:[],orders:0,bestCombo:0,fevers:0,music:true,sfx:true,tutorial:false};
const player={...defaults};
let storageOK=true;
try{Object.assign(player,JSON.parse(localStorage.getItem(saveKey)||'{}'))}catch{storageOK=false}
if(player.practiceLearned===null){
 const unlockedMenu=levels[player.level-1]?.menu||[];
 const mixedHistory=player.learned.some(dish=>!unlockedMenu.includes(dish));
 player.practiceLearned=mixedHistory?[...player.learned]:[];
 if(mixedHistory){
  // Legacy trial visits could register recipes before their campaign debut.
  const clearedMenu=levels[Math.max(0,player.level-2)]?.menu||[];
  player.learned=player.level>1?player.learned.filter(dish=>clearedMenu.includes(dish)):[];
 }
}

let run=null, toastTimer, audio, melodyStep=0, drag=null;
const menu=$('menu'), modal=$('modal'), body=$('modalBody');
function notice(msg){
 $('toast').textContent=msg;$('toast').className='live';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',2200);
}
function persist(){
 player.badges=badges.filter(b=>b[3](player)).map(b=>b[0]);
 try{localStorage.setItem(saveKey,JSON.stringify(player))}catch{storageOK=false}
}
function tone(freq,seconds=.1,volume=.075,type='triangle',delay=0){
 if(!audio||audio.state!=='running')return;
 const o=audio.createOscillator(),g=audio.createGain(),time=audio.currentTime+delay;
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.001,time);
 g.gain.exponentialRampToValueAtTime(volume,time+.012);g.gain.exponentialRampToValueAtTime(.001,time+seconds);
 o.connect(g).connect(audio.destination);o.start(time);o.stop(time+seconds+.02);
}
function sound(kind){
 if(!player.sfx)return;
 const chords={click:[392],cook:[294,392],ready:[523,659],serve:[523,659,784],coin:[783,1047],win:[523,659,784,1047],miss:[247,196],fever:[440,587,698,880,1175]};
 (chords[kind]||chords.click).forEach((f,i)=>tone(f,.12,.07,'triangle',i*.075));
}
function unlockAudio(){
 try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume()}catch{}
}
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('keydown',unlockAudio);
setInterval(()=>{
 if(!player.music||document.hidden||run?.paused)return;
 const notes=[392,440,523,587,523,440,392,330,392,440,523,659,587,523,440,330];
 const f=notes[melodyStep++%notes.length];
 tone(f,.25,.024);
 if(melodyStep%4===1)tone(f/2,.4,.016,'sine');
 if(run?.fever>0)tone(f*1.5,.12,.03,'triangle',.14);
},360);
function homeStats(){
 const total=Object.values(player.records).reduce((n,r)=>n+r.stars,0);
 const rank=['新人見習','握壽司職人','午市掌櫃','卷物名人','炙燒大師','金牌店長'][Math.min(5,Math.floor((player.level-1)/5))];
 $('nickname').textContent=player.name+' ✎';$('rank').textContent='Lv. '+player.level+' · '+rank;
 $('coins').innerHTML='<i class="coin"></i> '+player.coins;$('stars').textContent='★ '+total;
 $('sound').textContent=player.music||player.sfx?'聲音':'靜音';
}
function show(title,fill,close=true){
 body.replaceChildren();
 if(close)body.append(button('關閉',()=>modal.close(),'close'));
 body.append(make('h2','',title));fill(body);
 if(!modal.open)modal.showModal();
}
modal.addEventListener('cancel',e=>{if(modal.dataset.lock==='1')e.preventDefault()});
function options(){
 show('聲音設定',el=>{
  for(const [key,title] of [['music','背景音樂'],['sfx','遊戲音效']]){
   const toggle=button(title+' · '+(player[key]?'開':'關'),()=>{
    unlockAudio();player[key]=!player[key];persist();homeStats();
    toggle.textContent=title+' · '+(player[key]?'開':'關');sound('click');
   });el.append(toggle);
  }
 });
}
$('sound').onclick=()=>{
 if(run&&!run.paused){run.paused=true;modal.addEventListener('close',()=>{if(run)run.paused=false},{once:true})}
 options();
};
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('shell').requestFullscreen()}
 catch{notice('此瀏覽器目前無法開啟全螢幕')}
};
$('nickname').onclick=()=>show('玩家暱稱',el=>{
 const input=make('input');input.value=player.name;input.maxLength=16;input.setAttribute('aria-label','玩家暱稱');
 const form=make('form');const submit=make('button','','儲存');form.append(input,submit);
 form.onsubmit=e=>{e.preventDefault();player.name=input.value.trim()||defaults.name;persist();homeStats();modal.close()};
 el.append(form);
});
const up=id=>player.up[id]||0;
function equipment(){
 homeStats();
 show('設備升級',el=>{
  el.append(make('p','','金幣 '+player.coins));
  const list=make('div','list');
  for(const [id,[name,desc,base]] of Object.entries(upgrades)){
   const lv=up(id), cost=base*(lv+1);
   const row=make('div','item'), copy=make('div');
   copy.append(make('strong','',name+' · Lv. '+lv),make('span','',desc));
   const buy=button(lv===3?'已滿級':cost+' 金幣升級',()=>{
    if(up(id)>=3||player.coins<cost)return;
    player.coins-=cost;player.up[id]=lv+1;persist();sound('win');equipment();notice(name+'已升級');
   });buy.dataset.upgrade=id;buy.disabled=lv===3||player.coins<cost;
   row.append(sprite(id),copy,buy);list.append(row);
  }
  el.append(list);
 });
}
function stageMenu(){
 show('關卡選擇',el=>{
  for(let j=0;j<6;j++){
   el.append(make('div','chapter','第 '+(j+1)+' 章 · '+chapters[j]));
   const grid=make('div','numbers');
   levels.slice(j*5,j*5+5).forEach(level=>{
    const b=button(String(level.id),()=>requestStart(level.id));
    b.disabled=level.id>player.level;b.append(make('small','',b.disabled?'未解鎖':'★'.repeat(player.records[level.id]?.stars||0)||'可挑戰'));
    grid.append(b);
   });el.append(grid);
  }
 });
}
function restaurant(){
 show('我的餐廳',el=>{
  el.append(make('p','','累計接待 '+player.orders+' 位顧客 · 最高連擊 '+player.bestCombo));
  const best=Math.max(0,...Object.values(player.records).map(r=>r.revenue));
  el.append(make('p','','單關最高營業額 '+best+' · 已解鎖料理 '+player.dishes.length+'／10'));
  const list=make('div','list');
  customers.forEach(([name,kind,time],i)=>{
   const art=make('canvas');art.width=120;art.height=115;guestArt(art,i,'happy');
   const row=make('div','item');row.append(art,make('div','',i===6&&player.level<26?'未解鎖顧客':name+' · '+kind+' · '+time+' 秒耐心'));list.append(row);
  });el.append(list);
 });
}
function cookbook(){
 show('壽司圖鑑',el=>{
  const list=make('div','list');
  unlockOrder.forEach(id=>{
   const row=make('div','item'),copy=make('div');
   const [name,price,seq]=R[id], unlocked=player.dishes.includes(id);
   copy.append(make('strong','',name+' · '+(unlocked?price+' 金幣':'未解鎖')),
    make('span','',unlocked?seq.map(step=>labels[step]).join(' → '):'第 '+levels.find(level=>level.menu.includes(id)).id+' 關解鎖'));
   row.append(sprite(id),copy);list.append(row);
  });el.append(list);
 });
}
function achievements(){
 show('成就系統',el=>{
  for(const [id,name,desc] of badges){
   const row=make('div','item'),copy=make('div');
   copy.append(make('strong','',name),make('span','',desc));row.append(copy,make('b','',player.badges.includes(id)?'已達成':'進行中'));el.append(row);
  }
 });
}
function instructions(el,tutorial=false){
 el.append(make('p','','看客人頭上的壽司圖示。把醋飯拖到木砧板，再把三文魚拖到同一塊板上。'));
 el.append(make('p','','把砧板上的成品拖到空餐盤，再把盤子拖給點餐的客人。拿起料理後，亮起的位置可以放下。'));
 el.append(make('p','','準時完成整張訂單可獲得小費及連擊。送錯、丟棄料理或超時會影響收入或連擊。'));
 el.append(make('p','','一星需達到營業額目標。二星需同時完成關卡任務，三星還需達到更高營業額。'));
 if(tutorial!==true)el.append(make('p','','把料理拖到炙燒爐、炸鍋或茶飲機即可開始烹調。炸蝦煮好後有 4 秒取出時間。也可以點選食材和餐盤操作。'));
}
function requestStart(id){
 if(id<=player.level)beginLevel(id);
}
[['關卡選擇','plate',stageMenu],['我的餐廳','rice',restaurant],['設備升級','torch',equipment],['壽司圖鑑','roll',cookbook],['成就系統','roe',achievements],['遊戲說明','tea',()=>show('遊戲說明',instructions)]].forEach(([label,art,action])=>{
 const b=button(label,action);b.prepend(sprite(art));menu.append(b);
});
$('start').onclick=()=>requestStart(player.level);
function newBench(){return {seq:[],job:null,burned:false}}
const basicNigiri=['salmon','tuna','shrimp'];
function recipeCard(dish){
 const card=make('div','recipe-card');
 const details=make('div');
 details.append(make('strong','',R[dish][0]));
 details.append(make('p','',R[dish][2].map(key=>key==='plate'?'裝盤':labels[key]).join(' → ')));
 card.append(sprite(dish),details);
 return card;
}
function beginLevel(id,practice=false){
 const level=levels[id-1];
 const seen=dish=>player.learned.includes(dish)||(practice&&player.practiceLearned.includes(dish));
 const menu=level.menu.filter(dish=>!basicNigiri.includes(dish)&&!seen(dish));
 if(level.menu.some(dish=>basicNigiri.includes(dish))&&!basicNigiri.some(seen))menu.unshift('salmon');
 if(!menu.length&&!practice){start(id);return}
 if(run?.ended)returnHome();
 show('第 '+id+' 關 · '+(menu.length?'開場食譜':'試玩'),el=>{
  if(practice)el.append(make('p','',level.time+' 秒內完成 '+level.goal+' 位顧客的全單，營業額達 '+level.stars[2]+' 即可拿三星。'));
  for(const dish of menu)el.append(recipeCard(dish));
  if(menu.includes('salmon'))el.append(make('p','','基礎握壽司的做法相同。看客人的訂單換上對應配料，裝盤後再送餐。'));
  el.append(button(practice?'開始第 '+id+' 關':'開始營業',()=>start(id,practice),'primary'));
 });
 if(menu.length){
  const history=practice?'practiceLearned':'learned';
  player[history]=[...new Set([...player[history],...menu])];
  persist();
 }
}
function start(id,practice=false){
 const level=levels[id-1];
 modal.dataset.lock='';if(modal.open)modal.close();
 if(!practice){player.dishes=[...new Set([...player.dishes,...level.menu])];persist()}
 run={level,practice,time:level.time,elapsed:0,revenue:0,tips:0,orders:0,loss:0,combo:0,best:0,fever:0,fevers:0,
  served:{},vips:0,spawned:0,wave:0,incoming:0,next:0,guests:Array(level.seats).fill(null),
  benches:Array.from({length:(id>=15?2:1)+up('bench')},newBench),bench:0,plates:Array(3+up('belt')).fill(null),selected:-1,paused:false,ended:false,
  helperAt:3};
 $('home').hidden=true;$('play').hidden=false;$('sound').disabled=false;$('shell').classList.remove('fever');
 $('guests').replaceChildren();
 $('plates').parentElement.classList.toggle('upgraded',up('belt')>0);
 $('stage').textContent='第 '+id+' 關 · '+level.chapter+(practice?' · 試玩':'');
 $('guests').style.gridTemplateColumns='repeat('+level.seats+',minmax(0,1fr))';
 scene($('kitchen').getContext('2d'),false,0);
 fillIngredients();advanceService();renderBenches();renderPlates();renderGuests();hud();
 if(!storageOK)notice('瀏覽器未允許儲存，這次的進度只能在目前頁面使用');
 sound('click');
}
function returnHome(){
 run=null;endDrag();if(modal.open)modal.close();modal.dataset.lock='';
 $('home').hidden=false;$('play').hidden=true;$('shell').classList.remove('fever');
 homeStats();window.scrollTo(0,0);
}
$('pause').onclick=()=>{
 if(!active())return;
 run.paused=true;modal.dataset.lock='1';
 show('營業暫停',el=>{
  el.append(button('繼續營業',()=>{run.paused=false;modal.dataset.lock='';modal.close()},'primary'),
   button('重新挑戰',()=>start(run.level.id,run.practice)),button('返回首頁',returnHome));
 },false);
};
function active(){return run&&!run.paused&&!run.ended}
function taskValue(){
 const {task,menu}=run.level;
 return {serve:run.orders,combo:run.best,tips:run.tips,loss:run.loss,dish:run.served[menu.at(-1)]||0,vip:run.vips}[task];
}
function missionText(){
 const {task,goal,menu}=run.level;
 const label={serve:'完成訂單',combo:'最高連擊',tips:'累計小費',loss:'流失顧客上限',dish:'交付'+R[menu.at(-1)][0],vip:'招待 VIP'}[task];
 return label+' '+taskValue()+'／'+goal;
}
function missionMet(){return run.level.task==='loss'?taskValue()<=run.level.goal:taskValue()>=run.level.goal}
function hud(){
 $('clock').textContent='剩 '+Math.ceil(run.time)+' 秒';
 $('sales').textContent='營業額 '+run.revenue+'／'+run.level.target;
 $('combo').textContent=run.fever>0?'FEVER '+Math.ceil(run.fever)+'秒 · '+run.combo+' 連擊':run.combo+' 連擊';
 $('starProgress').max=run.level.stars[2];$('starProgress').value=run.revenue;
 $('starProgress').setAttribute('aria-label','星級進度');
 $('mission').textContent='關卡任務 · '+missionText()+'　★ '+run.level.stars.join('・');
 const status=run.ended?'打烊':run.incoming>0?'第 '+run.wave+' 批 · 入店中':
  run.next!==null?'備料空檔 · 下一批 '+Math.ceil(Math.max(0,run.next-run.elapsed))+' 秒':
  '第 '+run.wave+' 批 · '+run.guests.filter(g=>g&&g.depart===undefined).length+' 位待出餐';
 if($('wave').textContent!==status)$('wave').textContent=status;
 $('wave').classList.toggle('prep-window',run.incoming===0&&run.next!==null);
 $('shell').classList.toggle('fever',run.fever>0);
}
function spawn(){
 const seat=run.guests.indexOf(null);
 if(seat<0||run.spawned>=run.level.count)return;
 const {level,spawned:n}=run;
 let type=n===0?0:[0,1,2,0,1,2,3,4][n%8];
 if(level.complex<3&&type>=3)type=n%3;
 if(level.id>=21&&(n%7===3||Math.random()<.075))type=5;
 if(level.id>=26&&n===6)type=6;
 const [name,kind,patience,min,max]=customers[type];
 const duration=patience+3*up('decor');
 let count=Math.min(level.complex,min+((n+level.id)%(max-min+1)));
 if(type===3)count=Math.max(3,count);
 const basic=level.menu.filter(id=>R[id][2].length<=4);
 const orders=Array.from({length:count},(_,i)=>{
  const pool=type===1||type===2||i>0?basic:level.menu;
  return pool[(n*3+i+Math.floor(n/2)+level.id-1)%pool.length];
 });
 if(level.task==='dish'&&n%3===0)orders[0]=level.menu.at(-1);
 run.guests[seat]={name,kind,type,duration,left:duration,orders,mood:'happy',state:'arrive',at:run.elapsed};
 run.spawned++;

 renderGuest(seat);
}
function advanceService(){
 if(run.spawned>=run.level.count)return;
 if(run.incoming===0&&run.next===null){
  if(run.guests.some(Boolean))return;
  run.next=run.elapsed+run.level.prepTime;
 }
 if(run.elapsed<run.next)return;
 if(run.incoming===0){
  run.wave++;
  run.incoming=Math.min(run.level.count-run.spawned,run.level.waveSize);
  if(run.level.id>=6&&run.wave%3===1)run.incoming=Math.max(1,run.incoming-1);
 }
 spawn();
 run.incoming--;
 run.next=run.incoming>0?run.elapsed+.48:null;
}
function renderGuests(){for(let i=0;i<run.guests.length;i++)renderGuest(i)}
function renderGuest(index){
 const area=$('guests'),guest=run.guests[index];
 const b=button('',()=>serve(index),'guest');
 b.dataset.guest=index;b.style.gridColumn=index+1;
 if(!guest){b.classList.add('empty');b.disabled=true;b.setAttribute('aria-hidden','true')}
 else{
  b.classList.add(guest.state||'waiting');
  if(guest.type===5)b.classList.add('vip');
  const order=make('div','order');
  const counts={};guest.orders.forEach(id=>counts[id]=(counts[id]||0)+1);
  for(const [id,n] of Object.entries(counts)){
   const item=make('span');item.title=R[id][0];item.append(sprite(id),make('i','',n>1?'×'+n:''));order.append(item);
  }
  const art=make('canvas','animal');art.width=120;art.height=115;art.setAttribute('aria-hidden','true');
  guest.art=art;
  const bar=make('div','patience');guest.bar=make('b');bar.append(guest.bar);
  const tag=make('small','',guest.name+' · '+guest.kind);guest.tag=tag;
  b.append(order,art,bar,tag);b.disabled=['happy','angry'].includes(guest.state);
  b.setAttribute('aria-label',guest.name+' 訂單：'+guest.orders.map(id=>R[id][0]).join('、'));
  paintGuest(guest,true);
 }
 if(area.children[index])area.children[index].replaceWith(b);else area.append(b);
}
function paintGuest(g,force=false){
 const rate=Math.max(0,g.left/g.duration);
 const mood=g.state==='happy'?'happy':g.state==='angry'?'angry':rate>.7?'happy':rate>.4?'neutral':rate>.2?'hurry':'angry';
 g.bar.style.width=(rate*100)+'%';g.bar.style.background=rate>.4?'#578b62':rate>.2?'#d39536':'#b53a32';
 if(force||g.mood!==mood){g.mood=mood;guestArt(g.art,g.type,mood)}
}
function fillIngredients(){
 const row=$('ingredients'),tools=$('equipment');row.replaceChildren();tools.replaceChildren();
 const available=new Set(run.level.menu.flatMap(id=>R[id][2]));
 for(const [key,label] of Object.entries(labels)){
  if(!available.has(key))continue;
  const b=button(label,()=>step(key));
  b.dataset.ingredient=key;b.prepend(sprite(ingredientArt(key)));
  if(up(key))b.append(make('b','','Lv'+up(key)));
  (['torch','fryer','brewer','take','roll','cut','plate'].includes(key)?tools:row).append(b);
 }
 const b=button('丟棄 −5',discard);b.id='trash';b.prepend(sprite('trash'));row.append(b);
}
function candidates(seq){return run.level.menu.filter(id=>seq.every((key,i)=>R[id][2][i]===key))}
function stepsFor(b){
 if(b.job)return b.job.type==='fryer'&&b.job.done?'炸蝦已熟，請立即取出':'製作中 · '+Math.max(0,b.job.end-run.elapsed).toFixed(1)+' 秒';
 if(b.burned)return '炸蝦燒焦了，請丟棄';
 const ids=candidates(b.seq);
 if(!ids.length)return '食材順序不符，請丟棄這份料理';
 const ready=candidates([...b.seq,'plate'])[0];
 if(ready)return '把'+R[ready][0]+'拖到空餐盤';
 return b.seq.length?'備料中':'選擇食材或拖到砧板';
}
function renderBenches(){
 const area=$('benches');area.replaceChildren();
 run.benches.forEach((b,i)=>{
  const last=b.seq.at(-1);
  const name=b.burned?'燒焦':b.job?(b.job.done?'待取出':labels[b.job.type]+'中'):last?labels[last]:'空料理台';
  const btn=button('',()=>{run.bench=i;run.selected=-1;renderBenches();renderPlates()});
  const finished=!b.job&&!b.burned&&candidates([...b.seq,'plate'])[0];
  btn.append(prepArt(b),make('span','bench-caption',finished?'可裝盤':name));
  btn.setAttribute('aria-label','砧板 '+(i+1)+' · '+(finished?R[finished][0]+'可裝盤':name));
  btn.className=i===run.bench?'selected':'';
  if(finished)btn.classList.add('dish-ready');
  if(b.job)btn.classList.add({torch:'cooking-fire',fryer:'cooking-fryer',brewer:'cooking-steam'}[b.job.type]||'preparing');
  btn.dataset.bench=i;area.append(btn);
 });
 refreshHint();
}
function refreshHint(){
 const desc=stepsFor(run.benches[run.bench]);
 if($('steps').textContent!==desc)$('steps').textContent=desc;
}
function renderPlates(){
 const area=$('plates');area.replaceChildren();
 run.plates.forEach((id,i)=>{
  const b=button('',()=>selectPlate(i));b.dataset.plate=i;if(!id)b.classList.add('empty-plate');
  b.setAttribute('aria-label',id?R[id][0]+' 成品':'空餐盤');
  if(run.selected===i)b.classList.add('selected');
  b.append(sprite(id||'plate'));area.append(b);
 });
}
function selectPlate(i){if(!active()||!run.plates[i])return;run.selected=run.selected===i?-1:i;renderPlates();refreshHint();sound('click')}
function step(key,plateIndex){
 if(!active())return;
 const b=run.benches[run.bench];
 if(b.burned){notice('請先丟棄燒焦的料理');return}
 if(b.job&&!(b.job.type==='fryer'&&b.job.done&&key==='take')){notice(b.job.done?'請先取出炸物':'設備運作中');return}
 const next=[...b.seq,key], valid=candidates(next);
 if(key==='plate'){
  if(!valid.length){notice('料理尚未完成，請依食譜製作');sound('miss');return}
  const slot=plateIndex??run.plates.indexOf(null);
  if(slot<0||run.plates[slot]){notice('傳送帶已滿，請先交付料理');return}
  run.plates[slot]=valid[0];run.benches[run.bench]=newBench();
  run.selected=slot;
  renderBenches();renderPlates();refreshHint();$('plates').children[slot].classList.add('ready');
  burst($('plates').children[slot],5);sound('ready');return;
 }
 if(['torch','fryer','brewer','take','roll','cut','broth','garnish'].includes(key)&&!valid.length){
  notice('目前無法使用「'+labels[key]+'」');sound('miss');return;
 }
 const delay={rice:Math.max(.06,.36-up('rice')*.095),torch:2-up('torch')*.30,fryer:3,brewer:2-up('brewer')*.28}[key];
 if(delay&&valid.length){
  const capacity=key==='fryer'?1+up('fryer'):key==='rice'?Infinity:1;
  if(run.benches.filter(item=>item.job?.type===key).length>=capacity){notice('設備使用中');return}
  b.job={type:key,end:run.elapsed+delay*(run.fever>0?.65:1),done:false};sound('cook');
 }else if(key==='take')b.job=null;
 b.seq=next;run.selected=-1;renderBenches();renderPlates();
 const src=$('play').querySelector('[data-ingredient="'+key+'"]');
 if(src){src.animate([{transform:'scale(.9)'},{transform:'scale(1.1)'},{transform:'none'}],{duration:180});flight(src,$('benches').children[run.bench],key)}
 if(!valid.length){notice('這個組合不符食譜，可丟棄重做');sound('miss')}
 else if(!delay)sound('click');
}
function discard(){
 if(!active())return;
 if(run.selected>=0&&run.plates[run.selected])run.plates[run.selected]=null;
 else if(run.benches[run.bench].seq.length)run.benches[run.bench]=newBench();
 else{notice('先選取要丟棄的料理');return}
 run.revenue=Math.max(0,run.revenue-5);run.selected=-1;renderBenches();renderPlates();hud();sound('miss');notice('食材成本 −5');
}
function serve(index){
 if(!active())return;
 const g=run.guests[index],id=run.plates[run.selected];
 if(!g||g.state==='happy'||g.state==='angry')return;
 if(!id){notice('先點選傳送帶上的料理');return}
 const at=g.orders.indexOf(id), el=$('guests').children[index];
 if(at<0){
  run.combo=0;el.classList.remove('wrong');void el.offsetWidth;el.classList.add('wrong');hud();sound('miss');notice('送錯客人，料理已留在傳送帶');return;
 }
 g.orders.splice(at,1);
 run.plates[run.selected]=null;run.selected=-1;
 run.served[id]=(run.served[id]||0)+1;
 const finished=!g.orders.length;
 if(finished){
  run.orders++;run.combo++;run.best=Math.max(run.best,run.combo);
  if(g.type===5)run.vips++;
 }
 const base=Math.round(R[id][1]*(1+up('quality')*.08));
 const bonus=run.combo>=10?1.5:run.combo>=5?1.2:run.combo>=3?1.1:1;
 const multiplier=(g.type===5?2:1)*(run.fever>0?2:1);
 const tip=finished&&g.left/g.duration>=.5?Math.max(1,Math.round((base+6)*customers[g.type][6]*g.left/g.duration)):0;
 const gain=Math.round(base*bonus*multiplier)+tip;
 run.revenue+=gain;run.tips+=tip;
 if(finished){
  g.state='happy';g.depart=run.elapsed+.47;
  if(run.combo%15===0){run.fever=10;run.fevers++;burst(el,24);sound('fever');notice('FEVER TIME · 金幣翻倍')}
  else if(run.combo>=3)notice(run.combo+' 連擊'+(tip?' · 小費 +'+tip:''));
 }
 floatCoin(el,gain);sound(finished?'serve':'coin');
 renderPlates();renderGuest(index);refreshHint();hud();
}
function floatCoin(from,gain){
 const rect=from.getBoundingClientRect(), to=$('sales').getBoundingClientRect();
 const el=make('i','float','+'+gain);
 const x=rect.left+rect.width/2,y=rect.top+rect.height*.48;
 el.style.left=x+'px';el.style.top=y+'px';
 el.style.setProperty('--dx',to.left+to.width/2-x+'px');el.style.setProperty('--dy',to.top-y+'px');
 $('effects').append(el);setTimeout(()=>el.remove(),780);
}
function flight(from,to,id){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 const el=sprite(id);
 Object.assign(el.style,{position:'absolute',width:'44px',left:a.left+a.width/2-22+'px',top:a.top+3+'px'});
 $('effects').append(el);
 const anim=el.animate([{opacity:1},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top-a.top-8)+'px) scale(.48)',opacity:0}],{duration:250,easing:'ease-out'});
 anim.onfinish=()=>el.remove();
}
function burst(from,count){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const rect=from.getBoundingClientRect();
 for(let i=0;i<count;i++){
  const el=make('i','spark'),angle=i*2*Math.PI/count,r=26+Math.random()*75;
  el.style.left=rect.left+rect.width/2+'px';el.style.top=rect.top+rect.height/2+'px';
  el.style.setProperty('--dx',Math.cos(angle)*r+'px');el.style.setProperty('--dy',Math.sin(angle)*r+'px');
  $('effects').append(el);setTimeout(()=>el.remove(),900);
 }
}
function finish(){
 if(run.ended)return;
 run.ended=true;
 const {level,revenue,orders,loss,tips,best,fevers}=run;
 const pass=revenue>=level.target, achieved=missionMet();
 const stars=pass?(achieved&&revenue>=level.stars[2]?3:achieved&&revenue>=level.stars[1]?2:1):0;
 const earned=revenue+stars*15;
 if(!run.practice){
  const old=player.records[level.id]||{stars:0,revenue:0};
  player.records[level.id]={stars:Math.max(stars,old.stars),revenue:Math.max(revenue,old.revenue)};
  if(pass)player.level=Math.min(30,Math.max(player.level,level.id+1));
  player.coins+=earned;player.orders+=orders;player.bestCombo=Math.max(player.bestCombo,best);player.fevers+=fevers;persist();homeStats();
 }
 modal.dataset.lock='1';
 show(pass?'打烊結算 · 過關':'打烊結算 · 再挑戰',el=>{
  const heading=make('div','gold','★'.repeat(stars)+'☆'.repeat(3));el.append(heading);
  const grid=make('div','result');
  for(const [label,num] of [['總營業額',revenue],['完成訂單',orders],['流失顧客',loss],['獲得小費',tips],['最高連擊',best],run.practice?['剩餘時間',Math.ceil(run.time)+' 秒']:['獲得金幣',earned]]){
   const cell=make('div','',label);cell.append(make('b','',num));grid.append(cell);
  }
  el.append(grid,make('p','',missionText()+' · '+(achieved?'已達成':'未達成')));
  if(pass&&level.id<30)el.append(button('下一關',()=>beginLevel(level.id+1),'primary'));
  el.append(button('重新挑戰',()=>start(level.id,run.practice)),button('返回首頁',returnHome));
  if(stars===3)burst(heading,28);
 },false);
 sound(pass?'win':'miss');
}
function tick(dt){
 run.elapsed+=dt;run.time=Math.max(0,run.time-dt);
 const freeze=run.fever>0;
 if(run.fever>0){run.fever=Math.max(0,run.fever-dt);if(Math.random()<dt*4)burst($('kitchen'),3)}
 for(let i=0;i<run.guests.length;i++){
  const g=run.guests[i];
  if(!g)continue;
  if(g.depart!==undefined){
   if(run.elapsed>=g.depart){run.guests[i]=null;renderGuest(i)}
   continue;
  }
  if(!freeze)g.left=Math.max(0,g.left-dt);
  if(g.left<=0){
   run.loss++;run.combo=0;g.state='angry';g.depart=run.elapsed+.52;sound('miss');renderGuest(i);
  }else paintGuest(g);
 }
 let changed=false;
 for(const b of run.benches){
  if(!b.job)continue;
  if(!b.job.done&&run.elapsed>=b.job.end){
   if(b.job.type==='fryer'){b.job.done=true;b.job.end=run.elapsed+4}
   else b.job=null;
   sound('ready');changed=true;
  }else if(b.job.done&&run.elapsed>=b.job.end){b.job=null;b.burned=true;changed=true;sound('miss')}
 }
 if(up('helper')&&run.elapsed>=run.helperAt){
  const b=run.benches.find(item=>!item.seq.length);
  if(b&&run.guests.some(g=>g?.orders.some(id=>R[id][2][0]==='rice'))){b.seq=['rice'];changed=true}
  run.helperAt=run.elapsed+Math.max(2,7-up('helper')*1.5);
 }
 if(changed)renderBenches();else refreshHint();
 if(run.time>0)advanceService();
 hud();
 if(run.time<=0){run.loss+=run.guests.filter(g=>g&&g.depart===undefined).length;finish()}
 else if(run.spawned===run.level.count&&run.guests.every(g=>!g))finish();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())$('pause').click()});
function endDrag(){
 if(!drag)return;
 drag.ghost?.remove();drag=null;document.body.classList.remove('dragging');
 document.querySelectorAll('.drop-hint').forEach(el=>el.classList.remove('drop-hint'));
}
let blockClickUntil=0;
function dragTargets(el){
 if(el.dataset.ingredient)return [...$('benches').children];
 if(el.dataset.plate!==undefined){
  const dish=run.plates[+el.dataset.plate];
  return [...$('guests').children].filter(btn=>run.guests[+btn.dataset.guest]?.orders.includes(dish));
 }
 const bench=run.benches[+el.dataset.bench];
 if(bench.burned)return [$('trash')];
 if(bench.job?.type==='fryer'&&bench.job.done)return [...document.querySelectorAll('[data-ingredient="take"]')];
 if(bench.job)return [];
 const targets=[...document.querySelectorAll('[data-ingredient]')].filter(btn=>
  ['torch','brewer','fryer'].includes(btn.dataset.ingredient)&&candidates([...bench.seq,btn.dataset.ingredient]).length);
 if(candidates([...bench.seq,'plate']).length)targets.push(...document.querySelectorAll('.empty-plate'));
 return targets;
}
document.addEventListener('pointerdown',e=>{
 if(!active()||e.button!==0)return;
 const el=e.target.closest('[data-ingredient],[data-bench],[data-plate]');
 if(!el||el.disabled)return;
 const index=el.dataset.bench;
 const bench=index!==undefined?run.benches[+index]:null;
 let id=el.dataset.ingredient;
 if(el.dataset.plate!==undefined)id=run.plates[+el.dataset.plate];
 if(bench?.seq.length)id=candidates([...bench.seq,'plate'])[0]||'raw-'+bench.seq.at(-1);
 if(!id)return;
 if(el.dataset.ingredient)id=ingredientArt(id);
 drag={el,id,pointer:e.pointerId,x:e.clientX,y:e.clientY};
});
document.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){
  drag.ghost=sprite(drag.id);drag.ghost.className='drag-ghost';document.body.append(drag.ghost);
  document.body.classList.add('dragging');
  dragTargets(drag.el).forEach(el=>el.classList.add('drop-hint'));
  $('trash').classList.toggle('drop-hint',drag.el.dataset.ingredient===undefined);
 }
 if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
});
document.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 const {el,ghost}=drag;endDrag();
 if(!ghost||!active())return;
 blockClickUntil=performance.now()+80;
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-guest],[data-bench],[data-plate],[data-ingredient],#trash');
 if(!target||target===el)return;
 if(el.dataset.ingredient&&target.dataset.bench!==undefined){
  run.bench=+target.dataset.bench;step(el.dataset.ingredient);renderBenches();
 }else if(el.dataset.plate!==undefined){
  run.selected=+el.dataset.plate;
  if(target.id==='trash')discard();
  else if(target.dataset.guest!==undefined)serve(+target.dataset.guest);
  renderPlates();
 }else if(el.dataset.bench!==undefined){
  run.bench=+el.dataset.bench;run.selected=-1;
  if(target.id==='trash')discard();
  else if(target.dataset.plate!==undefined)step('plate',+target.dataset.plate);
  else if(['torch','brewer','fryer','take'].includes(target.dataset.ingredient))step(target.dataset.ingredient);
 }
});
document.addEventListener('pointercancel',endDrag);
document.addEventListener('click',e=>{
 if(performance.now()<blockClickUntil){e.preventDefault();e.stopImmediatePropagation()}
},true);
let last=performance.now(), redraw=0;
function frame(now){
 const dt=Math.min(.12,(now-last)/1000);last=now;
 if(active())tick(dt);
 if(!$('home').hidden&&now>redraw){
  scene($('shop').getContext('2d'),true,now/1000);redraw=now+33;
 }
 requestAnimationFrame(frame);
}
const query=new URLSearchParams(location.search);
if(query.has('lobby')){
 try{const path=new URL(query.get('lobby'),location.href);if(path.origin===location.origin&&['https:','http:','file:'].includes(path.protocol))$('lobby').href=path.href}catch{}
}
if(location.protocol==='file:'&&!query.has('lobby'))$('lobby').href='https://huangchenxi202409-byte.github.io/Ctrl-AI.MSMK7025C.github.io/#game';
homeStats();scene($('shop').getContext('2d'),true,0);requestAnimationFrame(frame);

if(query.get('practice')==='30')beginLevel(30,true);
if(query.get('recipe')==='roe')show('魚籽軍艦食譜',el=>el.append(recipeCard('roe')));
