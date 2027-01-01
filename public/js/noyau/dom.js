// Petites aides pour manipuler la page.
export const $ = (sel, racine = document) => racine.querySelector(sel);
export const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];
export const app = $('#app');

const ENTITES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = texte => String(texte).replace(/[&<>"]/g, c => ENTITES[c]);

export function melange(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function peindre(html) {
  app.innerHTML = html;
  $('#toast').hidden = true;
  scrollTo(0, 0);
}

export function clic(sel, action) {
  const el = $(sel, app);
  if (el) el.onclick = action;
}

let minuteur;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { el.hidden = true; }, 2200);
}
