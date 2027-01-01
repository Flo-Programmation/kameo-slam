// Choisit le bon type de défi selon la leçon.
import { dialogue } from './dialogue.js';
import { editeur } from './editeur.js';
import { journaux } from './journaux.js';
import { ordre } from './ordre.js';
import { paires } from './paires.js';
import { trous } from './trous.js';

const TYPES = { talk: dialogue, pick: journaux, sql: editeur, js: editeur, code: editeur, ordre, paires, trous };
export const defi = (theme, lecon, suite) => TYPES[lecon.d.k](theme, lecon.d, { ...suite, lecon });

