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

test('gruppi muscolari: la matita li rinomina ovunque e tiene il colore', async () => {
  const t = await boot(plan4(), '#settings');
  t.ev("S.hist=[{n:1,d:'2026-01-04',v:{Petto:50,Schiena:40},x:1}];save()");
  const colBefore = t.ev("col('Petto')");
  const btn = await waitFor(() => t.doc.querySelector('[data-a=renameg][data-g=Petto]'));
  btn.click();
  const inp = await waitFor(() => t.doc.getElementById('rg-n'));
  inp.value = 'Pettorali';
  t.doc.querySelector('[data-a=renamego]').click();
  const r = t.ev(`({g:S.g.includes('Pettorali')&&!S.g.includes('Petto'),e:S.days[0].e[0].g+'|'+S.days[0].e[0].gs.join(),h:Object.keys(S.hist[0].v).sort().join(),c:col('Pettorali')})`);
  assert.ok(r.g); assert.equal(r.e, 'Pettorali|Pettorali'); assert.equal(r.h, 'Pettorali,Schiena'); assert.equal(r.c, colBefore);
  // nome gia' esistente: rifiutato
  t.ev("document.querySelector('[data-a=renameg][data-g=Schiena]').click()");
  const i2 = await waitFor(() => t.doc.getElementById('rg-n'));
  i2.value = 'pettorali';
  t.doc.querySelector('[data-a=renamego]').click();
  assert.ok(t.ev("S.g.includes('Schiena')"), 'un nome gia in uso non deve essere accettato');
  assert.deepEqual(t.errors, []);
  t.close();
});

test('scorsa volta: si puo correggere con la matita', async () => {
  const t = await boot(plan4(), '#day/d1');
  t.ev("EXO.add('a');render()");
  const pen = await waitFor(() => t.doc.querySelector('#xb_a [data-a=editset][data-s="0"]'));
  pen.click();
  const rep = await waitFor(() => t.doc.getElementById('es-0'));
  rep.value = '12'; t.doc.getElementById('es-1').value = '40';
  t.doc.querySelector('[data-a=setsave]').click();
  const p = t.ev("S.days[0].e[0].s[0].p.slice(0,2)");
  assert.equal(p[0], 12); assert.equal(p[1], 40);
  assert.deepEqual(t.errors, []);
  t.close();
});

