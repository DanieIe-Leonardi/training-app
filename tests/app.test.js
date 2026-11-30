'use strict';
const test = require('node:test');
const { after } = test;
const assert = require('node:assert/strict');
const { closeAll, boot, baseState, ex, sleep, waitFor, fakeLayout, fire } = require('./helpers');

after(closeAll);
const names = win => JSON.parse(JSON.stringify(win.eval('S.days[0].e.map(e=>e.n)')));
const plan4 = () => baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto'), ex('b', 'B', 'Petto'), ex('c', 'C', 'Schiena'), ex('d', 'D', 'Gambe')] }]);

test('l\'app parte senza errori e disegna Home e navigazione', async () => {
  const t = await boot(plan4());
  assert.deepEqual(t.errors, []);
  assert.ok(t.doc.querySelector('#nav .nav-item'), 'manca la barra di navigazione');
  assert.ok(t.doc.getElementById('view').textContent.length > 20);
  t.close();
});

test('superset: normSS tiene solo gruppi contigui da almeno 2', async () => {
  const t = await boot(plan4());
  const out = t.ev(`(()=>{
    const a=normSS([{ss:'x'},{ss:'x'},{ss:''},{ss:'y'}]).map(e=>e.ss);
    const b=normSS([{ss:'x'},{ss:'x'},{ss:''},{ss:'x'},{ss:'x'}]).map(e=>e.ss);
    return {a,b}})()`);
  assert.equal(out.a[0], 'x'); assert.equal(out.a[1], 'x'); assert.equal(out.a[2], ''); assert.equal(out.a[3], '', 'un gruppo da 1 va sciolto');
  assert.equal(out.b[0], out.b[1]); assert.equal(out.b[3], out.b[4]); assert.notEqual(out.b[0], out.b[3], 'due gruppi separati non devono condividere il codice');
  t.close();
});

test('superset: collega, spezza e riordina con fixSS', async () => {
  const t = await boot(plan4());
  const r = t.ev(`(()=>{
    const D=S.days[0],ss=()=>D.e.map(e=>e.ss?1:0).join('');
    const o={};
    ssToggle(D,1);o.link=ss();                    // A-B
    ssToggle(D,2);o.link3=ss();                   // A-B-C
    ssToggle(D,2);o.split=ss();                   // C esce: A-B, C
    const m=D.e.splice(3,1)[0];D.e.splice(1,0,m);fixSS(D.e,m);o.inside=ss()+'|'+D.e.map(e=>e.n).join('');   // D lasciato in mezzo ad A-B: entra
    const m2=D.e.splice(1,1)[0];D.e.splice(4,0,m2);fixSS(D.e,m2);o.out=ss();                               // D spostato in fondo: esce
    o.map=JSON.stringify(ssMap(D));
    return o})()`);
  assert.equal(r.link, '1100'); assert.equal(r.link3, '1110'); assert.equal(r.split, '1100');
  assert.equal(r.inside, '1110|ADBC'.replace('ADBC', 'ADBC'), 'D deve entrare nel superset A-B');
  assert.equal(r.out, '1100');
  t.close();
});

test('superset: la UI mostra il pulsante, il tag e le schede unite', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  assert.equal(t.doc.querySelectorAll('.ex [data-a="ss"]').length, 3, 'niente pulsante sul primo esercizio, uno sugli altri');
  t.doc.querySelector('#x_b [data-a="ss"]').click();
  assert.ok(t.doc.querySelector('#x_a.ss-first'), 'A deve essere la testa del superset');
  assert.ok(t.doc.querySelector('#x_b.ss-last'));
  assert.match(t.doc.querySelector('#x_a .ex-sum').textContent, /Superset A1/);
  assert.match(t.doc.querySelector('#x_b .ex-sum').textContent, /Superset A2/);
  t.doc.querySelector('#x_b [data-a="ss"]').click();
  assert.equal(t.doc.querySelectorAll('.ex.ss').length, 0, 'ricliccando il superset si scioglie');
  assert.deepEqual(t.errors, []);
  t.close();
});

test('superset: il campo ss sopravvive a salvataggio, sincronizzazione e backup', async () => {
  const t = await boot(plan4());
  const r = t.ev(`(()=>{
    ssToggle(S.days[0],1);
    const sp=splitState(S),back=norm(combine({plan:sp.plan,log:sp.log,settings:sp.settings},null));
    const plain=norm(JSON.parse(JSON.stringify(S)));
    const clean=splitState(norm(${JSON.stringify(plan4())}));
    return {sync:back.days[0].e.map(e=>e.ss?1:0).join(''),backup:plain.days[0].e.map(e=>e.ss?1:0).join(''),
      noField:clean.plan.days[0].e.every(e=>!('ss' in e))}})()`);
  assert.equal(r.sync, '1100'); assert.equal(r.backup, '1100');
  assert.ok(r.noField, 'un piano senza superset non deve cambiare (altrimenti risulterebbe "modificato" e farebbe partire una sync)');
  t.close();
});

