// Garde l'écran réactif sur téléphone, après une mise en veille ou la fermeture du clavier.
export function veillerAuxTouches() {
  // Sur iPhone, la page garde parfois un décalage après le clavier : les touches tombent à côté.
  const recaler = () => {
    if (document.activeElement?.matches('input, textarea')) return;
    scrollBy(0, 1);
    scrollBy(0, -1);
  };
  addEventListener('focusout', () => setTimeout(recaler, 150));

  // Au retour dans l'appli, aucun voile d'animation ne doit rester devant la page.
  const revenir = () => {
    if (document.hidden) return;
    setTimeout(() => {
      document.querySelectorAll('.rideau').forEach(el => el.remove());
      recaler();
    }, 1800);
  };
  document.addEventListener('visibilitychange', revenir);
  addEventListener('pageshow', revenir);
}
