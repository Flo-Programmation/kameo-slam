// PHP, Java, Kotlin, HTML, CSS : le code est relu par des règles, il n'est pas exécuté.
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '');
// En PHP, # ouvre aussi un commentaire (sauf #[Attribut]) et la casse des fonctions est libre.
const preparer = (lang, code) => sansCommentaires(lang === 'PHP' ? code.replace(/^\s*#(?!\[).*$/gm, '') : code);
const regle = (lang, r) => lang === 'PHP' && !r.flags.includes('i') ? new RegExp(r.source, `${r.flags}i`) : r;

// Les claviers de téléphone transforment les guillemets, les tirets et les flèches.
export const nettoyer = s => s.replace(/[\u2018\u2019\u201A\u2032]/g, "'").replace(/[\u201C\u201D\u201E\u2033]/g, '"').replace(/\u2192|[\u2013\u2014]>/g, '->').replace(/\u21D2/g, '=>').replace(/\u2014|\u2013/g, '--').replace(/\u2026/g, '...').replace(/[\u00A0\u202F]/g, ' ');

// Points à écrire, cochés ou non, puis erreurs présentes dans le code
export function points(defi, code) {
  const c = preparer(defi.lang, nettoyer(code)), test = r => regle(defi.lang, r).test(c);
  return {
    aFaire: defi.must.map(([r, texte]) => ({ texte, ok: test(r) })),
    aRetirer: defi.ban.filter(([r]) => test(r)).map(([, texte]) => texte),
  };
}

export function corrigerRegles(defi, code) {
  const { aFaire, aRetirer } = points(defi, code);
  const manques = [...aFaire.filter(p => !p.ok).map(p => p.texte), ...aRetirer];
  return { gagne: !manques.length, manques };
}
