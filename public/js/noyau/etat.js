// Progression du joueur, gardée dans le navigateur.
const CLE = 'kameo-v1';
const VIDE = () => ({ xp: 0, done: {}, days: [], errors: {}, etapes: {}, coffres: {}, theme: 'cyber', mute: false, free: false });

export const etat = VIDE();
try { Object.assign(etat, JSON.parse(localStorage.getItem(CLE)) || {}); } catch { /* stockage bloqué */ }

export function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage bloqué */ }
}

export function remettreAZero() {
  Object.assign(etat, VIDE(), { mute: etat.mute });
  sauver();
}

export const XP_NIVEAU = 200;
export const niveau = (xp = etat.xp) => Math.floor(xp / XP_NIVEAU) + 1;

export const cleJour = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
export const joueAujourdhui = () => etat.days.includes(cleJour());

export function serie() {
  const d = new Date();
  let n = 0;
  if (!etat.days.includes(cleJour(d))) d.setDate(d.getDate() - 1);
  while (etat.days.includes(cleJour(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Ajoute l'XP et renvoie true si le joueur passe un niveau.
export function gagner(xp) {
  const avant = niveau();
  etat.xp += xp;
  if (!joueAujourdhui()) etat.days.push(cleJour());
  sauver();
  return niveau() > avant;
}
