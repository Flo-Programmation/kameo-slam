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

// Les erreurs du moteur sont en anglais et changent selon le navigateur : on les explique.
const ERREURS = [
  [/(?:Can't find variable: |^)([\w$]+)(?: is not defined|$)/, m => `${m[1]} n'existe pas ici. Vérifie l'orthographe et utilise les noms écrits entre les parenthèses de la fonction`],
  [/not a function/i, () => 'un nom suivi de parenthèses n\'est pas une fonction. Vérifie l\'orthographe et les majuscules'],
  [/(?:undefined|null)/, () => 'une valeur est vide (null ou undefined) au moment où tu la lis'],
  [/constant|readonly/i, () => 'une valeur rangée avec const ne change pas. Utilise let'],
  [/unexpected|missing|expected|invalid|token|unterminated/i, () => 'il manque un signe ou il y en a un en trop : parenthèse, accolade ou guillemet'],
];
export function expliquer(message) {
  for (const [r, dire] of ERREURS) { const m = message.match(r); if (m) return dire(m); }
  return message;
}

export async function corrigerJS(defi, code) {
  const r = await executer(code, defi.tests);
  const lignes = r.map((x, i) => ({ ok: x.v === JSON.stringify(defi.tests[i][1]), texte: `${defi.tests[i][0]} → ${x.e ? `erreur, ${expliquer(x.e)}` : x.v ?? 'rien, il manque return'}` }));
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
