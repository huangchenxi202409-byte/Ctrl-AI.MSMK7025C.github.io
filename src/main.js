import { menuData, newsData } from './data/content.js';
import { logo } from './components/icons.js';
import { plateMarkup } from './components/plates.js';
import { renderMenuShowcase } from './components/menu.js';
import { renderStoreShowcase } from './components/stores.js';

const app=document.querySelector('#app');
const nav=()=>`<header class="site-header"><div class="brand">${logo()}</div><nav><span>Menu</span><span>Locations</span><span>News</span><span>About</span></nav><span class="header-cta">Book a table</span></header>`;
const hero=()=>`<section class="hero static-hero"><div class="hero-copy"><p class="overline">Sushiro Hong Kong</p><h1>Sushi that keeps<br>the good times rolling.</h1><p>新鮮壽司、明亮風味，和每一次圍桌而坐的好心情。</p><div class="button-row"><span class="btn btn-primary">Explore the menu</span><span class="btn btn-outline">Find a store</span><span class="btn btn-plain">Hong Kong menu</span></div></div><div class="belt-wrap" aria-label="由右向左循環的壽司傳送帶"><div class="belt-horizontal"><div class="belt-track">${[...menuData,...menuData].map(x=>plateMarkup(x)).join('')}</div></div><p class="drag-tip">將游標停在壽司上，查看資料</p></div></section>`;
const popular=()=>`<section class="popular section"><div class="section-title"><p class="overline">Guest favorites</p><h2>人氣壽司在此集合。</h2></div><div class="plate-row">${menuData.slice(0,4).map(x=>plateMarkup(x)).join('')}</div></section>`;
const news=()=>`<section class="news-tease section"><div class="section-title"><p class="overline">From the belt</p><h2>活動消息。</h2></div><div class="news-row">${newsData.map(n=>`<article><div class="news-cover">${n.cover}</div><p class="overline">${n.date}</p><h3>${n.title}</h3><p>${n.summary}</p></article>`).join('')}</div></section>`;
const footer=()=>`<footer><div class="brand">${logo()}</div><p>網站為設計展示。菜單名稱與價格按壽司郎香港公開菜單整理；供應內容以店舖公布為準。</p><div><span>Menu</span><span>Locations</span><span>News</span><span>Reservations</span></div></footer>`;
app.innerHTML=`${nav()}<main>${hero()}${popular()}<section class="new-strip"><div><p class="overline">Just landed</p><h2>每一次轉到面前，都是新驚喜。</h2></div><p>以明亮、輕快的節奏，享受一盤又一盤的好味道。</p><span class="btn btn-white">See what’s new</span></section>${renderMenuShowcase()}${renderStoreShowcase()}${news()}</main>${footer()}`;
