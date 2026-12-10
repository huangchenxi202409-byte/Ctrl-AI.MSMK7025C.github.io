import { menuData, newsData } from './data/content.js';
import { logo } from './components/icons.js';
import { plateMarkup } from './components/plates.js';
import { renderMenuShowcase } from './components/menu.js';
import { renderStoreShowcase } from './components/stores.js';

const app = document.querySelector('#app');
const featured = menuData.slice(0, 6);

const nav = () => `<header class="site-header">
  <a class="brand" href="#top" aria-label="Sushiro Hong Kong">${logo()}</a>
  <nav aria-label="Primary navigation"><a href="#menu">Menu</a><a href="#locations">Locations</a><a href="#news">News</a><a href="#about">About</a></nav>
  <a class="header-cta" href="#locations">Book a table</a>
</header>`;

const hero = () => `<section class="hero real-sushi-hero" id="top">
  <div class="hero-copy"><p class="overline">Sushiro Hong Kong</p><h1>Sushi that keeps<br>the good times rolling.</h1><p>新鮮壽司、明亮風味，和每一次圍桌而坐的好心情。</p><div class="button-row"><a class="btn btn-primary" href="#menu">Explore the menu</a><a class="btn btn-outline" href="#locations">Find a store</a></div></div>
  <div class="hero-sushi-stage" aria-label="Salmon nigiri on a ceramic plate"><div class="hero-sushi-shadow"></div><div class="hero-sushi-photo" role="img" aria-label="真實風格的三文魚壽司"></div></div>
</section>`;

const conveyor = () => `<section class="conveyor-section" aria-label="Sushi conveyor belt">
  <div class="conveyor-intro"><p class="overline">Guest favorites</p><h2>人氣壽司，正在送來。</h2><p>把游標停在盤子上，即可查看壽司郎香港菜單資料。</p></div>
  <div class="conveyor-shell"><div class="conveyor-rail" aria-hidden="true"></div><div class="conveyor-window"><div class="conveyor-runner">${[...featured, ...featured].map(item => plateMarkup(item, 'conveyor-plate')).join('')}</div></div><div class="conveyor-lip conveyor-lip-top" aria-hidden="true"></div><div class="conveyor-lip conveyor-lip-bottom" aria-hidden="true"></div></div>
</section>`;

const about = () => `<section class="about-band" id="about"><div><p class="overline">About Sushiro</p><h2>每一碟，都是剛好的好味道。</h2></div><p>以回轉壽司的輕快節奏，把多款壽司、軍艦、卷物與甜品送到餐桌前；菜單與店舖資料依香港官方公開資訊整理。</p></section>`;

const news = () => `<section class="news-tease section" id="news"><div class="section-title"><p class="overline">From the belt</p><h2>活動消息。</h2></div><div class="news-row">${newsData.map((n, i) => `<article><div class="news-cover news-cover-${i + 1}" aria-hidden="true"></div><p class="overline">${n.date}</p><h3>${n.title}</h3><p>${n.summary}</p></article>`).join('')}</div></section>`;
const footer = () => `<footer><div class="brand">${logo()}</div><p>網站為設計展示。菜單名稱與價格按壽司郎香港公開菜單整理；供應內容以店舖公布為準。</p><div><a href="#menu">Menu</a><a href="#locations">Locations</a><a href="#news">News</a><a href="#about">About</a></div></footer>`;

app.innerHTML = `${nav()}<main>${hero()}${conveyor()}${about()}${renderMenuShowcase()}${renderStoreShowcase()}${news()}</main>${footer()}`;
