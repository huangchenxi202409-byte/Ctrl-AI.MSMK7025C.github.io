export function plateMarkup(item, cls='', t=null) {
  const allergenLabel = t?.common?.allergen || 'Allergens';
  return `<article class="sushi-plate ${cls}" tabindex="0" aria-label="${item.name}，HK$${item.price}">
    <span class="plate-rim"><span class="food-art food-${item.id}" aria-hidden="true"></span></span>
    <span class="plate-name">${item.name}</span>
    <span class="plate-tooltip"><b>${item.name}</b><strong>HK$${item.price}</strong><small>${item.description}</small><small>${allergenLabel}: ${item.allergens.join('、')}</small></span>
  </article>`;
}
