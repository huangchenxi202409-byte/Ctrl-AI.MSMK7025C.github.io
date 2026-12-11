import { menuData } from './data/content.js';
import { translations, localizedItem } from './data/i18n.js';
import { logo } from './components/icons.js';
import { plateMarkup } from './components/plates.js';
import { renderMenuShowcase } from './components/menu.js';
import { renderStoreShowcase } from './components/stores.js';

const app = document.querySelector('#app');
const featured = menuData.slice(0, 6);
let language = 'en';
try { language = window.localStorage.getItem('sushiro-language') === 'zh' ? 'zh' : 'en'; } catch { language = 'en'; }

function nav(t) { return `<header class="site-header"><a class="brand" href="#top" aria-label="Sushiro Hong Kong">${logo()}</a><nav aria-label="Primary navigation"><a href="#menu">${t.nav.menu}</a><a href="#locations">${t.nav.locations}</a><a href="#news">${t.nav.news}</a><a href="#about">${t.nav.about}</a></nav><a class="header-cta" href="#locations">${t.nav.book}</a><button class="language-toggle" type="button" aria-label="Change language">${t.nav.lang}</button></header>`; }
function hero(t) { return `<section class="hero real-sushi-hero" id="top"><div class="hero-copy"><p class="overline">${t.hero.overline}</p><h1>${t.hero.title}</h1><p>${t.hero.body}</p><div class="button-row"><a class="btn btn-primary" href="#menu">${t.hero.menu}</a><a class="btn btn-outline" href="#locations">${t.hero.store}</a></div></div><div class="hero-sushi-stage" aria-label="Salmon nigiri on a ceramic plate"><div class="hero-sushi-shadow"></div><div class="hero-sushi-photo" role="img" aria-label="Salmon nigiri"></div></div></section>`; }
function conveyor(t) { return `<section class="conveyor-section" aria-label="Sushi conveyor belt"><div class="conveyor-intro"><p class="overline">${t.conveyor.overline}</p><h2>${t.conveyor.title}</h2><p>${t.conveyor.body}</p></div><div class="conveyor-shell"><div class="conveyor-rail" aria-hidden="true"></div><div class="conveyor-window"><div class="conveyor-runner">${[...featured,...featured].map(raw=>plateMarkup(localizedItem(raw,t),'conveyor-plate',t)).join('')}</div></div><div class="conveyor-lip conveyor-lip-top" aria-hidden="true"></div><div class="conveyor-lip conveyor-lip-bottom" aria-hidden="true"></div></div></section>`; }
function about(t) { return `<section class="about-band" id="about"><div><p class="overline">${t.about.overline}</p><h2>${t.about.title}</h2></div><p>${t.about.body}</p></section>`; }
function news(t) { return `<section class="news-tease section" id="news"><div class="section-title"><p class="overline">${t.news.overline}</p><h2>${t.news.title}</h2></div><div class="news-row">${t.newsData.map((n,i)=>`<article><div class="news-cover news-cover-${i+1}" aria-hidden="true"></div><p class="overline">${n[1]}</p><h3>${n[0]}</h3><p>${n[2]}</p></article>`).join('')}</div></section>`; }
function footer(t) { return `<footer><div class="brand">${logo()}</div><p>${t.footer}</p><div><a href="#menu">${t.nav.menu}</a><a href="#locations">${t.nav.locations}</a><a href="#news">${t.nav.news}</a><a href="#about">${t.nav.about}</a></div></footer>`; }

function render() { const t=translations[language] || translations.en; document.documentElement.lang=language === 'en' ? 'en' : 'zh-HK'; app.innerHTML=`${nav(t)}<main>${hero(t)}${conveyor(t)}${about(t)}${renderMenuShowcase(t)}${renderStoreShowcase(t)}${news(t)}</main>${footer(t)}`; const toggle=app.querySelector('.language-toggle'); if(toggle) toggle.addEventListener('click',()=>{language=language === 'en' ? 'zh' : 'en';try{window.localStorage.setItem('sushiro-language',language)}catch{}render();}); }
render();