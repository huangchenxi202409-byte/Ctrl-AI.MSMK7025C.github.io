import { menuData } from '../data/content.js';
import { plateMarkup } from './plates.js';

export function renderMenuShowcase() {
  return `<section class="menu-showcase section"><div class="section-title"><p class="overline">Hong Kong menu</p><h2>香港官方菜單精選。</h2></div>
  <p class="source-note">名稱及價格按壽司郎香港公開菜單整理；官方公開頁未提供單品過敏原或食材介紹，故不作推測。</p>
  <div class="static-filter-row" aria-hidden="true"><span>全部分類</span><span>HK$12 起</span><span>過敏原資料</span><span>人氣排序</span></div>
  <div class="menu-grid static-menu">${menuData.map(x=>`<article class="menu-card">${plateMarkup(x,'card-plate')}<div><p class="overline">${x.category}</p><h3>${x.name}</h3><p>${x.description}</p><strong>HK$${x.price}</strong><small>過敏原：${x.allergens.join('、')}</small></div></article>`).join('')}</div></section>`;
}
