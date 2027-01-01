// Quêtes du jour : 3 objectifs tirés selon la date. Trophées : gagnés une fois pour toutes.
import { etat, duJour, gagner, niveau, numeroJour, sauver, serie } from './etat.js';
import { LECONS, THEMES } from '../donnees/index.js';

export const XP_QUETE = 20, JOKERS_MAX = 2;
// [compteur, objectif, texte, icône]
const POSSIBLES = [
  ['xp', 80, 'Gagner 80 XP', 'eclair'], ['lecons', 1, 'Terminer une leçon', 'parcours'], ['lecons', 2, 'Terminer 2 leçons', 'parcours'],
  ['bonnes', 12, 'Donner 12 bonnes réponses', 'coche'], ['cartes', 8, 'Réviser 8 cartes', 'entrainer'], ['parfaites', 1, 'Réussir un quiz sans erreur', 'etoile'],
  ['sprint', 1, 'Jouer un sprint', 'flamme'], ['memo', 10, 'Retourner 10 cartes mémo', 'memo'],
];
export function quetesDuJour() {
  const n = numeroJour(), choix = [], j = duJour();
  for (let i = 0; choix.length < 3; i++) {
    const q = POSSIBLES[(n * 3 + i * 5 + (n % 7)) % POSSIBLES.length];
    if (!choix.some(c => c[0] === q[0])) choix.push(q);
  }
  return choix.map(([nom, but, texte, icone]) => ({ cle: `${nom}${but}`, but, texte, icone, fait: Math.min(but, j[nom] || 0), prise: !!j.prises[`${nom}${but}`] }));
}

const lecons = () => Object.keys(etat.done).length;
const themeFini = () => THEMES.some(t => t.lecons.every(l => etat.done[l.id]));
// [clé, nom, condition à afficher, test]
export const TROPHEES = [
  ['depart', 'Premier pas', 'Termine une leçon', () => lecons() >= 1],
  ['dix', 'Lancé', 'Termine 10 leçons', () => lecons() >= 10],
  ['cinquante', 'Marathon', 'Termine 50 leçons', () => lecons() >= 50],
  ['tout', 'Diplôme Kaméo', `Termine les ${LECONS.length} leçons`, () => lecons() >= LECONS.length],
  ['curieux', 'Curieux', 'Une leçon dans chaque thème', () => THEMES.every(t => t.lecons.some(l => etat.done[l.id]))],
  ['theme', 'Spécialiste', 'Termine un thème entier', themeFini],
  ['serie3', 'Étincelle', '3 jours de suite', () => serie() >= 3],
  ['serie7', 'Semaine de feu', '7 jours de suite', () => serie() >= 7],
  ['serie30', 'Inarrêtable', '30 jours de suite', () => serie() >= 30],
  ['parfait', 'Sans faute', '10 quiz sans erreur', () => etat.stats.parfaites >= 10],
  ['memoire', 'Mémoire longue', '20 cartes revues à 16 jours ou plus', () => Object.values(etat.cartes).filter(c => c.b >= 4).length >= 20],
  ['sprint', 'Fusée', '15 bonnes réponses en un sprint', () => etat.record >= 15],
  ['examen', 'Prêt pour le jour J', '15 sur 20 à un examen blanc', () => etat.examens.some(e => e.note >= 15)],
  ['niveau10', 'Vétéran', 'Atteins le niveau 10', () => niveau() >= 10],
];

// À appeler après chaque activité : distribue les récompenses et renvoie les nouveautés.
export function bilan() {
  const nouvelles = [];
  for (const q of quetesDuJour()) {
    if (q.fait >= q.but && !q.prise) {
      duJour().prises[q.cle] = 1;
      gagner(XP_QUETE);
      nouvelles.push({ type: 'quete', texte: q.texte, detail: `+${XP_QUETE} XP` });
    }
  }
  const j = duJour();
  if (quetesDuJour().every(q => q.prise) && !j.prises.joker) {
    j.prises.joker = 1;
    if (etat.jokers < JOKERS_MAX) { etat.jokers++; nouvelles.push({ type: 'quete', texte: '3 quêtes finies', detail: '+1 joker de série' }); }
  }
  for (const [cle, nom, condition, test] of TROPHEES) {
    if (!etat.trophees[cle] && test()) { etat.trophees[cle] = Date.now(); nouvelles.push({ type: 'trophee', texte: nom, detail: condition }); }
  }
  sauver();
  return nouvelles;
}
