const characterSources=/*CHARACTERS*/{};
const characterImages=Object.fromEntries(Object.entries(characterSources).map(([role,src])=>{
 const image=new Image();image.src=src;return [role,image];
}));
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
  else food(c,key,0,0);
 }else if(['salmon','tuna','shrimp','egg','seared'].includes(id)){
  rice(); const colors={salmon:['#ffb382','#e9604b'],tuna:['#ed8291','#bd3a57'],shrimp:['#fff0d5','#ee8a73'],egg:['#ffe69a','#e9a72d'],seared:['#e89559','#b65035']};
  fish(colors[id],id==='tuna'?'#f8a3a1':'#fff0c7');
  if(id==='egg')shape(c,34,17,12,37,4,'#37574d');
  if(id==='seared')for(let i=0;i<6;i++)oval(c,18+i*8,23+(i%2)*7,2,1.4,'#793c2b',null);
 }else if(id==='roe'){
  shape(c,13,23,53,31,10,gradient(c,23,31,'#5a7862','#253d38'));oval(c,39,25,26,11,'#fff0d3');
  for(let i=0;i<22;i++)oval(c,19+(i*13)%42,20+(i*7)%13,3.2,3.2,i%2?'#f68c48':'#f7a251','#b85a37',1);
 }else if(id==='roll'){
  [[26,30],[52,29],[40,44]].forEach(([a,b])=>{
   oval(c,a,b+6,16,12,'#526f54');oval(c,a,b,16,11,'#fff2d6');oval(c,a,b,7,5,'#86b76b');
   oval(c,a+2,b-1,3,3,'#ed977c',null);
  });
 }else if(id==='fried'){
  for(let j=0;j<2;j++){c.save();c.translate(j*17,j*10);line(c,[[14,48],[21,42],[31,32],[42,24],[49,22]],'#965629',14);line(c,[[14,48],[21,42],[31,32],[42,24],[49,22]],'#efb454',10);for(let i=0;i<8;i++)oval(c,15+i*4,47-i*3.4,1.5,1.2,'#ffe2a2',null);line(c,[[50,21],[57,15],[63,16]],'#d57553',5);c.restore()}
 }else if(['tea','cup','soup','bowl','broth','brewer','garnish'].includes(id)){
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
 const color=customers[index][5], sharp=[1,3,5].includes(index);
 const image=characterImages[dakkoRoles[index]];
 if(image?.naturalWidth){
  oval(c,60,108,40,7,'#53281e32',null);
  if(mood==='hurry'||mood==='angry'){c.translate(15,0);c.rotate(.10);c.translate(-12,-4)}
  const ratio=Math.min(105/image.naturalWidth,103/image.naturalHeight);
  const width=image.naturalWidth*ratio,height=image.naturalHeight*ratio;
  c.drawImage(image,60-width/2,105-height,width,height);
  if(chef){
   shape(c,42,6,37,11,5,'#fff6dd');shape(c,44,14,33,7,2,'#b7423c');
  }
  c.restore();return;
 }
 oval(c,60,108,43,8,'#53281e35',null);
 shape(c,32,72,56,34,14,index===1?'#668879':index===5?'#a83d35':'#b4483b');
 shape(c,46,79,28,24,6,'#fae7bc');
 if(index===2){oval(c,43,23,9,22,color);oval(c,75,23,9,22,color);oval(c,43,20,4,14,'#df9aab',null);oval(c,75,20,4,14,'#df9aab',null)}
 else if(sharp){for(const a of [29,90]){c.beginPath();c.moveTo(a-12,52);c.lineTo(a-4,18);c.lineTo(a+16,43);c.closePath();c.fillStyle=color;c.fill();c.lineWidth=2;c.strokeStyle=ink;c.stroke()}}
 else{oval(c,29,40,13,13,color);oval(c,89,40,13,13,color);oval(c,29,40,6,6,'#df937e',null);oval(c,89,40,6,6,'#df937e',null)}
 oval(c,60,62,42,32,gradient(c,31,62,color,'#cb896b'));
 oval(c,59,72,31,16,'#fff0d0',null);
 oval(c,35,70,7,4,'#e98678',null);oval(c,84,70,7,4,'#e98678',null);
 if(mood==='happy'){line(c,[[40,59],[44,55],[49,59]],ink,3);line(c,[[70,59],[74,55],[79,59]],ink,3)}
 else{oval(c,44,59,2.7,4,ink,null);oval(c,74,59,2.7,4,ink,null)}
 if(mood==='angry'||mood==='hurry'){line(c,[[39,50],[49,54]],ink,2.5);line(c,[[69,54],[79,50]],ink,2.5)}
 oval(c,59,68,4,2.6,ink,null);
 if(mood==='happy')oval(c,59,76,5,4,'#9a443a',null);
 else line(c,mood==='angry'?[[54,78],[59,75],[64,78]]:[[53,75],[59,78],[65,75]],ink,2);
 if(chef){
  shape(c,26,27,67,12,4,'#fff6dd');shape(c,27,14,64,18,8,'#fff3d8');
  oval(c,37,16,12,9,'#fff5de',null);oval(c,60,12,13,10,'#fff5de',null);oval(c,83,16,11,9,'#fff5de',null);
  shape(c,28,28,63,8,3,'#cd5144',null);
 }else if(index===5){
  line(c,[[46,37],[44,23],[53,28],[60,19],[66,28],[76,23],[74,37],[46,37]],'#8d552a',4);
  shape(c,46,32,28,6,2,'#f6d176',null);
 }else food(c,index===4?'roe':index===2?'egg':'salmon',40,14,.46);
 if(index===3){oval(c,99,82,15,12,'#eebc9f');oval(c,95,81,1.6,2,ink,null);oval(c,104,81,1.6,2,ink,null)}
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
