// Compte : connexion, inscription, code de secours, suppression, confidentialité.
import { $, clic, esc, peindre, toast } from '../noyau/dom.js';
import { changerMotDePasse, connecter, deconnecter, inscrire, nouveauCode, statut, supprimerCompte } from '../noyau/compte.js';
import { aller } from '../noyau/routeur.js';
import { son } from '../noyau/sons.js';
import { bulleKameo } from '../composants/cadre.js';
import { ICONES } from '../composants/icones.js';

const champ = (id, nom, type, auto, aide = '', plus = '') => `<div class="champ"><label for="${id}">${nom}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${auto}" required ${plus} ${aide ? `aria-describedby="${id}Aide"` : ''}>${aide ? `<small id="${id}Aide">${aide}</small>` : ''}</div>`;
const EMAIL = valeur => champ('email', 'Email', 'email', 'username', '', `inputmode="email" autocapitalize="off" value="${esc(valeur || '')}"`);
const ACTUEL = champ('mdp', 'Mot de passe', 'password', 'current-password', '', 'maxlength="128"');
const NOUVEAU = champ('mdp', 'Mot de passe', 'password', 'new-password', '10 caractères au moins. Une phrase marche bien.', 'minlength="10" maxlength="128"');

function ecran(titre, bulle, contenu, retour = () => aller('profil')) {
  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Retour">${ICONES.croix}</button><b>${titre}</b></header><main class="corps compte">${bulleKameo('home', bulle, 'code')}${contenu}</main></div>`);
  clic('#quit', () => { son('passe'); retour(); });
}

// Un formulaire : bouton bloqué pendant l'appel, erreur lue par les lecteurs d'écran.
const formulaire = (id, champs, bouton, classe = 'btn') => `<form id="${id}">${champs}<p class="erreur" role="alert" hidden></p><button class="${classe}">${bouton}</button></form>`;
function envoi(id, action) {
  const f = $(`#${id}`), b = $('button', f), e = $('.erreur', f), texte = b.textContent;
  f.onsubmit = async ev => {
    ev.preventDefault();
    b.disabled = true; b.textContent = 'Un instant...'; e.hidden = true;
    try { await action(nom => $(`#${nom}`, f).value); } catch (x) { if (f.isConnected) { e.textContent = x.message; e.hidden = false; son('ko'); } }
    if (f.isConnected) { b.disabled = false; b.textContent = texte; }
  };
}

export function compte(vue, email) {
  const s = statut();
  if (s.connecte) return connecte(s);
  ({ inscription, oubli, prive })[vue]?.(email) ?? (vue ? null : connexion(s.email || email, s.expire));
}

function connexion(email, expire) {
  ecran('Connexion', expire ? 'Ta session est finie. Reconnecte toi pour relancer la synchronisation.' : 'Un compte garde ta progression et la retrouve sur tous tes appareils.',
    `${formulaire('entrer', EMAIL(email) + ACTUEL, 'Me connecter')}<button id="versInscription">Pas de compte ? En ouvrir un</button><button class="lien" id="versOubli">Mot de passe oublié</button><button class="lien" id="versPrive">Tes données</button>`);
  envoi('entrer', async v => { await connecter(v('email'), v('mdp')); son('gagne'); aller('profil'); toast('Progression synchronisée'); });
  clic('#versInscription', () => compte('inscription', $('#email').value));
  clic('#versOubli', () => compte('oubli', $('#email').value));
  clic('#versPrive', () => compte('prive'));
}

function inscription(email) {
  ecran('Inscription', 'Ta progression actuelle part dans ton compte. Tu ne perds rien.',
    `${formulaire('entrer', EMAIL(email) + NOUVEAU, 'Ouvrir mon compte')}<button id="versConnexion">J'ai déjà un compte</button><button class="lien" id="versPrive">Tes données</button>`, () => compte());
  envoi('entrer', async v => {
    const mdp = v('mdp');
    await inscrire(v('email'), mdp);
    let code = null;
    try { code = await nouveauCode(mdp); } catch { /* le code se redemande depuis l'écran du compte */ }
    son('gagne');
    if (code) montrerCode(code, 'Compte ouvert !'); else { aller('compte'); toast('Compte ouvert. Demande ton code de secours ici.'); }
  });
  clic('#versConnexion', () => compte());
  clic('#versPrive', () => compte('prive'));
}

