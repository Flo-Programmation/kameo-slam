// Comptes et sessions avec Better Auth. Les mots de passe sont hachés par la bibliothèque (scrypt et sel).
import { createHmac } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { base, adresseBase } from './base.js';

const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'kameo-slam.vercel.app';
export const ORIGINE = process.env.BETTER_AUTH_URL
  || `https://${process.env.VERCEL_ENV === 'preview' ? process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL : SITE}`;
const ORIGINES = [ORIGINE, ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [])];

// La clé de signature vient de l'adresse secrète de la base : aucun secret de plus à gérer.
const secret = () => process.env.BETTER_AUTH_SECRET || createHmac('sha256', adresseBase()).update('kameo-slam sessions').digest('hex');

const MINUTE = 60, JOUR = 86400;
let instance;
export const auth = () => instance ??= betterAuth({
  baseURL: ORIGINE,
  trustedOrigins: ORIGINES,
  secret: secret(),
  database: base(),
  telemetry: { enabled: false },
  emailAndPassword: { enabled: true, minPasswordLength: 10, maxPasswordLength: 128, autoSignIn: true },
  user: { deleteUser: { enabled: true } },
  session: { expiresIn: 90 * JOUR, updateAge: JOUR, freshAge: 0 },
  // Supprimer un compte demande toujours le mot de passe.
  hooks: { before: createAuthMiddleware(async c => { if (c.path === '/delete-user' && !c.body?.password) throw new APIError('BAD_REQUEST', { code: 'INVALID_PASSWORD' }); }) },
  rateLimit: {
    enabled: true, storage: 'database', window: MINUTE, max: 60,
    customRules: {
      '/sign-in/email': { window: 15 * MINUTE, max: 10 },
      '/sign-up/email': { window: 60 * MINUTE, max: 5 },
      '/delete-user': { window: 15 * MINUTE, max: 5 },
      '/change-password': { window: 15 * MINUTE, max: 5 },
    },
  },
  advanced: { ipAddress: { ipAddressHeaders: ['x-vercel-forwarded-for', 'x-forwarded-for'] }, useSecureCookies: ORIGINE.startsWith('https:') },
});

export const json = (donnees, status = 200) => Response.json(donnees, { status, headers: { 'Cache-Control': 'no-store' } });
// Une autre page web ne lance pas d'action avec le cookie du joueur.
export const origineSure = r => ORIGINES.includes(r.headers.get('origin'));
export const joueur = async r => (await auth().api.getSession({ headers: r.headers }))?.user ?? null;

// Enveloppe commune : pas de base, réponse 503. Une panne se note dans le journal, sans détail pour le navigateur.
export const proteger = action => async r => {
  if (!adresseBase()) return json({ erreur: 'indisponible' }, 503);
  try { return await action(r); } catch (e) { console.error('api', e.code || '', e.message); return json({ erreur: 'panne' }, 500); }
};
// Lit un corps JSON de taille limitée.
export async function corps(r, max) {
  if (!r.headers.get('content-type')?.startsWith('application/json') || Number(r.headers.get('content-length')) > max) return null;
  const texte = await r.text();
  if (texte.length > max) return null;
  try { const d = JSON.parse(texte); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch { return null; }
}
