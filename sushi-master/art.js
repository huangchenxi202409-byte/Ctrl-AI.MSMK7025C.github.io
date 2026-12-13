const ingredientArt=id=>['rice','salmon','tuna','shrimp','egg','roe'].includes(id)?'raw-'+id:id;
const dakkoRoles=['bear','chick','rabbit','rabbit','otter','bear','otter'];
const ink='#683a2f';
function shape(c,x,y,w,h,r,fill,stroke=ink,lw=2){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function oval(c,x,y,w,h,fill,stroke=ink,lw=2){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function line(c,points,color,width=2){
 c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.lineCap='round';c.lineJoin='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function gradient(c,y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function food(c,id,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 oval(c,40,59,33,7,'#5a2d2424',null);
 const rice=(y=31)=>{
  shape(c,12,y,56,24,11,gradient(c,y,24,'#fffefa','#e7cbb1'));
  for(let i=0;i<20;i++)oval(c,17+(i*17)%46,y+5+(i*11)%15,1.7,1,'#d5bba582',null);
 };
 const fish=(colors,stripe)=>{
  shape(c,8,18,64,23,10,gradient(c,18,23,...colors));
  for(let i=0;i<5;i++)line(c,[[16+11*i,23],[21+11*i,27],[24+11*i,34]],stripe,2);
 };
 if(id.startsWith('raw-')){
  const key=id.slice(4), colors={salmon:['#ffb382','#e9604b'],tuna:['#ed8291','#bd3a57'],shrimp:['#fff0d5','#ee8a73'],egg:['#ffe69a','#e9a72d']};
  if(colors[key]){
   c.translate(2,10);fish(colors[key],key==='tuna'?'#f8a3a1':'#fff0c7');
   if(key==='shrimp')line(c,[[58,28],[69,20],[72,23]],'#cf6452',6);
  }else if(key==='rice'){rice(29)}
  else if(key==='roe'){
   const rows=[[18,24,30,36,42,48,54,60],[22,28,34,40,46,52,58],[27,33,39,45,51],[34,40,46]];
   rows.forEach((row,j)=>row.forEach((cx,i)=>{
    const cy=49-j*6+(i%2)*2;
    oval(c,cx,cy,4.4,4.4,i%3===0?'#ed7428':'#ff9f3c','#b85a2c',1);
    oval(c,cx-1.2,cy-1.4,1.1,1,'#ffd88c',null);
   }));
  }
  else food(c,key,0,0);
 }else if(['salmon','tuna','shrimp','egg','seared'].includes(id)){
  rice(); const colors={salmon:['#ffb382','#e9604b'],tuna:['#ed8291','#bd3a57'],shrimp:['#fff0d5','#ee8a73'],egg:['#ffe69a','#e9a72d'],seared:['#e89559','#b65035']};
  if(id==='tuna'){
   shape(c,8,16,65,26,5,gradient(c,16,26,'#c95376','#831d46'));
   line(c,[[16,23],[28,20],[51,21],[65,24]],'#ec9eb7',2.4);
   line(c,[[17,30],[35,28],[61,31]],'#df83a1',1.4);
  }else fish(colors[id],'#fff0c7');
  if(id==='egg')shape(c,34,17,12,37,4,'#37574d');
  if(id==='seared'){
   for(let i=0;i<5;i++)line(c,[[16+i*10,24],[22+i*10,33]],'#743522',2.9);
   line(c,[[14,31],[23,28],[33,31],[43,28],[55,31],[64,28]],'#fff2ad',2.8);
  }
  if(id==='shrimp')line(c,[[59,23],[68,15],[74,17],[69,22]],'#d75c4b',5);
 }else if(id==='roe'){
  shape(c,13,23,53,31,10,gradient(c,23,31,'#5a7862','#253d38'));oval(c,39,25,26,11,'#fff0d3');
  for(let i=0;i<22;i++)oval(c,19+(i*13)%42,20+(i*7)%13,3.2,3.2,i%2?'#f68c48':'#f7a251','#b85a37',1);
 }else if(id==='roll'){
  [[22,38],[42,33],[61,42]].forEach(([a,b])=>{
   oval(c,a,b+6,13,11,'#789455');oval(c,a,b,13,10,'#fff2d6');oval(c,a,b,6,5,'#86b76b');
   oval(c,a+2,b-1,3,3,'#ed977c',null);
  });
 }else if(id==='fried'){
  for(let j=0;j<2;j++){c.save();c.translate(j*17,j*10);line(c,[[14,48],[21,42],[31,32],[42,24],[49,22]],'#965629',14);line(c,[[14,48],[21,42],[31,32],[42,24],[49,22]],'#efb454',10);for(let i=0;i<8;i++)oval(c,15+i*4,47-i*3.4,1.5,1.2,'#ffe2a2',null);line(c,[[50,21],[57,15],[63,16]],'#d57553',5);c.restore()}
 }else if(id==='brewer'){
  shape(c,20,11,40,43,7,gradient(c,11,43,'#cfd8bd','#738a73'),'#52674d');
  shape(c,26,30,27,18,4,'#495b4e');shape(c,36,27,9,9,2,'#e3e8cc',null);
  oval(c,40,43,8,4,'#98bc61',null);oval(c,51,21,3,3,'#e4b46b',null);
 }else if(['tea','cup','soup','bowl','broth','garnish'].includes(id)){
  const soup=['soup','bowl','broth','garnish'].includes(id);
  const filled=!['cup','bowl'].includes(id);
  shape(c,soup?10:20,29,soup?60:40,29,11,gradient(c,29,29,soup?'#b86c4c':'#e8e6bb',soup?'#7d3c37':'#99af84'));
  oval(c,40,30,soup?31:20,10,filled?(soup?'#e3a26a':'#789746'):'#fff2d8');
  if(soup&&filled){for(let i=0;i<6;i++)shape(c,23+i*6,25+i%2*5,5,4,1,i%2?'#efe0af':'#6e9a57',null)}
  if(filled)for(let i=0;i<3;i++)line(c,[[28+i*11,17],[25+i*11,12],[30+i*11,6]],'#fff3d5',2.5);
 }else if(id==='rice'){shape(c,10,31,60,27,8,gradient(c,31,27,'#e4a86d','#b3704a'));rice(21);line(c,[[11,43],[69,43]],'#99623e',2)
 }else if(id==='nori'){for(let i=0;i<3;i++)shape(c,10+i*5,25+i*6,52,23,4,'#456652');for(let i=0;i<10;i++)line(c,[[22+i*4,40],[25+i*4,47]],'#728972',1)
 }else if(['cucumber','avocado','crab','sauce'].includes(id)){
  const colors={cucumber:['#4c8a56','#bad488'],avocado:['#78944d','#ead99b'],crab:['#cc6b5c','#fff2d8'],sauce:['#b25d4e','#f5ca9c']};
  for(let i=0;i<3;i++){shape(c,15+i*5,24+i*8,49,13,6,colors[id][0]);shape(c,19+i*5,27+i*8,40,6,3,colors[id][1],null)}
 }else if(id==='plate'||id==='belt'){oval(c,40,43,34,14,'#c87764');oval(c,40,39,34,14,'#edbba0');oval(c,40,38,24,8,'#fff3d5','#ad654a',1)
 }else if(id==='trash'){shape(c,24,21,32,37,6,'#a6aa84');shape(c,19,18,43,9,3,'#d6d3a6');for(let i=0;i<3;i++)line(c,[[32+i*8,31],[32+i*8,50]],'#65765b',2)
 }else{
  shape(c,12,25,56,32,7,gradient(c,25,32,'#c9956d','#986145'));
  shape(c,16,20,48,16,5,'#f4d6a3');oval(c,55,44,4,4,'#b73e31');
  if(id==='cut')line(c,[[23,43],[47,25],[54,24]],'#f9f0d9',6);
  if(id==='torch')line(c,[[31,27],[40,11],[44,23]],'#d45b35',6);
  if(id==='fryer'||id==='take')for(let i=0;i<3;i++)oval(c,25+i*10,25-i%2*6,3,3,'#fff0b5','#ad7042',1);
 }
 c.restore();
}
function animal(c,index,mood,x,y,s=1,chef=false){
 c.save();c.translate(x,y);c.scale(s,s);
 const role=dakkoRoles[index],edge='#30221f',white='#fffdf7';
 const otter=role==='otter',rabbit=role==='rabbit',bear=role==='bear',chick=role==='chick';
 const coat=otter?'#fff6e8':white;
 const salmon=['#fa8d37','#f06515'],tuna=['#f44640','#ca101e'],egg=['#ffe33e','#f6bf15'],prawn=['#ffb1be','#e56886'];
 const sushi=otter?tuna:rabbit?prawn:bear?salmon:egg;
 oval(c,60,111,36,5,'#492a2440',null);
 if(otter){
  c.save();c.translate(86,88);c.rotate(-.63);
  oval(c,7,7,9,22,coat,edge,2.7);c.restore();
 }
 if(chick){line(c,[[43,97],[43,107],[35,110]],edge,5.8);line(c,[[70,97],[70,107],[79,110]],edge,5.8);
  line(c,[[43,98],[43,107],[35,110]],'#f8bd31',3);line(c,[[70,98],[70,107],[79,110]],'#f8bd31',3);
 }else{
  oval(c,44,103,12,7,coat,edge,2.7);oval(c,73,103,12,7,coat,edge,2.7);
 }
 oval(c,59,78,30,27,coat,edge,2.7);
 if(rabbit){
  for(const [ear,angle] of [[43,-.30],[72,.26]]){
   c.save();c.translate(ear,21);c.rotate(angle);
   oval(c,0,0,8,18,white,edge,2.7);oval(c,0,-2,3,11,'#f1a5b0',null);c.restore();
  }
 }else if(!chick){
  oval(c,32,35,9,10,coat,edge,2.7);oval(c,84,35,9,10,coat,edge,2.7);
  oval(c,32,35,4,5,otter?'#e1a679':'#e7b894',null);oval(c,84,35,4,5,otter?'#e1a679':'#e7b894',null);
 }
 oval(c,58,49,34,25,coat,edge,2.7);
 if(chick){
  oval(c,62,24,4,6,'#e24b3e',edge,2);oval(c,56,26,4,6,'#e24b3e',edge,2);oval(c,66,27,4,4,'#e24b3e',edge,2);
 }
 oval(c,39,54,5,2.6,rabbit?'#f292a2':'#f1b49d',null);
 oval(c,77,54,5,2.6,rabbit?'#f292a2':'#f1b49d',null);
 if(mood==='happy'){
  line(c,[[42,47],[45,44],[48,47]],edge,2.5);line(c,[[68,47],[71,44],[74,47]],edge,2.5);
 }else{
  oval(c,45,47,2.2,3.3,edge,null);oval(c,71,47,2.2,3.3,edge,null);
 }
 if(mood==='angry'||mood==='hurry'){
  line(c,[[41,39],[49,42]],edge,2);line(c,[[67,42],[75,39]],edge,2);
 }
 if(chick){
  oval(c,58,55,9,6,'#ffda51',edge,2);line(c,[[52,55],[64,55]],edge,1.2);
 }else{
  oval(c,58,53,3.5,2.2,edge,null);
  line(c,mood==='angry'?[[52,61],[58,57],[64,61]]:[[53,57],[58,60],[63,57]],edge,1.8);
  if(otter)for(const side of [-1,1])for(let i=0;i<2;i++)line(c,[[58+side*14,55+i*3],[58+side*19,53+i*4]],edge,1);
 }
 shape(c,30,75,56,23,9,'#fff8e7',edge,2.7);
 for(let i=0;i<7;i++)oval(c,34+i*7,90+(i%2)*3,2,1,'#d9c5a2',null);
 if(rabbit){
  line(c,[[79,78],[89,68],[96,68],[91,77],[98,81],[89,83]],edge,7);
  line(c,[[79,78],[89,68],[96,68],[91,77],[98,81],[89,83]],'#e16d84',3);
 }
 shape(c,26,67,64,20,7,gradient(c,67,20,...sushi),edge,2.7);
 if(chick){
  shape(c,52,66,11,23,2,'#3e5041',edge,1.6);
 }else{
  for(let i=0;i<5;i++)line(c,[[34+i*10,70],[38+i*10,76],[39+i*10,82]],rabbit?'#fff2ec':otter?'#ff8176':'#ffbd75',2.6);
 }
 oval(c,30,81,7,6,coat,edge,2.2);oval(c,85,81,7,6,coat,edge,2.2);
 if(chef){
  shape(c,37,27,43,10,4,'#fff9ee',edge,2);
  oval(c,48,24,11,8,white,edge,2);oval(c,67,23,13,9,white,edge,2);
  shape(c,38,30,41,7,2,'#bf3935',edge,1.6);
 }else if(index===5){
  line(c,[[45,30],[43,18],[50,23],[58,15],[66,23],[75,18],[72,30],[45,30]],edge,4);
  shape(c,45,24,27,6,2,'#f5c84d',edge,1.5);
 }
 c.restore();
}
function sprite(id){
 const el=document.createElement('canvas');el.width=80;el.height=68;el.setAttribute('aria-hidden','true');food(el.getContext('2d'),id,0,0);return el;
}
function guestArt(el,index,mood){
 const c=el.getContext('2d');c.clearRect(0,0,120,115);animal(c,index,mood,0,0);
}
const scenery={};
function backdrop(c,home){
 const h=home?620:440;
 c.fillStyle=gradient(c,0,h,'#f9dbab','#d99e68');c.fillRect(0,0,1200,h);
 for(let i=0;i<18;i++){c.fillStyle=i%2?'#e7b47a33':'#fff4d249';c.fillRect(i*74,0,38,h);line(c,[[i*74,0],[i*74,h]],'#a862363c',2)}
 for(let i=0;i<6;i++){
  const x=52+i*227;shape(c,x,110,185,235,4,'#f4ddad','#815439',5);
  for(let j=1;j<4;j++)line(c,[[x+j*46,112],[x+j*46,342]],'#a26d45',3);
  for(let j=1;j<5;j++)line(c,[[x,110+j*46],[x+185,110+j*46]],'#a26d45',3);
 }
 shape(c,0,0,1200,44,0,gradient(c,0,44,'#713c2c','#4d2b25'),null);
 for(let i=0;i<7;i++){
  const x=i*174;shape(c,x,34,168,80+(i%2)*13,4,gradient(c,34,95,'#bb5140','#8f2f2a'),'#763729',2);
  line(c,[[x+7,47],[x+161,47]],'#e38867',2);
  if(i%2===0){oval(c,x+84,78,22,22,'#eebe90',null);oval(c,x+84,78,15,15,'#b95142',null);oval(c,x+84,78,6,6,'#eebe90',null)}
 }
 if(home){
  for(const x of [585,1085]){
   line(c,[[x,0],[x,89]],ink,4);
   oval(c,x,130,39,45,gradient(c,89,80,'#fff0b7','#efad62'),'#905034',4);
   for(let j=-2;j<=2;j++)line(c,[[x-30,130+j*12],[x+30,130+j*12]],'#c58051',1);
   shape(c,x-22,169,44,8,3,'#9e5839');
  }
  shape(c,700,133,283,94,8,'#6b3a2c','#f5c581',6);
  c.fillStyle='#fbe5b4';c.textAlign='center';c.font='900 37px sans-serif';c.fillText('迴 轉 壽 司',841,191);
 }
 const y=home?415:329;
 shape(c,0,y,1200,h-y,0,gradient(c,y,h-y,'#d79559','#a15736'),'#774630',4);
 for(let j=0;j<6;j++)line(c,[[0,y+15+j*25],[1200,y+15+j*25]],'#f3c08a6b',2);
 for(const x of [130,346,581,810,1075]){
  shape(c,x,y-33,24,47,5,'#803d30');shape(c,x+3,y-43,18,11,4,'#c25543');
  shape(c,x+29,y-12,23,22,4,'#dbe0b7');
 }
}
function scene(c,home,t){
 const key=home?'home':'kitchen';
 if(!scenery[key]){
  const base=document.createElement('canvas');base.width=1200;base.height=home?620:440;backdrop(base.getContext('2d'),home);scenery[key]=base;
 }
 c.drawImage(scenery[key],0,0);
 if(!home)return;
 animal(c,4,'happy',721,230+Math.sin(t*2)*3,1.69,true);
 animal(c,2,'happy',533,301+Math.sin(t*2+1)*2,1.25);
 animal(c,1,'neutral',974,291,1.38);
 shape(c,442,430,803,125,32,'#63453a','#f2bc7d',10);
 shape(c,455,444,795,89,25,'#806354','#4d372d',3);
 c.save();c.beginPath();c.roundRect(457,446,750,86,24);c.clip();
 for(let i=0;i<38;i++){const x=455+(i*25+t*21)%950;line(c,[[x,445],[x-17,535]],'#564237',3)}
 for(let i=0;i<8;i++){
  const x=450+(i*123+t*26)%980;oval(c,x,496,44,22,i%2?'#ce795e':'#e7b674','#5b3e32',3);
  oval(c,x,492,35,15,'#fae2ad',null);food(c,unlockOrder[i%8],x-36,445,.91);
 }
 c.restore();
 animal(c,3,'happy',877,487+Math.sin(t*2)*3,1.19);
}

function prepArt(bench){
 const canvas=document.createElement('canvas');canvas.width=170;canvas.height=95;canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d');
 shape(c,11,17,148,68,18,'#9c6646','#75462f',3);
 shape(c,9,10,152,68,18,gradient(c,10,68,'#ffdfad','#d79b67'),'#805036',3);
 for(let y=24;y<72;y+=13)line(c,[[19,y],[147,y]],'#9c623844',2);
 oval(c,145,26,5,5,'#a66b47');
 const done=candidates([...bench.seq,'plate'])[0];
 if(bench.burned){food(c,'fried',42,6,1.05);shape(c,62,35,45,15,7,'#543c32bb',null)}
 else if(done)food(c,done,38,5,1.14);
 else {
  const visual=bench.seq.filter(id=>!['fryer','torch','brewer','take','roll','cut'].includes(id)).slice(-5);
  if(!visual.length){c.setLineDash([4,5]);oval(c,80,43,34,19,'#fff3d43b','#a66b47',2);c.setLineDash([])}
  visual.forEach((id,i)=>{
   const x=43+(i-(visual.length-1)/2)*9,y=6+(visual.length-i-1)*4;
   food(c,'raw-'+id,x,y,.92);
  });
 }
 return canvas;
}
