// Connexion à Postgres (Neon). L'adresse est fournie par Vercel dans DATABASE_URL.
import pg from 'pg';

export const adresseBase = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let pool;
export const base = () => {
  if (!pool) {
    pool = new pg.Pool({ connectionString: adresseBase(), max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 });
    pool.on('error', e => console.error('base', e.message));
  }
  return pool;
};
