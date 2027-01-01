// Sons fabriqués en direct avec WebAudio : aucun fichier à télécharger.
// Chaîne : instrument -> volume -> compresseur -> sortie, avec une réverbération en parallèle.
import { etat } from './etat.js';

let ctx, sortie, salle, bruitBlanc, force = 1;

function preparer() {
  if (ctx) return;
  brancher(new (window.AudioContext || window.webkitAudioContext)());
}

// Séparé de preparer pour permettre un rendu hors ligne dans les tests.
export function brancher(contexte) {
  ctx = contexte;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .2;
  sortie = ctx.createGain();
  sortie.gain.value = etat.volume ?? .8;
  sortie.connect(comp).connect(ctx.destination);
  // petite salle : bruit qui s'éteint en 1,3 seconde
  const n = ctx.sampleRate * 1.3, tampon = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = tampon.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  salle = ctx.createConvolver();
  salle.buffer = tampon;
  const retour = ctx.createGain();
  retour.gain.value = .32;
  salle.connect(retour).connect(sortie);
  bruitBlanc = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const b = bruitBlanc.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
}

const midi = n => 440 * 2 ** ((n - 69) / 12);

function enveloppe(t, vol, attaque, duree, echo = .5, pan = 0) {
  const g = ctx.createGain(), p = ctx.createStereoPanner();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * force, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attaque + duree);
  p.pan.value = pan;
  g.connect(p).connect(sortie);
  if (echo) { const e = ctx.createGain(); e.gain.value = echo; p.connect(e).connect(salle); }
  return g;
}
function osc(type, f, t, duree, vers) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.connect(vers);
  o.start(t);
  o.stop(t + duree + .1);
  return o;
}

/* Instruments : note midi, départ, volume */
function marimba(n, d = 0, vol = .32, pan = 0) {
  const t = ctx.currentTime + d, f = midi(n);
  osc('sine', f, t, .5, enveloppe(t, vol, .003, .45, .5, pan));
  osc('sine', f * 3.93, t, .1, enveloppe(t, vol * .35, .002, .07, .2, pan));
  osc('sine', f * 9.2, t, .05, enveloppe(t, vol * .12, .001, .03, 0, pan));
}
function cloche(n, d = 0, vol = .16, duree = 1.4, pan = 0) {
  const t = ctx.currentTime + d, f = midi(n), g = enveloppe(t, vol, .004, duree, .9, pan);
  const porteuse = osc('sine', f, t, duree, g), mod = ctx.createOscillator(), quantite = ctx.createGain();
  mod.frequency.value = f * 3.5;
  quantite.gain.setValueAtTime(f * 1.6, t);
  quantite.gain.exponentialRampToValueAtTime(1, t + duree * .5);
  mod.connect(quantite).connect(porteuse.frequency);
  mod.start(t);
  mod.stop(t + duree + .1);
}
function nappe(notes, d = 0, vol = .06, duree = 1.6) {
  const t = ctx.currentTime + d, filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.setValueAtTime(400, t);
  filtre.frequency.linearRampToValueAtTime(2600, t + duree * .4);
  filtre.connect(enveloppe(t, vol, .08, duree, .8));
  for (const n of notes) for (const ecart of [-6, 6]) osc('sawtooth', midi(n), t, duree + .2, filtre).detune.value = ecart;
}
// Une hauteur qui glisse : bulles, sauts, ressorts
function glisse(de, a, d = 0, duree = .1, vol = .28, type = 'sine', echo = .3) {
  const t = ctx.currentTime + d;
  osc(type, de, t, duree, enveloppe(t, vol, .004, duree, echo)).frequency.exponentialRampToValueAtTime(a, t + duree);
}
function souffle(de, a, d = 0, duree = .3, vol = .2, q = 1.2, type = 'bandpass') {
  const t = ctx.currentTime + d, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = bruitBlanc;
  s.loop = true;
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(a, t + duree);
  s.connect(f).connect(enveloppe(t, vol, duree * .25, duree * .75, .4));
  s.start(t, Math.random() * .5);
  s.stop(t + duree + .1);
}
const boum = (d = 0, vol = .5) => { glisse(150, 42, d, .32, vol, 'sine', .2); souffle(900, 200, d, .06, vol * .25); };

