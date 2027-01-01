// Réunit deux progressions du même joueur, venues de deux appareils. Aucune n'efface l'autre.
const LOCAUX = ['theme', 'mute', 'volume', 'ambiance', 'free', 'brouillon', 'rappelOuvert']; // réglages propres à l'appareil
const rang = cle => { const [a, m, j] = String(cle || '0-0-0').split('-').map(Number); return a * 400 + m * 32 + j; };
const plusGrands = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] || 0, b[k] || 0)]));
const recente = (a, b) => !a ? b : !b ? a : (a.m || 0) !== (b.m || 0) ? ((a.m || 0) > (b.m || 0) ? a : b) : a.b >= b.b ? a : b;

// Ce qui part vers le compte : la progression sans les réglages.
export const aEnvoyer = etat => Object.fromEntries(Object.entries(etat).filter(([k]) => !LOCAUX.includes(k)));

export function fusionner(local, distant) {
  const reglages = Object.fromEntries(LOCAUX.filter(k => k in local).map(k => [k, local[k]]));
  // Une remise à zéro plus récente gagne : l'ancienne progression ne revient pas.
  if ((local.raz || 0) !== (distant.raz || 0)) return { ...((local.raz || 0) > (distant.raz || 0) ? local : distant), ...reglages };
  const dernier = (local.maj || 0) >= (distant.maj || 0) ? local : distant;
  const done = plusGrands(local.done, distant.done), etapes = plusGrands(local.etapes, distant.etapes);
  for (const id of Object.keys(done)) delete etapes[id];
  const jours = [local.jour, distant.jour].filter(Boolean).sort((a, b) => rang(b.cle) - rang(a.cle));
  const memeJour = jours.length === 2 && jours[0].cle === jours[1].cle;
  const examens = new Map([...(local.examens || []), ...(distant.examens || [])].map(e => [`${e.date}|${e.sujet}|${e.note}`, e]));
  const cartes = {};
  for (const k of new Set([...Object.keys(local.cartes || {}), ...Object.keys(distant.cartes || {})])) cartes[k] = recente(local.cartes?.[k], distant.cartes?.[k]);
  return {
    ...distant, ...local, ...reglages, done, etapes, cartes,
    xp: Math.max(local.xp || 0, distant.xp || 0),
    days: [...new Set([...(local.days || []), ...(distant.days || [])])].sort((a, b) => rang(a) - rang(b)),
    coffres: { ...distant.coffres, ...local.coffres },
    trophees: { ...distant.trophees, ...local.trophees },
    examens: [...examens.values()].sort((a, b) => a.date - b.date).slice(-20),
    record: Math.max(local.record || 0, distant.record || 0),
    jokers: dernier.jokers ?? 0, // un joker dépensé ne revient pas
    stats: plusGrands(local.stats, distant.stats),
    jour: memeJour ? { ...plusGrands({ ...jours[0], cle: 0, prises: 0 }, { ...jours[1], cle: 0, prises: 0 }), cle: jours[0].cle, prises: { ...jours[1].prises, ...jours[0].prises } } : jours[0] ?? null,
    maj: Math.max(local.maj || 0, distant.maj || 0),
  };
}
