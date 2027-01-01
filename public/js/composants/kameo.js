// Mascotte de l'appli : un caméléon en SVG. Il prend la couleur du thème et plusieurs poses.
import { $, $$, app } from '../noyau/dom.js';
import { son } from '../noyau/sons.js';

// clair, moyen, foncé
const PEAUX = {
  home: ['#A99BFF', '#6C55E0', '#33257F'], cyber: ['#FF8595', '#E03A5C', '#8C1440'], sql: ['#A99BFF', '#6C55E0', '#33257F'],
  web: ['#FFC46B', '#E8871E', '#8A4A05'], php: ['#48E0C4', '#1FA6A6', '#0D5C75'], java: ['#E9A77B', '#B8602F', '#6B2E12'],
  kt: ['#E59BFF', '#A247D6', '#57197F'], it: ['#7CB8EA', '#2F7FB5', '#12425F'],
  cejm: ['#8ADBA6', '#2E8B57', '#14512F'], cge: ['#F6A0C6', '#C2467F', '#701D45'],
};
const OR = '#FFC857', NUIT = '#1D1450';
let uid = 0;

const ligne = (d, couleur, l = 10, plus = '') => `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;

/* Morceaux du corps */
const queue = g => `<g class="tail">${ligne('M82 138C42 132 18 162 34 194C50 222 98 214 94 188C91 170 64 168 62 186C61 196 74 200 78 192', `url(#${g})`, 15)}</g>`;
const branche = `<g class="branche">${ligne('M8 188C70 176 160 196 252 172', '#7A4A32', 13)}${ligne('M20 184C76 175 150 190 240 171', '#A06A48', 3, 'opacity=".7"')}<path d="M30 185q-8-28-28-30q2 28 28 30zM228 178q6 30 30 28q-4-28-30-28z" fill="#5BA55B"/></g>`;
const sol = `<ellipse cx="140" cy="200" rx="104" ry="11" fill="${NUIT}" opacity=".1"/>`;
const pattes = c => ligne('M112 164q-6 18-16 22M112 186l-12 6M112 180l2 12M164 156q2 18 14 24M178 180l-8 11M178 180l10 9', c);
const pattesSol = c => ligne('M108 166q-8 18-14 28h-12M166 158q4 20 6 36h14', c, 12);

function corps([a, b, c], g, { oeil = '', bouche = 'M188 112q22 8 50-4', dessus = '' } = {}) {
  return `<g class="body"><path class="tongue" d="M236 110q20-4 34 6" fill="none" stroke="#FF5C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M66 150C62 92 108 62 148 74C166 40 196 20 208 30C206 46 210 56 224 66C244 80 254 100 240 112C224 126 200 122 188 130C178 160 150 178 116 176C90 176 70 168 66 150Z" fill="url(#${g})"/>
