// Controlli veloci prima di costruire l'APK: se uno fallisce la build si ferma.
//  1. sintassi di ogni <script> inline di www/index.html e degli script di build
//  2. nel gestore dei click nessuna etichetta "case" ripetuta (JavaScript non lo segnala, ma il secondo case non parte mai)
//  3. ogni data-a="..." usato nei template ha un case che lo gestisce
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const errors = [];
const fail = msg => errors.push(msg);

const html = fs.readFileSync(path.join(ROOT, 'www', 'index.html'), 'utf8');
const inline = [];
html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g, (_, code) => { inline.push(code); return ''; });
// lo script principale e' www/app.js (index.html lo carica con <script src>): lo controllo come se fosse inline
const appJs = path.join(ROOT, 'www', 'app.js');
if (fs.existsSync(appJs)) inline.push(fs.readFileSync(appJs, 'utf8'));
if (!inline.length) fail('index.html: nessuno script inline trovato');
if (!/<script src="app\.js"><\/script>/.test(html)) fail('index.html non carica app.js');
if (!/<link rel="stylesheet" href="app\.css"/.test(html)) fail('index.html non carica app.css');
inline.forEach((code, i) => {
  try { new vm.Script(code, { filename: `index.html <script #${i + 1}>` }); }
  catch (e) { fail(`index.html <script #${i + 1}>: ${e.message}`); }
});

const cjs = f => {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) return;
  try { new vm.Script('(function(exports,require,module,__filename,__dirname){' + fs.readFileSync(p, 'utf8') + '\n})', { filename: f }); }
  catch (e) { fail(`${f}: ${e.message}`); }
};
fs.readdirSync(path.join(ROOT, 'scripts')).filter(f => f.endsWith('.js')).forEach(f => cjs('scripts/' + f));
cjs('www/config.js');

const main = inline.sort((a, b) => b.length - a.length)[0] || '';
const from = main.indexOf("document.addEventListener('click',ev=>{"), to = main.indexOf('default:cloudClick(a,t)');
if (from < 0 || to < 0) fail('gestore dei click non trovato in index.html');
else {
  const body = main.slice(from, to), seen = new Map();
  for (const m of body.matchAll(/\bcase '([A-Za-z0-9_]+)':/g)) seen.set(m[1], (seen.get(m[1]) || 0) + 1);
  for (const [k, n] of seen) if (n > 1) fail(`gestore dei click: case '${k}' ripetuto ${n} volte`);
  const known = new Set([...main.matchAll(/\bcase '([A-Za-z0-9_]+)':/g)].map(m => m[1]));
  const used = new Set([...(html + '\n' + main).matchAll(/data-a=\\?"([A-Za-z0-9_]+)\\?"/g)].map(m => m[1]));
  for (const m of main.matchAll(/dataset\.a\s*=\s*'([A-Za-z0-9_]+)'/g)) used.add(m[1]);
  // firstRun() (schermata "Vuoi un esempio?") non viene piu' chiamata: i suoi due pulsanti sono codice morto gia' presente prima.
  const DEAD = new Set(['seedzero', 'seedex']);
  for (const k of used) if (!known.has(k) && !DEAD.has(k)) fail(`data-a="${k}" non ha nessun case che lo gestisca`);
}

if (errors.length) {
  console.error('CONTROLLI FALLITI:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log(`Sintassi OK (${inline.length} script inline + script di build), click e azioni coerenti.`);
