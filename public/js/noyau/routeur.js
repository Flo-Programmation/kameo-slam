// Chaque écran s'enregistre dans main.js, les autres l'appellent par son nom.
const ecrans = {};
export const enregistrer = liste => Object.assign(ecrans, liste);
export const aller = (nom, ...args) => ecrans[nom](...args);
