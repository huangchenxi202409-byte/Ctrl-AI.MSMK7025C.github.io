const dishes = [
 {name:'三文魚', topping:`
  <path fill="#F18E6F" d="M-48-35Q-40-48-17-49L36-46Q53-43 48-26L39-12Q33-26 17-23L-20-19Q-40-17-49-23Z"/>
  <path fill="none" stroke="#FFCFAB" stroke-width="4" d="m-29-44 19 22m5-25 21 23M20-46l19 19"/>`},
 {name:'玉子', topping:`
  <path fill="#FFE179" d="M-45-44Q-41-50-31-50H34Q43-50 46-43L49-28Q50-22 42-20H-43Q-51-20-50-28Z"/>
  <path fill="#344537" d="M-9-51H10L13-5H-11Z"/>
  <path fill="none" stroke="#AA7243" stroke-width="2" d="M-39-32h22m37 0h19"/>`},
 {name:'赤蝦', topping:`
  <path fill="#FFF1D9" d="M-48-31Q-45-49-19-48Q5-49 32-37L44-43L56-42L47-30L55-23L40-21L31-29Q11-20-29-20Q-50-20-48-31Z"/>
  <path fill="none" stroke="#ED896D" stroke-width="5" d="M-32-43q-6 10-1 18m18-20q-4 13 1 20M4-42q-3 12 4 14m11-10v7"/>`},
 {name:'吞拿魚', topping:`
  <path fill="#DA6A77" d="M-50-35Q-41-46-22-49L25-48Q48-47 51-32L48-22Q40-17 27-22L-20-20Q-45-16-50-23Z"/>
  <path fill="none" stroke="#F5A3A7" stroke-width="3" d="M-34-34q24-12 59-6M-9-29q17-6 41-5"/>`}
];

const svg = `<svg class="scene" viewBox="0 0 420 270" aria-hidden="true">
 <defs>
  <pattern id="belt-treads" width="23" height="12" patternUnits="userSpaceOnUse"><path d="M1 0v12" stroke="#D7AC86" stroke-width="2"/></pattern>
 </defs>
 <ellipse cx="207" cy="133" rx="147" ry="109" fill="#FFE4B7"/>
 <path d="M66 111q16-48 65-63m170 7q46 20 55 52" fill="none" stroke="#FFFBED" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 10"/>
 <g class="standing-bear" stroke="#523B2E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="170" cy="214" rx="71" ry="10" fill="#E5BB96" stroke="none"/>
  <path d="M123 181q-21 9-23 26-1 10 19 10l28-2 9-20m29 1 6 18 29 3q17-1 15-10-3-19-24-23" fill="#FFFDF7"/>
  <path d="M135 112Q108 131 108 175q0 30 45 30h33q43-2 41-33-2-37-26-61Z" fill="#FFFDF7"/>
  <ellipse cx="167" cy="172" rx="30" ry="23" fill="#F9EAD7" stroke="none"/>
  <circle cx="118" cy="56" r="21" fill="#FFFDF7"/>
  <circle cx="206" cy="51" r="21" fill="#FFFDF7"/>
  <path d="M109 54q0-10 12-9m78-1q10-6 15 5" fill="none" stroke="#F6C6BA" stroke-width="7"/>
  <path d="M103 83q1-43 58-46 56-3 67 40 10 43-31 56-33 10-65-3-31-13-29-47Z" fill="#FFFDF7"/>
  <ellipse cx="132" cy="99" rx="10" ry="6" fill="#F6B0A2" stroke="none"/>
  <ellipse cx="206" cy="96" rx="10" ry="6" fill="#F6B0A2" stroke="none"/>
  <path d="M165 91q7-4 13 0l-6 5Z" fill="#523B2E" stroke-width="2"/>
  <g class="face idle-face">
   <ellipse cx="146" cy="81" rx="3" ry="5" fill="#523B2E" stroke="none"/>
   <ellipse cx="188" cy="79" rx="3" ry="5" fill="#523B2E" stroke="none"/>
   <path d="M171 95q-2 12-9 7m10-4q5 8 10 3" fill="none" stroke-width="2.5"/>
  </g>
  <g class="face hit-face">
   <path d="M139 83q6-10 13 0m29-1q6-10 13-1" fill="none" stroke-width="3"/>
   <path d="M159 101q12 5 26-3-2 15-12 16-9-1-14-13Z" fill="#CA655D" stroke-width="2.5"/>
   <path d="M169 111q5-5 11-4" stroke="#FFB2A0" stroke-width="3"/>
  </g>
  <g class="face miss-face">
   <path d="m139 75 12 4m32-2 11-6m-53 13 5 2m41-3 5-2m-31 23q7-7 12-2t10-1" fill="none" stroke-width="3"/>
   <path d="M219 89q15 14 9 21-5 5-10 0-6-6 1-21Z" fill="#80C5D2" stroke="#497D85" stroke-width="2"/>
  </g>
  <g class="wasabi-tube">
   <path d="M207 117q-3-11-14-12-8 2-7 14l7 20Z" fill="#FFFDF7"/>
   <g transform="rotate(25 231 149)">
    <path d="M210 126h44l-6 43q-2 9-14 10-13 1-16-7Z" fill="#8CBC4D"/>
    <path d="M208 123h48v8h-48Z" fill="#D6E8A4"/>
    <path d="M225 177h15v10h-15Z" fill="#E9F5CA"/>
    <ellipse cx="232" cy="151" rx="13" ry="12" fill="#E7F1C6" stroke="none"/>
    <path d="M226 155q0-9 13-11-1 11-13 11Zm0 0-3 3" fill="#4D7A30" stroke="#4D7A30" stroke-width="2"/>
   </g>
   <path d="M207 146q10-8 19-3 8 7 2 14-12 9-22 5" fill="#FFFDF7"/>
   <path d="m224 147-4 5" fill="none" stroke-width="2"/>
  </g>
 </g>
 <g class="scene-sparks" fill="#FFCC54" stroke="#B57336" stroke-width="2">
  <path d="m109 82 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"/>
  <path d="m280 118 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>
  <path d="m293 86 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z"/>
 </g>
 <rect x="0" y="222" width="420" height="30" rx="10" fill="#E9BF9B"/>
 <rect x="0" y="236" width="420" height="12" fill="url(#belt-treads)"/>
 <path d="M0 236h420m-420 15h420" stroke="#A86E50" stroke-width="2"/>
 <g id="dishes" transform="translate(220 231)"></g>
</svg>`;