test('copia esercizio: nuovo id, serie del giorno pulite, resta nel superset', async () => {
  const t = await boot(baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'Panca', 'Petto'), ex('b', 'Croci', 'Petto')] }]), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  t.ev(`S.days[0].e[0].s[0].c=[10,50,0,null,null,null,null];ssToggle(S.days[0],1);render()`);
  t.doc.querySelector('#x_a [data-a="dupex"]').click();
  const r = t.ev(`S.days[0].e.map(e=>({n:e.n,id:e.id,ss:!!e.ss,done:e.s.some(s=>s.c.some(v=>v!=null)),p:e.s[0].p[0]}))`);
  assert.equal(r.length, 3);
  assert.equal(r[1].n, 'Panca (copia)'); assert.notEqual(r[1].id, r[0].id);
  assert.equal(r[1].done, false, 'la copia parte senza serie registrate'); assert.equal(r[1].p, 8, 'ma tiene i valori di riferimento');
  assert.ok(r[0].ss && r[1].ss && r[2].ss, 'la copia messa dentro il superset non deve romperlo');
  assert.ok(t.doc.querySelector('.toast.show, #toast'), 'toast con Annulla');
  t.close();
});

test('copia allenamento: ids nuovi, superset rimappati, originale intatto', async () => {
  const t = await boot(baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto'), ex('b', 'B', 'Petto')] }, { id: 'd2', n: 'Gambe', e: [ex('c', 'C', 'Gambe')] }]), '#workouts');
  await waitFor(() => t.doc.querySelector('.wk'));
  t.ev(`ssToggle(S.days[0],1);S.days[0].e[0].s[1].c=[9,45,0,null,null,null,null];render()`);
  t.doc.querySelector('.wk [data-a="dupday"]').click();
  const r = t.ev(`({names:S.days.map(d=>d.n),ids:S.days.flatMap(d=>[d.id,...d.e.map(e=>e.id)]),
    ssOrig:S.days[0].e[0].ss,ssCopy:S.days[1].e.map(e=>e.ss),copyDone:S.days[1].e.some(e=>e.s.some(s=>s.c.some(v=>v!=null))),origDone:S.days[0].e[0].s[1].c[0]})`);
  assert.deepEqual(r.names, ['Petto', 'Petto (copia)', 'Gambe']);
  assert.equal(new Set(r.ids).size, r.ids.length, 'id duplicati');
  assert.ok(r.ssCopy[0] && r.ssCopy[0] === r.ssCopy[1] && r.ssCopy[0] !== r.ssOrig, 'il superset copiato deve avere un codice suo');
  assert.equal(r.copyDone, false); assert.equal(r.origDone, 9);
  t.close();
});

test('CSV: separatore e decimali seguono la lingua, BOM, niente formule', async () => {
  const t = await boot(baseState([{ id: 'd1', n: '=SOMMA(A1)', e: [ex('a', 'Panca; "piana"', 'Petto')] }], {
    hist: [{ n: 1, d: Date.UTC(2026, 10, 1, 12), v: { Petto: 62.5, Gambe: 40 }, x: 3.25 }],
    wlog: [{ d: '2026-11-01', w: 80.4 }] }));
  const hist = t.ev(`csvText(csvData('hist'))`);
  assert.ok(hist.startsWith('\ufeff'), 'serve il BOM per Excel');
  const lines = hist.slice(1).trim().split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^Settimana;Data chiusura;Media \(%\);Variazione forza \(%\);Petto;Schiena;Gambe;Spalle$/);
  assert.match(lines[1], /^1;2026-11-0\d;51,3;3,3;62,5;;40;$/, lines[1]);
  const sets = t.ev(`csvText(csvData('sets'))`).split('\r\n');
  assert.ok(sets[1].startsWith("'=SOMMA(A1);\"Panca; \"\"piana\"\"\";Petto;"), sets[1]);
  assert.equal(t.ev(`csvData('weight').rows.length`), 1);
  t.ev(`S.lang='en'`);
  assert.match(t.ev(`csvText(csvData('hist'))`).split('\r\n')[1], /^1,2026-11-0\d,51\.3,3\.3,62\.5,,40,$/);
  t.close();
});

