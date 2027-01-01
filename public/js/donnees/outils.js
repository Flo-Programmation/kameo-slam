// Fabriques courtes pour écrire des leçons. Le détail des champs est dans le README.

// Sources officielles affichées en bas du cours.
export const SOURCES = {
  cnilMdp: ['CNIL : mots de passe', 'https://cnil.fr/fr/mots-de-passe-une-nouvelle-recommandation-pour-maitriser-sa-securite'],
  cnilJournal: ['CNIL : tracer les opérations', 'https://cnil.fr/fr/securite-tracer-les-operations'],
  cnilCookies: ['CNIL : questions sur les cookies', 'https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/faq'],
  cnil: ['CNIL', 'https://www.cnil.fr/'],
  owasp: ['OWASP Top 10 2025', 'https://top10.owasp.org/2025/0x00_2025-Introduction/'],
  anssi: ['ANSSI', 'https://cyber.gouv.fr/'],
  rancon: ['ANSSI : réflexes rançongiciel (PDF)', 'https://cyber.gouv.fr/sites/default/files/document/rancongiciel_infographie_anssi.pdf'],
  nis2: ['IT Connect : la loi résilience', 'https://www.it-connect.fr/nis-2-loi-resilience-adoptee/'],
  penal: ['Code pénal, atteintes aux systèmes', 'https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/2026-02-02'],
  malveillance: ['Cybermalveillance.gouv.fr', 'https://www.cybermalveillance.gouv.fr/'],
  annale22: ['Annale E6 SLAM 2022 (PDF)', 'https://sofaugeras.github.io/SIOB2/8_liens_utiles/1_epreuves/data/22SI5SLAM_SUJET_Denas_2022_NC.pdf'],
  annale23: ['Annale E6 SLAM 2023 (PDF)', 'https://pedagogie.ac-lille.fr/ecogestion/wp-content/uploads/sites/53/2024/04/BTS-SIO-23-E6-slam-1_lama_zoo_sujet_bat_2023-copie.pdf'],
  annale24: ['Annale E6 SLAM 2024 (PDF)', 'https://sofaugeras.github.io/SIOB2/8_liens_utiles/1_epreuves/data/24SI6SLAM-M1.pdf'],
  annale25: ['Annale E6 SLAM 2025 (PDF)', 'https://sofaugeras.github.io/SIOB2/8_liens_utiles/1_epreuves/data/25si7slam_sujet.pdf'],
  bpi: ['Bpifrance Création : la nouvelle mention', 'https://bpifrance-creation.fr/entrepreneur/actualites/entrepreneurs-petite-mise-a-jour-a-prevoir-vos-factures'],
  rncp: ['France Compétences : fiche du BTS', 'https://www.francecompetences.fr/recherche/rncp/35340/'],
  mysql: ['Documentation MySQL', 'https://dev.mysql.com/doc/'],
  mdn: ['MDN, la référence du web', 'https://developer.mozilla.org/fr/'],
  vitals: ['web.dev : Web Vitals', 'https://web.dev/articles/vitals'],
  php: ['Manuel PHP', 'https://www.php.net/manual/fr/'],
  php85: ['PHP 8.5 : nouveautés', 'https://www.php.net/releases/8.5/en.php'],
  symfony: ['Documentation Symfony', 'https://symfony.com/doc/current/index.html'],
  symfonyV: ['Symfony : versions', 'https://symfony.com/releases'],
  java: ['dev.java : apprendre', 'https://dev.java/learn/'],
  kotlin: ['Documentation Kotlin', 'https://kotlinlang.org/docs/home.html'],
  android: ['Android : architecture conseillée', 'https://developer.android.com/topic/architecture/recommendations'],
  git: ['Livre Pro Git en français', 'https://git-scm.com/book/fr/v2'],
  cejm: ['Programme officiel de CEJM (PDF)', 'https://pedagogie.ac-reunion.fr/fileadmin/ANNEXES-ACADEMIQUES/03-PEDAGOGIE/03-LYCEE/Voie-generale-technologique/Economie-gestion/ressources-peda/bts-commun/cejm_crcom.pdf'],
  civil: ['Légifrance : Code civil', 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006070721/'],
  travail: ['Code du travail numérique', 'https://code.travail.gouv.fr/'],
  entreprendre: ['Entreprendre, service public', 'https://entreprendre.service-public.gouv.fr/'],
  service: ['Service public : achat à distance', 'https://www.service-public.gouv.fr/'],
  eco: ['Facileco, ministère de l\'Économie', 'https://www.economie.gouv.fr/facileco'],
  chomage: ['Insee : chômage, 3e trimestre 2026', 'https://www.insee.fr/fr/statistiques/9118603'],
  bce: ['Banque centrale européenne', 'https://www.ecb.europa.eu/home/html/index.fr.html'],
  concurrence: ['Autorité de la concurrence', 'https://www.autoritedelaconcurrence.fr/fr'],
  inpi: ['INPI', 'https://www.inpi.fr/'],
  boCge: ['Bulletin officiel : thème 2027', 'https://www.education.gouv.fr/bo/2026/Hebdo17/ESRS2608144N'],
  vieInfox: ['Vie publique : loi de 2018', 'https://www.vie-publique.fr/loi/21026-loi-manipulation-de-linformation-loi-fake-news'],
  conspi: ['Guide des théories du complot (PDF)', 'https://www.conspiracywatch.info/wp-content/uploads/2026/03/COMPACT_Guide-French__.pdf'],
  clemi: ['CLEMI : éducation aux médias', 'https://www.clemi.fr/'],
  afp: ['AFP Factuel', 'https://factuel.afp.com/'],
  docker: ['Documentation Docker', 'https://docs.docker.com/'],
};

const liste = s => s ? s.split(' | ') : [];
// Question : bonnes réponses, puis mauvaises, séparées par « | ».
export const q = (question, bonnes, fausses) => [question, [...liste(bonnes), ...liste(fausses)], liste(bonnes).map((_, i) => i)];
export const lecon = (id, t, c, x, r, questions, d, s) => ({ id, t, c, x, r, q: questions, d, s });

// Défis
export const ordre = (e, items, why) => ({ k: 'ordre', e, items, why });
export const paires = (e, couples, why) => ({ k: 'paires', e, couples, why });
// Dans le code, chaque [[réponse]] devient un trou.
export const trous = (e, lang, texte, pieges, why) => ({ k: 'trous', e, lang, texte, pieges: liste(pieges), why });
export const pick = (titre, e, lines, ask, opts, good, why, h) => ({ k: 'pick', titre, e, lines, ask, opts, good, why, h });
export const talk = (who, steps, end) => ({ k: 'talk', who, steps, end });
export const js = (e, start, tests, sol, h) => ({ k: 'js', e, start, tests, sol, h });
export const code = (lang, e, start, must, sol, h, ban = []) => ({ k: 'code', lang, e, start, must, ban, sol, h });

const BASE = `CREATE TABLE client(id INTEGER PRIMARY KEY, nom TEXT, ville TEXT);
CREATE TABLE commande(id INTEGER PRIMARY KEY, client_id INTEGER REFERENCES client(id), total REAL, jour TEXT);
INSERT INTO client VALUES(1,'Payet','Saint Denis'),(2,'Hoarau','Saint Pierre'),(3,'Grondin','Saint Denis');
INSERT INTO commande VALUES(1,1,120,'2026-03-02'),(2,1,80,'2026-11-15'),(3,2,45,'2026-12-20');`;
export const SETUP = BASE;
export const sql = (e, sol, h, o = {}) => ({ k: 'sql', e, setup: BASE, start: '-- écris ta requête ici\n', sol, h, ...o });
