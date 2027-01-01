// Enregistre la progression. Si un autre appareil a écrit entre temps, renvoie sa version (409) : l'app fusionne et recommence.
import { corps, joueur, json, origineSure, proteger } from '../serveur/auth.js';
import { base } from '../serveur/base.js';

const MAX = 300_000;
const valide = d => d && typeof d === 'object' && Number.isFinite(d.xp) && d.xp >= 0 && Array.isArray(d.days) && d.done && typeof d.done === 'object' && !Array.isArray(d.done);

export const PUT = proteger(async r => {
  if (!origineSure(r)) return json({ erreur: 'origine' }, 403);
  const qui = await joueur(r);
  if (!qui) return json({ erreur: 'connexion' }, 401);
  const c = await corps(r, MAX);
  if (!c || !valide(c.donnees) || !Number.isInteger(c.version)) return json({ erreur: 'format' }, 400);
  const ecrit = c.version === 0
    ? await base().query('INSERT INTO progression(user_id, donnees) VALUES($1, $2) ON CONFLICT DO NOTHING RETURNING version', [qui.id, c.donnees])
    : await base().query('UPDATE progression SET donnees = $2, version = version + 1, modifie = now() WHERE user_id = $1 AND version = $3 RETURNING version', [qui.id, c.donnees, c.version]);
  if (ecrit.rowCount) return json({ compte: qui.id, version: ecrit.rows[0].version });
  const { rows: [l] } = await base().query('SELECT donnees, version FROM progression WHERE user_id = $1', [qui.id]);
  return json({ compte: qui.id, version: l?.version ?? 0, donnees: l?.donnees ?? null }, 409);
});
