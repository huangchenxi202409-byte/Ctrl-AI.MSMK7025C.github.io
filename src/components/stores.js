import { storeData } from '../data/content.js';
export function renderStoreShowcase(t) {
  return `<section class="store-showcase section" id="locations"><div class="section-title"><p class="overline">${t.stores.overline}</p><h2>${t.stores.title}</h2></div><div class="static-search" aria-hidden="true">${t.stores.list}　　<span>${t.stores.districts}</span></div><div class="store-list">${storeData.map(s=>{const [district,name,address,hours]=t.storesData[s.id];return `<article class="store-card"><div><p class="overline">${district}</p><h3>${name}</h3><p>${address}</p></div><div class="store-meta"><span class="queue">${t.stores.official}</span><p>${hours}<br>${t.stores.tel}: ${s.phone}</p></div></article>`}).join('')}</div></section>`;
}
