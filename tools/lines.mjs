// Print every fixed line Mission n speaks, as JSON: [{who, text}]. Usage: node lines.mjs 1 [extra.json]
// extra.json (optional) holds more {who, text} lines, e.g. ones logged in a test play-through (window.FA.missing).
import { readFileSync } from 'node:fs';
const n = process.argv[2] || '1';
const root = new URL('../js/', import.meta.url);
const out = [];
const add = (who, text) => { if (text && !out.some(o => o.text === text)) out.push({ who, text }); };
const S = await import(new URL(`missions/m${n}-script.js`, root));
const { QUESTIONS } = await import(new URL('data/questions.js', root));
for (const l of Object.values(S.L)) add(l.who, l.text);
for (const l of Object.values(S.REACT).flat()) add(l.who, l.text);
for (const q of S.BOSS || []) add(S.VILLAIN || 'still', q.q);
for (const l of S.EXTRA || []) add(l.who, l.text);
for (const e of S.EVENTS || []) add('nudge', e.why);
for (const j of S.JOBS || []) { if (j.why.move) add('nudge', j.why.move); add('nudge', j.why.effect); }
for (const q of QUESTIONS[n] || []) { add('cmdr', q.q); add('cmdr', q.explain); }
add('nudge', 'Right answer! But check your spelling. The correct spelling is on the screen.');
if (process.argv[3]) for (const l of JSON.parse(readFileSync(process.argv[3], 'utf8'))) add(l.who, l.text);
console.log(JSON.stringify(out));
