// Raccourcis sur ordinateur : chiffres pour choisir une réponse, Entrée pour valider ou continuer.
import { $, $$, app } from './dom.js';

export function ecouterClavier() {
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
    const ou = document.activeElement, saisie = ou?.matches('input, select, textarea:not([readonly])');
    if (saisie) return;
    if (/^[1-9]$/.test(e.key)) {
      const choix = $$('.options .opt', app)[e.key - 1];
      if (choix && !choix.disabled) { e.preventDefault(); choix.click(); }
      return;
    }
    if (e.key !== 'Enter') return;
    // Entrée garde son rôle normal sur un bouton ou un lien, sauf sur une réponse déjà choisie.
    if (ou?.matches('a, button, summary') && !ou.matches('.opt[aria-pressed=true], .opt:disabled')) return;
    const suite = $('.pied .btn:not(:disabled)', app);
    if (suite) { e.preventDefault(); suite.click(); }
  });
}
