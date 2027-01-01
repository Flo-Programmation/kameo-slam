// Mascotte de l'appli : un caméléon en SVG, il prend la couleur du thème.
import { $, $$, app } from '../noyau/dom.js';
import { son } from '../noyau/sons.js';

const SKINS={home:['#A99BFF','#6C55E0','#33257F'],cyber:['#FF8595','#E03A5C','#8C1440'],sql:['#A99BFF','#6C55E0','#33257F'],web:['#FFC46B','#E8871E','#8A4A05'],php:['#48E0C4','#1FA6A6','#0D5C75'],java:['#E9A77B','#B8602F','#6B2E12'],kt:['#E59BFF','#A247D6','#57197F'],it:['#7CB8EA','#2F7FB5','#12425F']};
let uid=0;
export function kameo(skin='home',mini){
 const [a,b,c]=SKINS[skin]||SKINS.home,g='g'+(++uid);
 return `<div class="kbox"><svg class="kameo${mini?' mini':''}" viewBox="0 0 270 220" role="img" aria-label="Kaméo le caméléon">
<defs><linearGradient id="${g}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<path d="M8 188C70 176 160 196 252 172" fill="none" stroke="#7A4A32" stroke-width="13" stroke-linecap="round"/><path d="M30 185q-8-28-28-30q2 28 28 30zM228 178q6 30 30 28q-4-28-30-28z" fill="#5BA55B"/>
<g class="tail"><path d="M82 138C42 132 18 162 34 194C50 222 98 214 94 188C91 170 64 168 62 186C61 196 74 200 78 192" fill="none" stroke="url(#${g})" stroke-width="15" stroke-linecap="round"/></g>
<g class="body"><path class="tongue" d="M236 110q20-4 34 6" fill="none" stroke="#FF5C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M66 150C62 92 108 62 148 74C166 40 196 20 208 30C206 46 210 56 224 66C244 80 254 100 240 112C224 126 200 122 188 130C178 160 150 178 116 176C90 176 70 168 66 150Z" fill="url(#${g})"/>
<path d="M92 160C112 176 158 170 180 134C166 146 120 152 92 160Z" fill="#fff" opacity=".6"/><path d="M188 112q22 8 50-4" fill="none" stroke="#1D1450" stroke-width="4" stroke-linecap="round"/>
<path d="M70 118l-9-9 13-1-6-13 14 4 0-14 12 9 7-13 7 12 11-9 3 13" fill="#FFC857"/><g fill="#FFC857"><circle cx="104" cy="112" r="7"/><circle cx="126" cy="132" r="10"/><circle cx="98" cy="142" r="5"/><circle cx="150" cy="106" r="5"/></g>
<circle cx="192" cy="72" r="30" fill="${a}" stroke="${c}" stroke-width="3"/><circle cx="192" cy="72" r="19" fill="#fff"/><g class="eye"><circle cx="195" cy="73" r="11" fill="#0B2233"/><circle cx="199" cy="68" r="4" fill="#fff"/></g>
<ellipse class="lid" cx="192" cy="72" rx="29" ry="30" fill="${b}"/><circle cx="232" cy="92" r="3" fill="#1D1450"/></g>
<path d="M112 164q-6 18-16 22M112 186l-12 6M112 180l2 12M164 156q2 18 14 24M178 180l-8 11M178 180l10 9" fill="none" stroke="${b}" stroke-width="10" stroke-linecap="round"/></svg></div>`;
}

// humeur : 'happy', 'sad' ou 'party' (animations dans kameo.css)
export function humeur(nom, el = $('.kameo')) {
  if (!el) return;
  el.classList.remove('happy', 'sad', 'party');
  void el.getBoundingClientRect();
  el.classList.add(nom);
}

const borne = (v, max) => Math.max(-max, Math.min(max, v));

// Les yeux et la tête suivent le pointeur, un clic fait sauter Kaméo.
export function animerKameo() {
  addEventListener('pointermove', e => {
    for (const k of $$('.kameo')) {
      const r = k.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width * .7) / innerWidth;
      const dy = (e.clientY - r.top - r.height * .33) / innerHeight;
      $('.eye', k)?.setAttribute('transform', `translate(${borne(dx * 30, 6)} ${borne(dy * 30, 6)})`);
      k.style.transform = `rotateY(${borne(dx * 40, 16)}deg) rotateX(${borne(-dy * 24, 10)}deg)`;
    }
  });
  app.addEventListener('click', e => {
    const k = e.target.closest('.kameo');
    if (k) { son('ok'); humeur('happy', k); }
  });
}
