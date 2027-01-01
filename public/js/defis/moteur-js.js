// Exécute le JavaScript du joueur dans un Worker, arrêté après 2 secondes.
const WORKER = `onmessage=e=>{const[code,tests]=e.data;postMessage(tests.map(([x])=>{try{return{v:JSON.stringify(new Function(code+'\\nreturn '+x)())}}catch(err){return{e:String(err.message||err)}}}))}`;

const lancer = source => new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));

function executer(code, tests) {
  return new Promise(ok => {
    const w = lancer(WORKER);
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

// Bac à sable : récupère les console.log au fil de l'exécution
const LIBRE = `const dire=(...a)=>postMessage({l:a.map(x=>typeof x==='string'?x:x instanceof Error?String(x):JSON.stringify(x)??String(x)).join(' ')});console.log=console.info=console.warn=console.error=dire;onmessage=async e=>{try{await new (Object.getPrototypeOf(async function(){}).constructor)(e.data)();postMessage({fin:1})}catch(err){postMessage({fin:1,erreur:String(err)})}}`;
export function executerLibre(code) {
  return new Promise(ok => {
    const w = lancer(LIBRE), lignes = [];
    const finir = erreur => { clearTimeout(limite); w.terminate(); ok({ lignes, erreur }); };
    const limite = setTimeout(() => finir('Arrêt après 2 secondes : boucle infinie ?'), 2000);
    w.onmessage = ({ data }) => { if (data.fin) finir(data.erreur); else if (lignes.length < 300) lignes.push(data.l); };
    w.onerror = e => finir(e.message);
    w.postMessage(code);
  });
}
