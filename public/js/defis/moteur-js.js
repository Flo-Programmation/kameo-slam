// Exécute le JavaScript du joueur dans un Worker, arrêté après 2 secondes.
const WORKER = `onmessage=e=>{const[code,tests]=e.data;postMessage(tests.map(([x])=>{try{return{v:JSON.stringify(new Function(code+'\\nreturn '+x)())}}catch(err){return{e:String(err.message||err)}}}))}`;

function executer(code, tests) {
  return new Promise(ok => {
    const w = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
    const finir = r => { clearTimeout(limite); w.terminate(); ok(r); };
    const limite = setTimeout(() => finir(tests.map(() => ({ e: 'Temps dépassé : boucle infinie ?' }))), 2000);
    w.onmessage = e => finir(e.data);
    w.onerror = () => finir(tests.map(() => ({ e: 'Le code ne démarre pas.' })));
    w.postMessage([code, tests]);
  });
}

export async function corrigerJS(defi, code) {
  const r = await executer(code, defi.tests);
  const lignes = r.map((x, i) => ({ ok: x.v === JSON.stringify(defi.tests[i][1]), texte: `${defi.tests[i][0]} → ${x.e || x.v}` }));
  return { gagne: lignes.every(l => l.ok), lignes };
}
