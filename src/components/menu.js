import { menuData } from '../data/content.js';
import { plateMarkup } from './plates.js';

export function renderMenuPage() {
 return `<section class="page-heading"><p class="overline">Sample menu data</p><h1>Find your next favorite.</h1><p>Filter our example menu by what sounds good today.</p></section>
 <section class="filter-bar" aria-label="Menu filters">
  <label>Category<select id="menu-category"><option>All</option>${['Nigiri','Gunkan','Rolls','Dessert','Drinks'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label>Price<select id="menu-price"><option value="0">Any price</option><option value="3.5">Up to $3.50</option><option value="4.5">Up to $4.50</option></select></label>
  <label>Exclude allergen<select id="menu-allergen"><option>None</option>${['Fish','Shellfish','Egg','Soy','Wheat','Sesame','Milk'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label>Sort<select id="menu-sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="az">Name: A–Z</option></select></label>
 </section><section id="menu-results" class="menu-grid"></section>`;
}
export function bindMenuPage() {
 const update=()=>{let d=[...menuData],cat=document.querySelector('#menu-category').value,price=+document.querySelector('#menu-price').value,allergen=document.querySelector('#menu-allergen').value,sort=document.querySelector('#menu-sort').value;
  if(cat!=='All')d=d.filter(x=>x.category===cat); if(price)d=d.filter(x=>x.price<=price); if(allergen!=='None')d=d.filter(x=>!x.allergens.includes(allergen));
  if(sort==='low')d.sort((a,b)=>a.price-b.price); if(sort==='high')d.sort((a,b)=>b.price-a.price); if(sort==='az')d.sort((a,b)=>a.name.localeCompare(b.name));
  document.querySelector('#menu-results').innerHTML=d.length?d.map(x=>`<article class="menu-card">${plateMarkup(x,'card-plate')}<div><p class="overline">${x.category}</p><h2>${x.name}</h2><p>${x.description}</p><strong>$${x.price.toFixed(2)}</strong></div></article>`).join(''):'<p>No plates meet those filters.</p>';
 }; document.querySelectorAll('.filter-bar select').forEach(el=>el.addEventListener('change',update)); update();
}
