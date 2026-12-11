import { menuData } from '../data/content.js';
import { localizedItem } from '../data/i18n.js';
import { plateMarkup } from './plates.js';

export function renderMenuShowcase(t) {
  return `<section class="menu-showcase section" id="menu"><div class="section-title"><p class="overline">${t.menu.overline}</p><h2>${t.menu.title}</h2></div>
  <p class="source-note">${t.menu.note}</p>
  <div class="static-filter-row" aria-hidden="true">${t.menu.filters.map(x=>`<span>${x}</span>`).join('')}</div>
  <div class="menu-grid static-menu">${menuData.map(raw=>{const x=localizedItem(raw,t);return `<article class="menu-card">${plateMarkup(x,'card-plate',t)}<div><p class="overline">${x.category}</p><h3>${x.name}</h3><p>${x.description}</p><strong>HK$${x.price}</strong><small>${t.common.allergen}: ${x.allergens.join('、')}</small></div></article>`}).join('')}</div></section>`;
}
