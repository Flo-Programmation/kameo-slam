// PHP, Java, Kotlin, HTML, CSS : le code est relu par des règles, il n'est pas exécuté.
const sansCommentaires = s => s.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '');

export function corrigerRegles(defi, code) {
  const c = sansCommentaires(code);
  const manques = [...defi.must.filter(([r]) => !r.test(c)), ...defi.ban.filter(([r]) => r.test(c))].map(([, message]) => message);
  return { gagne: !manques.length, manques };
}