const GAMME = [0, 2, 4, 7, 9]; // pentatonique : deux notes ensemble sonnent toujours juste
const degre = i => 72 + GAMME[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
const hasard = (a, b) => a + Math.random() * (b - a);

const SONS = {
  tap: () => { glisse(520, 780, 0, .045, .16); souffle(3000, 1500, 0, .02, .05); },
  choix: (i = 0) => marimba(degre(i), 0, .22, -.3 + i * .15),
  retire: (i = 0) => marimba(degre(i) - 12, 0, .14),
  onglet: (i = 0) => { marimba(degre(i), 0, .18); marimba(degre(i) + 7, .05, .12); },
  ouvre: () => { glisse(300, 640, 0, .1, .2); marimba(79, .05, .16); },
  // plus la série est longue, plus ça monte
  ok: (serie = 1) => { const h = Math.min(serie - 1, 7); marimba(degre(h), 0, .32); marimba(degre(h + 2), .08, .32); cloche(degre(h + 4), .16, .13, .9); if (serie >= 3) souffle(2500, 7000, .1, .35, .05); },
  combo: (n = 3) => { [0, 2, 4, 5, 7].forEach((x, i) => cloche(degre(x + Math.min(n, 8) - 3), i * .05, .1, .6, -.4 + i * .2)); boum(0, .25); },
  ko: () => { glisse(330, 220, 0, .16, .22, 'triangle'); glisse(247, 147, .15, .3, .22, 'triangle'); },
  indice: () => { cloche(84, 0, .1, .7); cloche(91, .09, .1, .9); },
  lance: () => { souffle(200, 5000, 0, .42, .2, .8); glisse(180, 720, 0, .4, .1, 'triangle'); marimba(84, .36, .2); },
  passe: () => souffle(700, 3200, 0, .2, .09),
  execute: () => { [0, .045, .09].forEach((d, i) => glisse(900 + i * 260, 1100 + i * 260, d, .03, .07, 'square', .1)); souffle(1000, 4000, .1, .2, .06); },
  gagne: () => { [60, 64, 67, 72].forEach((n, i) => marimba(n + 12, i * .09, .3, -.3 + i * .2)); nappe([60, 64, 67, 72], .34, .05, 1.7); cloche(96, .4, .1, 1.6); cloche(91, .52, .08, 1.4); boum(.34, .35); },
  niveau: () => {
    [[60, 64, 67], [62, 65, 69], [64, 67, 72]].forEach((a, i) => { nappe(a, i * .26, .05, .4); a.forEach((n, j) => marimba(n + 12, i * .26 + j * .04, .22)); boum(i * .26, .3); });
    nappe([60, 67, 72, 76], .8, .07, 2.4); boum(.8, .55); souffle(1500, 8000, .7, .7, .1);
    [84, 88, 91, 96, 100, 103].forEach((n, i) => cloche(n, .85 + i * .08, .09, 1.5, -.6 + i * .24));
  },
  coffreTremble: () => { for (let i = 0; i < 8; i++) { glisse(hasard(110, 160), 80, i * .07, .05, .2, 'triangle', .1); souffle(1800, 900, i * .07, .03, .05); } },
  coffre: () => { glisse(140, 70, 0, .16, .4, 'triangle'); souffle(400, 6000, .05, .6, .14, .7); [72, 76, 79, 84, 88, 91].forEach((n, i) => cloche(n, .1 + i * .06, .11, 1.3, -.5 + i * .2)); nappe([60, 64, 67], .1, .05, 1.4); },
  piece: (i = 0) => { cloche(88 + i, 0, .07, .25); cloche(95 + i, .05, .09, .5); },
  quete: () => { [67, 72, 76, 79].forEach((n, i) => marimba(n, i * .07, .26)); cloche(91, .3, .12, 1); },
  trophee: () => { [[67, 0], [67, .12], [67, .24], [72, .36], [76, .6], [79, .78]].forEach(([n, d]) => { nappe([n], d, .09, .3); marimba(n + 12, d, .2); }); cloche(96, .9, .12, 1.8); boum(.36, .4); },
  tic: () => glisse(1500, 1200, 0, .025, .1, 'triangle', .1),
  urgence: () => { glisse(880, 860, 0, .06, .12, 'square', .1); glisse(880, 860, .12, .06, .12, 'square', .1); },
  carte: () => { souffle(900, 2600, 0, .12, .14); marimba(76, .07, .12); },
  relie: (i = 0) => { marimba(degre(i), 0, .26, -.5); marimba(degre(i) + 12, .07, .26, .5); },
  pose: () => { glisse(260, 170, 0, .06, .26, 'triangle', .1); souffle(2200, 1200, 0, .025, .07); },
  frappe: () => { souffle(hasard(1800, 3200), 1200, 0, .018, .06, 2); glisse(hasard(180, 260), 120, 0, .02, .06, 'triangle', 0); },
  // mascotte
  rire: () => [0, .09, .17, .24].forEach((d, i) => glisse(560 + i * 70, 820 + i * 60, d, .06, .18, 'triangle')),
  ronfle: () => { souffle(260, 130, 0, .7, .22, 3); glisse(900, 420, .85, .35, .06); },
  gobe: () => { souffle(900, 3000, 0, .1, .16); glisse(260, 900, .1, .05, .3); glisse(200, 90, .2, .12, .3); },
  clavier: () => [0, .06, .13, .17, .25, .33].forEach(d => souffle(hasard(1800, 3200), 1200, d, .02, .12, 2)),
  danse: () => { [0, .25].forEach(d => boum(d, .35)); [72, 75, 79, 82].forEach((n, i) => marimba(n, i * .125, .24)); },
  bulle: () => [0, .08, .19].forEach((d, i) => glisse(300 + i * 120, 700 + i * 200, d, .07, .2)),
  magie: () => { [79, 83, 86, 90, 93].forEach((n, i) => cloche(n, i * .05, .07, .8, i * .2 - .4)); souffle(4000, 900, 0, .5, .06); },
  balance: () => { glisse(300, 520, 0, .22, .16, 'triangle'); glisse(520, 280, .24, .26, .14, 'triangle'); },
  envol: () => { souffle(300, 2600, 0, .5, .18); glisse(220, 660, 0, .45, .12, 'triangle'); },
  page: () => { souffle(2200, 5200, 0, .14, .14, .8, 'highpass'); souffle(1500, 700, .12, .08, .08); },
  // voix des personnages : une syllabe
  voix: (qui = 'payet') => {
    const [base, type, filtre] = { payet: [330, 'triangle', 1900], hoarau: [140, 'sawtooth', 850], sarah: [260, 'triangle', 1500] }[qui] || [260, 'triangle', 1500];
    const t = ctx.currentTime, f = ctx.createBiquadFilter(), h = base * hasard(.88, 1.2);
    f.type = 'lowpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(filtre * hasard(.6, 1), t);
    f.frequency.linearRampToValueAtTime(filtre * hasard(.9, 1.4), t + .05);
    f.connect(enveloppe(t, .3, .008, .065, .1));
    osc(type, h, t, .08, f).frequency.linearRampToValueAtTime(h * hasard(.9, 1.12), t + .07);
  },
};
export const NOMS_SONS = Object.keys(SONS);
// Équilibre mesuré son par son : discrets pour l'interface, pleins pour les victoires.
const FORCES = { tap: 6, choix: 3, retire: 3.5, onglet: 1.8, ouvre: 2, ok: 1.5, combo: 1.6, ko: 1.8, indice: 2.2, lance: 1.7, passe: 7, execute: 3, gagne: 1.4, niveau: 1.3, coffreTremble: 1.8, coffre: 1.7, piece: 3, quete: 1.5, trophee: 1.2, tic: 9, urgence: 2.2, carte: 2, relie: 1.1, pose: 5, frappe: 7, rire: 2, ronfle: 4, gobe: 1.6, clavier: 4, danse: 1.1, bulle: 1.7, magie: 1.8, balance: 2, envol: 5, page: 2.6, voix: 2 };
export function jouer(nom, arg) {
  force = FORCES[nom] || 1;
  try { SONS[nom](arg); } finally { force = 1; }
}

export function son(nom, arg) {
  if (etat.mute) return;
  try { preparer(); if (ctx.state !== 'running') ctx.resume(); jouer(nom, arg); } catch { /* audio indisponible */ }
}
export function regler(volume) {
  etat.volume = volume;
  if (sortie) sortie.gain.value = volume;
}

/* Ambiance : une musique calme, composée au fur et à mesure */
const ACCORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 69]];
let horloge, mesure = 0;
function jouerMesure() {
  if (document.hidden || etat.mute || ctx.state !== 'running') return;
  const accord = ACCORDS[mesure++ % 4];
  nappe(accord, 0, .016, 5);
  glisse(midi(accord[0] - 12), midi(accord[0] - 12), 0, 2.4, .09, 'sine', .1);
  for (let i = 0; i < 8; i++) if (Math.random() < .42) marimba(accord[Math.floor(Math.random() * 4)] + 12, i * .6 + .02, hasard(.03, .07), hasard(-.6, .6));
}
export function ambiance(active) {
  clearInterval(horloge);
  horloge = null;
  if (!active || etat.mute) return;
  try { preparer(); ctx.resume().then(() => { if (!horloge) { jouerMesure(); horloge = setInterval(jouerMesure, 4800); } }); } catch { /* audio indisponible */ }
}

export const vibrer = motif => { if (!etat.sansVibration) try { navigator.vibrate?.(motif); } catch { /* non géré */ } };