test('colore app: 21 colori e riga personalizzata con slider', async () => {
  const t = await boot(plan4(), '#settings');
  assert.equal(t.doc.querySelectorAll('.pgrid .pdot').length, 21, '3 righe da 7 = 21 colori');
  const h = await waitFor(() => t.doc.getElementById('ac-h'));
  h.value = '200'; t.doc.getElementById('ac-s').value = '80'; t.doc.getElementById('ac-l').value = '45';
  h.dispatchEvent(new t.win.Event('input', { bubbles: true }));
  const a = t.ev('S.accent');
  assert.match(a, /^#[0-9A-F]{6}$/);
  assert.equal(t.ev("document.documentElement.style.getPropertyValue('--accent')").length > 0, true);
  assert.equal(t.ev("norm(JSON.parse(JSON.stringify(S))).accent"), a, 'il colore personalizzato deve sopravvivere a salvataggio e ricarica');
  assert.deepEqual(t.errors, []);
  t.close();
});

test('chiusura settimana: scheda in Home con avviso "solo a fine settimana"', async () => {
  const t = await boot(plan4());
  const c = t.doc.querySelector('.wkc');
  assert.ok(c, 'manca la scheda Fine settimana in Home');
  assert.match(c.textContent, /solo a fine settimana/i);
  assert.ok(c.querySelector('[data-a=rollnow]'));
  assert.deepEqual(t.errors, []);
  t.close();
});

test('coach: nella scheda di un allenamento gli esercizi usano lo stesso layout con margini', async () => {
  const t = await boot(plan4());
  t.ev("CTX={mode:'coach',id:7,label:'Mario',state:'ok'}");
  const html = t.ev("viewCoachDay('d1')");
  const box = t.doc.createElement('div'); box.innerHTML = html;
  const exs = box.querySelectorAll('.ex');
  assert.ok(exs.length >= 1);
  exs.forEach(e => {
    assert.ok(e.classList.contains('open'));
    assert.ok(e.querySelector('.ex-body > .ex-in .set'), 'le serie devono stare dentro .ex-in (che ha il padding)');
    assert.ok(e.querySelector('.ex-in > .ex-f'), 'i pulsanti serie devono stare dentro .ex-in');
  });
  t.close();
});

/* ===== 3.9: Home, frasi che spiegano, scheda leggibile, salvataggio, errori, riepilogo ===== */
const typeSet = (t, eid, si, vals) => {
  vals.forEach((v, j) => {
    if (v == null) return;
    const el = t.doc.querySelector(`input[data-e="${eid}"][data-s="${si}"][data-i="${j}"]`);
    el.value = String(v);
    el.dispatchEvent(new t.win.Event('input', { bubbles: true }));
    el.dispatchEvent(new t.win.Event('change', { bubbles: true }));
  });
};

test('Home: il numero nel cerchio e\' spiegato come progresso dell\'allenamento', async () => {
  const t = await boot(plan4());
  const hint = t.doc.querySelector('.list').previousElementSibling;
  assert.match(hint.textContent, /numero nel cerchio è il progresso di quell'allenamento/i);
  const rg = t.doc.querySelector('.row .rg');
  assert.ok(rg, 'manca il riquadro del cerchio');
  assert.match(rg.querySelector('small').textContent, /progresso/i);
  assert.match(rg.getAttribute('aria-label'), /Progresso: serie migliorate/);
  assert.deepEqual(t.errors, []);
  t.close();
});

test('errori: messaggi umani, spiegano cosa e\' successo e cosa fare', async () => {
  const t = await boot(plan4());
  const m = k => t.win.eval(`errMsg({error:${JSON.stringify(k)}})`);
  assert.match(m('network'), /Controlla la connessione.*dati restano al sicuro/);
  assert.match(m('bad_credentials'), /Password dimenticata/);
  assert.match(m('email_taken'), /Accedi con quella/);
  assert.match(m('server_error'), /non è colpa tua/);
  assert.match(m('invalid_email'), /@/);
  const unk = m('qualcosa_di_nuovo');
  assert.match(unk, /Riprova tra poco/);
  assert.match(unk, /codice: qualcosa_di_nuovo/, 'il codice resta, ma come dettaglio dopo la spiegazione');
  assert.ok(unk.indexOf('Riprova') < unk.indexOf('codice'));
  t.close();
});

test('scheda: esercizio in corso, prossimo e serie completate sempre evidenti', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  assert.ok(t.doc.querySelector('#x_a.flow-start'), 'all\'inizio si parte dal primo');
  assert.ok(t.doc.querySelector('#x_b.flow-next'));
  assert.match(t.doc.querySelector('#xf_a').textContent, /Inizia da qui/i);
  typeSet(t, 'a', 0, [8, 40]);
  await waitFor(() => t.doc.querySelector('#x_a.flow-cur'));
  assert.match(t.doc.querySelector('#xf_a').textContent, /In corso/i);
  assert.ok(t.doc.querySelector('#x_b.flow-next'));
  assert.ok(t.doc.querySelector('#set_a_0.done'), 'la serie fatta deve avere la classe done');
  assert.equal(t.doc.querySelectorAll('#xp_a em.on').length, 1, 'un trattino pieno per serie completata, anche a esercizio chiuso');
  typeSet(t, 'a', 1, [8, 40]); typeSet(t, 'a', 2, [8, 40]);
  await waitFor(() => t.doc.querySelectorAll('#xp_a em.on').length === 3);
  assert.ok(!t.doc.querySelector('#x_a .ex-st'), 'non mostra un tick duplicato: i rettangolini indicano già le serie');
  assert.ok(t.doc.querySelector('#x_b.flow-start'), 'finito A, B diventa quello da fare ora');
  assert.ok(t.doc.querySelector('#x_c.flow-next'));
  assert.equal(t.doc.querySelectorAll('.ex.flow-cur, .ex.flow-start').length, 1);
  assert.deepEqual(t.errors, []);
  t.close();
});

test('scheda: superset, drop set e serie normali si distinguono', async () => {
  const drop = [8, 40, 0, 4, 30, 0, null];
  const state = baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto'), ex('b', 'B', 'Petto'), ex('c', 'C', 'Schiena', { s: [{ p: drop, c: [null, null, null, null, null, null, null] }, { p: [8, 40, 0, null, null, null, null], c: [null, null, null, null, null, null, null] }] })] }]);
  const t = await boot(state, '#day/d1');
  await waitFor(() => t.doc.querySelector('.ex'));
  t.doc.querySelector('#x_b [data-a="ss"]').click();
  assert.ok(t.doc.querySelector('#x_a.ss') && t.doc.querySelector('#x_b.ss'), 'superset con classe propria');
  assert.ok(t.doc.querySelector('#set_c_0.has-drop'), 'la serie con drop set e\' marcata');
  assert.ok(t.doc.querySelector('#set_c_0.open'), 'il drop set precedente si apre automaticamente');
  assert.ok(!t.doc.querySelector('.ex-tags .tg.dr'), 'nessun badge drop set vicino al gruppo muscolare');
  assert.ok(!t.doc.querySelector('#set_c_1.has-drop'), 'la serie normale no');
  assert.ok(!t.doc.querySelector('.ex-st'), 'nessun tick di completamento esercizio');
  assert.ok(t.doc.querySelector('#x_c .ex-head-actions [data-a="dupex"]'), 'copia accanto alla freccia');
  assert.ok(t.doc.querySelector('#x_c .ex-head-actions [data-a="max"]'), 'calcolatore accanto alla freccia');
  assert.ok(t.doc.querySelector('#x_c .ex-head-actions [data-a="editex"]'), 'modifica accanto alla freccia');
  assert.ok(t.doc.querySelector('.kinds'), 'legenda dei tre tipi');
  assert.match(t.doc.querySelector('.kinds').textContent, /Serie normale.*Drop set.*Superset/);
  t.close();
});

test('salvataggio: l\'indicatore e\' nella scheda, passa da "Salvo" a "Salvato" con l\'ora', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('#saved'));
  typeSet(t, 'a', 0, [8, 40]);
  assert.match(t.doc.querySelector('#saved').textContent, /Salvo/);
  await waitFor(() => /Salvato sul telefono · \d/.test(t.doc.querySelector('#saved').textContent), 3000);
  assert.ok(t.doc.querySelector('#saved').classList.contains('ok'));
  t.doc.querySelector('#saved').click();
  assert.match(t.doc.querySelector('.sheet').textContent, /Tutto salvato/);
  assert.match(t.doc.querySelector('.sheet').textContent, /Ultimo salvataggio alle/);
  t.close();
});