<path d="M92 160C112 176 158 170 180 134C166 146 120 152 92 160Z" fill="#fff" opacity=".6"/>${ligne(bouche, NUIT, 4)}
<path d="M70 118l-9-9 13-1-6-13 14 4 0-14 12 9 7-13 7 12 11-9 3 13" fill="${OR}"/><g class="taches" fill="${OR}"><circle cx="104" cy="112" r="7"/><circle cx="126" cy="132" r="10"/><circle cx="98" cy="142" r="5"/><circle cx="150" cy="106" r="5"/></g>
<circle cx="192" cy="72" r="30" fill="${a}" stroke="${c}" stroke-width="3"/><circle cx="192" cy="72" r="19" fill="#fff"/><g class="eye"><circle cx="195" cy="73" r="11" fill="#0B2233"/><circle cx="199" cy="68" r="4" fill="#fff"/></g>
<ellipse class="lid" cx="192" cy="72" rx="29" ry="30" fill="${b}"/>${oeil}<circle cx="232" cy="92" r="3" fill="${NUIT}"/>${dessus}</g>`;
}

const lunettes = `<circle cx="192" cy="72" r="25" fill="#fff" opacity=".22"/><circle cx="192" cy="72" r="25" fill="none" stroke="${NUIT}" stroke-width="5"/>${ligne('M168 66L146 78', NUIT, 5)}${ligne('M216 78q8-2 12 4', NUIT, 5)}`;
const note = (x, y, n) => `<g class="vole v${n}"><path d="M${x} ${y}v-22l14-4v22" fill="none" stroke="${NUIT}" stroke-width="4"/><ellipse cx="${x - 4}" cy="${y}" rx="6" ry="4.500" fill="${NUIT}"/><ellipse cx="${x + 10}" cy="${y - 4}" rx="6" ry="4.500" fill="${NUIT}"/></g>`;
const mot = (x, y, t, n, taille = 22) => `<text class="vole v${n}" x="${x}" y="${y}" font-family="JetBrains Mono,monospace" font-weight="700" font-size="${taille}" fill="${NUIT}">${t}</text>`;

/* Chaque pose reçoit les couleurs p et l'id du dégradé g. */
const POSES = {
  perche: (p, g) => branche + queue(g) + corps(p, g) + pattes(p[1]),

  // il fait la sieste, une bulle au nez
  dort: (p, g) => `${branche}${queue(g)}<g transform="translate(0 14)">${corps(p, g, { bouche: 'M192 114q20 4 40-4', oeil: ligne('M170 76q22 16 44 0', p[2], 5) })}</g>${pattes(p[1])}
    <circle class="bulle-nez" cx="248" cy="112" r="12" fill="#BFE6FF" opacity=".85"/>${mot(206, 40, 'z', 1, 20)}${mot(222, 30, 'z', 2, 28)}${mot(244, 20, 'z', 3, 36)}`,

  // pendu par la queue, tête en bas
  pendu: (p, g) => `<g transform="translate(0 -158)">${branche}</g><g class="balance">${ligne('M132 24C150 30 150 52 134 56C118 58 116 38 128 34', `url(#${g})`, 14)}${ligne('M134 24C126 50 112 62 104 84', `url(#${g})`, 15)}
    <g transform="translate(36 262) scale(1 -1)">${corps(p, g, { bouche: 'M188 106q24 14 50 0' })}${ligne('M112 168q-2 18-16 26M164 160q6 16 22 20', p[1], 10)}</g></g>`,

  // il attrape un bug avec sa langue
  chasse: (p, g) => `${branche}${queue(g)}${corps(p, g)}${pattes(p[1])}<g class="langue"><path d="M232 110C262 96 268 74 262 44" fill="none" stroke="#FF5C7A" stroke-width="8" stroke-linecap="round" pathLength="100"/></g>
    <g class="bug"><ellipse cx="262" cy="36" rx="11" ry="9" fill="#2E7D4F"/><path d="M262 27v18M252 30l-7-5M252 38l-8 2M272 30l7-5M272 38l8 2" stroke="${NUIT}" stroke-width="2.500" stroke-linecap="round"/><path d="M256 29q-10-16-16-4q2 8 16 8zM268 29q10-16 16-4q-2 8-16 8z" fill="#BFE6FF" opacity=".9"/></g>`,

  // il code, les symboles s'envolent
  code: (p, g) => `${sol}${queue(g)}<g transform="rotate(-9 130 170)">${corps(p, g, { oeil: lunettes })}</g>${pattesSol(p[1])}
    <g class="ordi"><path d="M176 190h62l20-62" fill="none" stroke="#3A3F5C" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M240 184l17-54-30 18-20 36z" fill="#8BE9FF" opacity=".28"/></g>
    <g class="tape">${ligne('M172 140q6 30 26 42', p[1], 11)}</g><g class="tape b">${ligne('M152 150q20 34 62 32', p[1], 11)}</g>${mot(214, 40, '{ }', 1)}${mot(238, 66, '&lt;/&gt;', 2, 18)}${mot(232, 24, ';', 3, 26)}`,

  // plongé dans un livre
  lit: (p, g) => `${sol}${queue(g)}<g transform="rotate(-7 130 170)">${corps(p, g, { oeil: lunettes, bouche: 'M192 112q18 2 40-4' })}</g>${pattesSol(p[1])}
    <g class="livre"><path d="M214 186C196 172 174 172 158 178V128C176 122 198 124 214 138C230 124 250 122 266 128V178C250 172 232 172 214 186Z" fill="#fff" stroke="${p[2]}" stroke-width="5" stroke-linejoin="round"/>${ligne('M214 138v46M170 140q16-3 30 4M170 154q16-3 30 4M228 144q14-7 28-4M228 158q14-7 28-4', p[2], 3)}<path class="feuille" d="M214 138C230 124 250 122 266 128V178C250 172 232 172 214 186Z" fill="#FFF6DD" stroke="${p[2]}" stroke-width="3"/></g>${ligne('M150 152q4 18 14 20', p[1], 11)}`,

  // casque et musique
  danse: (p, g) => `${sol}<g class="groove">${queue(g)}${corps(p, g, { bouche: 'M186 108q26 18 52-2', dessus: `${ligne('M166 62C160 18 222 10 226 58', NUIT, 8)}<rect x="152" y="54" width="22" height="36" rx="11" fill="${OR}" stroke="${NUIT}" stroke-width="4"/>` })}${ligne('M150 150q22-10 32-34', p[1], 11)}</g>${pattesSol(p[1])}${note(28, 84, 1)}${note(56, 50, 2)}${note(250, 46, 3)}`,

  // détective
  loupe: (p, g) => `${branche}${queue(g)}${corps(p, g, { dessus: `<path d="M160 44C166 8 222 2 228 42Z" fill="#8A5A3C"/><path d="M148 46q44 14 92-6" fill="none" stroke="#6B4128" stroke-width="9" stroke-linecap="round"/><path d="M164 36q30 8 62-4" stroke="${OR}" stroke-width="6" fill="none"/>` })}${pattes(p[1])}
    <g class="scrute">${ligne('M180 142q16 2 30 6', p[1], 10)}${ligne('M210 150l16 10', '#6B4128', 9)}<circle cx="242" cy="172" r="21" fill="#BFE6FF" opacity=".65"/><circle cx="242" cy="172" r="21" fill="none" stroke="${NUIT}" stroke-width="6"/>${ligne('M232 166q4-8 12-8', '#fff', 4)}</g>`,

  // pause café
  cafe: (p, g) => `${sol}${queue(g)}<g transform="rotate(-4 130 170)">${corps(p, g, { bouche: 'M186 108q26 16 52-2' })}</g>${pattesSol(p[1])}
    <g class="tasse"><path d="M206 146h42l-5 38a8 8 0 0 1-8 7h-16a8 8 0 0 1-8-7z" fill="#fff" stroke="${p[2]}" stroke-width="5" stroke-linejoin="round"/>${ligne('M248 154q16 0 12 14q-3 8-14 7', p[2], 5)}<path d="M218 160l6 8 6-8" fill="none" stroke="${p[1]}" stroke-width="4"/>${ligne('M218 134q-6-8 0-16t0-14', '#A9A3BF', 4, 'class="vapeur"')}${ligne('M234 134q-6-8 0-16t0-14', '#A9A3BF', 4, 'class="vapeur b"')}</g>${ligne('M170 146q14 24 38 24', p[1], 11)}`,

  // camouflage : il disparaît puis revient
  camouflage: (p, g) => `${branche}<g class="fantome">${queue(g)}${corps(p, g)}${pattes(p[1])}</g>
    <path class="contour" d="M66 150C62 92 108 62 148 74C166 40 196 20 208 30C206 46 210 56 224 66C244 80 254 100 240 112C224 126 200 122 188 130C178 160 150 178 116 176C90 176 70 168 66 150Z" fill="none" stroke="${p[1]}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>${mot(216, 30, '?', 1, 30)}`,

  // sur un clavier volant
  surf: (p, g) => `<g class="vague"><g transform="rotate(-6 140 190)"><rect x="44" y="188" width="196" height="20" rx="8" fill="#3A3F5C"/>${[...Array(9)].map((_, i) => `<rect x="${54 + i * 20}" y="192" width="14" height="6" rx="2" fill="${i % 4 === 1 ? OR : '#fff'}"/>`).join('')}</g>${ligne('M12 190h22M0 204h28M20 176h14', p[0], 5, 'class="trait"')}
    <g transform="translate(0 2) rotate(-6 140 170)">${queue(g)}${corps(p, g, { bouche: 'M186 106q26 20 52-2' })}${pattes(p[1])}${ligne('M150 150q26 4 40-16', p[1], 11)}</g></g>`,

  // victoire
  trophee: (p, g) => `${sol}${queue(g)}${corps(p, g, { bouche: 'M184 106q28 20 54-2' })}${pattesSol(p[1])}
    <g class="coupe">${ligne('M206 150h-10q-10 0-8-12q1-8 14-8M252 150h10q10 0 8-12q-1-8-14-8', '#D19A2E', 5)}<path d="M202 122h54c0 34-10 48-27 48s-27-14-27-48z" fill="${OR}"/><path d="M212 130c0 18 4 26 9 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M224 168h10v12h-10z" fill="#D19A2E"/><rect x="210" y="180" width="38" height="12" rx="4" fill="#8A5A3C"/></g>${ligne('M168 146q12 22 36 20', p[1], 11)}
    <g class="etoiles" fill="${OR}"><path d="M150 26l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/><path d="M258 76l3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z"/></g>`,
};
export const NOMS_POSES = Object.keys(POSES);

