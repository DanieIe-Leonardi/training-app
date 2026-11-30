'use strict';
// Avvia www/index.html dentro jsdom come farebbe l'app sul telefono (senza server, senza plugin Capacitor).
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
// index.html ora punta a app.css e app.js: in jsdom li rimetto inline (config.js e cap.js restano fuori, come prima).
const WWW = path.join(__dirname, '..', 'www');
const HTML = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8')
  .replace(/<link rel="stylesheet" href="app\.css"\s*\/?>/, () => '<style>' + fs.readFileSync(path.join(WWW, 'app.css'), 'utf8') + '</style>')
  .replace(/<script src="app\.js"><\/script>/, () => '<script>' + fs.readFileSync(path.join(WWW, 'app.js'), 'utf8') + '</script>');

const b7 = () => [null, null, null, null, null, null, null];
const set = (p) => ({ p: p || [8, 40, 0, null, null, null, null], c: b7() });
const ex = (id, n, g, extra) => Object.assign({ id, n, g, s: [set(), set(), set()] }, extra || {});
const baseState = (days, extra) => Object.assign({
  v: 3, g: ['Petto', 'Schiena', 'Gambe', 'Spalle'], days, hist: [], roll: Date.now(), lang: 'it', mode: 'progress',
  profile: { name: 'Test', surname: '', sex: 'm', age: 30, h: 180, w: 80, country: 'IT' },
}, extra || {});

const OPEN = [];
const closeAll = () => { while (OPEN.length) { try { OPEN.pop().close(); } catch (e) { /* gia' chiusa */ } } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms = 3000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { /* riprova */ } await sleep(15); }
  throw new Error('waitFor: timeout');
}

async function boot(state, hash) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(e.detail || e.message || String(e)));
  vc.on('error', (...a) => errors.push(a.join(' ')));
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://app.test/' + (hash || ''), virtualConsole: vc,
    beforeParse(win) {
      win.addEventListener('error', e => errors.push(e.error || e.message));
      win.matchMedia = win.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      win.scrollTo = () => {}; win.scrollBy = () => {};
      win.Element.prototype.scrollIntoView = () => {};
      win.TextEncoder = win.TextEncoder || TextEncoder;
      if (!win.crypto || !win.crypto.randomUUID) Object.defineProperty(win, 'crypto', { value: { randomUUID: () => require('crypto').randomUUID() }, configurable: true });
      if (state) win.localStorage.setItem('training_state_v2', JSON.stringify(state));
    },
  });
  const win = dom.window;
  OPEN.push(win);
  await waitFor(() => win.eval('S') && win.document.getElementById('view').children.length > 0);
  return { dom, win, doc: win.document, errors, ev: code => { const v = win.eval(code); return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }, close: () => win.close() };
}

// jsdom non fa il layout: do io le posizioni dei riquadri, cosi' il trascinamento si puo' provare davvero.
function fakeLayout(win, selector, rectOf) {
  const proto = win.Element.prototype, orig = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function () {
    if (this.matches && this.matches(selector)) {
      const i = [...this.parentNode.children].filter(c => c.matches(selector)).indexOf(this);
      const r = rectOf(i);
      return { left: r.x, top: r.y, width: r.w, height: r.h, right: r.x + r.w, bottom: r.y + r.h, x: r.x, y: r.y };
    }
    return orig.call(this);
  };
  win.getComputedStyle = () => ({ marginBottom: '12px' });
}

function pointer(win, type, x, y) {
  const e = new win.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'pointerType', { value: 'touch' });
  return e;
}
const fire = (win, el, type, x, y) => el.dispatchEvent(pointer(win, type, x, y));

module.exports = { closeAll, boot, baseState, ex, set, b7, sleep, waitFor, fakeLayout, pointer, fire };
