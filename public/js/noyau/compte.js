// Compte et synchronisation. L'appareil garde toujours sa copie : sans réseau, l'envoi attend.
import { adopter, etat, surSauvegarde, vierge } from './etat.js';
import { aEnvoyer, fusionner } from './fusion.js';

const CLE = 'kameo-compte';
let fiche = null; // { id, email, version, sale, expire }
try { fiche = JSON.parse(localStorage.getItem(CLE)); } catch { /* stockage bloqué */ }
const garder = () => { try { fiche ? localStorage.setItem(CLE, JSON.stringify(fiche)) : localStorage.removeItem(CLE); } catch { /* stockage bloqué */ } };

const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.', INVALID_EMAIL: 'Cet email n\'est pas valide.', INVALID_PASSWORD: 'Mot de passe incorrect.',
  PASSWORD_TOO_SHORT: 'Il faut au moins 10 caractères.', PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
  USER_ALREADY_EXISTS: 'Un compte existe avec cet email. Connecte toi.', USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Un compte existe avec cet email. Connecte toi.',
  'mot de passe': 'Mot de passe incorrect.', code: 'Email ou code de secours incorrect.', connexion: 'Ta session est finie. Reconnecte toi.',
};
async function appeler(chemin, donnees, method = 'POST') {
  let r, d = null;
  try {
    r = await fetch(`/api/${chemin}`, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donnees), signal: AbortSignal.timeout(20000) });
    d = await r.json();
  } catch { if (!r) throw new Error('Pas de réseau. Réessaie plus tard.'); }
  if (r.ok || r.status === 409) return { statut: r.status, d };
  const e = new Error(r.status === 429 ? 'Trop d\'essais. Attends 15 minutes.' : r.status === 503 || r.status === 404 ? 'Les comptes ne sont pas encore ouverts.' : MESSAGES[d?.code || d?.erreur] || 'Le serveur a un souci. Réessaie dans un moment.');
  e.statut = r.status;
  throw e;
}

/* Synchronisation */
let enCours = null, encore = false, recu = false, minuteur = null, surChangement = () => {};
export const surSynchro = action => { surChangement = action; };

async function envoyer() {
  for (let tour = 0; tour < 4; tour++) {
    const maj = etat.maj, id = fiche.id;
    const { statut: s, d } = await appeler('progression', { donnees: aEnvoyer(etat), version: fiche.version }, 'PUT');
    if (fiche?.id !== id || d.compte !== id) return; // déconnexion ou autre compte pendant l'envoi
    fiche.version = d.version;
    if (s === 200) { fiche.sale = etat.maj !== maj; fiche.expire = false; fiche.date = Date.now(); garder(); encore ||= fiche.sale; return; }
    if (d.donnees) { adopter(fusionner(etat, d.donnees)); recu = true; }
    garder();
  }
}
export function synchroniser() {
  if (!fiche || fiche.expire) return Promise.resolve();
  clearTimeout(minuteur);
  if (enCours) { encore = true; return enCours; }
  enCours = (async () => {
    try { do { encore = false; await envoyer(); } while (encore && fiche); } catch (e) { if (e.statut === 401 && fiche) { fiche.expire = true; garder(); } }
  })().finally(() => { enCours = null; surChangement(recu); recu = false; });
  return enCours;
}

export function demarrerSynchro() {
  surSauvegarde(() => {
    if (!fiche) return;
    if (!fiche.sale) { fiche.sale = true; garder(); }
    clearTimeout(minuteur);
    minuteur = setTimeout(synchroniser, 3000);
  });
  addEventListener('online', synchroniser);
  // Quand on quitte l'app : envoi immédiat. Au retour : on récupère ce qui vient d'ailleurs.
  document.addEventListener('visibilitychange', () => { if (!document.hidden || fiche?.sale) synchroniser(); });
  synchroniser();
}

export function statut() {
  if (!fiche) return { connecte: false, titre: 'Connexion ou inscription', detail: 'Retrouve ta progression sur tous tes appareils' };
  const detail = fiche.expire ? 'Session finie, reconnecte toi' : fiche.sale || !fiche.date ? (navigator.onLine ? 'Envoi en cours...' : 'Hors ligne, envoi au retour du réseau')
    : `Synchronisé le ${new Date(fiche.date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`;
  return { connecte: !fiche.expire, expire: !!fiche.expire, email: fiche.email, titre: fiche.email, detail };
}

/* Compte */
async function ouvrir({ user }) {
  // Un autre compte sur cet appareil : on ne mélange pas deux joueurs.
  let dernier = null;
  try { dernier = localStorage.getItem('kameo-joueur'); localStorage.setItem('kameo-joueur', user.id); } catch { /* stockage bloqué */ }
  if (dernier && dernier !== user.id) adopter({ ...vierge(), mute: etat.mute, volume: etat.volume });
  fiche = { id: user.id, email: user.email, version: 0, sale: true };
  garder();
  await synchroniser();
}
export const inscrire = async (email, motDePasse) => {
  const { d } = await appeler('auth/sign-up/email', { email, password: motDePasse, name: 'Joueur' });
  await ouvrir(d);
};
export const connecter = async (email, motDePasse) => ouvrir((await appeler('auth/sign-in/email', { email, password: motDePasse })).d);
export const nouveauCode = async motDePasse => (await appeler('secours', { action: 'nouveau', motDePasse })).d.code;
export const changerMotDePasse = async (email, code, motDePasse) => (await appeler('secours', { action: 'changer', email, code, motDePasse })).d.code;
export async function deconnecter() {
  if (fiche && !fiche.expire) { await synchroniser(); await appeler('auth/sign-out', {}); }
  fiche = null;
  garder();
}
export async function supprimerCompte(motDePasse) {
  await appeler('auth/delete-user', { password: motDePasse });
  fiche = null;
  garder();
  try { localStorage.removeItem('kameo-joueur'); } catch { /* stockage bloqué */ }
}
