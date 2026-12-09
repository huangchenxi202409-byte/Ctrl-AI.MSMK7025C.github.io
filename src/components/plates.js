import { menuData } from '../data/content.js';

export function plateMarkup(item, cls='') {
  return `<button class="sushi-plate ${cls}" data-food="${item.id}" aria-label="Learn about ${item.name}">
    <span class="plate-rim"><span class="food-art food-${item.id}">${item.image}</span></span>
    <span class="plate-name">${item.name}</span>
  </button>`;
}

export function showFoodModal(id) {
  const item = menuData.find(x=>x.id===id); if (!item) return;
  const modal = document.querySelector('#food-modal');
  modal.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-label="${item.name}">
    <button class="modal-close" data-close aria-label="Close">×</button>
    <div class="modal-art food-${item.id}">${item.image}</div>
    <div><p class="overline">${item.category}</p><h2>${item.name}</h2><p class="modal-price">$${item.price.toFixed(2)}</p><p>${item.description}</p>
    <div class="allergens"><b>Allergens</b>${item.allergens.length ? item.allergens.map(a=>`<span>${a}</span>`).join('') : '<span>None listed</span>'}</div></div>
  </div>`;
  modal.hidden=false; document.body.classList.add('modal-open');
}

export function plateInteractions() {
  document.addEventListener('click', e => {
    const food=e.target.closest('[data-food]'); if(food) showFoodModal(food.dataset.food);
    if(e.target.matches('[data-close]') || e.target.id==='food-modal') { document.querySelector('#food-modal').hidden=true; document.body.classList.remove('modal-open'); }
  });
}