test('salvataggio: se il telefono rifiuta la scrittura lo dice e spiega cosa fare', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('#saved'));
  t.win.Storage.prototype.setItem = () => { throw new Error('quota'); };
  typeSet(t, 'a', 0, [8, 40]);
  await waitFor(() => t.doc.querySelector('#saved.bad'), 3000);
  assert.match(t.doc.querySelector('#saved').textContent, /Non salvato/);
  t.doc.querySelector('#saved').click();
  assert.match(t.doc.querySelector('.sheet').textContent, /memoria è piena/);
  assert.ok(t.doc.querySelector('[data-a="saveretry"]'));
  t.close();
});

test('progressi spiegati: frasi accanto ai grafici', async () => {
  const state = baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto', { s: [{ p: [8, 40, 0, null, null, null, 120], c: [10, 40, 0, null, null, null, 120] }] })] }]);
  const t = await boot(state, '#progress');
  await waitFor(() => t.doc.querySelector('.whybox'));
  const txt = t.doc.getElementById('view').textContent;
  assert.match(txt, /Hai aumentato la forza stimata\./);
  assert.ok(t.doc.querySelector('.exr .why.good'), 'frase anche sulla riga dell\'esercizio');
  // esercizio fermo: nessun record da 4 settimane
  t.win.eval(`S.pr['a']={w:40,r:8,e:50.7,d:addDays(dkey(),-28),h:[{d:addDays(dkey(),-28),t:0,e:50.7,w:40,r:8}]};V.pm='records';route()`);
  assert.match(t.doc.getElementById('view').textContent, /Questo esercizio è fermo da 4 settimane\./);
  // costanza: 3 settimane chiuse + la settimana in corso (gia' completa) = 4 di fila
  t.win.eval(`S.cw={};[1,2,3].forEach(i=>{S.cw[addDays(rollDate(),-7*i)]={c:100,d:3,t:3}});route()`);
  assert.match(t.doc.getElementById('view').textContent, /Hai completato 4 settimane consecutive\./);
  assert.deepEqual(t.errors, []);
  t.close();
});

