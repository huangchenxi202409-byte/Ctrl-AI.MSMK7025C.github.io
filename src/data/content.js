// Verified against the public Sushiro Hong Kong menu on 9 Dec 2026.
// The public menu lists item names and prices, but does not publish item-level
// ingredient descriptions or allergen declarations. Those fields stay explicit
// rather than being guessed.
export const menuData = [
  { id:'tamago', name:'玉子燒', category:'握壽司', price:12, image:'🍳', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], popular:true },
  { id:'tuna', name:'吞拿魚', category:'握壽司', price:12, image:'🍣', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], popular:true },
  { id:'salmon-belly', name:'三文魚腩', category:'握壽司', price:12, image:'🍣', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], popular:true },
  { id:'sweet-shrimp', name:'甜蝦軍艦', category:'軍艦・卷物', price:12, image:'🍤', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'] },
  { id:'tuna-gunkan', name:'蔥花吞拿魚軍艦', category:'軍艦・卷物', price:12, image:'🍣', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], popular:true },
  { id:'avocado-roll', name:'炸蝦牛油果卷', category:'軍艦・卷物', price:12, image:'🥑', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'] },
  { id:'cucumber-roll', name:'青瓜卷', category:'軍艦・卷物', price:12, image:'🥒', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'] },
  { id:'scallop', name:'日本產原隻帆立貝', category:'嚴選二貫', price:27, image:'🦪', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], isNew:true },
  { id:'tuna-toro', name:'特選大吞拿魚腩', category:'嚴選二貫', price:27, image:'🍣', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'], isNew:true },
  { id:'pudding', name:'壽司郎經典布甸', category:'甜品・飲料', price:22, image:'🍮', description:'壽司郎香港官方菜單列示品項。', allergens:['官方公開菜單未列明'] }
];

export const storeData = [
  { id:'nyc', city:'New York', address:'667 8th Avenue, New York, NY 10036', phone:'(212) 555-0198', hours:'Daily · 11 AM – 11 PM', dineIn:true, takeout:true, queue:'Walk-ins welcome · ~20 min' },
  { id:'arcadia', city:'Arcadia', address:'400 S. Baldwin Ave, Arcadia, CA 91007', phone:'(626) 555-0132', hours:'Daily · 11 AM – 10 PM', dineIn:true, takeout:true, queue:'Short wait · ~10 min' },
  { id:'garden', city:'Garden Grove', address:'9872 Chapman Ave, Garden Grove, CA 92840', phone:'(714) 555-0164', hours:'Daily · 11 AM – 10 PM', dineIn:true, takeout:true, queue:'Seats available now' },
  { id:'plano', city:'Plano', address:'7501 Lone Star Dr, Plano, TX 75024', phone:'(972) 555-0177', hours:'Daily · 11 AM – 10 PM', dineIn:true, takeout:false, queue:'Walk-ins welcome · ~15 min' }
];

export const newsData = [
  { title:'New plates, fresh reasons to gather', date:'May 14, 2026', cover:'🌸', summary:'Spring favorites have arrived on the belt — come find your new go-to.' },
  { title:'A happy hour worth rolling in for', date:'April 28, 2026', cover:'🍶', summary:'Weekday sips and small plates make an easy after-work plan.' },
  { title:'Meet the makers behind every plate', date:'March 08, 2026', cover:'👨‍🍳', summary:'A closer look at the people who keep our kitchens moving.' }
];

export const gameRecipes = [
  { name:'Salmon Nigiri', key:'salmon', ingredients:['rice','salmon'], emoji:'🍣' },
  { name:'Tuna Nigiri', key:'tuna', ingredients:['rice','tuna'], emoji:'🍣' },
  { name:'Shrimp Nigiri', key:'shrimp', ingredients:['rice','shrimp'], emoji:'🍤' },
  { name:'Avocado Roll', key:'roll', ingredients:['rice','avocado','nori'], emoji:'🥑' }
];
