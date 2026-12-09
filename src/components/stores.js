export function renderStoreShowcase() {
  const stores=[['香港','灣仔英皇集團中心店','軒尼詩道288號英皇集團中心'],['九龍','黃埔時尚坊店','紅磡黃埔天地享膳坊'],['新界','大埔超級城B區店','安邦路8及10號大埔超級城B區']];
  return `<section class="store-showcase section"><div class="section-title"><p class="overline">Locations</p><h2>在香港，和好壽司見面。</h2></div><div class="static-search" aria-hidden="true">搜尋地區或店舖名稱　　<span>搜尋</span></div><div class="store-list">${stores.map(s=>`<article class="store-card"><div><p class="overline">${s[0]}</p><h3>${s[1]}</h3><p>${s[2]}</p></div><div class="store-meta"><span class="queue">店舖資料展示</span><p>堂食 · 外賣自取</p></div></article>`).join('')}</div></section>`;
}
