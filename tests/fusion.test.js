// Deux appareils, un seul joueur : rien ne se perd, rien ne revient après une remise à zéro.
import assert from 'node:assert/strict';
import { aEnvoyer, fusionner } from '../public/js/noyau/fusion.js';

const base = { xp: 0, done: {}, days: [], etapes: {}, coffres: {}, cartes: {}, jour: null, trophees: {}, examens: [], record: 0, jokers: 0, stats: { bonnes: 0, total: 0, parfaites: 0 }, maj: 0, raz: 0, theme: 'cyber', mute: false };
const a = { ...base, xp: 300, done: { c1: 1, c2: 1 }, etapes: { s1: 1 }, days: ['2026-12-31', '2027-1-1'], cartes: { x: { b: 0, j: 5, m: 20 }, y: { b: 2, j: 9, m: 1 } }, jokers: 0, maj: 20, mute: true, jour: { cle: '2027-1-1', xp: 50, lecons: 1, prises: { xp80: 1 } }, trophees: { depart: 1 }, examens: [{ note: 12, sujet: 's', date: 1 }] };
const b = { ...base, xp: 280, done: { c1: 1, s1: 1 }, etapes: { c2: 2, w1: 1 }, days: ['2026-12-30', '2027-1-1'], cartes: { x: { b: 3, j: 30, m: 10 }, z: { b: 1, j: 2 } }, jokers: 1, maj: 10, theme: 'sql', jour: { cle: '2027-1-1', xp: 20, lecons: 2, prises: { lecons2: 1 } }, trophees: { dix: 2 }, examens: [{ note: 12, sujet: 's', date: 1 }, { note: 16, sujet: 't', date: 2 }] };
const copie = structuredClone([a, b]), f = fusionner(a, b);
assert.deepEqual([a, b], copie, 'les originaux changent');
assert.equal(f.xp, 300);
assert.deepEqual(f.done, { c1: 1, c2: 1, s1: 1 });
assert.deepEqual(f.etapes, { w1: 1 });
assert.deepEqual(f.days, ['2026-12-30', '2026-12-31', '2027-1-1']);
assert.deepEqual(f.cartes, { x: a.cartes.x, y: a.cartes.y, z: b.cartes.z });
assert.equal(f.jokers, 0);
assert.deepEqual(f.jour, { cle: '2027-1-1', xp: 50, lecons: 2, prises: { xp80: 1, lecons2: 1 } });
assert.equal(f.examens.length, 2);
assert.deepEqual(f.trophees, { depart: 1, dix: 2 });
assert.deepEqual([f.theme, f.mute], ['cyber', true]);
assert.deepEqual(fusionner(f, f), f, 'fusionner deux fois change le résultat');
const progres = ({ theme, mute, ...x }) => x;
assert.deepEqual(progres(fusionner(b, a)), progres(f), 'le résultat dépend de l\'ordre');
assert.equal(fusionner({ ...base, raz: 99 }, a).xp, 0);
assert.equal(fusionner(a, { ...base, raz: 99 }).mute, true);
assert.ok(!('mute' in aEnvoyer(a)) && aEnvoyer(a).xp === 300);
console.log('Fusion de deux appareils OK');
