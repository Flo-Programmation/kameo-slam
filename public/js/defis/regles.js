// PHP, Java, Kotlin, HTML, CSS : le code est relu par des règles, il n'est pas exécuté.
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '');

// Points à écrire, cochés ou non, puis erreurs présentes dans le code
export function points(defi, code) {
  const c = sansCommentaires(code);
  return {
    aFaire: defi.must.map(([r, texte]) => ({ texte, ok: r.test(c) })),
    aRetirer: defi.ban.filter(([r]) => r.test(c)).map(([, texte]) => texte),
  };
}

export function corrigerRegles(defi, code) {
  const { aFaire, aRetirer } = points(defi, code);
  const manques = [...aFaire.filter(p => !p.ok).map(p => p.texte), ...aRetirer];
  return { gagne: !manques.length, manques };
}
