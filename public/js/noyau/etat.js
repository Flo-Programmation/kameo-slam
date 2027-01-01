// Progression du joueur, gardée dans le navigateur.
const CLE = 'kameo-v1';
const VIDE = () => ({
  xp: 0, done: {}, days: [], etapes: {}, coffres: {}, theme: 'cyber', mute: false, free: false,
  cartes: {},        // révision espacée : clé de question -> { b: boîte, j: jour prévu }
  jour: null,        // compteurs du jour pour les quêtes
  trophees: {}, examens: [], record: 0, jokers: 0, stats: { bonnes: 0, total: 0, parfaites: 0 },
  volume: .8, ambiance: false,
  maj: 0,            // dernier changement sur cet appareil
  raz: 0,            // dernière remise à zéro : une progression plus ancienne ne revient pas
});

export const etat = VIDE();
function charger(donnees) {
  Object.assign(etat, VIDE(), donnees);
  // ancienne version : les erreurs deviennent des cartes à revoir
  for (const cle of Object.keys(etat.errors || {})) etat.cartes[cle] ??= { b: 0, j: numeroJour() };
  delete etat.errors;
}

/* Jours */
export const cleJour = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
export const numeroJour = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const decale = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

try { charger(JSON.parse(localStorage.getItem(CLE)) || {}); } catch { /* stockage bloqué */ }

const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage bloqué */ } };
let prevenir = () => {};
export const surSauvegarde = action => { prevenir = action; };
export function sauver() {
  etat.maj = Date.now();
  ecrire();
  prevenir();
}
// Progression venue du compte : remplace celle de l'appareil sans relancer un envoi.
export function adopter(donnees) { charger(donnees); ecrire(); }
export const vierge = () => VIDE();
export function remettreAZero() {
  charger({ mute: etat.mute, volume: etat.volume, raz: Date.now() });
  sauver();
}

/* Transfert d'un appareil à l'autre : un code texte à copier */
export const exporter = () => `KAMEO1.${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(etat))))}`;
export function importer(code) {
  const [tete, corps] = code.trim().split('.');
  if (tete !== 'KAMEO1' || !corps) throw new Error('Ce code ne vient pas de Kaméo.');
  const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(corps), c => c.charCodeAt(0))));
  if (typeof d.xp !== 'number' || typeof d.done !== 'object' || !Array.isArray(d.days)) throw new Error('Ce code est incomplet.');
  charger({ ...d, raz: Math.max(etat.raz, d.raz || 0) });
  sauver();
}

/* Niveaux et série */
export const XP_NIVEAU = 200;
export const niveau = (xp = etat.xp) => Math.floor(xp / XP_NIVEAU) + 1;
export const joueAujourdhui = () => etat.days.includes(cleJour());
export function serie() {
  let n = 0, i = joueAujourdhui() ? 0 : -1;
  while (etat.days.includes(cleJour(decale(i)))) { n++; i--; }
  return n;
}
// Un joker couvre un jour manqué, et un seul. Renvoie true s'il a servi.
export function utiliserJoker() {
  const hier = cleJour(decale(-1));
  if (!etat.jokers || etat.days.includes(hier) || !etat.days.includes(cleJour(decale(-2)))) return false;
  etat.jokers--;
  etat.days.push(hier);
  sauver();
  return true;
}

// Ajoute l'XP et renvoie true si le joueur passe un niveau.
export function gagner(xp) {
  const avant = niveau();
  etat.xp += xp;
  if (!joueAujourdhui()) etat.days.push(cleJour());
  compter('xp', xp);
  sauver();
  return niveau() > avant;
}

/* Compteurs du jour */
export function duJour() {
  if (etat.jour?.cle !== cleJour()) etat.jour = { cle: cleJour(), xp: 0, lecons: 0, bonnes: 0, cartes: 0, parfaites: 0, sprint: 0, memo: 0, prises: {} };
  return etat.jour;
}
export const compter = (nom, n = 1) => { const j = duJour(); j[nom] = (j[nom] || 0) + n; };

/* Révision espacée (boîtes de Leitner) : chaque réussite repousse la carte */
export const DELAIS = [0, 1, 3, 7, 16, 35, 90];
// m : moment de la dernière réponse, pour choisir entre deux appareils
export function ajouterCarte(cle) { etat.cartes[cle] ??= { b: 1, j: numeroJour() + 1, m: Date.now() }; }
export function noterCarte(cle, juste) {
  const c = etat.cartes[cle], auj = numeroJour();
  etat.stats.total++;
  if (juste) { etat.stats.bonnes++; compter('bonnes'); }
  if (!juste) etat.cartes[cle] = { b: 0, j: auj, m: Date.now() };
  else if (c && c.j <= auj) { const b = Math.min(c.b + 1, DELAIS.length - 1); etat.cartes[cle] = { b, j: auj + DELAIS[b], m: Date.now() }; }
}
export const cartesDues = (jour = numeroJour()) => Object.entries(etat.cartes).filter(([, c]) => c.j <= jour).map(([cle]) => cle);
