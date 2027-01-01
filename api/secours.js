// Code de secours : remplace le lien par courriel quand le mot de passe est oublié.
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { auth, corps, joueur, json, origineSure, proteger } from '../serveur/auth.js';
import { base } from '../serveur/base.js';

const SIGNES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0, 1 : trop proches à l'œil
const fabriquer = () => Array.from({ length: 5 }, () => Array.from({ length: 4 }, () => SIGNES[randomInt(SIGNES.length)]).join('')).join(' ');
const empreinte = code => createHash('sha256').update(code.toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');
const egales = (a, b) => timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));

// Compte les essais. Renvoie true au delà de la limite.
async function trop(cle, max, minutes) {
  await base().query("DELETE FROM essais WHERE debut < now() - interval '1 day'");
  const { rows: [l] } = await base().query(`INSERT INTO essais AS e VALUES($1, 1, now()) ON CONFLICT(cle) DO UPDATE SET
    nombre = CASE WHEN e.debut < now() - make_interval(mins => $2) THEN 1 ELSE e.nombre + 1 END,
    debut = CASE WHEN e.debut < now() - make_interval(mins => $2) THEN now() ELSE e.debut END RETURNING nombre`, [cle, minutes]);
  return l.nombre > max;
}
const garder = async (id, code) => base().query('INSERT INTO secours VALUES($1, $2, now()) ON CONFLICT(user_id) DO UPDATE SET empreinte = $2, cree = now()', [id, empreinte(code)]);

// Connecté, avec son mot de passe : donne un nouveau code, l'ancien ne sert plus.
async function nouveau(r, { motDePasse }) {
  const qui = await joueur(r);
  if (!qui) return json({ erreur: 'connexion' }, 401);
  if (await trop(`code:${qui.id}`, 5, 15)) return json({ erreur: 'attente' }, 429);
  const { password, internalAdapter } = await auth().$context;
  const compte = (await internalAdapter.findAccounts(qui.id)).find(a => a.providerId === 'credential');
  if (!compte?.password || !await password.verify({ hash: compte.password, password: motDePasse })) return json({ erreur: 'mot de passe' }, 403);
  const code = fabriquer();
  await garder(qui.id, code);
  return json({ code });
}

// Oubli : email, code et nouveau mot de passe. Même réponse si le compte n'existe pas.
async function changer(r, { email, code, motDePasse }) {
  if (typeof email !== 'string' || typeof code !== 'string' || motDePasse.length < 10) return json({ erreur: 'format' }, 400);
  const adresse = email.trim().toLowerCase(), ip = (r.headers.get('x-vercel-forwarded-for') || r.headers.get('x-forwarded-for') || 'inconnue').split(',')[0].trim();
  if (await trop(`ip:${ip}`, 10, 15) || await trop(`email:${empreinte(adresse)}`, 10, 15)) return json({ erreur: 'attente' }, 429);
  const { rows: [l] } = await base().query('SELECT u.id, s.empreinte FROM "user" u JOIN secours s ON s.user_id = u.id WHERE u.email = $1', [adresse]);
  if (!egales(empreinte(code), l?.empreinte ?? empreinte('aucun')) || !l) return json({ erreur: 'code' }, 403);
  const suivant = fabriquer(), { password, internalAdapter } = await auth().$context;
  // Le code sert une fois : deux demandes en même temps, une seule passe.
  const pris = await base().query('UPDATE secours SET empreinte = $2, cree = now() WHERE user_id = $1 AND empreinte = $3', [l.id, empreinte(suivant), l.empreinte]);
  if (!pris.rowCount) return json({ erreur: 'code' }, 403);
  await internalAdapter.updatePassword(l.id, await password.hash(motDePasse));
  await base().query('DELETE FROM "session" WHERE "userId" = $1', [l.id]);
  return json({ code: suivant });
}

export const POST = proteger(async r => {
  if (!origineSure(r)) return json({ erreur: 'origine' }, 403);
  const c = await corps(r, 2000);
  if (typeof c?.motDePasse !== 'string' || c.motDePasse.length > 128) return json({ erreur: 'format' }, 400);
  return c.action === 'nouveau' ? nouveau(r, c) : c.action === 'changer' ? changer(r, c) : json({ erreur: 'format' }, 400);
});
