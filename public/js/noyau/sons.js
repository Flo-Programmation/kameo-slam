// Sons synthétisés avec WebAudio : aucun fichier à télécharger.
import { etat } from './etat.js';

// [fréquence, départ, durée, forme, volume]
const SONS = {
  tap: [[520, 0, .06]],
  ok: [[660, 0, .12], [880, .09, .22]],
  ko: [[220, 0, .18, 'sawtooth', .08], [165, .14, .28, 'sawtooth', .08]],
  indice: [[740, 0, .1, 'sine'], [555, .08, .2, 'sine']],
  gagne: [[523, 0, .15], [659, .12, .15], [784, .24, .15], [1047, .36, .5]],
  niveau: [[392, 0, .12], [523, .1, .12], [659, .2, .12], [784, .3, .12], [1047, .42, .7], [1319, .5, .7, 'sine']],
};

let ctx;
function note(freq, depart, duree, forme = 'triangle', volume = .16) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + depart;
  o.type = forme;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + .015);
  g.gain.exponentialRampToValueAtTime(.001, t + duree);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + duree + .05);
}

export function son(nom) {
  if (etat.mute) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    SONS[nom].forEach(n => note(...n));
  } catch { /* audio indisponible */ }
}

export const vibrer = motif => { try { navigator.vibrate?.(motif); } catch { /* non géré */ } };