test('mantenimento: "Hai mantenuto i carichi" quando la forza non cambia', async () => {
  const state = baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto', { s: [{ p: [8, 40, 0, null, null, null, 120], c: [8, 40, 0, null, null, null, 120] }] })] }], { mode: 'maintain' });
  const t = await boot(state, '#progress');
  await waitFor(() => t.doc.querySelector('.whybox'));
  assert.match(t.doc.getElementById('view').textContent, /Hai mantenuto i carichi\./);
  t.close();
});

test('fine allenamento: chiusura semplice senza riepilogo', async () => {
  const t = await boot(plan4(), '#day/d1');
  await waitFor(() => t.doc.querySelector('#fin'));
  assert.ok(t.doc.querySelector('#fin.none'));
  t.doc.querySelector('#fin').click();
  assert.match(t.doc.querySelector('#toast').textContent, /Registra almeno una serie/);
  ['a', 'b', 'c', 'd'].forEach(id => [0, 1, 2].forEach(i => typeSet(t, id, i, [10, 40])));
  await waitFor(() => t.doc.querySelector('#fin.all'));
  assert.match(t.doc.querySelector('#fin').textContent, /Allenamento completato/);
  t.doc.querySelector('#fin').click();
  await waitFor(() => t.win.location.hash === '#home');
  assert.equal(t.doc.querySelector('.recap'), null, 'non viene mostrato alcun riepilogo');
  assert.equal(t.doc.querySelector('.sheet'), null, 'non si apre una scheda di riepilogo');
  assert.deepEqual(t.errors, []);
  t.close();
});

test('Home: streak animata apre Progress direttamente sulla spiegazione della streak', async () => {
  const state = baseState([{ id: 'd1', n: 'Petto', e: [ex('a', 'A', 'Petto')] }]);
  const t = await boot(state, '#home');
  const flame = t.doc.querySelector('.streak-home');
  assert.ok(flame, 'la fiammella è visibile nella testata Home');
  assert.match(flame.textContent, /🔥\s*0/);
  assert.doesNotMatch(t.doc.querySelector('.home-stats').textContent, /Miglioramento|Serie registrate|Set logged/i);
  assert.doesNotMatch(t.doc.querySelector('.now-meta').textContent, /serie registrate|sets logged/i);
  assert.equal(t.doc.querySelector('.streak'), null, 'i dettagli della costanza non duplicano la fiammella in Home');
  flame.click();
  await waitFor(() => /stessa streak indicata dalla fiammella in Home/i.test(t.doc.getElementById('view').textContent));
  assert.match(t.doc.getElementById('view').textContent, /stessa streak indicata dalla fiammella in Home/i);
  assert.deepEqual(t.errors, []);
  t.close();
});
