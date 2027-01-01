// Ordre des thèmes dans le parcours. Pour ajouter un thème : un fichier ici, une ligne dans THEMES.
import cyber from './cyber.js';
import sql from './sql.js';
import frontend from './frontend.js';
import php from './php.js';
import java from './java.js';
import kotlin from './kotlin.js';
import support from './support.js';

export const THEMES = [cyber, sql, frontend, php, java, kotlin, support];
export const LECONS = THEMES.flatMap(theme => theme.lecons.map(lecon => ({ lecon, theme })));