function oubli(email) {
  ecran('Mot de passe oublié', 'Utilise le code de secours reçu à l\'inscription.',
    formulaire('changer', EMAIL(email) + champ('code', 'Code de secours', 'text', 'off', '5 groupes de 4 signes', 'autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40"') + NOUVEAU, 'Changer mon mot de passe'), () => compte());
  envoi('changer', async v => {
    const mail = v('email'), mdp = v('mdp'), code = await changerMotDePasse(mail, v('code'), mdp);
    await connecter(mail, mdp).catch(() => {});
    son('gagne');
    montrerCode(code, 'Mot de passe changé !');
  });
}

function montrerCode(code, titre) {
  ecran('Code de secours', `<b>${esc(titre)}</b> Note ce code. C'est le seul moyen d'entrer si tu oublies ton mot de passe.`,
    `<p class="code-secours mono">${esc(code)}</p><button id="copier">Copier</button><p class="note">Il ne sera plus affiché. Range le dans ton gestionnaire de mots de passe ou sur papier. L'ancien code ne marche plus.</p><button class="btn" id="fait">C'est noté</button>`);
  clic('#copier', () => navigator.clipboard.writeText(code).then(() => toast('Code copié'), () => toast('Copie le à la main')));
  clic('#fait', () => aller('profil'));
}

function connecte(s) {
  ecran('Ton compte', `<b>${esc(s.email)}</b><br>${esc(s.detail)}`,
    `<button id="sortir">Me déconnecter</button><p class="note">Ta progression reste aussi sur cet appareil.</p>
    <details class="memo"><summary>Nouveau code de secours</summary>${formulaire('redonner', ACTUEL, 'Obtenir un code')}</details>
    <details class="memo"><summary>Supprimer mon compte</summary><p>L'email, le mot de passe et la progression du serveur sont effacés tout de suite, sans retour. Cet appareil garde sa copie.</p>${formulaire('effacer', ACTUEL.replaceAll('"mdp"', '"mdp2"'), 'Supprimer définitivement', 'btn ko')}</details>
    <button class="lien" id="versPrive">Tes données</button>`);
  clic('#sortir', async () => {
    const b = $('#sortir');
    b.disabled = true;
    try { await deconnecter(); aller('profil'); toast('Déconnecté'); } catch (e) { toast(e.message); b.disabled = false; }
  });
  envoi('redonner', async v => montrerCode(await nouveauCode(v('mdp')), 'Nouveau code.'));
  envoi('effacer', async v => { await supprimerCompte(v('mdp2')); aller('profil'); toast('Compte supprimé'); });
  clic('#versPrive', () => prive());
}

function prive() {
  ecran('Tes données', 'Le minimum pour retrouver ta progression, rien de plus.', `<div class="texte">
    <h2>Ce qui est gardé</h2><p>Ton email, ton mot de passe haché, ta progression, et pour chaque connexion la date, l'adresse IP et le navigateur.</p>
    <h2>Pourquoi</h2><p>Te reconnaître, synchroniser tes appareils et bloquer les essais de mots de passe. Aucune publicité, aucune revente, aucun cookie de suivi. Le cookie de session sert à la connexion.</p>
    <h2>Où</h2><p>Chez Vercel (site) et Neon (base de données).</p>
    <h2>Combien de temps</h2><p>Tant que le compte existe. Une session finit après 90 jours sans visite. Les compteurs d'essais s'effacent après un jour.</p>
    <h2>Tes droits</h2><p>Supprime tout depuis l'écran du compte. Copie ta progression depuis le profil. Pour une question : <a href="https://github.com/Flo-Programmation" target="_blank" rel="noopener">Flo-Programmation sur GitHub</a>. Tu as aussi le droit de saisir la <a href="https://www.cnil.fr/" target="_blank" rel="noopener">CNIL</a>.</p></div>`, () => compte());
}
