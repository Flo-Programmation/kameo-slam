// Prépare les tables avant la publication. Sans base reliée, le site se publie quand même.
import { readFileSync } from 'node:fs';
import { adresseBase, base } from './base.js';

if (!adresseBase()) console.log('Pas de base reliée : les comptes restent fermés.');
else {
  await base().query(`BEGIN; SELECT pg_advisory_xact_lock(4242); ${readFileSync(new URL('schema.sql', import.meta.url), 'utf8')} COMMIT;`);
  await base().end();
  console.log('Tables prêtes.');
}