function plate(index, reaction = '') {
 const {name,topping} = dishes[index];
 return `<g class="dish ${reaction}" data-sushi="${name}">
  <ellipse cy="11" rx="76" ry="13" fill="#885741" opacity=".2"/>
  <path d="M-75 0Q-72 18 0 18T75 0Z" fill="#D75C54" stroke="#523B2E" stroke-width="3"/>
  <ellipse rx="75" ry="12" fill="#FFF5DF" stroke="#523B2E" stroke-width="3"/>
  <ellipse rx="62" ry="8" fill="#FFC6A9"/>
  <g stroke="#523B2E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
   <path d="M-46-24q8-16 33-17h33q24 2 26 16l3 13Q46 6 8 7h-24q-36-2-34-17Z" fill="#FFFDF7"/>
   <path d="m-31-11 5 2m9 6 6 2m22-2 5-1m13-7 6-1" fill="none" stroke="#D9BF9F" stroke-width="2"/>
   ${topping}
  </g>
  ${reaction === 'leaving' ? '<path d="M-9-47q2-5 7-5 1-6 6-5 4 1 4 5 8-1 10 7-11 3-27 0Z" fill="#8CBC4D" stroke="#527935" stroke-width="2"/>' : ''}
  ${reaction === 'overfilled' ? '<path d="M-23-44q-1-8 12-12 0-9 8-10 1-11 10-11 9 3 8 13 10 2 10 12 12 2 12 11-22 8-60-3Z" fill="#8CBC4D" stroke="#527935" stroke-width="2.5"/>' : ''}
 </g>`;
}

export function mountArt(stage) {
 stage.insertAdjacentHTML('afterbegin', svg);
 const tray = stage.querySelector('#dishes');
 let current = 0;
 return {
  reset() {
   current = 0;
   tray.innerHTML = plate(current);
  },
  react(hit) {
   if (!hit) {
    tray.innerHTML = plate(current, 'overfilled');
    return;
   }
   const previous = current;
   current = (current + 1) % dishes.length;
   const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
   tray.innerHTML = reduced ? plate(current) : plate(previous, 'leaving') + plate(current, 'arriving');
  },
  settle() {
   tray.innerHTML = plate(current);
  }
 };
}