test('CSV: scrive i file in UTF-8 e li condivide in un solo invio', async () => {
  const t = await boot(baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'Panca', 'Petto')] }], { hist: [{ n: 1, d: Date.now(), v: { Petto: 50 }, x: 1 }], wlog: [{ d: '2026-11-01', w: 80 }] }), '#progress');
  const written = [], shared = [];
  t.win.__cap = { Directory: { Documents: 'DOCS' }, Filesystem: {
      writeFile: async o => { written.push(o); }, getUri: async o => ({ uri: 'file:///docs/' + o.path }) },
    Share: { share: async o => { shared.push(o); } } };
  await t.win.csvExport('all');
  assert.equal(written.length, 3, 'storico + serie + peso (nessun record registrato)');
  assert.equal(shared.length, 1); assert.equal(shared[0].files.length, 3);
  const bytes = Buffer.from(written[0].data, 'base64');
  assert.deepEqual([...bytes.subarray(0, 3)], [0xEF, 0xBB, 0xBF]);
  assert.ok(written.every(w => /^training-[a-z]+-\d{4}-\d\d-\d\d\.csv$/.test(w.path)));
  t.doc.querySelector('[data-a="csv"]') || assert.fail('manca il pulsante Esporta in Progress');
  t.close();
});

test('trascinamento: gli altri esercizi scorrono e l\'ordine viene salvato', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  fakeLayout(t.win, '#view > .ex', i => ({ x: 16, y: 100 + i * 92, w: 340, h: 80 }));
  const items = [...t.doc.querySelectorAll('#view > .ex')], head = items[0].querySelector('.ex-tg');
  fire(t.win, head, 'pointerdown', 50, 130);
  await sleep(380);
  assert.ok(items[0].classList.contains('srt-lift'), 'dopo la pressione A deve sollevarsi');
  assert.ok(t.doc.getElementById('view').classList.contains('srt-on'), 'gli esercizi si compattano durante il trascinamento');
  fire(t.win, head, 'pointermove', 50, 260);                       // il bordo basso di A supera meta' di B
  assert.equal(items[1].style.transform, 'translate3d(0px,-92px,0)', 'B deve salire nello spazio di A');
  assert.equal(items[2].style.transform, '', 'C non si muove ancora');
  fire(t.win, head, 'pointermove', 50, 170);                       // torna indietro: B riscende
  assert.equal(items[1].style.transform, '');
  fire(t.win, head, 'pointermove', 50, 400);                       // oltre C e D: A va in fondo
  assert.equal(items[3].style.transform, 'translate3d(0px,-92px,0)');
  assert.equal(items[1].style.transform, 'translate3d(0px,-92px,0)');
  fire(t.win, head, 'pointerup', 50, 400);
  await sleep(320);
  assert.deepEqual(names(t.win), ['B', 'C', 'D', 'A']);
  assert.deepEqual([...t.doc.querySelectorAll('#view > .ex .ex-t > b')].map(b => b.textContent.slice(0, 1)), ['B', 'C', 'D', 'A'], 'anche lo schermo');
  head.click();
  await sleep(100);
  assert.equal(t.doc.querySelectorAll('.ex.open').length, 0, 'il tocco finale del trascinamento non deve aprire un esercizio');
  await waitFor(() => !t.doc.getElementById('view').classList.contains('srt-on'));
  assert.deepEqual(t.errors, []);
  t.close();
});

test('trascinamento: un movimento subito dopo il tocco e\' uno scorrimento, non un riordino', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  fakeLayout(t.win, '#view > .ex', i => ({ x: 16, y: 100 + i * 92, w: 340, h: 80 }));
  const head = t.doc.querySelector('#view > .ex .ex-tg');
  fire(t.win, head, 'pointerdown', 50, 130);
  fire(t.win, head, 'pointermove', 50, 175);
  await sleep(380);
  assert.equal(t.doc.querySelectorAll('.srt-lift').length, 0);
  fire(t.win, head, 'pointerup', 50, 175);
  assert.deepEqual(names(t.win), ['A', 'B', 'C', 'D']);
  t.close();
});

test('trascinamento: lasciare un esercizio in mezzo a un superset lo fa entrare', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  t.ev(`ssToggle(S.days[0],1);render()`);                           // A-B
  fakeLayout(t.win, '#view > .ex', i => ({ x: 16, y: 100 + i * 92, w: 340, h: 80 }));
  const items = [...t.doc.querySelectorAll('#view > .ex')], head = items[2].querySelector('.ex-tg');
  fire(t.win, head, 'pointerdown', 50, 300);                       // C (terzo)
  await sleep(380);
  fire(t.win, head, 'pointermove', 50, 215);                       // il bordo alto di C supera meta' di B
  fire(t.win, head, 'pointerup', 50, 215);
  await sleep(320);
  assert.deepEqual(names(t.win), ['A', 'C', 'B', 'D']);
  assert.equal(t.ev(`S.days[0].e.map(e=>e.ss?1:0).join('')`), '1110', 'C finisce tra A e B e ne fa parte');
  t.close();
});

