// Inscription, connexion, déconnexion, session, suppression : tout /api/auth/* arrive ici (voir vercel.json).
import { auth, proteger } from '../serveur/auth.js';

const repondre = proteger(r => auth().handler(r));
export { repondre as GET, repondre as POST };
