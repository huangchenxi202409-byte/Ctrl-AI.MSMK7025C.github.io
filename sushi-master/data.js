const R = {
 salmon:['三文魚壽司',24,['rice','salmon','plate']],
 tuna:['吞拿魚壽司',26,['rice','tuna','plate']],
 shrimp:['鮮蝦壽司',28,['rice','shrimp','plate']],
 egg:['玉子燒壽司',30,['rice','egg','nori','plate']],
 roe:['魚籽軍艦',37,['rice','nori','roe','plate']],
 roll:['加州卷',46,['nori','rice','cucumber','avocado','crab','roll','cut','plate']],
 seared:['炙燒三文魚',43,['rice','salmon','torch','sauce','plate']],
 fried:['日式炸蝦',42,['shrimp','fryer','take','plate']],
 tea:['抹茶',21,['cup','brewer','plate']],
 soup:['味噌湯',29,['bowl','broth','garnish','plate']]
};
const labels = {
 rice:'醋飯',salmon:'三文魚',tuna:'吞拿魚',shrimp:'鮮蝦',egg:'玉子燒',nori:'海苔',roe:'魚籽',cucumber:'青瓜',avocado:'牛油果',crab:'蟹柳',
 roll:'捲製',cut:'切件',torch:'炙燒爐',sauce:'沙律醬',fryer:'炸鍋',take:'取出炸物',cup:'茶杯',brewer:'茶飲機',bowl:'湯碗',broth:'盛味噌湯',garnish:'蔥花豆腐',plate:'放上傳送帶'
};
const customers = [
 ['三文魚白熊','普通客',30,1,2,'#dba777',.12],
 ['玉子小雞','上班族',20,1,2,'#ef9b60',.27],
 ['赤蝦兔','學生',35,1,2,'#e6cbe8',.10],
 ['赤蝦兔・雙人席','情侶',40,3,4,'#efb2a1',.15],
 ['吞拿魚海獺','美食家',25,2,3,'#b18a6d',.23],
 ['三文魚白熊・VIP','VIP',32,2,3,'#e8b452',.21],
 ['吞拿魚海獺・月見客','隱藏客',42,2,4,'#aaa6ce',.25]
];
const upgrades = {
 rice:['醋飯桶','縮短醋飯備料時間',45], bench:['料理台','每級增加一個製作位置',65], torch:['炙燒設備','每級縮短炙燒時間',70], fryer:['炸鍋','每級增加一個炸籃',75], brewer:['茶飲機','每級縮短沖茶時間',60], belt:['回轉傳送帶','每級增加一個成品位置',55], quality:['高級食材','每級提高售價 8%',85], decor:['餐廳裝修','每級增加顧客 3 秒耐心',70], helper:['招募助手','清空的空料理台自動備醋飯，優先準備單點握壽司',95]
};
const chapters=['初入壽司郎','午餐高峰','軍艦與卷物','炙燒大師','晚餐大作戰','金牌店長'];
// 秒數、營業額、來客數、最大訂單份數、可用食譜階段、任務類型、任務數值
const tables=[
 [45,55,4,1,1,'serve',2],[52,82,5,1,2,'serve',3],[57,105,6,1,3,'combo',3],[65,139,6,2,4,'serve',4],[70,175,7,2,4,'loss',1],
 [72,210,8,2,5,'combo',4],[75,245,9,2,5,'serve',6],[78,275,10,2,5,'tips',20],[82,300,10,2,5,'combo',5],[86,350,11,3,5,'loss',2],
 [78,300,9,2,6,'dish',2],[83,330,10,2,6,'combo',5],[88,365,11,3,7,'dish',2],[92,415,12,3,7,'tips',28],[96,460,13,3,7,'serve',8],
 [88,395,10,2,8,'dish',2],[94,440,11,3,8,'combo',6],[100,490,12,3,9,'dish',2],[104,525,13,3,9,'tips',35],[108,575,14,3,9,'loss',2],
 [105,540,13,3,10,'dish',2],[110,590,14,3,10,'vip',1],[115,650,15,4,10,'combo',7],[120,705,16,4,10,'tips',45],[125,760,17,4,10,'serve',12],
 [125,780,18,4,10,'loss',3],[130,845,19,4,10,'combo',9],[135,905,20,4,10,'vip',2],[142,995,21,4,10,'tips',60],[150,1100,23,4,10,'serve',16]
];
const unlockOrder=['salmon','tuna','shrimp','egg','tea','roe','roll','seared','fried','soup'];
const levels=tables.map(([time,target,count,complex,stage,task,goal],i)=>({
 id:i+1,time,target,count,complex,task,goal,menu:unlockOrder.slice(0,stage),
 seats:i<5?3:i<17?4:5, waveSize:i===0?1:i<5?2:i<20?3:4, prepTime:i<5?3.5:2.5, chapter:chapters[Math.floor(i/5)],
 stars:[target,Math.ceil(target*1.23),Math.ceil(target*1.47)]
}));
const badges=[
 ['first','初次開店','完成第一位客人的整張訂單',s=>s.orders>=1],
 ['triple','三星店長','任意關卡獲得三星',s=>Object.values(s.records).some(r=>r.stars===3)],
 ['combo','行雲流水','最高連擊達到 10',s=>s.bestCombo>=10],
 ['fever','黃金時段','觸發一次 Fever Time',s=>s.fevers>=1],
 ['hidden','月見來客','通過第 25 關，解鎖吞拿魚海獺・月見客',s=>s.level>=26],
 ['master','金牌店長','通過第 30 關',s=>s.records[30]?.stars>=1]
];