test('trascinamento: gli allenamenti si riordinano anche in griglia', async () => {
  const t = await boot(baseState([{ id: 'd1', n: 'Uno', e: [ex('a', 'A', 'Petto')] }, { id: 'd2', n: 'Due', e: [ex('b', 'B', 'Petto')] }, { id: 'd3', n: 'Tre', e: [ex('c', 'C', 'Petto')] }]), '#workouts');
  await waitFor(() => t.doc.querySelector('.wk'));
  const cell = [[16, 100], [300, 100], [16, 300]];
  fakeLayout(t.win, '.wk-grid > .wk', i => ({ x: cell[i][0], y: cell[i][1], w: 270, h: 180 }));
  const cards = [...t.doc.querySelectorAll('.wk-grid > .wk')];
  fire(t.win, cards[0].querySelector('h4'), 'pointerdown', 60, 130);
  await sleep(380);
  fire(t.win, cards[0], 'pointermove', 345, 140);                  // sopra la seconda cella
  assert.equal(cards[1].style.transform, 'translate3d(-284px,0px,0)', 'Due scivola nella prima cella');
  fire(t.win, cards[0], 'pointerup', 345, 140);
  await sleep(320);
  assert.deepEqual(t.ev(`S.days.map(d=>d.n)`), ['Due', 'Uno', 'Tre']);
  t.close();
});

test('trascinamento: i pulsanti della scheda non avviano il riordino', async () => {
  const t = await boot(baseState([{ id: 'd1', n: 'Uno', e: [] }, { id: 'd2', n: 'Due', e: [] }]), '#workouts');
  await waitFor(() => t.doc.querySelector('.wk'));
  const b = t.doc.querySelector('.wk .tools .ico');
  fire(t.win, b, 'pointerdown', 10, 10);
  await sleep(380);
  assert.equal(t.doc.querySelectorAll('.srt-lift').length, 0);
  fire(t.win, b, 'pointerup', 10, 10);
  t.close();
});

test('esercizio: il campo nome chiude la tastiera con Invio e non passa alle note', async () => {
  const t = await boot(plan4(), '#day/d1');
  t.win.eval("exForm(null)");
  const n = await waitFor(() => t.doc.getElementById('f-n'));
  assert.equal(n.getAttribute('enterkeyhint'), 'done', 'la tastiera deve mostrare "Fatto", non "Avanti"');
  n.focus();
  const ev = new t.win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  n.dispatchEvent(ev);
  assert.ok(ev.defaultPrevented);
  assert.notEqual(t.doc.activeElement, t.doc.getElementById('f-note'), 'il focus non deve finire nelle note');
  assert.notEqual(t.doc.activeElement, n, 'il campo nome deve perdere il focus');
  assert.deepEqual(t.errors, []);
  t.close();
});

test('sync: un conflitto su log/impostazioni unisce i dati invece di sovrascrivere', async () => {
  const t = await boot(plan4());
  const r = t.ev(`(()=>{
    const srv={v:3,c:{a:[[1]]},hist:[{n:1,d:'2026-01-04',v:10,x:1}],wlog:[{d:'2026-01-01',w:80}],act:{'2026-01-01':3},cw:{'2026-01-04':{c:50,d:1,t:2}},pr:{},roll:100};
    const loc={v:3,c:{b:[[2]]},hist:[{n:1,d:'2026-01-11',v:12,x:2}],wlog:[{d:'2026-01-08',w:79}],act:{'2026-01-01':5},cw:{'2026-01-04':{c:80,d:2,t:2}},pr:{},roll:200};
    const m=mergeSec('log',srv,loc),s=mergeSec('settings',{lang:'it',gc:{x:1}},{lang:'en'});
    return {c:Object.keys(m.c).sort().join(),hist:m.hist.map(h=>h.n+h.d).join(),w:m.wlog.length,act:m.act['2026-01-01'],cw:m.cw['2026-01-04'].c,roll:m.roll,lang:s.lang,gc:s.gc}})()`);
  assert.equal(r.c, 'a,b'); assert.equal(r.hist, '12026-01-04,22026-01-11'); assert.equal(r.w, 2);
  assert.equal(r.act, 5); assert.equal(r.cw, 80); assert.equal(r.roll, 200);
  assert.equal(r.lang, 'en'); assert.deepEqual(r.gc, { x: 1 });
  t.close();
});
