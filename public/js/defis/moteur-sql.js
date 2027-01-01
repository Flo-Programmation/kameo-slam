// Exécute le SQL dans le navigateur avec sql.js (SQLite), chargé à la première requête.
import { SETUP } from '../donnees/outils.js';

const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
let chargement;

function charger() {
  chargement = chargement || new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = SQLJS;
    s.onload = () => window.initSqlJs().then(ok, ko);
    s.onerror = () => { chargement = null; ko(new Error('Le moteur SQL ne charge pas. Vérifie ta connexion.')); };
    document.head.appendChild(s);
  });
  return chargement;
}

async function executer(defi, code) {
  const SQL = await charger(), db = new SQL.Database();
  try {
    db.run(defi.setup);
    const lignes = db.exec(code);
    return defi.check ? db.exec(defi.check) : lignes;
  } finally { db.close(); }
}

const tableau = r => r.length ? r.map(x => `${x.columns.join(' | ')}\n${x.values.map(v => v.join(' | ')).join('\n')}`).join('\n\n') : 'Aucune ligne renvoyée.';

// Base gardée ouverte pour le bac à sable
export async function baseLibre() {
  const SQL = await charger(), db = new SQL.Database();
  db.run(SETUP);
  return {
    lancer(code) { const r = db.exec(code); return r.length ? tableau(r) : `Exécuté. Lignes modifiées : ${db.getRowsModified()}.`; },
    close: () => db.close(),
  };
}

// Aperçu pour l'énoncé : tables du défi et résultat attendu
export async function apercuSQL(defi) {
  const SQL = await charger(), db = new SQL.Database();
  try {
    db.run(defi.setup);
    const noms = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")[0]?.values.flat() || [];
    const tables = noms.map(nom => {
      const colonnes = db.exec(`PRAGMA table_info("${nom}")`)[0].values.map(c => c[1]);
      return { nom, colonnes, lignes: db.exec(`SELECT * FROM "${nom}" LIMIT 4`)[0]?.values || [] };
    });
    // Avec une requête de contrôle, le défi modifie la base : il n'y a pas de tableau à montrer.
    const r = defi.check ? null : db.exec(defi.sol)[0];
    return { tables, attendu: r ? { colonnes: r.columns, lignes: r.values } : null };
  } finally { db.close(); }
}

// Compare le résultat du joueur à celui de la solution.
export async function corrigerSQL(defi, code) {
  const mien = await executer(defi, code), attendu = await executer(defi, defi.sol);
  const valeurs = r => JSON.stringify(r.map(x => x.values));
  return { gagne: valeurs(mien) === valeurs(attendu), sortie: tableau(mien) };
}
