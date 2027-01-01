// Profil : niveau, semaine, chiffres et réglages.
import { $, clic, esc, peindre, toast } from '../noyau/dom.js';
import { etat, exporter, importer, sauver, remettreAZero, niveau, serie, cleJour, XP_NIVEAU } from '../noyau/etat.js';
import { aller } from '../noyau/routeur.js';
import { ambiance, regler, son } from '../noyau/sons.js';
import { LECONS, THEMES } from '../donnees/index.js';
import { statut } from '../noyau/compte.js';
import { ICONES } from '../composants/icones.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';
import { kameo } from '../composants/kameo.js';

function semaine() {
  const auj = new Date(), lundi = new Date(auj);
  lundi.setDate(auj.getDate() - (auj.getDay() + 6) % 7);
  return ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((nom, i) => {
    const d = new Date(lundi);
    d.setDate(lundi.getDate() + i);
    const joue = etat.days.includes(cleJour(d));
    return `<li class="${joue ? 'joue' : ''} ${cleJour(d) === cleJour() ? 'auj' : ''}"><small>${nom}</small><span>${joue ? ICONES.coche : ''}</span></li>`;
  }).join('');
}

const reglage = (id, nom, aide, actif) => `<button class="reglage" id="${id}" role="switch" aria-checked="${actif}"><span class="grow"><span>${nom}</span><small>${aide}</small></span><i></i></button>`;

export function profil() {
  const reste = etat.xp % XP_NIVEAU, lecons = Object.keys(etat.done).length, s = serie();
  peindre(pagePrincipale('profil', `<div class="cote"><div class="tete">${kameo('home', true, 'danse')}<div class="grow"><h1>Niveau ${niveau()}</h1>
      <div class="ligne"><div class="bar"><i style="width:${reste / XP_NIVEAU * 100}%"></i></div><small>${reste} / ${XP_NIVEAU} XP</small></div></div></div>
    <h2>Ton compte</h2><button class="reglage" id="versCompte"><span class="grow"><span>${esc(statut().titre)}</span><small id="etatSynchro">${esc(statut().detail)}</small></span><b aria-hidden="true">›</b></button>
    <h2>Ta semaine</h2><ul class="semaine">${semaine()}</ul>
    <h2>Tes chiffres</h2><dl class="chiffres"><div>${ICONES.flamme}<dd>${s}</dd><dt>jour${s > 1 ? 's' : ''} de série</dt></div><div>${ICONES.eclair}<dd>${etat.xp}</dd><dt>XP au total</dt></div><div>${ICONES.etoile}<dd>${lecons} / ${LECONS.length}</dd><dt>leçons</dt></div><div>${ICONES.coche}<dd>${etat.stats.total ? Math.round(etat.stats.bonnes / etat.stats.total * 100) : 0} %</dd><dt>de réussite</dt></div><div>${ICONES.joker}<dd>${etat.jokers}</dd><dt>joker${etat.jokers > 1 ? 's' : ''}</dt></div><div>${ICONES.coupe}<dd>${Object.keys(etat.trophees).length}</dd><dt>trophées</dt></div></dl>
    <h2>Tes compétences</h2><div class="bilan">${THEMES.map(t => { const n = t.lecons.filter(l => etat.done[l.id]).length; return `<div style="--c:${t.couleur}"><span>${esc(t.nom)}</span><div class="ligne"><div class="bar"><i style="width:${n / t.lecons.length * 100}%"></i></div><small>${n} / ${t.lecons.length}</small></div></div>`; }).join('')}</div>
    </div><div class="cote"><h2>Réglages</h2>${reglage('sons', 'Sons', 'Effets pendant les leçons', !etat.mute)}<label class="volume"><span>Volume</span><input type="range" id="volume" min="0" max="1" step="0.05" value="${etat.volume}"></label>${reglage('ambiance', 'Musique calme', 'Fond sonore pour se concentrer', etat.ambiance)}${reglage('libre', 'Mode libre', 'Ouvre toutes les leçons', etat.free)}
    
    <h2>Changer d'appareil</h2><p class="note">Sans compte, ta progression reste dans ce navigateur. Copie ce code, puis colle le sur l'autre appareil.</p>
    <div class="actions"><button id="copier">Copier mon code</button><button id="coller">J'ai un code</button></div>
    <div id="transfert" hidden><label for="codeTransfert">Code de progression</label><textarea id="codeTransfert" spellcheck="false"></textarea><p class="note">La progression de cet appareil sera remplacée.</p><button class="btn" id="charger">Charger ce code</button></div>
    <button id="reset">Remettre à zéro</button></div>`));
  brancherBarres();
  clic('#versCompte', () => { son('tap'); aller('compte'); });
  clic('#sons', () => { etat.mute = !etat.mute; sauver(); son('tap'); ambiance(etat.ambiance); garderPlace(); });
  $('#volume').oninput = e => { regler(+e.target.value); sauver(); };
  $('#volume').onchange = () => son('ok');
  clic('#ambiance', () => { etat.ambiance = !etat.ambiance; sauver(); son('tap'); ambiance(etat.ambiance); garderPlace(); });
  const montrer = texte => { $('#transfert').hidden = false; const z = $('#codeTransfert'); z.value = texte; z.focus(); z.select(); };
  clic('#copier', () => {
    const code = exporter();
    navigator.clipboard.writeText(code).then(() => { son('quete'); toast('Code copié'); }, () => { montrer(code); toast('Copie ce texte'); });
  });
  clic('#coller', () => montrer(''));
  clic('#charger', () => {
    try { importer($('#codeTransfert').value); son('gagne'); profil(); toast('Progression chargée'); } catch { son('ko'); toast('Code non reconnu. Copie le en entier.'); }
  });
  clic('#libre', () => { etat.free = !etat.free; sauver(); son('tap'); garderPlace(); });
  let arme = false;
  clic('#reset', () => {
    if (!arme) { arme = true; $('#reset').textContent = statut().connecte ? 'Touche encore : efface aussi sur tes autres appareils' : 'Touche encore pour tout effacer'; return; }
    remettreAZero();
    profil();
    toast('Progression effacée');
  });
}

function garderPlace() {
  const y = scrollY, actif = document.activeElement?.id;
  profil();
  scrollTo(0, y);
  if (actif) $(`#${actif}`)?.focus({ preventScroll: true });
}