// Poses du parcours, dans l'ordre : deux mascottes voisines n'ont jamais la même.
const DEFILE = ['perche', 'code', 'pendu', 'cafe', 'chasse', 'danse', 'loupe', 'camouflage', 'lit', 'surf', 'dort'];
export const poseDuParcours = n => DEFILE[n % DEFILE.length];

export function kameo(skin = 'home', mini, pose = 'perche') {
  const p = PEAUX[skin] || PEAUX.home, g = `g${++uid}`;
  return `<div class="kbox"><svg class="kameo ${mini ? 'mini' : ''} pose-${pose}" data-pose="${pose}" viewBox="0 0 270 220" role="img" aria-label="Kaméo le caméléon">
<defs><linearGradient id="${g}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient></defs>${POSES[pose](p, g)}</svg></div>`;
}

// humeur : 'happy', 'sad' ou 'party' (animations dans kameo.css)
export function humeur(nom, el = $('.kameo')) {
  if (!el) return;
  el.classList.remove('happy', 'sad', 'party');
  void el.getBoundingClientRect();
  el.classList.add(nom);
}

const borne = (v, max) => Math.max(-max, Math.min(max, v));
const SONS_POSES = { dort: 'ronfle', chasse: 'gobe', code: 'clavier', danse: 'danse', cafe: 'bulle', camouflage: 'magie', pendu: 'balance', surf: 'envol', lit: 'page', loupe: 'indice' };

// Les yeux et la tête suivent le pointeur, un clic fait réagir Kaméo.
export function animerKameo() {
  let attente;
  addEventListener('pointermove', e => {
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(() => {
      for (const k of $$('.kameo')) {
        const r = k.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const dx = (e.clientX - r.left - r.width * .7) / innerWidth, dy = (e.clientY - r.top - r.height * .33) / innerHeight;
        $('.eye', k)?.setAttribute('transform', `translate(${borne(dx * 30, 6)} ${borne(dy * 30 * (k.dataset.pose === 'pendu' ? -1 : 1), 6)})`);
        k.style.transform = `rotateY(${borne(dx * 40, 16)}deg) rotateX(${borne(-dy * 24, 10)}deg)`;
      }
    });
  });
  app.addEventListener('click', e => {
    const k = e.target.closest('.kameo');
    if (k) { son(SONS_POSES[k.dataset.pose] || 'rire'); humeur('happy', k); }
  });
}
