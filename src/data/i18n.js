const en = {
  nav:{menu:'Menu',locations:'Locations',news:'News',about:'About',book:'Book a table',lang:'繁中'},
  hero:{overline:'Sushiro Hong Kong',title:'Sushi that keeps<br>the good times rolling.',body:'Fresh sushi, bright flavours, and good times around the table.',menu:'Explore the menu',store:'Find a store'},
  conveyor:{overline:'Guest favorites',title:'Fan favourites are on the way.',body:'Hover over a plate to view its Sushiro Hong Kong menu details.'},
  about:{overline:'About Sushiro',title:'Every plate, just right.',body:'A cheerful kaiten-sushi experience bringing sushi, gunkan, rolls and desserts to your table. Menu and shop information is organised from Hong Kong’s public official information.'},
  menu:{overline:'Hong Kong menu',title:'Highlights from the Hong Kong menu.',note:'Names and prices are organised from Sushiro Hong Kong’s public menu. The public page does not provide item-level allergen or ingredient descriptions, so none are inferred.',filters:['All categories','From HK$12','Allergen information','Sort by popularity']},
  stores:{overline:'Locations',title:'Meet great sushi in Hong Kong.',list:'Shop directory',districts:'Hong Kong · Kowloon · New Territories',official:'Official shop information',tel:'TEL'},
  news:{overline:'From the belt',title:'What’s happening.'},
  footer:'This website is a design showcase. Menu names and prices are organised from Sushiro Hong Kong’s public menu; availability is subject to each shop’s announcements.',
  common:{allergen:'Allergens',unlisted:'Not listed on the public menu',officialItem:'Listed on Sushiro Hong Kong’s public menu.'},
  items:{tamago:['Tamago','Nigiri'],tuna:['Tuna','Nigiri'],'salmon-belly':['Salmon Belly','Nigiri'],'sweet-shrimp':['Sweet Shrimp Gunkan','Gunkan & Rolls'],'tuna-gunkan':['Spring Onion Tuna Gunkan','Gunkan & Rolls'],'avocado-roll':['Fried Shrimp Avocado Roll','Gunkan & Rolls'],'cucumber-roll':['Cucumber Roll','Gunkan & Rolls'],scallop:['Japanese Whole Scallop','Premium Two Pieces'],'tuna-toro':['Selected Fatty Tuna','Premium Two Pieces'],pudding:['Sushiro Classic Pudding','Desserts & Drinks']},
  storesData:{whampoa:['Kowloon','Whampoa Gourmet Place','Shop G10, G/F, Site 4, Whampoa Garden, Hung Hom, Kowloon','Daily (10:30–22:00)'],'tuen-mun':['New Territories','Tuen Mun Town Plaza','Shop 2192, 2/F, Phase 1, Tuen Mun Town Plaza, 1 Tuen Shun Street, Tuen Mun, New Territories','Sun–Thu (10:30–22:00); Fri, Sat & public-holiday eves (10:30–22:30)'],'wan-chai':['Hong Kong Island','Emperor Group Centre, Wan Chai','Shop 1, 2/F, Emperor Group Centre, 288 Hennessy Road, Wan Chai','Daily']},
  newsData:[['Supply notice','Hong Kong official menu','Items may be temporarily unavailable at individual shops depending on ingredient supply, without separate notice.'],['Shop hours','Shop directory','Opening hours may be adjusted according to shop conditions; please refer to the actual situation on the day.'],['Menu categories','Hong Kong official menu','The public menu includes nigiri, gunkan & rolls, noodles & soup, sides, desserts & drinks, takeaway and premium two-piece selections.']]
};

const zh = {
  nav:{menu:'菜單',locations:'門店',news:'最新消息',about:'品牌故事',book:'訂座',lang:'English'},
  hero:{overline:'壽司郎香港',title:'好味壽司，<br>一直轉到你面前。',body:'新鮮壽司、明亮風味，和每一次圍桌而坐的好心情。',menu:'瀏覽菜單',store:'尋找門店'},
  conveyor:{overline:'人氣精選',title:'人氣壽司，正在送來。',body:'把游標停在盤子上，即可查看壽司郎香港菜單資料。'},
  about:{overline:'關於壽司郎',title:'每一碟，都是剛好的好味道。',body:'以回轉壽司的輕快節奏，把多款壽司、軍艦、卷物與甜品送到餐桌前；菜單與店舖資料依香港官方公開資訊整理。'},
  menu:{overline:'香港菜單',title:'香港官方菜單精選。',note:'名稱及價格按壽司郎香港公開菜單整理；官方公開頁未提供單品過敏原或食材介紹，故不作推測。',filters:['全部分類','HK$12 起','過敏原資料','人氣排序']},
  stores:{overline:'門店',title:'在香港，和好壽司見面。',list:'店舖一覽',districts:'香港 · 九龍 · 新界',official:'官方店舖資料',tel:'電話'},
  news:{overline:'傳送帶消息',title:'活動消息。'},
  footer:'網站為設計展示。菜單名稱與價格按壽司郎香港公開菜單整理；供應內容以店舖公布為準。',
  common:{allergen:'過敏原',unlisted:'官方公開菜單未列明',officialItem:'壽司郎香港官方菜單列示品項。'},
  items:{tamago:['玉子燒','握壽司'],tuna:['吞拿魚','握壽司'],'salmon-belly':['三文魚腩','握壽司'],'sweet-shrimp':['甜蝦軍艦','軍艦・卷物'],'tuna-gunkan':['蔥花吞拿魚軍艦','軍艦・卷物'],'avocado-roll':['炸蝦牛油果卷','軍艦・卷物'],'cucumber-roll':['青瓜卷','軍艦・卷物'],scallop:['日本產原隻帆立貝','嚴選二貫'],'tuna-toro':['特選大吞拿魚腩','嚴選二貫'],pudding:['壽司郎經典布甸','甜品・飲料']},
  storesData:{whampoa:['九龍','黃埔享膳坊店','九龍紅磡黃埔天地享膳坊（第4期）地下G10號舖','星期一至日（10:30–22:00）'],'tuen-mun':['新界','屯門市廣場店','新界屯門屯順街1號屯門市廣場1期2樓2192號舖','星期日至四（10:30–22:00）；星期五、六及公眾假期前夕（10:30–22:30）'],'wan-chai':['香港','灣仔英皇集團中心店','灣仔軒尼斯道288號英皇集團中心2樓1號舖','星期一至日']},
  newsData:[['供應提示','香港官方菜單','各分店所提供之商品有可能因應食材供應而暫停提供，恕不另行通知。'],['店舖營業時間','店舖一覽','營業時間有可能會因應店舖情況而有所調整，一切以當天實際情況為準。'],['菜單分類','香港官方菜單','官方公開菜單分為握壽司、軍艦・卷物、麵類・湯類、副餐類、甜品・飲料、外賣自取及嚴選二貫。']]
};

export const translations = { en, zh };
export function localizedItem(item, t) { const [name, category] = t.items[item.id] || [item.name, item.category]; return {...item, name, category, description:t.common.officialItem, allergens:[t.common.unlisted]}; }
