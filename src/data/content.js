export const menuData = [
  { id:'salmon', name:'Atlantic Salmon', category:'Nigiri', price:3.5, image:'🍣', description:'Silky salmon over hand-pressed rice.', allergens:['Fish'], popular:true },
  { id:'tuna', name:'Lean Tuna', category:'Nigiri', price:3.5, image:'🍣', description:'Clean, delicate tuna with a touch of wasabi.', allergens:['Fish'], popular:true },
  { id:'shrimp', name:'Sweet Shrimp', category:'Nigiri', price:4, image:'🍤', description:'Tender shrimp with a bright, clean finish.', allergens:['Shellfish'], isNew:true },
  { id:'egg', name:'Tamago', category:'Nigiri', price:3, image:'🍳', description:'Gently sweet Japanese egg omelet.', allergens:['Egg','Soy','Wheat'] },
  { id:'roe', name:'Salmon Roe Gunkan', category:'Gunkan', price:4.5, image:'🟠', description:'Glossy salmon roe wrapped in crisp nori.', allergens:['Fish','Soy'] },
  { id:'spicy-tuna', name:'Spicy Tuna Gunkan', category:'Gunkan', price:4, image:'🌶️', description:'Tuna, scallion and a gentle spicy kick.', allergens:['Fish','Soy'], popular:true },
  { id:'california', name:'California Roll', category:'Rolls', price:5, image:'🥑', description:'Crab mix, avocado and cucumber rolled fresh.', allergens:['Shellfish','Egg','Soy'] },
  { id:'veggie', name:'Garden Roll', category:'Rolls', price:4.5, image:'🥒', description:'Avocado, cucumber and sesame in seaweed.', allergens:['Sesame','Soy'], isNew:true },
  { id:'mochi', name:'Strawberry Mochi', category:'Dessert', price:3.5, image:'🍓', description:'Soft rice cake with a strawberry heart.', allergens:['Milk'] },
  { id:'matcha', name:'Iced Matcha', category:'Drinks', price:3, image:'🍵', description:'Earthy matcha poured over ice.', allergens:[] }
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
