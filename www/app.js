'use strict';
let CTX={mode:'self'};
const KEY='training_state_v2',KEYB='training_state_v2_bak';
/* colore del tema: poche tinte sobrie. [accento, scuro, testo sul colore, tenue, sfumatura card] per tema chiaro / scuro */
const ACCENTS={
 violet:{n:['Viola','Violet'],l:['#5B4BFF','#2A1FA8','#FFFFFF','#ECE9FF','#5B4BFF'],d:['#8E80FF','#3B2FB8','#0E0B33','#2A2566','#5B4BFF']},
 blue:{n:['Blu','Blue'],l:['#2563EB','#1E3A8A','#FFFFFF','#DBEAFE','#2563EB'],d:['#60A5FA','#1E40AF','#0C1E40','#1E3A5F','#2563EB']},
 green:{n:['Verde','Green'],l:['#059669','#064E3B','#FFFFFF','#D1FAE5','#059669'],d:['#34D399','#065F46','#052E22','#0F3B2E','#059669']},
 orange:{n:['Arancio','Orange'],l:['#EA580C','#7C2D12','#FFFFFF','#FFEDD5','#EA580C'],d:['#FB923C','#9A3412','#431407','#431407','#EA580C']},
 rose:{n:['Rosa','Rose'],l:['#E11D48','#881337','#FFFFFF','#FFE4E6','#E11D48'],d:['#FB7185','#9F1239','#4C0519','#4C0519','#E11D48']},
 graphite:{n:['Grafite','Graphite'],l:['#52525B','#18181B','#FFFFFF','#E4E4E7','#52525B'],d:['#A1A1AA','#27272A','#09090B','#27272A','#52525B']},
 mono:{n:['Mono','Mono'],l:['#0A0A0A','#000000','#FFFFFF','#F4F4F5','#3F3F46'],d:['#FAFAFA','#18181B','#09090B','#28282D','#3F3F46']}
};
const curAccent=()=>{try{return localStorage.getItem('tr_accent')||'violet'}catch(e){return 'violet'}};
const isDarkNow=()=>{const r=document.documentElement,t=r.getAttribute('data-theme');return t=='dark'||(t!='light'&&(r.getAttribute('data-sys')=='dark'||matchMedia('(prefers-color-scheme:dark)').matches))};
function applyAccent(name){
  name=name||(typeof S!='undefined'&&S&&S.accent)||curAccent();const k=ACCENTS[name]?name:'violet',v=ACCENTS[k][isDarkNow()?'d':'l'],r=document.documentElement;
  [['--accent',0],['--accent-deep',1],['--accent-ink',2],['--accent-soft',3],['--hero-2',4]].forEach(([p,i])=>r.style.setProperty(p,v[i]));
  r.setAttribute('data-accent',k);syncStatus();
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>applyAccent());
const GR=['Petto','Schiena','Bicipiti','Tricipiti','Quadricipiti','Femorali','Polpacci','Spalle','Avambracci'];
/* Widget disponibili in Home: tre per ciascuna area. I dati sono tutti ricavati dai log gia' presenti. */
const HOME_WIDGETS=[
 {id:'sessions',group:'training',icon:'calendar',title:()=>tr('Giorni attivi','Active days'),desc:()=>tr('Giorni in cui hai registrato almeno una serie negli ultimi 7 giorni.','Days with at least one logged set in the last 7 days.')},
 {id:'streak',group:'training',icon:'flame',title:()=>tr('Costanza','Consistency'),desc:()=>tr('Settimane consecutive valide e miglior streak.','Consecutive valid weeks and your best streak.')},
 {id:'volume',group:'training',icon:'layers',title:()=>tr('Volume registrato','Logged volume'),desc:()=>tr('Totale rep × carico delle serie completate questa settimana.','Total reps × load from completed sets this week.')},
 {id:'week_progress',group:'progress',icon:'chart',title:()=>tr('Serie completate','Sets completed'),desc:()=>tr('Quanto hai completato nella scheda questa settimana.','How much of your plan you have completed this week.')},
 {id:'exercise_progress',group:'progress',icon:'list',title:()=>tr('Esercizi completati','Exercises completed'),desc:()=>tr('Esercizi con tutte le serie registrate.','Exercises with every set logged.')},
 {id:'records',group:'progress',icon:'trophy',title:()=>tr('Esercizi con record','Exercises with records'),desc:()=>tr('Esercizi della scheda con almeno un record personale.','Plan exercises with at least one personal record.')},
 {id:'body_weight',group:'wellbeing',icon:'target',title:()=>tr('Ultimo peso','Latest weight'),desc:()=>tr('Ultima pesata registrata, sempre aggiornata.','Your latest logged weigh-in, kept up to date.')},
 {id:'body_trend',group:'wellbeing',icon:'chart',title:()=>tr('Trend del peso','Weight trend'),desc:()=>tr('Tendenza media settimanale calcolata dalle pesate.','Average weekly trend calculated from weigh-ins.')},
 {id:'weighins',group:'wellbeing',icon:'calendar',title:()=>tr('Check-in recenti','Recent check-ins'),desc:()=>tr('Pesate registrate negli ultimi 30 giorni.','Weigh-ins logged in the last 30 days.')}
];
const HOME_WIDGET_IDS=HOME_WIDGETS.map(x=>x.id);
const HOME_CORE_IDS=['next','weekclose','stats','weight','list'];
const HOME_DEFAULT_WIDGETS=['sessions','week_progress','exercise_progress'];
const HOME_DEFAULT_ORDER=['next','weekclose','stats','sessions','week_progress','exercise_progress','weight','list'];
let HOME_DRAFT=null;
const homeConfig=()=>HOME_DRAFT||S.ui.home;
function normHome(raw){
 const h=raw&&typeof raw=='object'?raw:{};
 const widgets=Array.isArray(h.widgets)?[...new Set(h.widgets.filter(x=>HOME_WIDGET_IDS.includes(x)))]:[...HOME_DEFAULT_WIDGETS];
 const allowed=new Set([...HOME_CORE_IDS,...HOME_WIDGET_IDS]);
 const order=Array.isArray(h.order)?[...new Set(h.order.filter(x=>allowed.has(x)))]:[...HOME_DEFAULT_ORDER];
 const sizes={};if(h.sizes&&typeof h.sizes=='object')for(const k of allowed){const v=h.sizes[k];if(v=='half'||v=='wide'||(k=='list'&&v=='scroll'))sizes[k]=v}
 return{widgets,order,sizes};
}
const SEED=[{"n":"Chest and Back","e":[{"n":"Bench press 30°","g":"Petto","note":"","s":[[[9,30,1,null,null,null,120],[null,null,null,null,null,null,120]],[[6,35,2,null,null,null,120],[null,null,null,null,null,null,120]],[[4,35,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Chest press","g":"Petto","note":"","s":[[[10,128,3,null,null,null,120],[null,null,null,null,null,null,120]],[[9,120,3,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pectoarl machine","g":"Petto","note":"","s":[[[12,85,2,null,null,null,120],[null,null,null,null,null,null,120]],[[9,85,3,null,null,null,120],[null,null,null,null,null,null,120]],[[8,85,3,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Cables row up","g":"Schiena","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine bar","g":"Schiena","note":"","s":[[[10,70,1,7,60,1,120],[null,null,null,null,null,null,120]],[[9,70,1,7,60,1,120],[null,null,null,null,null,null,120]],[[8,70,1,7,60,1,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine narrow","g":"Schiena","note":"","s":[[[9,112,2,10,65,2,120],[null,null,null,null,null,null,120]],[[6,112,2,9,65,2,120],[null,null,null,null,null,null,120]],[[6,112,2,8,65,2,120],[null,null,null,null,null,null,120]]]},{"n":"Single narrow pulley","g":"Schiena","note":"","s":[[[11,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[9,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,45,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Hyperextension","g":"Schiena","note":"","s":[[[9,17.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[8,17.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Legs","e":[{"n":"Ack squat","g":"Quadricipiti","note":"","s":[[[12,80,1,null,null,null,120],[13,80,1,null,null,null,120]],[[11,80,2,null,null,null,120],[12,80,1,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single leg extension","g":"Quadricipiti","note":"2s + / low negative","s":[[[13,75,2,null,null,null,120],[13,75,1,null,null,null,120]],[[11,75,1,null,null,null,120],[12,75,1,null,null,null,120]],[[11,75,2,null,null,null,120],[11,75,1,null,null,null,120]]]},{"n":"Leg press","g":"Quadricipiti","note":"","s":[[[10,165,1,null,null,null,120],[10,165,1,null,null,null,120]],[[9,165,1,null,null,null,120],[7,165,1,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Leg extension","g":"Quadricipiti","note":"low negative","s":[[[9,105,0,3,105,1,120],[9,105,0,4,105,1,120]],[[8,105,1,3,105,1,120],[8,105,0,4,105,1,120]],[[6,105,1,3,105,1,120],[6,105,0,4,105,2,120]]]},{"n":"Standing leg curl","g":"Femorali","note":"","s":[[[16,60,2,null,null,null,120],[17,60,3,null,null,null,120]],[[13,60,3,null,null,null,120],[14,60,3,null,null,null,120]],[[11,60,2,null,null,null,120],[12,60,3,null,null,null,120]]]},{"n":"Calves press","g":"Polpacci","note":"","s":[[[18,200,0,4,200,1,120],[19,200,1,4,200,1,120]],[[14,200,1,3,200,1,120],[15,200,1,3,200,0,120]],[[11,200,1,3,200,1,120],[12,200,1,3,200,0,120]]]}]},{"n":"Arms","e":[{"n":"Single push down straps","g":"Tricipiti","note":"","s":[[[11,20,3,7,12.5,2,120],[null,null,null,null,null,null,120]],[[9,20,4,6,12.5,2,120],[null,null,null,null,null,null,120]],[[7,20,3,6,12.5,2,120],[null,null,null,null,null,null,120]]]},{"n":"Push down bar","g":"Tricipiti","note":"","s":[[[27,80,0,null,null,null,120],[null,null,null,null,null,null,120]],[[20,80,0,null,null,null,120],[null,null,null,null,null,null,120]],[[13,80,0,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single dumbell french press","g":"Tricipiti","note":"","s":[[[13,16,1,7,12,2,120],[null,null,null,null,null,null,120]],[[9,16,1,5,12,2,120],[null,null,null,null,null,null,120]],[[9,16,3,4,12,2,120],[null,null,null,null,null,null,120]]]},{"n":"Cable curl superset","g":"Bicipiti","note":"","s":[[[5,32.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[5,32.5,2,null,null,null,120],[null,null,null,null,null,null,120]],[[5,32.5,4,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Curl scott bench + curl","g":"Bicipiti","note":"","s":[[[11,15,0,6,16,1,120],[null,null,null,null,null,null,120]],[[10,15,1,6,16,1,120],[null,null,null,null,null,null,120]],[[5,17.5,1,7,16,1,120],[null,null,null,null,null,null,120]]]},{"n":"Single cable curl","g":"Bicipiti","note":"","s":[[[9,20,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,20,2,null,null,null,120],[null,null,null,null,null,null,120]],[[6,20,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Upper forearms push","g":"Avambracci","note":"","s":[[[13,40,1,7,32.5,2,120],[null,null,null,null,null,null,120]],[[12,48,1,7,32.5,2,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lower forearm pull","g":"Avambracci","note":"","s":[[[11,37.5,1,null,null,null,120],[null,null,null,null,null,null,120]],[[10,37.5,1,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Legs and shoulders","e":[{"n":"Stiff-legged deadlift","g":"Femorali","note":"","s":[[[12,32,1,null,null,null,120],[null,null,null,null,null,null,120]],[[11,32,1,null,null,null,120],[null,null,null,null,null,null,120]],[[9,32,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single standing leg curl","g":"Femorali","note":"","s":[[[11,68,2,null,null,null,120],[12,60,2,null,null,null,120]],[[10,60,2,null,null,null,128],[null,null,null,null,null,null,128]],[[9,60,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Leg curl","g":"Femorali","note":"","s":[[[10,60,2,7,45,1,120],[11,60,2,9,45,2,120]],[[8,60,2,7,45,1,120],[7,60,2,9,45,2,120]],[[6,60,1,6,45,1,120],[6,60,2,7,45,2,120]]]},{"n":"Seated leg curl","g":"Femorali","note":"","s":[[[8,60,2,null,null,null,120],[null,null,null,null,null,null,120]],[[8,60,3,null,null,null,120],[null,null,null,null,null,null,120]],[[8,60,5,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Calves press","g":"Polpacci","note":"","s":[[[18,200,1,4,200,1,120],[null,null,null,null,null,null,120]],[[14,200,1,3,200,0,120],[null,null,null,null,null,null,120]],[[11,200,1,3,200,0,120],[null,null,null,null,null,null,120]]]},{"n":"Leg extension","g":"Quadricipiti","note":"","s":[[[9,105,0,7,105,1,120],[null,null,null,null,null,null,120]],[[9,105,0,6,105,1,120],[null,null,null,null,null,null,120]],[[9,105,0,5,105,1,120],[null,null,null,null,null,null,120]]]},{"n":"Lateral push","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Db lateral","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Upper body","e":[{"n":"Bench press","g":"Petto","note":"","s":[[[19,40,1,null,null,null,120],[null,null,null,null,null,null,120]],[[14,40,1,null,null,null,120],[null,null,null,null,null,null,120]],[[12,40,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pleck fly","g":"Petto","note":"","s":[[[11,85,3,null,null,null,120],[null,null,null,null,null,null,120]],[[10,85,4,null,null,null,120],[null,null,null,null,null,null,120]],[[9,85,4,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine single","g":"Schiena","note":"","s":[[[9,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[7,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[6,45,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pulley","g":"Schiena","note":"","s":[[[18,80,1,null,null,null,120],[null,null,null,null,null,null,120]],[[7,85,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,85,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Bench Curl + Hammer","g":"Bicipiti","note":"","s":[[[9,16,1,5,16,1,120],[null,null,null,null,null,null,120]],[[8,16,1,4,16,1,120],[null,null,null,null,null,null,120]],[[7,16,1,3,16,2,120],[null,null,null,null,null,null,120]]]},{"n":"Curl pulley","g":"Schiena","note":"","s":[[[8,40,1,5,30,2,120],[null,null,null,null,null,null,120]],[[6,40,1,5,30,2,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Cable push down + dip","g":"Tricipiti","note":"","s":[[[10,32.5,2,25,85,1,120],[null,null,null,null,null,null,120]],[[9,32.5,2,21,85,1,120],[null,null,null,null,null,null,120]],[[6,32.5,2,21,85,1,120],[null,null,null,null,null,null,120]]]},{"n":"Overhead triceps extension","g":"Tricipiti","note":"","s":[[[11,25,1,5,15,1,120],[null,null,null,null,null,null,120]],[[7,25,1,6,15,1,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lateral upper push","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]}];
const $=id=>document.getElementById(id),uid=()=>crypto.randomUUID?crypto.randomUUID():(Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,13);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hsl2hex=(h,s,l)=>{h=((+h%360)+360)%360;s=Math.min(100,Math.max(0,+s));l=Math.min(100,Math.max(0,+l));s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('').toUpperCase()};
const hex2hsl=x=>{const r=parseInt(x.slice(1,3),16)/255,g=parseInt(x.slice(3,5),16)/255,b=parseInt(x.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[Math.round(h)%360,Math.round(s*100),Math.round(l*100)]};
const normHex=v=>{v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():null};
const col=()=> 'var(--muted)';
const hap=ms=>{try{if(S&&S.ui&&S.ui.haptic===0)return;const c=window.__cap,H=c&&c.Haptics;
  if(H){if(ms==='warn')H.notification({type:c.NotificationType.Warning}).catch(()=>{});else if(Array.isArray(ms))H.notification({type:c.NotificationType.Success}).catch(()=>{});else H.impact({style:ms>=20?c.ImpactStyle.Medium:c.ImpactStyle.Light}).catch(()=>{});return}
  navigator.vibrate&&navigator.vibrate(ms==='warn'?[30,40,30]:ms)}catch(e){}};
const dayCol=()=>'var(--ink)';
const fmt=n=>n==null?'–':String(Math.round(n*100)/100).replace('.',',');
const pct=n=>n==null?'–':Math.round(n)+'%';
/* ---------- unita' (kg/lb), massimale teorico (Epley), record, costanza ---------- */
const LB=2.20462262,isLb=()=>!!(S&&S.ui&&S.ui.unit=='lb'),uL=()=>isLb()?'lb':'kg',toU=k=>k==null?null:(isLb()?k*LB:k),fromU=v=>v==null?null:(isLb()?Math.round(v/LB*1000)/1000:v),rU=v=>v==null?'':Math.round(toU(v)*100)/100;
const e1=(w,r)=>w>0&&r>0?w*(1+r/30):0;
const LOWER=/quadri|femor|polpac|gamb|glute|leg|calf|ham/i;
const okPl=(a,d)=>Array.isArray(a)&&a.length?a.map(Number).filter(x=>x>0&&x<100).sort((x,y)=>x-y):d;
const actLast=()=>{const k=Object.keys(S.act||{}).sort();return k.length?k[k.length-1]:null};
const dayDiff=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);
const weekKey=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return dkey(x)};
const addDays=(k,n)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return dkey(d)};
/* ---------- costanza: una settimana conta se completi almeno STREAK_PCT% delle serie della scheda ---------- */
const STREAK_PCT=80;
const curPct=()=>{const st=weekStats();return st.tot?100*st.done/st.tot:0};
function weeksList(n){
  const out=[],base=rollDate();
  for(let i=n-1;i>=0;i--){const k=addDays(base,-7*i);
    if(i==0){const st=weekStats();out.push({k,c:curPct(),d:st.done,t:st.tot,cur:true})}
    else{const o=S.cw[k];out.push({k,c:o?o.c:null,d:o?o.d:0,t:o?o.t:0,cur:false})}}
  return out;
}
function streakInfo(){
  const base=rollDate(),ok=k=>{const o=S.cw[k];return !!(o&&o.t>0&&o.c>=STREAK_PCT)},curOk=weekStats().tot>0&&curPct()>=STREAK_PCT;
  let n=0,k=addDays(base,-7);while(ok(k)){n++;k=addDays(k,-7)}
  const keys=Object.keys(S.cw).sort();let best=0,run=0,prev=null;
  keys.forEach(x=>{run=ok(x)?((prev&&run>0&&addDays(prev,7)==x)?run+1:1):0;prev=x;best=Math.max(best,run)});
  const cur=n+(curOk?1:0);
  return{cur,best:Math.max(best,cur),curOk,valid:keys.filter(ok).length+(curOk?1:0)};
}
function weekHeat(n,cols){
  const L=weeksList(n);
  return `<div class="wheat" style="--cols:${cols||n}" role="img" aria-label="${tr('Costanza settimana per settimana','Week by week consistency')}">`+L.map(w=>{
    const lv=w.c==null||(!w.t&&!w.cur)||!(w.c>0)?0:w.c>=STREAK_PCT?3:w.c>=50?2:1;
    return `<i class="l${lv}${w.cur?' cur':''}" title="${tr('Settimana del','Week of')} ${fmtD(w.k)}: ${w.c==null?'–':Math.round(w.c)+'%'}${w.cur?' ('+tr('in corso','in progress')+')':''}"></i>`}).join('')+`</div>
   <div class="wlegend"><span><i class="l0"></i>${tr('nessuna','none')}</span><span><i class="l1"></i>&lt;50%</span><span><i class="l2"></i>50–${STREAK_PCT-1}%</span><span><i class="l3"></i>≥${STREAK_PCT}% ${tr('(conta)','(counts)')}</span></div>`;
}
/* migrazione: ricostruisce le settimane passate dai vecchi dati (attivita' giornaliera) */
function backfillCW(s){
  const acts=Object.keys(s.act).sort(),tot=s.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.length,0),0);
  if(!acts.length||!tot)return;const base=dkey(new Date(s.roll));
  for(let w=1;w<=156;w++){const st=addDays(base,-7*w),en=addDays(st,7);if(en<=acts[0])break;
    const m=Math.max(0,...acts.filter(k=>k>=st&&k<en).map(k=>s.act[k]));s.cw[st]={c:Math.min(100,Math.round(100*m/tot)),d:Math.min(m,tot),t:tot}}
}
const prBadge=n=>{n=String(n);return `<svg class="prm" viewBox="0 0 40 44" role="img" aria-label="${tr('Nuovo record','New record')}"><path d="M11 2h7l4 10h-7z" fill="var(--accent)" opacity=".6"/><path d="M29 2h-7l-4 10h7z" fill="var(--accent)"/><circle cx="20" cy="29" r="13" fill="var(--ink)"/><circle cx="20" cy="29" r="10" fill="none" stroke="var(--on-ink)" stroke-opacity=".7" stroke-width="1.6"/><text x="20" y="${n.length>3?32.2:33}" text-anchor="middle" font-size="${n.length>3?8:10.5}" font-weight="800" fill="var(--on-ink)" style="font-family:var(--font)">${n}</text></svg>`};
const prTxt=v=>String(Math.round(toU(v)));
/* Un record e' "provvisorio" finche' la settimana in cui e' stato fatto non viene chiusa: si ricalcola dai valori reali. */
const rollDate=()=>dkey(new Date(S.roll));
const prProv=q=>q.t!=null?q.t>=S.roll:q.d>=rollDate();
const prNow=(e,c)=>{const p=S.pr[e.id],t=p&&p.h.at(-1);return !!(p&&t&&prProv(t)&&has(c)&&c[1]==p.w&&c[0]==p.r)};
function recomputePR(e,o={}){
  const old=S.pr[e.id],oh=old?old.h:[],fixed=oh.filter(q=>!prProv(q)),ft=fixed.at(-1)||null;
  const pmax=Math.max(0,...e.s.map(x=>e1(x.p[1],x.p[0]))),base=Math.max(ft?ft.e:0,pmax);
  let best=null;e.s.forEach(x=>{const v=e1(x.c[1],x.c[0]);if(v>0&&(!best||v>best.e))best={w:x.c[1],r:x.c[0],e:v}});
  const win=!!(best&&best.e>base+1e-6),isNew=win&&(!old||best.e>old.e+1e-6);
  if(o.deferNew&&isNew)return{isNew:false,announce:false,skipped:true};
  const nh=fixed.slice();
  if(win){const pv=oh.find(q=>prProv(q)&&q.w==best.w&&q.r==best.r);nh.push({d:pv?pv.d:dkey(),t:pv&&pv.t!=null?pv.t:Date.now(),e:best.e,w:best.w,r:best.r});const t=nh.at(-1);S.pr[e.id]={w:t.w,r:t.r,e:t.e,d:t.d,h:nh.slice(-24)}}
  else if(nh.length){const t=nh.at(-1);let w=t.w,r=t.r;
    if(w==null){const m=e.s.find(x=>Math.abs(e1(x.p[1],x.p[0])-t.e)<.01);if(m){w=m.p[1];r=m.p[0]}else{r=1;w=t.e/(1+1/30)}}
    S.pr[e.id]={w,r,e:t.e,d:t.d,h:nh.slice(-24)}}
  else delete S.pr[e.id];
  return{isNew,announce:isNew&&base>0};
}
function repairAllPR(){S.days.forEach(d=>d.e.forEach(e=>{if(S.pr[e.id]||e.s.some(x=>has(x.c)))recomputePR(e)}))}
function refreshPR(e,o={}){
  const r=recomputePR(e,o);
  e.s.forEach((s,i)=>{const b=$('bd_'+e.id+'_'+i);if(!b)return;let p=$('pr_'+e.id+'_'+i);
    if(!prNow(e,s.c)){if(p)p.remove();return}
    if(!p){p=document.createElement('span');p.id='pr_'+e.id+'_'+i;b.after(p);p.className='prb'+(r.announce?' pop':'')}
    p.innerHTML=prBadge(prTxt(S.pr[e.id].e))});
  if(r.announce&&o.announce){hap([1]);toast(tr('Nuovo record personale: ','New personal record: ')+e.n)}
  return r;
}
function exIcon(){return `<svg class="exi" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="var(--surface-2)"/><g fill="var(--ink)"><rect x="21" y="22.8" width="6" height="2.4" rx="1"/><rect x="10" y="14" width="5.5" height="20" rx="1.5"/><rect x="32.5" y="14" width="5.5" height="20" rx="1.5"/><rect x="15.5" y="18" width="3.5" height="12" rx="1"/><rect x="29" y="18" width="3.5" height="12" rx="1"/></g></svg>`}
function trackSet(e,i){
  const c=e.s[i].c,k=dkey();
  if(CTX.mode=='self'&&has(c))S.act[k]=Math.max(S.act[k]||0,S.days.reduce((a,d)=>a+nDone(d),0)||1);
  refreshPR(e,{announce:true});save();
}

/* ---------- icone (SVG, nessuna emoji) ---------- */
const P={
 calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
 plates:'<path d="M2 12h20"/><rect x="4" y="7" width="3.5" height="10" rx="1"/><rect x="7.5" y="4.5" width="3.5" height="15" rx="1"/><rect x="13" y="4.5" width="3.5" height="15" rx="1"/><rect x="16.5" y="7" width="3.5" height="10" rx="1"/>',
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
 list:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
 sliders:'<path d="M4 6h8M18 6h2M4 12h2M10 12h10M4 18h10M18 18h2"/><circle cx="15" cy="6" r="2.2"/><circle cx="8" cy="12" r="2.2"/><circle cx="16" cy="18" r="2.2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',chev:'<path d="M9 6l6 6-6 6"/>',back:'<path d="M15 6l-6 6 6 6"/>',
 more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13.5 7.5l3 3"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2h5"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 minus:'<path d="M6 12h12"/>',eq:'<path d="M6 9h12M6 15h12"/>',
 redo:'<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 paste:'<path d="M9 4h6v3H9zM7 5.5H5.5A1.5 1.5 0 0 0 4 7v12a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V7a1.5 1.5 0 0 0-1.5-1.5H17"/><path d="M8 12h8M8 16h5"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M11 18.5h2"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5a4 4 0 0 1 4 4V20"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/>',
 logout:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
 note:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 cable:'<circle cx="8" cy="6" r="3"/><path d="M11 6h5a3 3 0 0 1 3 3v8M8 9v6M5 21h6M8 15v6M17 17h4v3h-4z"/>',
 machine:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M10 16h4"/>',
 drop:'<path d="M5 6h14M8 12h8M11 18h2"/>',
 hist:'<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  export:'<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 flame:'<path d="M12 3c.8 3.4 5 5.6 5 10a5 5 0 0 1-10 0c0-2 .9-3.2 2-4.2.3 1.6 1 2.2 2 2.2-.6-3 0-5.6 1-8z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.2 3.2 14.8 0 18M12 3c-3.2 3.2-3.2 14.8 0 18"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 database:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
 play:'<path d="M7 4.5v15l12-7.5z"/>'
};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- dati ---------- */
const DEF_REST=120;
const b7=a=>{const r=[null,null,null,null,null,null,null];if(Array.isArray(a))for(let i=0;i<7;i++){const x=a[i];if(x==null||x===''||isNaN(x)){r[i]=null;continue}r[i]=i==6?((+x>=1&&+x<=3600)?Math.round(+x):null):+x}return r};
const rf=r=>Math.pow(DEF_REST/Math.min(600,Math.max(15,r||DEF_REST)),.08);
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const langChosen=()=>{try{return !!localStorage.getItem('tr_lang_set')}catch(e){return true}};
const lsLang=()=>{try{return localStorage.getItem('tr_lang')||((navigator.language||'it').toLowerCase().startsWith('en')?'en':'it')}catch(e){return 'it'}};
const L=()=>CTX.lang||(S&&S.lang)||lsLang();
const tr=(it,en)=>L()=='en'?en:it;
const loc=()=>L()=='en'?'en-GB':'it-IT';
const pl=(n,i1,iN,e1,eN)=>L()=='en'?(n==1?e1:eN):(n==1?i1:iN);
const lastSun=(n=Date.now())=>{const d=new Date(n);d.setHours(S&&S.mode=='maintain'?20:10,0,0,0);d.setDate(d.getDate()-d.getDay());if(d.getTime()>n)d.setDate(d.getDate()-7);return d.getTime()};
/* esercizio: gruppi muscolari multipli (gs, il primo e' il principale = g) e attrezzo (eq: db manubri, bb bilanciere, cab cavi, none macchinario) */
const EQS=['db','bb','cab','none'],BWS=[5,7.5,15,20];
const eqOf=v=>EQS.includes(v)?v:'';
const bwOf=e=>e&&e.eq=='bb'&&BWS.includes(+e.bw)?+e.bw:null;
const gsOf=(e,all)=>{let a=Array.isArray(e.gs)?e.gs.map(String):[];if(!a.length&&e.g)a=[String(e.g)];a=a.filter((x,i)=>x&&a.indexOf(x)==i);if(!a.length&&all&&all[0])a=[all[0]];return a};
const exG=e=>e.gs&&e.gs.length?e.gs:(e.g?[e.g]:[]);
function norm(j){
  const ju=j.ui&&typeof j.ui=='object'?j.ui:{},ver=+j.v||2,fx=a=>{const r=b7(a);if(ver<3)r[6]=null;return r};
  const pf=j.profile&&typeof j.profile=='object'?j.profile:null;
  const hs=Object.assign({stats:1,list:1,top:1,weight:1,banner:1,streak:1},j.ui&&j.ui.hs||{});hs.list=1;
  const s={v:3,g:Array.isArray(j.g)&&j.g.length?j.g.map(String):[...GR],days:[],hist:[],roll:+j.roll||lastSun(),last:j.last||null,gc:{},
    lang:j.lang=='en'?'en':(j.lang=='it'?'it':lsLang()),mode:j.mode=='maintain'?'maintain':'progress',
    profile:pf?{name:String(pf.name||'').slice(0,60),surname:String(pf.surname||'').slice(0,60),sex:['m','f','o'].includes(pf.sex)?pf.sex:'o',age:+pf.age>=10&&+pf.age<=100?Math.round(+pf.age):null,h:+pf.h||null,w:+pf.w||null,country:/^[A-Z]{2}$/.test(pf.country||'')?pf.country:''}:null,
    accent:ACCENTS[j.accent]?j.accent:null,theme:['auto','light','dark'].includes(j.theme)?j.theme:null,
    wlog:(Array.isArray(j.wlog)?j.wlog:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&+x.w>0).map(x=>({d:x.d,w:+x.w})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),
    ui:{v:1,fs:[.92,1].includes(+ju.fs)?+ju.fs:1,hs,font:['sans','serif','mono'].includes(ju.font)?ju.font:'sans',radius:ju.radius!=null&&[0,8,16,24].includes(+ju.radius)?+ju.radius:24,dens:['compact','normal','comfy'].includes(ju.dens)?ju.dens:'normal',motion:ju.motion=='reduced'?'reduced':'normal',unit:ju.unit=='lb'?'lb':'kg',keep:ju.keep===0?0:1,haptic:ju.haptic===0?0:1,restAlert:ju.restAlert===0?0:1,maint:ju.maint===0?0:1,mh:['14:00','14:30','16:00','18:00'].includes(ju.mh)?ju.mh:'14:30',bar:{kg:+(ju.bar&&ju.bar.kg)||20,lb:+(ju.bar&&ju.bar.lb)||45},plates:{kg:okPl(ju.plates&&ju.plates.kg,[1.25,2.5,5,10,20]),lb:okPl(ju.plates&&ju.plates.lb,[2.5,5,10,25,45])},dl:/^\d{4}-\d\d-\d\d$/.test(ju.dl||'')?ju.dl:'',home:normHome(ju.home)},
    pr:{},act:{},cw:{},mc:/^\d{4}-\d\d-\d\d$/.test(j.mc||'')?j.mc:''};
  if(j.gc&&typeof j.gc=='object')for(const k in j.gc){const x=normHex(j.gc[k]);if(x&&s.g.includes(k))s.gc[k]=x}
  if(j.pr&&typeof j.pr=='object')for(const k in j.pr){const x=j.pr[k];if(x&&+x.e>0)s.pr[k]={w:+x.w||0,r:+x.r||0,e:+x.e,d:String(x.d||''),h:(Array.isArray(x.h)?x.h:[]).filter(q=>q&&+q.e>0).map(q=>({d:String(q.d||''),e:+q.e,w:q.w==null?null:+q.w,r:q.r==null?null:+q.r,t:q.t==null?null:+q.t})).slice(-24)}}
  if(j.act&&typeof j.act=='object')for(const k in j.act)if(/^\d{4}-\d\d-\d\d$/.test(k))s.act[k]=Math.max(1,Math.round(+j.act[k])||1);
  if(j.cw&&typeof j.cw=='object')for(const k in j.cw){const x=j.cw[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&x&&+x.t>0)s.cw[k]={c:Math.max(0,Math.min(100,+x.c||0)),d:Math.max(0,+x.d||0),t:+x.t}}
  (j.days||[]).forEach((d,di)=>s.days.push({id:d.id||uid(),n:d.n||'Allenamento',color:null,e:(d.e||[]).map(e=>({id:e.id||uid(),n:e.n||'Esercizio',g:gsOf(e,s.g)[0]||'',gs:gsOf(e,s.g),note:String(e.note||'').slice(0,200),eq:eqOf(e.eq),bw:bwOf(e),tr:+e.tr>0?Math.round(+e.tr):null,ss:/^[A-Za-z0-9_-]{1,64}$/.test(e.ss||'')?e.ss:'',
    s:(e.s&&e.s.length?e.s:[0,1,2].map(()=>({}))).map(t=>Array.isArray(t)?{p:fx(t[0]),c:fx(t[1])}:{p:fx(t.p),c:fx(t.c)})}))}));
  s.days.forEach(d=>normSS(d.e));
  s.hist=(j.hist||[]).map(h=>({n:h.n,d:h.d||null,v:h.v||{},x:h.x==null||isNaN(h.x)?null:+h.x}));
  if(j.cw==null)backfillCW(s);
  return s;
}
function fillTargets(){S.days.forEach(d=>d.e.forEach(e=>{if(!e.tr){const r=e.s.map(s=>s.p[0]!=null?s.p[0]:s.c[0]).find(x=>x!=null);e.tr=Math.round(r||10)}}))}
function seedState(mode){
  const s=norm({g:GR,days:SEED.map(d=>({n:d.n,e:d.e.map(e=>({n:e.n,g:e.n=='Curl pulley'?'Bicipiti':e.g,note:e.note,s:e.s}))})),hist:[],roll:lastSun()});
  s.mode=mode||'progress';return s;
}
/* persistenza */
/* ---------- persistenza: Preferences nativo su APK, localStorage come fallback web ---------- */
const Pref=()=>window.__cap&&window.__cap.Preferences;
async function pget(k){if(!Pref())return null;try{const r=await Pref().get({key:k});return r.value==null?null:r.value}catch(e){return null}}
async function pload(k){let raw=null;if(Pref())raw=await pget(k);if(raw==null){try{raw=localStorage.getItem(k)}catch(e){}}if(!raw)return null;try{const j=JSON.parse(raw);if(j&&j.days)return norm(j)}catch(e){}return null}
async function load(){for(const k of [KEY,KEYB,'trn1']){const s=await pload(k);if(s){hadStore=true;return s}}return null}
let S=null,hadStore=false,saveT=null,flashT=null,emap=null;
const SV={st:'saved',t:null,warned:0};   /* stato del salvataggio: saved | saving | fail */
const pset=(k,v)=>{if(Pref()){try{Pref().set({key:k,value:v}).catch(()=>{})}catch(e){}}};
function flush(){clearTimeout(saveT);saveT=null;emap=null;
  if(CTX.mode!='self'){clearTimeout(CTX.t);CTX.t=setTimeout(ctxPush,500);ctxUi('pending');flash();return}
  const ok=localWrite();SV.st=ok?'saved':'fail';SV.t=Date.now();
  if(!ok&&!SV.warned){SV.warned=1;toast(tr('Non riesco a salvare sul telefono. Tocca l\'indicatore in alto per capire cosa fare.','I cannot save on the phone. Tap the indicator at the top to see what to do.'));hap('warn')}
  if(ok)SV.warned=0;
  flash();schedSync()}
function save(){clearTimeout(saveT);if(CTX.mode=='self'&&SV.st!='saving'){SV.st='saving';paintSaved()}saveT=setTimeout(flush,250)}
function flash(){paintSaved();const b=$('saved');if(!b)return;b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');clearTimeout(flashT);flashT=setTimeout(()=>b.classList.remove('pulse'),900)}

/* ---------- calcolo progressi (formula originale, recupero fisso a 120 s: costante, quindi non influisce sul confronto) ---------- */
const est=(r,w,a)=>r==null||w==null?0:w*(1+Math.max(0,r-.5*(a||0))/30);
const has=a=>a[0]!=null&&a[1]!=null;
const mean=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const cur=()=>{const o={};S.g.forEach(g=>o[g]=mean(S.days.map(d=>dpct(d,g))));return o};
const avgp=o=>mean(Object.values(o));
const nSets=d=>d.e.reduce((a,e)=>a+e.s.length,0);
const nDone=d=>d.e.reduce((a,e)=>a+e.s.filter(s=>has(s.c)).length,0);
function weekStats(){let g=0,b=0,n=0,done=0,tot=0,up=0;S.days.forEach(d=>d.e.forEach(e=>e.s.forEach(s=>{tot++;if(has(s.c))done++;const k=chk(s);if(k===true)g++;else if(k===false)b++;else n++;if(has(s.p)&&has(s.c)&&sc(s.p)>0&&sc(s.c)>1.01*sc(s.p))up++})));return{g,b,n,done,tot,up}}
function lastAvg(){const h=S.hist.at(-1);return h?avgp(h.v):null}
const sc=a=>(est(a[0],a[1],a[2])+.35*est(a[3],a[4],a[5]))*rf(a[6]);
const chk=s=>{if(!has(s.c))return null;if(S.mode=='maintain')return has(s.p)?sc(s.c)>=.97*sc(s.p):true;return has(s.p)?sc(s.c)>sc(s.p):null};
const dpct=(d,g)=>{const arr=d.e.filter(e=>!g||exG(e).includes(g)).flatMap(e=>e.s);if(!arr.length)return null;if(S.mode=='maintain')return 100*arr.filter(s=>has(s.c)).length/arr.length;const m=arr.map(chk).filter(x=>x!=null);return m.length?100*m.filter(Boolean).length/m.length:null};
function exDelta(e){const r=e.s.filter(s=>has(s.p)&&has(s.c)&&sc(s.p)>0).map(s=>sc(s.c)/sc(s.p)-1);return r.length?100*mean(r):null}
function nextDay(){
  if(!S.days.length)return null;
  const last=S.days.find(d=>d.id==S.last);
  if(last&&nDone(last)>0&&nDone(last)<nSets(last))return{d:last,resume:true};
  const i=last?S.days.indexOf(last):-1,n=S.days.length;
  for(let k=1;k<=n;k++){const d=S.days[(i+k)%n];if(nDone(d)<nSets(d))return{d,resume:nDone(d)>0}}
  return{d:S.days[(i+1)%n],resume:false};
}
function closeWeek(){
  const o=cur(),w=weekStats();
  if(w.tot){const k=rollDate(),c=Math.round(100*w.done/w.tot),q=S.cw[k];if(!q||c>q.c)S.cw[k]={c,d:w.done,t:w.tot};
    const ks=Object.keys(S.cw).sort();ks.slice(0,Math.max(0,ks.length-156)).forEach(x=>delete S.cw[x])}
  const rs=S.days.flatMap(d=>d.e.flatMap(e=>e.s.filter(s=>has(s.p)&&has(s.c)&&sc(s.p)>0).map(s=>sc(s.c)/sc(s.p)-1))),x=rs.length?100*mean(rs):null;
  if(avgp(o)!=null)S.hist.push({n:(S.hist.at(-1)?.n||0)+1,d:S.roll,v:o,x});
  S.days.forEach(d=>d.e.forEach(e=>e.s.forEach(s=>{if(has(s.c))s.p=s.c.slice();s.c=b7()})));
}
function roll(force){
  let guard=0;
  while(S.roll<lastSun()&&guard++<60){closeWeek();S.roll+=6048e5}
  if(force&&guard==0)closeWeek();
  S.roll=lastSun();flush();
}
let _mb=false;
const tick=()=>{if(!S||CTX.mode!='self'||(apiOn()&&!AUTH))return;if(AUTH&&SYNC.state!='ok'&&!syncing&&S.profile)doSync();
  if(S.roll<lastSun()){roll();route()}else if((location.hash||'#home')=='#home'&&maintBanner()!==_mb&&!document.querySelector('#sheet-root .modal'))render()};

/* ---------- UI helpers ---------- */
let V={pm:'week',h:['AVG'],wf:null};
function ring(p,c,cls=''){c=p==null?'var(--faint)':p>=80?'var(--g-bar)':p>=50?'var(--w-bar)':'var(--b-bar)';return `<svg class="ring ${cls}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" style="stroke:var(--surface-2)" stroke-width="7"/>${p?`<circle cx="32" cy="32" r="26" fill="none" style="stroke:${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${p*1.634} 164" transform="rotate(-90 32 32)"/>`:''}<text x="32" y="37">${p==null?'–':Math.round(p)}</text></svg>`}
function deltaChip(v,unit='pt'){if(v==null)return '';const r=Math.round(v);const c=r>0?'up':r<0?'down':'';return `<span class="delta ${c}">${ic(r>0?'up':r<0?'down':'minus')}${r>0?'+':''}${r} ${unit}</span>`}
function badge(k){return k==null?'':k?ic('up'):ic('minus')}
const bdCls=k=>k==null?'':k?'good':'bad';
function toast(msg,label,fn){const t=$('toast');t.innerHTML=`<span>${esc(msg)}</span>${label?`<button id="toast-a">${esc(label)}</button>`:''}`;t.classList.add('show');if(label)$('toast-a').onclick=()=>{fn();t.classList.remove('show')};clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),label?5500:2200)}
function undoable(msg){const snap=JSON.stringify(S);flush();toast(msg,tr('Annulla','Undo'),()=>{S=norm(JSON.parse(snap));flush();route()})}
function sheet(title,body,foot){const r=$('sheet-root');r.innerHTML=`<div class="modal" id="mdl"><div class="sheet ${title===tr('Personalizza Home','Customize Home')?'home-editor-sheet':''}" role="dialog" aria-modal="true"><div class="grab"><i></i></div><div class="sheet-h"><h3>${esc(title)}</h3><button class="ico" data-a="closesheet" aria-label="${tr('Chiudi','Close')}">${ic('close')}</button></div>${body}<div class="sheet-f">${foot}</div></div></div>`;$('mdl').addEventListener('click',e=>{if(e.target.id=='mdl')closeSheet()})}
function closeSheet(){const r=$('sheet-root'),m=r.firstElementChild;document.body.classList.remove('kb');if(!m||m.classList.contains('out'))return;m.classList.add('out');setTimeout(()=>{if(m.parentNode===r)r.innerHTML=''},230)}
const greet=()=>{const h=new Date().getHours();return h<12?tr('Buongiorno','Good morning'):h<18?tr('Buon pomeriggio','Good afternoon'):tr('Buonasera','Good evening')};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const plural=(n,a,b)=>n==1?a:b;
const wkLabel=h=>h.d?new Date(h.d).toLocaleDateString(loc(),{day:'numeric',month:'short'}):'S'+h.n;

/* ---------- viste ---------- */
const strengthIdx=()=>{let v=100;return S.hist.map(h=>{v*=1+(h.x||0)/100;return v})};
const streak=()=>{let n=0;for(let i=S.hist.length-1;i>=0;i--){const a=avgp(S.hist[i].v);if(a!=null&&a>=90)n++;else break}return n};
const weekGain=()=>{const r=S.days.flatMap(d=>d.e.map(exDelta)).filter(x=>x!=null);return r.length?mean(r):null};
/* ---------- frasi brevi che spiegano i grafici (non solo numeri) ---------- */
const why=(k,t)=>`<p class="why ${k}">${ic(k=='good'?'up':k=='warn'?'flag':'minus')}<span>${t}</span></p>`;
const wkN=n=>`${n} ${pl(n,'settimana','settimane','week','weeks')}`;
const stillWeeks=e=>{const p=S.pr[e.id];return p&&p.d?Math.max(0,Math.floor(dayDiff(dkey(),p.d)/7)):0};
function deltaWhy(v){
  if(v==null)return '';
  if(v>1)return why('good',tr('Hai aumentato la forza stimata.','You increased your estimated strength.'));
  if(v<-1)return why('warn',tr('Sei un po\' sotto la volta scorsa: capita, riparti con calma.','A little below last time: it happens, ease back in.'));
  return why('flat',tr('Hai mantenuto i carichi.','You kept your loads.'));
}
function stillWhy(e){
  const w=stillWeeks(e);if(w<3)return '';
  return isM()?why('flat',tr(`Nessun nuovo record da ${wkN(w)}: in Mantenimento è normale.`,`No new record for ${wkN(w)}: that is normal in Maintenance.`))
              :why('warn',tr(`Questo esercizio è fermo da ${wkN(w)}.`,`This exercise has been stalled for ${wkN(w)}.`));
}
function streakWhy(){
  const si=streakInfo();
  if(si.cur>=2)return why('good',tr(`Hai completato ${si.cur} settimane consecutive.`,`You completed ${si.cur} weeks in a row.`));
  if(si.cur==1)return why('good',tr('Hai completato 1 settimana valida: ancora una e parte la serie.','1 valid week done: one more and a streak starts.'));
  const p=Math.round(curPct());
  return why('flat',p>0?tr(`Questa settimana sei al ${p}%: arriva all'${STREAK_PCT}% per farla contare.`,`You are at ${p}% this week: reach ${STREAK_PCT}% for it to count.`)
                       :tr(`Completa l'${STREAK_PCT}% della scheda per far partire la serie.`,`Complete ${STREAK_PCT}% of your plan to start a streak.`));
}
function histWhy(){
  const xs=S.hist.map(h=>h.x);let h='';
  if(xs.length&&xs.at(-1)!=null)h+=deltaWhy(xs.at(-1));
  let n=0;
  if(isM()){for(let i=xs.length-1;i>=0&&xs[i]!=null&&Math.abs(xs[i])<=1;i--)n++;if(n>=2)h+=why('good',tr(`Hai mantenuto i carichi per ${wkN(n)} di fila.`,`You kept your loads for ${wkN(n)} in a row.`))}
  else{for(let i=xs.length-1;i>=0&&xs[i]!=null&&xs[i]<=.5;i--)n++;if(n>=3)h+=why('warn',tr(`La forza stimata è ferma da ${wkN(n)}: prova ad aggiungere un po' di carico o una ripetizione.`,`Estimated strength has been flat for ${wkN(n)}: try adding a little load or a rep.`))}
  return h+streakWhy();
}
const whyCard=(inner)=>`<div class="card whybox"><h4>${tr('In parole semplici','In plain words')}</h4>${inner}</div>`;
function recWhy(x){
  const h=x.p.h;let o='';
  if(h.length>1){const d=h.at(-1).e-h.at(-2).e;if(d>.01)o+=why('good',tr(`Hai aumentato la forza stimata di ${fmt(Math.round(toU(d)*10)/10)} ${uL()} dall'ultimo record.`,`You raised your estimated strength by ${fmt(Math.round(toU(d)*10)/10)} ${uL()} since the last record.`))}
  else o+=why('flat',tr('Primo record: da qui in poi si misura il miglioramento.','First record: from here on we measure your progress.'));
  return o+stillWhy(x.e);
}

const sortedDays=()=>S.days;
const fmtT=v=>v<60?v+'s':Math.floor(v/60)+'m'+(v%60?' '+(v%60)+'s':'');
const clock=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
const isM=()=>S.mode=='maintain';
const exInfo=e=>(isM()&&e.tr?`${e.s.length}×${e.tr}`:`${e.s.length} ${pl(e.s.length,'serie','serie','set','sets')}`)+(dropN(e)?' · drop':'');
const fmtD=d=>new Date(d+'T12:00:00').toLocaleDateString(loc(),{day:'numeric',month:'short'});
const wToday=()=>S.wlog.find(x=>x.d==dkey());
const wLast=()=>S.wlog.at(-1)||null;
function wPts(){if(!S.wlog.length)return[];const t0=new Date(S.wlog[0].d+'T12:00:00').getTime();return S.wlog.map(x=>({t:Math.round((new Date(x.d+'T12:00:00').getTime()-t0)/864e5),y:x.w,d:x.d}))}
function wTrend(){
  const P=wPts();if(P.length<2||P.at(-1).t<3)return null;
  const n=P.length;let sx=0,sy=0,sxy=0,sxx=0;P.forEach(p=>{sx+=p.t;sy+=p.y;sxy+=p.t*p.y;sxx+=p.t*p.t});
  const den=n*sxx-sx*sx;if(!den)return null;return{perWeek:7*(n*sxy-sx*sy)/den,span:P.at(-1).t}
}
/* serie di Fourier troncata + trend lineare, adattata ai minimi quadrati (con regolarizzazione sulle armoniche) */
function fourier(P,K){
  const n=P.length,span=Math.max(1,P.at(-1).t);K=Math.max(0,Math.min(K,Math.floor((n-3)/2)));
  const B=t=>{t/=span;const b=[1,t];for(let k=1;k<=K;k++)b.push(Math.cos(2*Math.PI*k*t),Math.sin(2*Math.PI*k*t));return b};
  const m=2+2*K,A=Array.from({length:m},()=>new Array(m+1).fill(0));
  P.forEach(p=>{const b=B(p.t);for(let i=0;i<m;i++){for(let j=0;j<m;j++)A[i][j]+=b[i]*b[j];A[i][m]+=b[i]*p.y}});
  for(let k=1;k<=K;k++){const l=.08*k*k*n/10;A[2*k][2*k]+=l;A[2*k+1][2*k+1]+=l}
  A[0][0]+=1e-9;
  for(let i=0;i<m;i++){let mx=i;for(let r=i+1;r<m;r++)if(Math.abs(A[r][i])>Math.abs(A[mx][i]))mx=r;const tmp=A[i];A[i]=A[mx];A[mx]=tmp;const d=A[i][i]||1e-12;for(let j=i;j<=m;j++)A[i][j]/=d;for(let r=0;r<m;r++)if(r!=i){const f=A[r][i];if(f)for(let j=i;j<=m;j++)A[r][j]-=f*A[i][j]}}
  const c=A.map(r=>r[m]);return t=>B(t).reduce((a,b,i)=>a+b*c[i],0);
}
function weightChart(P,flat){
  const W=340,H=200,L0=40,R0=328,T0=14,B0=160,span=Math.max(1,P.at(-1).t);
  const K=Math.min(4,Math.floor(P.length/4)),f=flat?null:fourier(P,K),N=80,cv=[];
  if(flat)P.forEach(p=>cv.push({t:p.t,y:p.y}));else for(let i=0;i<=N;i++){const t=span*i/N;cv.push({t,y:f(t)})}
  let mn=Math.min(...P.map(p=>p.y),...cv.map(c=>c.y)),mx=Math.max(...P.map(p=>p.y),...cv.map(c=>c.y));
  const pad=Math.max(.4,(mx-mn)*.15);mn-=pad;mx+=pad;
  const x=t=>L0+(t/span)*(R0-L0),y=v=>B0-(v-mn)/(mx-mn)*(B0-T0);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr('Andamento del peso','Weight trend'))}">`;
  for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4;s+=`<line x1="${L0}" x2="${R0}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" style="stroke:var(--line)"/><text x="${L0-6}" y="${(y(v)+3.5).toFixed(1)}" text-anchor="end">${(Math.round(v*10)/10).toString().replace('.',L()=='en'?'.':',')}</text>`}
  const idx=[0,Math.floor((P.length-1)/2),P.length-1].filter((v,i,a)=>a.indexOf(v)==i);
  idx.forEach(i=>{s+=`<text x="${Math.min(R0-8,Math.max(L0+8,x(P[i].t))).toFixed(1)}" y="180" text-anchor="middle">${esc(P[i].lbl||fmtD(P[i].d))}</text>`});
  const d=cv.map((c,i)=>(i?'L':'M')+x(c.t).toFixed(1)+' '+y(c.y).toFixed(1)).join('');
  s+=`<path d="${d}L${x(span).toFixed(1)} ${B0}L${L0} ${B0}Z" style="fill:var(--accent);opacity:.1"/><path class="ln" d="${d}" style="stroke:var(--accent)"/>`;
  P.forEach(p=>{s+=`<circle cx="${x(p.t).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="3.2" style="fill:var(--surface);stroke:var(--muted);stroke-width:1.6"/>`});
  return s+'</svg>';
}
function weightMini(){
  const lw=wLast(),tt=wTrend();
  const txt=lw?`${fmt(lw.w)}<small> kg</small>`:'–';
  const chip=tt?`<span class="delta ${tt.perWeek<-.1?'up':tt.perWeek>.1?'down':''}">${ic(tt.perWeek<-.1?'down':tt.perWeek>.1?'up':'minus')}${tt.perWeek>0?'+':''}${fmt(tt.perWeek)} kg/${tr('sett.','wk')}</span>`:'';
  return `<div class="card wmini"><div class="wm-l"><span class="lbl" style="margin:0">${tr('Il tuo peso','Your weight')}</span><b>${txt}</b>${chip}</div><button class="btn-gold sm" data-a="wsheet">${ic('plus')}${wToday()?tr('Aggiorna','Update'):tr('Pesati oggi','Log today')}</button></div>`;
}
const homeSize=(id)=>{if(id=='next'||id=='list'||id=='weekclose')return'wide';return homeConfig().sizes[id]||'half'};
function homeItem(id,content){
 if(!content)return'';
 let size=homeSize(id);if(id=='list'&&size=='scroll')size='wide';
 return `<section class="home-item size-${size} ${id=='list'&&homeSize(id)=='scroll'?'size-scroll':''} home-${id}" data-home-id="${id}"><div class="home-item-inner">${content}</div></section>`;
}
function homeWidgetArt(id,bar,value){
 const pct=Math.max(0,Math.min(100,Number(bar)||0));
 if(id=='sessions')return `<div class="wv-bowl" style="--fill:${pct}%"><i></i><b>${esc(value)}</b><small>/7</small></div>`;
 if(id=='streak')return `<div class="wv-streak"><span>${ic('flame')}</span><i></i><b>${esc(value)}</b></div>`;
 if(id=='volume')return `<div class="wv-bars" aria-hidden="true"><i style="height:34%"></i><i style="height:56%"></i><i style="height:42%"></i><i style="height:78%"></i><i style="height:${Math.max(28,Math.min(92,pct||52))}%"></i></div>`;
 if(id=='week_progress')return `<div class="wv-ring" style="--pct:${pct}%"><span>${Math.round(pct)}<small>%</small></span></div>`;
 if(id=='exercise_progress'){
   const n=Math.max(0,Math.min(5,Math.round(pct/20)));
   return `<div class="wv-checks">${Array.from({length:5},(_,i)=>`<i class="${i<n?'on':''}">${i<n?ic('check'):''}</i>`).join('')}</div>`;
 }
 if(id=='records')return `<div class="wv-medal"><span>${ic('trophy')}</span><i></i></div>`;
 if(id=='body_weight')return `<div class="wv-weight"><span>${ic('target')}</span><i></i><b>${esc(value)}</b></div>`;
 if(id=='body_trend')return `<div class="wv-trend"><svg viewBox="0 0 84 54" aria-hidden="true"><path d="M4 42 C16 40 17 20 29 28 S46 42 54 24 S68 14 80 7"/><path class="wv-trend-fill" d="M4 42 C16 40 17 20 29 28 S46 42 54 24 S68 14 80 7 L80 52 L4 52Z"/><circle cx="80" cy="7" r="3"/></svg></div>`;
 return `<div class="wv-calendar">${Array.from({length:12},(_,i)=>`<i class="${i<pct/100*12?'on':''}"></i>`).join('')}</div>`;
}
function homeWidget(id){
 const st=weekStats(),all=S.days.flatMap(d=>d.e),doneEx=all.filter(exDone).length,totalEx=all.length;
 const widget=HOME_WIDGETS.find(x=>x.id==id);if(!widget)return'';
 let value='–',unit='',detail='',bar=null;
 if(id=='sessions'){
   const from=addDays(dkey(),-6),days=Object.keys(S.act||{}).filter(k=>k>=from&&k<=dkey()).length;
   value=String(days);unit=tr('giorni','days');detail=tr('giorni attivi negli ultimi 7','active days in the last 7');bar=Math.min(100,days/7*100);
 }else if(id=='streak'){
   const si=streakInfo();value=String(si.cur);unit=tr('sett.','wks');detail=tr('migliore: ','best: ')+si.best+' '+tr('settimane','weeks');bar=si.best?Math.min(100,si.cur/si.best*100):0;
 }else if(id=='volume'){
   const v=S.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.reduce((c,x)=>c+(has(x.c)?Math.max(0,+x.c[0]||0)*Math.max(0,+x.c[1]||0):0),0),0),0);
   value=fmt(rU(v));unit=uL();detail=tr('volume totale registrato','total logged volume');bar=null;
 }else if(id=='week_progress'){
   const pct=st.tot?Math.round(100*st.done/st.tot):0;value=String(pct);unit='%';detail=st.done+'/'+st.tot+' '+tr('serie completate','sets completed');bar=pct;
 }else if(id=='exercise_progress'){
   value=doneEx+'/'+totalEx;unit='';detail=tr('esercizi completati','exercises completed');bar=totalEx?100*doneEx/totalEx:0;
 }else if(id=='records'){
   const count=Object.keys(S.pr||{}).length;value=String(count);unit=count==1?tr('record','record'):tr('record','records');detail=tr('esercizi con un primato','exercises with a personal best');bar=null;
 }else if(id=='body_weight'){
   const w=wLast();value=w?fmt(rU(w.w)):'–';unit=w?uL():'';detail=w?tr('ultimo check-in · ','latest check-in · ')+fmtD(w.d):tr('aggiungi una pesata','add a weigh-in');bar=null;
 }else if(id=='body_trend'){
   const t=wTrend();value=t?(t.perWeek>0?'+':'')+fmt(rU(t.perWeek)):'–';unit=t?uL()+'/'+tr('sett.','wk'):'';detail=t?tr('variazione media settimanale','average weekly change'):tr('servono almeno 3 pesate','at least 3 weigh-ins needed');bar=null;
 }else if(id=='weighins'){
   const from=addDays(dkey(),-29),count=S.wlog.filter(x=>x.d>=from&&x.d<=dkey()).length;value=String(count);unit=tr('pesate','entries');detail=tr('check-in negli ultimi 30 giorni','check-ins in the last 30 days');bar=Math.min(100,count/30*100);
 }
 const art=homeWidgetArt(id,bar,value);
 return `<div class="home-widget" data-widget="${id}"><div class="home-widget-main"><div class="home-widget-head"><span class="home-widget-icon">${ic(widget.icon)}</span><span>${widget.title()}</span></div><div class="home-widget-value">${esc(value)}${unit?`<small>${esc(unit)}</small>`:''}</div><p>${esc(detail)}</p></div><div class="home-widget-art art-${id}" aria-hidden="true">${art}</div>${bar!=null?`<div class="home-widget-track"><i style="width:${Math.max(0,Math.min(100,bar))}%"></i></div>`:''}</div>`;
}
function viewHome(){
  const M=isM(),nx=nextDay(),hs=S.ui.hs,st=weekStats();
  const left=lastSun()+6048e5-Date.now(),dd=Math.floor(left/864e5),hh=Math.floor(left%864e5/36e5);
  const nm=S.profile&&S.profile.name,si=streakInfo();
  const date=cap(new Date().toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'}));
  let h=`<header class="top"><div class="top-t"><p class="eyebrow">${date}</p><h1>${greet()}${nm?', '+esc(nm):''}</h1></div><div class="top-r"><button class="home-edit-top" data-a="homeedit" aria-label="${tr('Personalizza Home','Customize Home')}">${ic('sliders')}</button><button class="streak-home" data-a="streak" aria-label="${tr('Streak: ','Streak: ')}${si.cur} ${tr('settimane consecutive. Apri Progress.','weeks in a row. Open Progress.') }" title="${tr('Streak settimanale','Weekly streak')}">${ic('flame')}<b>${si.cur}</b></button></div></header>`;
  const mb=maintBanner();_mb=mb;
  if(mb)h+=`<div class="remind">${ic('flag')}<div><b>${tr('Termina la settimana','End the week')}</b><span>${tr('Chiudi la settimana di Mantenimento: controlla carichi e costanza.','Close your Maintenance week: check loads and consistency.')}</span></div><button class="btn-ghost sm" data-a="maintclose">${tr('Chiudi settimana','Close week')}</button></div>`;
  if(CTX.mode=='self'&&META.coachNote)h+=`<div class="remind">${ic('users')}<div><b>${tr('Scheda aggiornata dal tuo coach','Plan updated by your coach')}</b><span>${tr('Controlla gli allenamenti: esercizi o serie potrebbero essere cambiati.','Check your workouts: exercises or sets may have changed.')}</span></div><button class="btn-ghost sm" data-a="coachok">Ok</button></div>`;
  const dlh=deloadHint();if(dlh)h+=`<div class="remind">${ic('flag')}<div><b>${tr('Riparti con uno scarico','Ease back in')}</b><span>${dlh}</span></div><button class="btn-ghost sm" data-a="dldismiss">${tr('Ok','Got it')}</button></div>`;

  const items={};
  let nextContent='';
  if(nx){const d=nx.d,t=nSets(d),f=nDone(d);
    nextContent=`<section class="now"><div class="now-top"><span class="now-state"><i></i>${nx.resume?tr('Riprendi da dove eri rimasto','Pick up where you left off'):tr('Prossimo allenamento','Next workout')}</span><span class="now-pct">${t?Math.round(100*f/t):0}%</span></div><h2>${esc(d.n)}</h2>
    <div class="now-meta"><b>${d.e.length}</b> ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')}<span class="sep"></span><b>${f}/${t}</b> ${tr('serie','sets')}</div>
    <button class="now-go" data-go="day/${d.id}" data-start="${d.id}">${ic('play')}${nx.resume?tr('Continua allenamento','Continue workout'):tr('Inizia allenamento','Start workout')}</button></section>`;
  }else nextContent=`<div class="empty home-empty"><div class="ico">${ic('dumb')}</div><p>${tr('Non hai ancora nessun allenamento. Creane uno e aggiungi i tuoi esercizi.','You have no workouts yet. Create one and add your exercises.')}</p><button class="btn-gold" data-a="newday">${ic('plus')}${tr('Crea allenamento','Create workout')}</button></div>`;
  items.next=homeItem('next',nextContent);
  if(!mb){const close=weekCloseCard();if(close)items.weekclose=homeItem('weekclose',close)}
  if(S.days.length&&hs.stats){
    const cells=[[`${st.done}<small>/${st.tot}</small>`,tr('Serie fatte','Sets done')],[`${Math.round(curPct())}<small>%</small>`,tr('Completata','Complete')],[`${dd}<small>${tr('g','d')}</small> ${hh}<small>h</small>`,tr('Alla chiusura','To week close')]];
    items.stats=homeItem('stats',`<div class="home-stats-block"><div class="bar"><h2>${tr('Questa settimana','This week')}</h2></div><div class="stats" style="--n:3">${cells.map(c=>`<div class="stat"><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}</div></div>`);
  }
  if(hs.weight)items.weight=homeItem('weight',weightMini());
  S.ui.home.widgets.forEach(id=>{const x=homeWidget(id);if(x)items[id]=homeItem(id,x)});
  {
    const rows=sortedDays().map(d=>{const t=nSets(d),f=nDone(d),dp=dpct(d),rl=(M?tr('Progresso: serie completate','Progress: sets completed'):tr('Progresso: serie migliorate rispetto alla volta scorsa','Progress: sets improved vs last time'))+': '+(dp==null?'–':Math.round(dp)+'%');
      return `<div class="row"><div class="row-main" data-go="day/${d.id}"><b>${esc(d.n)}</b><span>${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')} · ${f}/${t} ${tr('serie','sets')}</span></div><div class="rg" data-go="day/${d.id}" role="img" aria-label="${rl}" title="${rl}">${ring(dp,dayCol(d))}<small>${tr('progresso','progress')}</small></div><div class="row-tools"><button class="mini" data-a="dupday" data-d="${d.id}" aria-label="${tr('Copia allenamento','Copy workout')}">${ic('copy')}</button><button class="mini" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button></div></div>`}).join('');
    const listClass=homeSize('list')=='scroll'?'hscroll':'';
    const listContent=rows||`<div class="empty home-list-empty"><div class="ico">${ic('list')}</div><p>${tr('La lista si riempirà quando creerai il primo allenamento.','Your workout list will appear when you create your first workout.')}</p><button class="btn-gold" data-a="newday">${ic('plus')}${tr('Crea allenamento','Create workout')}</button></div>`;
    const listHtml=`<div class="bar"><h2>${tr('I tuoi allenamenti','Your workouts')}</h2><button class="lnk" data-a="newday">+ ${tr('Nuovo','New')}</button></div>${rows?`<p class="hint">${ic('target')}<span>${M?tr('Il numero nel cerchio è il progresso di quell\'allenamento: la percentuale di serie completate questa settimana.','The number in the circle is that workout\'s progress: the percentage of sets completed this week.'):tr('Il numero nel cerchio è il progresso di quell\'allenamento: la percentuale di serie migliorate rispetto alla volta scorsa (– se non c\'è ancora nulla da confrontare).','The number in the circle is that workout\'s progress: the percentage of sets improved vs last time (– if there is nothing to compare yet).')}</span></p>`:''}<div class="list ${listClass}">${listContent}</div>`;
    items.list=homeItem('list',listHtml);
  }
  const order=['next',...S.ui.home.order.filter(k=>k!='next'&&items[k]),...Object.keys(items).filter(k=>k!='next'&&!S.ui.home.order.includes(k))];
  h+=`<div class="home-grid" id="home-grid">${order.map(k=>items[k]).join('')}</div><div class="savedrow end">${savedChip()}</div>`;
  return h;
}

function viewWorkouts(){
  let h=`<header class="page-head"><div class="ph-t"><h1>${tr('Allenamenti','Workouts')}</h1><p>${tr('Apri un allenamento per registrare le serie','Open a workout to log your sets')}</p></div><button class="btn-gold sm" data-a="newday">${ic('plus')}${tr('Nuovo','New')}</button></header>`;
  if(!S.days.length)return h+`<div class="empty"><div class="ico">${ic('list')}</div><p>${tr('Nessun allenamento ancora.','No workouts yet.')}</p><button class="btn-gold" data-a="newday">${ic('plus')}${tr('Nuovo allenamento','New workout')}</button></div>`;
  h+=`<div class="wk-grid">`+sortedDays().map(d=>{const t=nSets(d),f=nDone(d);
    return `<div class="wk"><div class="wk-top"><div class="wk-title"><h4>${esc(d.n)}</h4><div class="meta">${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')} · ${f}/${t} ${tr('serie registrate','sets logged')}</div></div><div class="tools"><button class="ico" data-a="dupday" data-d="${d.id}" aria-label="${tr('Copia allenamento','Copy workout')}">${ic('copy')}</button><button class="ico" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button><button class="ico del" data-a="delday" data-d="${d.id}" aria-label="${tr('Elimina','Delete')}">${ic('trash')}</button></div></div>
    <div class="wk-bar"><i style="transform:scaleX(${t?f/t:0})"></i></div>
    <ul>${d.e.map(e=>`<li><em>${esc(e.n)}</em><span>${exInfo(e)}</span></li>`).join('')}${!d.e.length?`<li class="more">${tr('Nessun esercizio','No exercises')}</li>`:''}</ul>
    <button class="btn-ghost block" data-go="day/${d.id}" data-start="${d.id}">${ic('play')}${tr('Apri allenamento','Open workout')}</button></div>`}).join('')+`</div>`;
  return h;
}
const pvLine=(p,j,U)=>`${p[j]==null?'–':fmt(p[j])}×${p[j+1]==null?'–':fmt(rU(p[j+1]))}${U}${p[j+2]?` · ${fmt(p[j+2])}sp`:''}`;
const hasDrop=p=>p[3]!=null||p[4]!=null;
const fixedVals=(e,s)=>{const p=s.p;return[p[0]!=null?p[0]:(e.tr||null),p[1],p[2],p[3],p[4],p[5],null]};
/* ---- attrezzo, drop set e note di un esercizio ---- */
const EQI={db:'dumb',bb:'plates',cab:'cable',none:'machine'};
const eqName=k=>({db:tr('Manubri','Dumbbells'),bb:tr('Bilanciere','Barbell'),cab:tr('Cavi','Cables'),none:tr('Macchinario','Machine')})[k]||'';
const eqLabel=e=>{if(!e.eq)return '';if(e.eq=='bb'&&e.bw)return L()=='en'?`${e.bw<=7.5?'Short':'Long'} barbell ${fmt(e.bw)} kg`:`Bilanciere ${e.bw<=7.5?'corto':'lungo'} ${fmt(e.bw)} kg`;return eqName(e.eq)};
const hasBar=e=>!e.eq||e.eq=='bb';
const barKg=e=>e.eq=='bb'&&e.bw?e.bw:null;
const dropN=e=>e.s.filter(x=>hasDrop(x.p)||hasDrop(x.c)).length;
function exTags(e,M,sm){
  return `<div class="ex-tags">${ssTag(sm)}${exG(e).map(g=>`<span class="tg"><i style="--c:${col(g)}"></i>${esc(g)}</span>`).join('')}${e.eq?`<span class="tg eq">${ic(EQI[e.eq])}${esc(eqLabel(e))}</span>`:''}${M&&e.tr?`<span class="tg">${e.s.length}×${e.tr}</span>`:''}</div>`;
}
/* esercizi a tendina: chiusi di default, quelli aperti a mano restano aperti tra un render e l'altro */
const EXO=new Set(),DAY_INIT=new Set();
const exDone=e=>e.s.length>0&&e.s.every(x=>has(x.c));
const exSum=e=>esc(exG(e).join(' · '))+(e.eq?' · '+esc(eqLabel(e)):'');
const exNote=e=>e.note?`<div class="ex-note">${ic('note')}<div><small>${tr('Nota','Note')}</small><p>${esc(e.note)}</p></div></div>`:'';
/* stato aperto/chiuso del drop set deciso a mano (si azzera quando cambia il drop della volta scorsa) */
const DROPM=new Map();
const lastCells=(p,j,U)=>`<div class="last-v g3"><span>${p[j]==null?'<em>–</em>':`<b>${fmt(p[j])}</b> rep`}</span><span>${p[j+1]==null?'<em>–</em>':`<b>${fmt(rU(p[j+1]))}</b> ${U}`}</span><span>${p[j+2]?`<b>${fmt(p[j+2])}</b> spot`:'<em>–</em>'}</span></div>`;
const lastMain=(p,U)=>`<div class="last"><div class="last-l">${ic('hist')}${tr('Scorsa volta','Last time')}</div>${has(p)?lastCells(p,0,U):`<div class="last-none">${tr('nessun dato','no data')}</div>`}</div>`;
const lastDrop=(p,U)=>`<div class="last"><div class="last-l">${ic('hist')}${tr('Scorsa volta','Last time')}</div>${hasDrop(p)?lastCells(p,3,U):`<div class="last-none">${has(p)?tr('senza drop set','no drop set'):tr('nessun dato','no data')}</div>`}</div>`;
function setHtml(e,s,i){
  const p=s.p,c=s.c,M=isM(),U=uL(),W=j=>j==1||j==4;
  const timer=`<button class="mini rt ${c[6]!=null?'on':''}" data-a="rest" data-e="${e.id}" data-s="${i}" aria-label="${tr('Recupero','Rest')}" id="rt_${e.id}_${i}">${ic('timer')}<em>${c[6]!=null?clock(c[6]):''}</em></button>`;
  if(M){
    const v=fixedVals(e,s),done=has(c);
    return `<div class="set mset ${done?'done':''} ${hasDrop(p)?'has-drop':''}" id="set_${e.id}_${i}"><div class="set-h"><span class="sn">${i+1}</span>
     <div class="prev"><small>${tr('Valori fissi','Fixed values')}</small><span class="pv">${pvLine(v,0,U)}</span>${hasDrop(p)?`<span class="pv dr"><b>Drop</b><span>${pvLine(v,3,U)}</span></span>`:''}</div>
     <button class="mini" data-a="editset" data-e="${e.id}" data-s="${i}" aria-label="${tr('Modifica serie','Edit set')}">${ic('edit')}</button>${timer}
     <button class="bd ${bdCls(chk(s))}" data-a="mdone" data-e="${e.id}" data-s="${i}" id="bd_${e.id}_${i}" aria-pressed="${done}" aria-label="${tr('Segna la serie come fatta','Mark set as done')}">${badge(chk(s))}</button></div></div>`;
  }
  const f=(j,l)=>`<label class="fld"><small>${l}</small><input inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="${p[j]==null?'–':esc(fmt(W(j)?rU(p[j]):p[j]))}" value="${c[j]==null?'':esc(W(j)?rU(c[j]):c[j])}" data-e="${e.id}" data-s="${i}" data-i="${j}"></label>`;
  const key=e.id+'_'+i,mk=key+'|'+(hasDrop(p)?1:0),ovr=DROPM.get(mk);
  /* il drop set si apre da solo se la volta scorsa quella serie lo aveva (o se c'e' gia' scritto qualcosa), altrimenti resta chiuso */
  const open=hasDrop(c)||(ovr!=null?ovr:hasDrop(p));
  return `<div class="set ${open?'open':''} ${has(c)?'done':''} ${hasDrop(p)||hasDrop(c)?'has-drop':''}" id="set_${key}" data-k="${mk}"><div class="set-h"><span class="sn">${i+1}</span><span class="set-ok">${tr('Fatta','Done')}</span><span class="set-t" id="dp_${key}"></span>
   <button class="mini" data-a="same" data-e="${e.id}" data-s="${i}" aria-label="${tr('Ripeti come la volta scorsa','Repeat last time')}" title="${tr('Ripeti come prima','Same as before')}">${ic('redo')}</button><button class="mini" data-a="editset" data-e="${e.id}" data-s="${i}" aria-label="${tr('Correggi i valori della scorsa volta','Fix last time values')}" title="${tr('Correggi la scorsa volta','Fix last time')}">${ic('edit')}</button>${timer}
   <span class="bd ${bdCls(chk(s))}" id="bd_${key}">${badge(chk(s))}</span>${prNow(e,c)?`<span class="prb" id="pr_${key}">${prBadge(prTxt(S.pr[e.id].e))}</span>`:''}</div>
   ${lastMain(p,U)}
   <div class="g3">${f(0,tr('Rep totali','Total reps'))}${f(1,U)}${f(2,'Spot')}</div>
   <div class="dropbar"><button data-a="drop" aria-expanded="${open}" aria-label="Drop set">${ic('plus')}<span class="t-add">${tr('Aggiungi drop set','Add drop set')}</span><span class="t-hide">${tr('Nascondi drop set','Hide drop set')}</span></button></div>
   <div class="g3 sec"><p class="sec-h">${ic('drop')}Drop set</p>${lastDrop(p,U)}${f(3,tr('Rep','Reps'))}${f(4,U)}${f(5,'Spot')}</div></div>`;
}
/* matita: modifica rep / peso / spot (e drop set) di UNA serie. Nel Mantenimento sono i valori fissi. */
function setSheet(eid,si){
  const {e}=findE(eid);if(!e||!e.s[si])return;const p=e.s[si].p,U=uL(),v=isM()?fixedVals(e,e.s[si]):p;
  const fl=(j,l)=>`<div class="fg"><label for="es-${j}">${l}</label><input type="text" inputmode="decimal" id="es-${j}" autocomplete="off" value="${v[j]==null?'':esc((j==1||j==4)?rU(v[j]):v[j])}"></div>`;
  ST={e:eid,s:si};
  const LT=!isM()&&CTX.mode=='self';
  sheet(LT?tr('Scorsa volta','Last time')+' · '+tr('serie','set')+' '+(si+1):tr('Serie','Set')+' '+(si+1)+' · '+esc(e.n),`<div class="g3">${fl(0,tr('Rep','Reps'))}${fl(1,U)}${fl(2,'Spot')}</div>
   <p class="lbl" style="margin:6px 0">${tr('Drop set (facoltativo)','Drop set (optional)')}</p><div class="g3">${fl(3,tr('Rep','Reps'))}${fl(4,U)}${fl(5,'Spot')}</div>
   <p class="desc" style="margin:10px 0 0">${LT?tr('Correggi i valori della scorsa volta se li avevi inseriti male: ti servono come riferimento. I campi di oggi non cambiano. Lascia vuoto quello che non serve.','Fix last time\'s values if you entered them wrong: they are your reference. Today\'s fields do not change. Leave empty what you do not need.'):tr('Lascia vuoto quello che non serve.','Leave empty what you do not need.')}</p>`,
   `<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="setsave">${tr('Salva','Save')}</button>`);
}
/* ---------- scheda piu' leggibile: esercizio in corso / prossimo, serie fatte, tipi di serie ---------- */
/* stato di ogni esercizio: cur = in corso (c'e' gia' qualche serie), start = da cui iniziare, next = il prossimo. In un superset si muovono insieme. */
function flowOf(D){
  const m={},live=D.e.filter(e=>e.s.length&&!exDone(e));if(!live.length)return m;
  const part=live.find(e=>e.s.some(x=>has(x.c))),first=part||live[0],st=part?'cur':'start';
  live.forEach(e=>{if(e===first||(first.ss&&e.ss===first.ss))m[e.id]=st});
  const last=Math.max(...D.e.map((e,i)=>m[e.id]?i:-1)),nx=D.e.slice(last+1).find(e=>e.s.length&&!exDone(e));
  if(nx)m[nx.id]='next';
  return m;
}
const flowTag=k=>k?`<span class="flow-tag ${k}">${k=='cur'?'<em class="live"></em>'+tr('In corso','In progress'):k=='start'?tr('Inizia da qui','Start here'):ic('chev')+tr('Prossimo','Up next')}</span>`:'';
const pipsIn=e=>e.s.map(x=>`<em class="${has(x.c)?'on':''}"></em>`).join('');
function flowPaint(D){
  const FL=flowOf(D);
  D.e.forEach(e=>{const x=$('x_'+e.id);if(!x)return;
    ['cur','start','next'].forEach(k=>x.classList.toggle('flow-'+k,FL[e.id]==k));
    const w=$('xf_'+e.id);if(w)w.innerHTML=flowTag(FL[e.id]);
    const p=$('xp_'+e.id);if(p)p.innerHTML=pipsIn(e);const sb=$('st_'+e.id);if(sb)sb.classList.toggle('done',exDone(e))});
}
const kindsLegend=()=>`<div class="kinds" role="group" aria-label="${tr('Legenda','Legend')}"><span><i class="kn"></i>${tr('Serie normale','Normal set')}</span><span><i class="kd"></i>Drop set</span><span><i class="ks"></i>Superset</span></div>`;

/* ---------- fine allenamento: chiusura semplice, senza riepilogo ---------- */
const finState=D=>{const t=nSets(D),f=nDone(D);return f==0?'none':(t>0&&f>=t)?'all':'part'};
function finInner(D){
  const k=finState(D),t=nSets(D),f=nDone(D);
  return k=='all'?`${ic('trophy')}<div><b>${tr('Allenamento completato!','Workout complete!')}</b><span>${tr('Tutte le serie sono state registrate.','All sets have been logged.')}</span></div>`
   :`${ic('flag')}<div><b>${tr('Termina allenamento','Finish workout')}</b><span>${k=='none'?tr('Registra almeno una serie prima di terminare.','Log at least one set before finishing.'):tr(`${f} serie su ${t}: puoi chiudere anche adesso`,`${f} of ${t} sets: you can finish now`)}</span></div>`;
}
const finHtml=D=>CTX.mode=='self'&&D.e.length?`<button class="fin ${finState(D)}" id="fin" data-a="finish" data-d="${D.id}">${finInner(D)}${ic('chev','chev')}</button>`:'';
function finPaint(D){const b=$('fin');if(!b)return;b.className='fin '+finState(D);b.innerHTML=finInner(D)+ic('chev','chev')}
/* tocco sull'indicatore di salvataggio: spiega cosa e' successo e cosa fare */
function savedSheet(){
  let ttl,txt,act='';
  if(SV.st=='fail'){ttl=tr('Non sono riuscito a salvare','I could not save');txt=tr('Il telefono non mi lascia scrivere i dati: forse la memoria è piena. Libera un po\' di spazio e tocca «Riprova». Intanto esporta un backup da Impostazioni, così non perdi nulla.','The phone will not let me write the data: storage may be full. Free some space and tap “Try again”. Meanwhile export a backup from Settings so you lose nothing.');act=`<button class="btn-gold" data-a="saveretry">${tr('Riprova a salvare','Try saving again')}</button>`}
  else if(acctOn()&&SYNC.state=='error'){ttl=tr('Sincronizzazione non riuscita','Sync did not work');txt=tr('I tuoi dati sono al sicuro sul telefono. Non sono riuscito a inviarli al tuo account: riprova tra poco. Se continua, esci e rientra dall\'account.','Your data is safe on the phone. I could not send it to your account: try again shortly. If it keeps happening, sign out and back in.');act=`<button class="btn-gold" data-a="syncretry">${tr('Riprova ora','Try again now')}</button>`}
  else if(acctOn()&&SYNC.state=='offline'){ttl=tr('Sei offline','You are offline');txt=tr('Tutto è salvato sul telefono. Appena torna la connessione i dati si sincronizzano da soli: non devi fare nulla.','Everything is saved on the phone. As soon as you are back online the data syncs by itself: you do not need to do anything.');act=`<button class="btn-ghost" data-a="syncretry">${tr('Riprova ora','Try again now')}</button>`}
  else if(acctOn()&&SYNC.state=='pending'){ttl=tr('Sto sincronizzando','Syncing');txt=tr('Le modifiche sono già salvate sul telefono. Le sto inviando al tuo account.','Your changes are already saved on the phone. I am sending them to your account.')}
  else{ttl=tr('Tutto salvato','All saved');txt=acctOn()?tr('Ogni serie viene salvata sul telefono appena la scrivi, poi inviata al tuo account. Puoi chiudere l\'app senza paura.','Every set is saved on the phone as soon as you type it, then sent to your account. You can close the app without worry.'):tr('Ogni serie viene salvata sul telefono appena la scrivi: puoi chiudere l\'app senza perdere nulla.','Every set is saved on the phone as soon as you type it: you can close the app without losing anything.')}
  sheet(ttl,`<p class="desc" style="margin:0">${txt}</p>${SV.t?`<p class="desc" style="margin:10px 0 0">${tr('Ultimo salvataggio alle','Last saved at')} <b>${saveTime()}</b></p>`:''}${act?`<div class="actions" style="margin-top:14px">${act}</div>`:''}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`);
}
let ST={};const FX={};
function dayExerciseSummary(D){
 const done=D.e.filter(exDone).length,total=D.e.length;
 return `<div class="day-ex-summary"><div><b id="day-ex-cnt">${done}/${total}</b><span>${tr('esercizi completati','exercises completed')}</span></div><div class="day-ex-summary-track"><i id="day-ex-prog" style="transform:scaleX(${total?done/total:0})"></i></div></div>`;
}
function viewDay(id){
  const D=S.days.find(d=>d.id==id);if(!D)return viewHome();
  const t=nSets(D),f=nDone(D),M=isM(),F0=flowOf(D);
  let cur=FX[D.id];if(!D.e.some(e=>e.id==cur))cur=(D.e.find(e=>F0[e.id]=='cur'||F0[e.id]=='start')||D.e[0]||{}).id;FX[D.id]=cur;
  if(!DAY_INIT.has(D.id)){DAY_INIT.add(D.id);if(cur)EXO.add(cur)}
  let h=`<div class="day-top"><header class="page-head"><div class="hd"><button class="ico" data-a="back" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(D.n)}</h1><p id="day-sub">${D.e.length} ${pl(D.e.length,'esercizio','esercizi','exercise','exercises')}</p></div></div><button class="ico" data-a="editday" data-d="${D.id}" aria-label="${tr('Modifica allenamento','Edit workout')}">${ic('more')}</button></header>
  <div class="daybar"><div class="prog"><i id="day-prog" style="transform:scaleX(${t?f/t:0})"></i></div><b id="day-cnt">${f}/${t} ${tr('serie','sets')}</b></div>
  <div class="day-head-lower">${dayExerciseSummary(D)}<div class="day-accordion-tools"><button class="btn-ghost sm" data-a="dayexpand">${ic('down')}${tr('Espandi tutto','Expand all')}</button><button class="btn-ghost sm" data-a="daycollapse">${ic('up')}${tr('Comprimi tutto','Collapse all')}</button></div></div></div>
  ${CTX.mode=='self'?`<div class="savedrow">${savedChip()}</div>`:''}
  ${kindsLegend()}`;
  if(!D.e.length)h+=`<div class="empty"><div class="ico">${ic('dumb')}</div><p>${tr('Questo allenamento è vuoto.<br>Aggiungi il primo esercizio.','This workout is empty.<br>Add your first exercise.')}</p><button class="btn-gold" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button></div>`;
  const SM=ssMap(D),FL=flowOf(D);
  h+=D.e.map((e,ei)=>{const open=EXO.has(e.id),sm=SM[e.id],lk=ssLinked(D,ei),done=exDone(e),logged=e.s.filter(x=>has(x.c)).length;
   return `<div class="ex ${open?'open':''} ${done?'done':''} ${e.id==cur?'ex-focus':''} ${sm?'ss ss-'+sm.p:''} ${FL[e.id]?'flow-'+FL[e.id]:''}" role="group" aria-label="${esc(e.n)}, ${esc(exG(e).join(', '))}" id="x_${e.id}">
    <div class="ex-h"><button class="ex-tg" data-a="extog" data-e="${e.id}" aria-expanded="${open}" aria-controls="xb_${e.id}"><span class="ex-step">${String(ei+1).padStart(2,'0')}</span><span class="ex-t"><span class="flow-wrap" id="xf_${e.id}">${flowTag(FL[e.id])}</span><b>${esc(e.n)}</b><span class="ex-sum">${ssTag(sm)}${exSum(e)} · ${logged}/${e.s.length} ${tr('serie','sets')}</span><span class="xpips" id="xp_${e.id}" aria-hidden="true">${pipsIn(e)}</span>${exTags(e,M,sm)}</span></button>
     <div class="ex-head-actions"><span class="ex-state ${done?'done':''}">${done?ic('check'):`${logged}/${e.s.length}`}</span><button class="ex-chev" data-a="extog" data-e="${e.id}" aria-expanded="${open}" aria-label="${tr('Apri o chiudi esercizio','Expand or collapse exercise')}">${ic('chev')}</button></div></div>
    <div class="ex-body" id="xb_${e.id}"><div class="ex-in">
     <div class="ex-tools">${ei>0?`<button class="ico ${lk?'acc':''}" data-a="ss" data-e="${e.id}" aria-pressed="${lk}" title="${lk?tr('Rimuovi dal superset','Remove from superset'):tr('Superset con l\'esercizio sopra','Superset with the exercise above')}" aria-label="${lk?tr('Rimuovi dal superset','Remove from superset'):tr('Superset con l\'esercizio sopra','Superset with the exercise above')}">${ic('link')}</button>`:''}${hasBar(e)?`<button class="ico" data-a="plates" data-e="${e.id}" aria-label="${tr('Calcolatore dischi','Plate calculator')}" title="${tr('Calcolatore dischi','Plate calculator')}">${ic('plates')}</button>`:''}<button class="ico" data-a="max" data-e="${e.id}" aria-label="${tr('Calcolatore massimale','Max calculator')}" title="${tr('Calcolatore massimale','Max calculator')}">${ic('calc')}</button><span class="grow"></span><button class="ico" data-a="dupex" data-e="${e.id}" aria-label="${tr('Copia esercizio','Copy exercise')}" title="${tr('Copia esercizio','Copy exercise')}">${ic('copy')}</button><button class="ico" data-a="editex" data-e="${e.id}" aria-label="${tr('Modifica esercizio','Edit exercise')}" title="${tr('Modifica esercizio','Edit exercise')}">${ic('edit')}</button></div>
     ${exNote(e)}
     ${e.s.map((s,i)=>setHtml(e,s,i)).join('')}
     <div class="ex-f">${M?'':`<button class="btn-ghost sm" data-a="adds" data-e="${e.id}">${ic('plus')}${tr('Serie','Set')}</button><button class="btn-ghost sm" data-a="rms" data-e="${e.id}">${ic('minus')}${tr('Serie','Set')}</button>`}<span class="grow"></span><button class="btn-ghost sm" data-a="extog" data-e="${e.id}">${ic('chev','up90')}${tr('Chiudi','Collapse')}</button></div>
    </div></div></div>`}).join('');
  if(D.e.length)h+=`<div class="day-accordion-bottom"><button class="btn-ghost sm" data-a="dayexpand">${ic('down')}${tr('Espandi tutti gli esercizi','Expand all exercises')}</button><button class="btn-ghost sm" data-a="daycollapse">${ic('up')}${tr('Comprimi tutti gli esercizi','Collapse all exercises')}</button></div><button class="btn-ghost block" data-a="newex" style="margin-bottom:12px">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button>`;
  return h+finHtml(D);
}
const xdelta=e=>{const v=exDelta(e);return v==null?'':`<span class="delta ${v>0?'up':v<0?'down':''}">${ic(v>0?'up':v<0?'down':'minus')}${v>0?'+':''}${Math.round(v)}%</span>`};
const DASH=['','7 4','2 4','10 4 2 4','1 5','6 3 1 3','12 5'];
const dashSw=i=>`<svg class="sw" width="20" height="6" viewBox="0 0 20 6" aria-hidden="true"><path d="M0 3h20" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"${DASH[i%DASH.length]?` stroke-dasharray="${DASH[i%DASH.length]}"`:''}/></svg>`;
function lineChart(ser,lab){
  const W=340,H=190,L=34,R=326,y=v=>155-v*1.3,x=i=>L+i*((R-L)/Math.max(1,lab.length-1));
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento settimanale">`;
  for(let i=0;i<=4;i++){const v=i*25;s+=`<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v}</text>`}
  const step=Math.ceil(lab.length/6);lab.forEach((l,i)=>{if(i%step==0||i==lab.length-1)s+=`<text x="${x(i)}" y="176" text-anchor="middle">${esc(l)}</text>`});
  ser.forEach((r,k)=>{let p='',m=0,ap='',ai=[];r.v.forEach((v,i)=>{if(v!=null){p+=(m?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);m=1;ai.push(i)}else m=0});
    if(k==0&&r.area&&ai.length>1){ai.forEach(i=>{const v=r.v[i];ap+=(ap?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)});ap+=`L${x(ai.at(-1)).toFixed(1)} 155L${x(ai[0]).toFixed(1)} 155Z`;s+=`<path d="${ap}" style="fill:${r.c};opacity:.07"/>`}
    s+=`<path class="ln" d="${p}" style="stroke:${r.c};stroke-dasharray:${r.d||'none'}"/>`;r.v.forEach((v,i)=>v!=null&&!r.d&&(s+=`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.6" style="fill:${r.c}"/>`))});
  return s+'</svg>';
}

function weightHtml(){
  const td=wToday(),lw=wLast(),P=wPts(),tt=wTrend(),bmi=S.profile&&S.profile.h&&lw?lw.w/Math.pow(S.profile.h/100,2):null;
  let h=`<div class="card"><h4>${tr('Il tuo peso oggi','Your weight today')}</h4><p class="desc">${tr('Inseriscilo ogni giorno, meglio al mattino: il grafico mostra la tendenza vera, non le oscillazioni di un giorno.','Log it every day, ideally in the morning: the chart shows the real trend, not one-day swings.')}</p>
   <div class="add-line"><input type="text" inputmode="decimal" id="w-in" placeholder="kg" value="${td?esc(fmt(td.w)):''}" autocomplete="off"><button class="btn-gold" data-a="wsave">${ic('check')}${td?tr('Aggiorna','Update'):tr('Salva','Save')}</button></div></div>`;
  if(P.length<2)return h+`<div class="empty"><div class="ico">${ic('chart')}</div><p>${tr('Inserisci il peso per almeno due giorni diversi per vedere il grafico.','Log your weight on at least two different days to see the chart.')}</p></div>`;
  let v='',cls='';
  if(!tt){v=tr('Servono almeno 3 giorni di dati per capire la tendenza.','You need at least 3 days of data to see the trend.')}
  else if(tt.perWeek<-.1){cls='up';v=tr(`Stai dimagrendo: circa ${fmt(Math.abs(tt.perWeek))} kg a settimana.`,`You are losing weight: about ${fmt(Math.abs(tt.perWeek))} kg per week.`)}
  else if(tt.perWeek>.1){cls='down';v=tr(`Il peso sta salendo: circa ${fmt(tt.perWeek)} kg a settimana.`,`Your weight is going up: about ${fmt(tt.perWeek)} kg per week.`)}
  else v=tr('Il peso è stabile.','Your weight is stable.');
  const tot=lw.w-S.wlog[0].w;
  h+=`<div class="card"><h4>${tr('Andamento','Trend')}</h4><div class="verdict ${cls}">${v}</div><div class="chart-wrap">${weightChart(P)}</div>
   <p class="desc" style="margin:8px 0 0">${tr('La linea è una curva di Fourier (trend + armoniche) calcolata sui tuoi pesi; i cerchi sono le pesate reali.','The line is a Fourier curve (trend + harmonics) fitted to your weights; circles are the actual readings.')}</p></div>
   <div class="stats"><div class="stat"><b>${fmt(lw.w)}<small> kg</small></b><span>${tr('Ultimo peso','Latest')}</span></div><div class="stat"><b>${tot>0?'+':''}${fmt(tot)}<small> kg</small></b><span>${tr('Da inizio','Since start')}</span></div><div class="stat"><b>${bmi?fmt(Math.round(bmi*10)/10):'–'}</b><span>BMI</span></div></div>
   <div class="card" style="margin-top:14px"><h4>${tr('Ultime pesate','Recent entries')}</h4>`+S.wlog.slice(-7).reverse().map(x=>`<div class="wkrow"><div class="t"><b>${esc(fmtD(x.d))}</b></div><span style="flex:1"></span><b>${fmt(x.w)} kg</b><button class="ico del" style="width:34px;height:34px" data-a="wdel" data-d="${x.d}" aria-label="${tr('Elimina','Delete')}">${ic('trash')}</button></div>`).join('')+`</div>`;
  return h;
}
function viewProgress(){
  const M=isM(),o=cur(),av=avgp(o),la=lastAvg(),st=weekStats(),H=S.hist;
  let h=`<header class="page-head"><div class="ph-t"><h1>${tr('Progressi','Progress')}</h1><p>${M?tr('Quanto sei costante con la tua scheda','How consistent you are with your plan'):tr('Come stai andando rispetto alla volta scorsa','How you are doing vs last time')}</p></div><button class="ico" data-a="csv" aria-label="${tr('Esporta in CSV','Export to CSV')}">${ic('export')}</button></header>
  <div class="seg full tabs"><button data-a="pm" data-m="week" class="${V.pm=='week'?'on':''}">${tr('Settimana','Week')}</button><button data-a="pm" data-m="hist" class="${V.pm=='hist'?'on':''}">${tr('Storico','History')}</button><button data-a="pm" data-m="weight" class="${V.pm=='weight'?'on':''}">${tr('Peso','Weight')}</button><button data-a="pm" data-m="records" class="${V.pm=='records'?'on':''}">${tr('Record','Records')}</button></div>`;
  if(V.pm=='weight')return h+weightHtml();
  if(V.pm=='records')return h+recordsHtml();
  if(V.pm=='week'){
    const meas=st.g+st.b;
    if(!meas)h+=`<div class="empty"><div class="ico">${ic('target')}</div><p>${M?tr('Registra rep e kg in un allenamento: qui vedrai quante serie hai completato e se hai mantenuto i carichi.','Log reps and kg in a workout: here you will see how many sets you completed and whether you kept your loads.'):tr('Registra rep e kg in un allenamento: qui vedrai subito quali serie sono migliorate rispetto alla volta scorsa.','Log reps and kg in a workout: here you will immediately see which sets improved vs last time.')}</p><button class="btn-gold" data-tab="home">${ic('dumb')}${tr('Vai agli allenamenti','Go to workouts')}</button></div>`;
    else{
      const big=M?(st.tot?100*st.done/st.tot:0):av;
      h+=`<section class="now big"><span class="now-state"><i></i>${M?tr('Serie completate','Sets completed'):tr('Serie migliorate','Improved sets')}</span><div class="big-n">${Math.round(big)}<small>%</small></div>
      <div class="now-meta">${M?`<b>${st.done}</b> ${tr('su','of')} <b>${st.tot}</b> ${tr('serie della settimana','sets this week')}`:`<b>${st.g}</b> ${tr('su','of')} <b>${meas}</b> ${tr('serie confrontabili','comparable sets')} ${la!=null?deltaChip(av-la):''}`}</div>
      <div class="stack"><i class="g" style="width:${100*st.g/st.tot}%"></i><i class="b" style="width:${100*st.b/st.tot}%"></i><i class="n" style="width:${100*st.n/st.tot}%"></i></div>
      <div class="legend"><span><i class="g"></i>${st.g} ${M?tr('mantenute','kept'):tr('migliorate','improved')}</span><span><i class="b"></i>${st.b} ${M?tr('sotto il livello','below level'):tr('uguali o peggiori','same or worse')}</span><span><i class="n"></i>${st.n} ${M?tr('da fare','to do'):tr('senza confronto','no comparison')}</span></div></section>`;
      h+=whyCard(deltaWhy(weekGain())+streakWhy());
      const lv=H.at(-1)?.v||{};
      h+=`<div class="card"><h4>${tr('Per gruppo muscolare','By muscle group')}</h4><p class="desc">${M?tr('Percentuale di serie completate.','Share of completed sets.'):tr('Percentuale di serie migliorate. La freccia confronta con la settimana chiusa. Un esercizio con più gruppi conta in ciascuno dei suoi gruppi.','Share of improved sets. The arrow compares with the closed week. An exercise with several groups counts in each of its groups.')}</p>`+S.g.map(g=>{const v=o[g],pv=lv[g],dl=v!=null&&pv!=null?v-pv:null;
        return `<div class="grp"><span class="nm"><i style="--c:${col(g)}"></i>${esc(g)}</span><div class="track"><i style="--c:${col(g)};width:${v||0}%"></i></div><b>${pct(v)}</b><span class="dl ${dl>0?'up':dl<0?'down':''}">${dl>0?ic('up'):dl<0?ic('down'):''}</span></div>`}).join('')+`</div>`;
      if(!M){const ex=S.days.flatMap(d=>d.e.map(e=>({e,d,v:exDelta(e)}))),withd=ex.filter(x=>x.v!=null).sort((a,b)=>b.v-a.v),nod=ex.length-withd.length;
      h+=`<div class="card"><h4>${tr('Esercizi','Exercises')}</h4><p class="desc">${M?tr('Variazione della forza stimata rispetto alla volta scorsa: se è vicina a 0 stai mantenendo.','Estimated strength change vs last time: near 0 means you are maintaining.'):tr('Variazione media della forza stimata rispetto alla volta scorsa.','Average change in estimated strength vs last time.')}</p>`+withd.map(x=>{const k=x.v>0?'':x.v<0?'down':'flat';
        return `<div class="exr"><div class="rank ${k}">${ic(x.v>0?'up':x.v<0?'down':'minus')}</div><div class="t"><b>${esc(x.e.n)}</b><span>${esc(x.d.n)}, ${esc(exG(x.e).join(', '))}</span><div class="pips">${x.e.s.map(s=>{const c=chk(s);return `<i class="${c==null?'':c?'g':'b'}"></i>`}).join('')}</div>${deltaWhy(x.v)}${stillWhy(x.e)}</div><span class="delta ${x.v>0?'up':x.v<0?'down':''}">${x.v>0?'+':''}${Math.round(x.v)}%</span></div>`}).join('')+(nod?`<p class="desc" style="margin:10px 0 0">${nod} ${pl(nod,'esercizio senza','esercizi senza','exercise without','exercises without')} ${tr('dati confrontabili.','comparable data.')}</p>`:'')+`</div>`}
    }
  }else{
    if(!H.length)h+=`<div class="empty"><div class="ico">${ic('chart')}</div><p>${tr('Lo storico si riempie ogni domenica alle 10:00, quando la settimana viene chiusa.<br>Puoi chiuderla anche a mano da Home o Impostazioni.','History fills up every Sunday at 10:00, when the week is closed.<br>You can also close it manually from Home or Settings.')}</p></div>`;
    else{
      const opts=['AVG',...S.g],ser=opts.map((g,gi)=>({g,gi})).filter(x=>V.h.includes(x.g)).map(({g,gi})=>g=='AVG'?{c:'var(--ink)',v:H.map(x=>avgp(x.v)),area:true,d:DASH[0]}:{c:'var(--ink)',v:H.map(x=>x.v[g]==null?null:x.v[g]),d:DASH[gi%DASH.length]});
      h+=`<div class="card"><h4>${tr('Andamento','Trend')}</h4><p class="desc">${M?tr('Serie completate, settimana per settimana.','Completed sets, week by week.'):tr('Serie migliorate, settimana per settimana.','Improved sets, week by week.')}</p><div class="chips" style="margin-bottom:10px">`+opts.map((g,gi)=>`<button class="chip ${V.h.includes(g)?'on':''}" data-a="tg" data-g="${esc(g)}">${dashSw(gi)}${g=='AVG'?tr('Media','Average'):esc(g)}</button>`).join('')+`</div><div class="chart-wrap">${lineChart(ser,H.map(wkLabel))}</div></div>
      ${whyCard(histWhy())}
      <div class="card"><h4>${tr('Settimane chiuse','Closed weeks')}</h4>`+H.slice().reverse().map(x=>{const v=avgp(x.v);return `<div class="wkrow"><div class="t"><b>${tr('Settimana','Week')} ${x.n}</b><span>${wkLabel(x)}</span></div><div class="track"><i style="width:${v||0}%"></i></div><b class="v">${pct(v)}</b></div>`}).join('')+`</div>`;
    }
  }
  return h;
}
/* ---------- editor griglia Home ---------- */
const homeSizeLabel=k=>({half:tr('Quadretto','Small'),wide:tr('Largo','Wide'),scroll:tr('Scorribile','Carousel')})[k]||k;
function homeSizeControls(id,opts){
 const val=homeSize(id);
 return `<div class="home-size-options" role="group" aria-label="${tr('Dimensione','Size')}">${opts.map(k=>`<button class="${val==k?'on':''}" data-a="homesize" data-id="${id}" data-v="${k}" aria-pressed="${val==k}">${homeSizeLabel(k)}</button>`).join('')}</div>`;
}
function homePreview(){
 const h=homeConfig(),ids=['next','stats',...h.widgets,'list'];
 const visible=ids.filter(id=>id=='next'||id=='list'||id=='stats'||h.widgets.includes(id));
 return `<div class="home-preview-wrap"><div class="home-preview-top"><b>${tr('Anteprima Home','Home preview')}</b><small>${tr('Esempio della griglia','Grid preview')}</small></div><div class="home-preview ${visible.length>4?'many':''}">${visible.map(id=>{
  const w=HOME_WIDGETS.find(x=>x.id===id),label=id=='next'?tr('Prossimo allenamento','Next workout'):id=='list'?tr('I tuoi allenamenti','Your workouts'):id=='stats'?tr('Questa settimana','This week'):w.title();
  const sz=h.sizes[id]||((id=='next'||id=='list')?'wide':'half');
  return `<div class="home-preview-tile ${sz=='wide'||sz=='scroll'?'wide':''} ${id=='list'&&sz=='scroll'?'scroll':''}"><b>${label}</b><i></i><i></i></div>`
 }).join('')}</div></div>`;
}
function homeEditSheet(){
 const h=homeConfig();
 let body=`<div class="home-editor-intro"><span class="home-widget-icon">${ic('grid')}</span><p>${tr('Il prossimo allenamento resta fissato in alto. I widget si aggiornano con i tuoi dati reali: scegli quelli da mostrare e la loro larghezza.','Next workout stays pinned at the top. Widgets use your real training data: choose which ones to show and their width.')}</p></div>
 <div class="home-editor-fixed"><div class="home-editor-row"><div><b>${tr('Prossimo allenamento','Next workout')}</b><small>${tr('Fissato in alto · sempre largo','Pinned to top · always wide')}</small></div><span class="home-fixed-tag">${tr('Fisso','Pinned')}</span></div><div class="home-editor-row"><div><b>${tr('I tuoi allenamenti','Your workouts')}</b><small>${tr('Sempre largo · larghezza non modificabile','Always wide · width cannot be changed')}</small></div><span class="home-fixed-tag">${tr('Largo','Wide')}</span></div></div>`;
 const groups=[['training',tr('Allenamento','Training')],['progress',tr('Progressi','Progress')],['wellbeing',tr('Benessere','Wellbeing')]];
 groups.forEach(([g,label])=>{
   body+=`<div class="home-editor-group"><h4>${label}<span>3 ${tr('widget','widgets')}</span></h4><div class="home-editor-widgets">`;
   HOME_WIDGETS.filter(w=>w.group==g).forEach(w=>{
     const on=h.widgets.includes(w.id);
     body+=`<article class="home-editor-widget ${on?'selected':''}"><div class="home-editor-widget-preview">${homeWidget(w.id)}</div><div class="home-editor-widget-copy"><b>${w.title()}</b><small>${w.desc()}</small>${on?homeSizeControls(w.id,['half','wide']):''}</div><button class="home-widget-toggle ${on?'on':''}" data-a="homewidget" data-id="${w.id}" aria-pressed="${on}" aria-label="${on?tr('Rimuovi widget','Remove widget'):tr('Aggiungi widget','Add widget')}">${on?ic('check'):ic('plus')}</button></article>`;
   });
   body+='</div></div>';
 });
 const existing=document.querySelector('#sheet-root .home-editor-sheet .home-editor');
 if(existing){const top=existing.scrollTop;existing.innerHTML=body;existing.scrollTop=top;return}
 sheet(tr('Personalizza Home','Customize Home'),`<div class="home-editor">${body}</div>`,`<button class="btn-ghost" data-a="homereset">${tr('Ripristina','Reset')}</button><span class="grow"></span><button class="btn-gold" data-a="homeapply">${tr('Applica','Apply')}</button>`);
}
/* ---------- impostazioni: menu a sezioni, ogni sezione e' una pagina ---------- */
const sexLbl=()=>({m:tr('Uomo','Male'),f:tr('Donna','Female'),o:tr('Altro','Other')});
const stSeg=(k,o,cv,full)=>`<div class="seg ${full?'full':''}">${o.map(([v,l])=>`<button data-a="uiset" data-k="${k}" data-v="${v}" class="${cv==v?'on':''}">${l}</button>`).join('')}</div>`;
const stTog=(k,l)=>`<button class="chip ${S.ui[k]?'on':''}" data-a="uitog" data-k="${k}" aria-pressed="${!!S.ui[k]}">${S.ui[k]?ic('check'):''}${l}</button>`;
const stHs=(k,l)=>`<button class="chip ${S.ui.hs[k]?'on':''}" data-a="hstog" data-k="${k}">${S.ui.hs[k]?ic('check'):''}${l}</button>`;
const themeNow=()=>{let th=S.theme||'auto';try{if(CTX.mode=='self'&&!S.theme)th=localStorage.getItem('tr_theme')||'auto'}catch(e){}return th};
const SET_SECS=()=>{
  const self=CTX.mode=='self',logged=self&&apiOn()&&AUTH,M=isM(),U=uL(),hs=S.ui.hs,th=themeNow();
  const PLO={kg:[0.5,1.25,2.5,5,10,15,20,25],lb:[2.5,5,10,25,35,45]},BARS={kg:[15,20],lb:[35,45]};
  const secs=[
   {k:'lang',i:'globe',t:()=>tr('Lingua','Language'),v:()=>S.lang=='en'?'English':'Italiano',
    body:()=>`<div class="card"><p class="desc">${tr('La lingua dei testi dell\'app.','The language of the app\'s text.')}</p><div class="seg full">${[['it','Italiano'],['en','English']].map(([k,l])=>`<button data-a="setlang" data-k="${k}" class="${S.lang==k?'on':''}">${l}</button>`).join('')}</div></div>`},
   {k:'plan',i:'layers',t:()=>tr('Tipo di scheda','Plan type'),v:()=>M?tr('Mantenimento','Maintenance'):tr('Progresso','Progress'),
    body:()=>`<div class="card"><p class="desc">${tr('Progresso: serie costanti, rep che cambiano di settimana in settimana, confronto con la volta scorsa. Mantenimento: serie e rep sempre uguali, conta la costanza.','Progress: fixed sets, reps change week to week, compared with last time. Maintenance: sets and reps always the same, consistency is what counts.')}</p><div class="seg full">${[['progress',tr('Progresso','Progress')],['maintain',tr('Mantenimento','Maintenance')]].map(([k,l])=>`<button data-a="setmode" data-k="${k}" class="${S.mode==k?'on':''}">${l}</button>`).join('')}</div></div>`},
   {k:'look',i:'moon',t:()=>tr('Aspetto','Appearance'),v:()=>ACCENTS[S.accent||curAccent()]?ACCENTS[S.accent||curAccent()].n[L()=='en'?1:0]:'',
    body:()=>`<div class="card"><h4>${tr('Tema','Theme')}</h4><p class="desc">${tr('Chiaro, scuro oppure automatico (segue il telefono).','Light, dark or automatic (follows the phone).')}</p><div class="seg full" id="theme-seg">${[['auto','Auto'],['light',tr('Chiaro','Light')],['dark',tr('Scuro','Dark')]].map(([k,l])=>`<button data-a="theme" data-t="${k}" class="${th==k?'on':''}">${l}</button>`).join('')}</div></div>
     <div class="card"><h4>${tr('Colore','Color')}</h4><p class="desc">${tr('Scegli la tinta dell\'app. Vale in tema chiaro e scuro.','Pick the app tint. Works in light and dark theme.')}</p>
      <div class="acc-prev" aria-hidden="true"><div class="ap-hero"><small>${tr('Prossimo allenamento','Next workout')}</small><b>${tr('Il tuo allenamento','Your workout')}</b><i>${ic('play')}${tr('Inizia','Start')}</i></div><div class="ap-row"><span class="ap-chip">${tr('Selezionato','Selected')}</span><span class="ap-btn">${tr('Salva','Save')}</span></div></div>
      <div class="acc-grid" role="radiogroup" aria-label="${tr('Colore','Color')}">${Object.keys(ACCENTS).map(k=>{const on=k==(S.accent||curAccent()),v=ACCENTS[k][isDarkNow()?'d':'l'];return `<button class="acc ${on?'on':''}" data-a="setaccent" data-k="${k}" role="radio" aria-checked="${on}" style="--c1:${v[1]};--c2:${v[4]};--c3:${v[0]}"><span class="acc-dot">${ic('check')}</span><span class="acc-n">${ACCENTS[k].n[L()=='en'?1:0]}</span></button>`}).join('')}</div></div>
     <div class="card"><div class="opt-row"><span>${tr('Dimensione del testo','Text size')}</span>${stSeg('fs',[[.92,'S'],[1,'M']],S.ui.fs)}</div></div>`},
   {k:'train',i:'dumb',t:()=>tr('Durante l\'allenamento','During workouts'),v:()=>U,
    body:()=>`<div class="card"><h4>${tr('Comportamento','Behaviour')}</h4><div class="chips" style="margin-top:12px">${stTog('keep',tr('Schermo sempre acceso','Keep screen on'))}${stTog('haptic',tr('Vibrazione tattile','Haptic feedback'))}${stTog('restAlert',tr('Notifica di recupero','Rest notification'))}</div></div>
     <div class="card"><h4>${tr('Recupero tra le serie','Rest between sets')}</h4><p class="desc">${tr('Su ogni serie tocca il cronometro e scegli il tempo (30s, 1m, 1m 30s, 2m, 3m, 4m, 5m o quello che vuoi). Se non lo usi, il recupero vale 2:00. Se lo fermi prima, conta il tempo trascorso. Le formule di miglioramento tengono conto del recupero.','On each set tap the stopwatch and pick a time (30s, 1m, 1m 30s, 2m, 3m, 4m, 5m or custom). If you do not use it, rest counts as 2:00. If you stop it early, elapsed time counts. Improvement formulas take rest into account.')}</p></div>
     <div class="card"><h4>${tr('Unità dei carichi','Load units')}</h4><div style="margin-top:12px">${stSeg('unit',[['kg','kg'],['lb','lb']],S.ui.unit,true)}</div></div>
     <div class="card"><h4>${tr('Dischi e bilanciere','Plates and bar')}</h4><p class="desc">${tr('Li usano i calcolatori dentro ogni esercizio (icone bilanciere e calcolatrice).','Used by the calculators inside each exercise (barbell and calculator icons).')}</p>
      <div class="opt-row"><span>${tr('Bilanciere','Bar')}</span><div class="seg">${BARS[U].map(v=>`<button data-a="barset" data-v="${v}" class="${S.ui.bar[U]==v?'on':''}">${v} ${U}</button>`).join('')}</div></div>
      <div class="chips" style="margin-top:6px">${PLO[U].map(v=>{const on=S.ui.plates[U].includes(v);return `<button class="chip ${on?'on':''}" data-a="platetog" data-v="${v}" aria-pressed="${on}">${on?ic('check'):''}${v}</button>`}).join('')}</div></div>`},
   {k:'home',i:'home',t:()=>tr('Cosa vedere in Oggi','What to show on Today'),v:()=>Object.values(hs).filter(Boolean).length+'/'+Object.keys(hs).length,
    body:()=>`<div class="card"><p class="desc">${tr('Personalizza la griglia, aggiungi widget e scegli quanto spazio occupano. Prossimo allenamento e lista allenamenti restano sempre visibili.','Customize the grid, add widgets and choose how much space they take. Next workout and workout list always stay visible.')}</p><button class="btn-gold block" data-a="homeedit">${ic('grid')}${tr('Personalizza Home','Customize Home')}</button><div class="chips" style="margin-top:12px">${stHs('weight',tr('Peso','Weight'))}${stHs('stats',tr('Riepilogo settimana','Week summary'))}${M?stHs('banner',tr('Promemoria settimana','Week reminder')):''}</div></div>`},
   {k:'groups',i:'grid',t:()=>tr('Gruppi muscolari','Muscle groups'),v:()=>String(S.g.length),
    body:()=>`<div class="card"><p class="desc">${tr('Usa la matita per cambiare il nome: lo vedrai negli esercizi, nei progressi e nei grafici.','Use the pencil to rename: you will see it in exercises, progress and charts.')}</p><div class="glist">${S.g.map(g=>{const n=S.days.reduce((a,d)=>a+d.e.filter(e=>e.g==g).length,0);return `<div class="gitem"><div class="gname">${esc(g)}<small>${n} ${pl(n,'esercizio','esercizi','exercise','exercises')}</small></div><button class="ico" data-a="renameg" data-g="${esc(g)}" aria-label="${tr('Rinomina','Rename')} ${esc(g)}">${ic('edit')}</button><button class="ico del" data-a="delg" data-g="${esc(g)}" aria-label="${tr('Elimina','Delete')} ${esc(g)}">${ic('trash')}</button></div>`}).join('')}</div>
     <div class="add-line"><input type="text" id="ng" placeholder="${tr('Nuovo gruppo muscolare','New muscle group')}" autocomplete="off"><button class="btn-gold" data-a="addg">${ic('plus')}${tr('Aggiungi','Add')}</button></div></div>`},
   {k:'notif',i:'bell',t:()=>tr('Notifiche','Notifications'),v:()=>S.ui.maint?S.ui.mh:tr('Spente','Off'),
    body:()=>`<div class="card"><p class="desc">${tr('Il promemoria "Termina la settimana" vale solo per la scheda Mantenimento e arriva la domenica pomeriggio.','The "End the week" reminder only applies to the Maintenance plan and arrives on Sunday afternoon.')}</p><div class="chips">${stTog('maint',tr('Promemoria Mantenimento','Maintenance reminder'))}</div><div class="opt-row" style="margin-top:12px"><span>${tr('Orario','Time')}</span>${stSeg('mh',['14:00','14:30','16:00','18:00'].map(x=>[x,x]),S.ui.mh)}</div></div>`},
   {k:'week',i:'calendar',t:()=>tr('Chiusura settimana','Week close'),v:()=>'',
    body:()=>`<div class="card"><p class="desc">${M?tr('Con Mantenimento la settimana si chiude da sola la domenica alle 20:00. Dalle 14:00 alle 20:00 trovi in Oggi il pulsante per chiuderla a mano. Se l\'app era chiusa, succede appena la riapri.','With Maintenance the week closes by itself on Sunday at 20:00. From 14:00 to 20:00 Today shows a button to close it manually. If the app was closed it happens as soon as you reopen it.'):tr('Ogni domenica alle 10:00 i risultati vanno nello storico e i valori attuali diventano "la volta scorsa". Se l\'app era chiusa, succede appena la riapri.','Every Sunday at 10:00 results go to history and current values become "last time". If the app was closed it happens as soon as you reopen it.')}</p>${M?`<button class="btn-ghost" data-a="maintclose">${ic('flag')}${tr('Chiudi la settimana','Close the week')}</button>`:''}</div>`},
   ...(logged?[{k:'account',i:'user',t:()=>tr('Account e coach','Account and coach'),v:()=>'',body:()=>accountCard()+coachCard()}]:[]),
   ...(self?[{k:'data',i:'database',t:()=>tr('I tuoi dati','Your data'),v:()=>'',
    body:()=>`<div class="card"><h4>${tr('Backup','Backup')}</h4><p class="desc">${apiOn()?tr('I tuoi dati sono salvati sul tuo account e su questo telefono: cambiando telefono basta accedere. Il backup manuale resta come copia di sicurezza.','Your data is stored on your account and on this phone: to switch phone just sign in. Manual backup stays as a safety copy.'):tr('Tutto resta solo su questo telefono, dentro l\'app. Nessun account, nessun sito, nessuna connessione. Per cambiare telefono o fare una copia di sicurezza usa il backup.','Everything stays on this phone, inside the app. No account, no website, no connection. Use backup to switch phone or keep a safety copy.')}</p>
     <div class="actions"><button class="btn-ghost" data-a="exp">${ic('copy')}${tr('Copia backup','Copy backup')}</button><button class="btn-ghost" data-a="imp">${ic('paste')}${tr('Importa backup','Import backup')}</button></div>
     <div class="actions" style="margin-top:8px"><button class="btn-ghost" data-a="snaps">${ic('redo')}${tr('Copie automatiche (7 giorni)','Automatic copies (7 days)')}</button></div></div>
     <div class="card"><h4>${tr('Cancella tutto','Delete everything')}</h4><p class="desc">${tr('Elimina allenamenti, esercizi, serie, peso e storico da questo telefono.','Deletes workouts, exercises, sets, weight and history from this phone.')}</p><button class="btn-danger" data-a="wipe">${ic('trash')}${tr('Cancella tutti i dati','Delete all data')}</button></div>`}]:[])
  ];
  return secs;
};
const menuRow=x=>`<button class="menu-row" data-go="settings/${x.k}"><span class="menu-ic">${ic(x.i)}</span><span class="menu-t"><b>${x.t()}</b></span><span class="menu-v">${esc(x.v())}</span>${ic('chev','chev')}</button>`;
function settingsHome(){
  const P=S.profile||{},nm=((P.name||'')+' '+(P.surname||'')).trim();
  const det=[sexLbl()[P.sex],P.h?P.h+' cm':null,wLast()?fmt(wLast().w)+' kg':null].filter(Boolean).join(' · ')||'–';
  const all=SET_SECS(),grp=(title,keys)=>{const rows=all.filter(x=>keys.includes(x.k));return rows.length?`<p class="sect-h">${title}</p><div class="menu">${rows.map(menuRow).join('')}</div>`:''};
  return `<header class="page-head"><div class="ph-t"><h1>${tr('Impostazioni','Settings')}</h1></div></header>
  <div class="profile-card"><div class="avatar" aria-hidden="true">${esc((nm||'?').charAt(0).toUpperCase())}</div><div class="pc-t"><b>${esc(nm||'–')}</b><span>${esc(det)}</span></div><button class="ico" data-a="editprof" aria-label="${tr('Modifica profilo','Edit profile')}">${ic('edit')}</button></div>`
  +grp(tr('Generale','General'),['lang','plan','look'])+grp(tr('Allenamento','Training'),['train','home','groups','notif','week'])+grp(tr('Account e dati','Account and data'),['account','data']);
}
function settingsPage(k){
  const sec=SET_SECS().find(x=>x.k==k);if(!sec)return settingsHome();
  return `<header class="page-head"><div class="hd"><button class="ico" data-a="back" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${sec.t()}</h1></div></div></header>`+sec.body();
}
function viewSettings(){const sec=location.hash.slice(1).split('/')[1];return sec?settingsPage(sec):settingsHome()}
/* ---------- sheet: trascina in basso per chiudere ---------- */
(()=>{let D=null;
 document.addEventListener('pointerdown',ev=>{const h=ev.target.closest('.grab,.sheet-h');if(!h||ev.target.closest('button'))return;const sh=h.closest('.sheet');if(!sh)return;D={sh,y:ev.clientY,id:ev.pointerId,dy:0,on:false,t:Date.now()}});
 document.addEventListener('pointermove',ev=>{if(!D||ev.pointerId!=D.id)return;const dy=ev.clientY-D.y;
  if(!D.on){if(Math.abs(dy)<6)return;D.on=true;D.sh.style.animation='none';D.sh.style.transition='none';try{D.sh.setPointerCapture(ev.pointerId)}catch(e){}}
  D.dy=Math.max(0,dy);D.sh.style.transform='translate3d(0,'+D.dy+'px,0)';D.sh.parentNode.style.background='rgba(8,10,24,'+(.5*Math.max(0,1-D.dy/400))+')'});
 const end=ev=>{if(!D||ev.pointerId!=D.id)return;const {sh,dy,on,t}=D;D=null;if(!on)return;const m=sh.parentNode,fast=dy/Math.max(1,Date.now()-t)>.5;
  if(dy>110||(fast&&dy>40)){sh.style.transition='transform .2s ease-out';sh.style.transform='translate3d(0,100%,0)';closeSheet()}
  else{sh.style.transition='transform .25s var(--spring)';sh.style.transform='';m.style.background='';setTimeout(()=>{sh.style.transition=''},260)}};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
})();
/* ---------- routing ---------- */
const TABS=[['home','Oggi','home'],['progress','Progressi','chart'],['settings','Impostazioni','sliders']];
const tabs=()=>isStaff()?TABS.concat([['staff','Coach','users']]):TABS;
const TABEN={home:'Today',workouts:'Workouts',progress:'Progress',settings:'Settings'};
const tabLbl=(k,it)=>L()=='en'?(TABEN[k]||it):it;
function placeNavInd(){}
window.addEventListener('resize',()=>placeNavInd(true));
function route(){
  if(SRT.on){SRT.dirty=true;return}
  const raw=location.hash.slice(1)||'home',[p,id]=raw.split('/'),v=$('view'),keep=route.last==raw;
  if(!S||(!S.profile&&CTX.mode=='self'))return;if(!ctxGuard(raw))return;const sy=v.scrollTop||window.scrollY;
  const prev=route.last;if(p=='day'&&!/^day\//.test(prev||''))V.ov=0;route.sc=route.sc||{};if(!keep&&prev!=null)route.sc[prev]=sy;const back=!keep&&/^day\//.test(prev||'')&&!/^day\//.test(raw);
  let h;
  if(p=='day')h=viewDay(id);else if(p=='workouts')h=viewWorkouts();else if(p=='progress')h=viewProgress();else if(p=='settings')h=viewSettings();else if(p=='staff')h=viewStaff(raw.split('/'));else h=viewHome();
  v.innerHTML=h;route.last=raw;keepAwake(p=='day'&&S.ui.keep!==0);
  const tab=p=='day'?'home':(tabs().some(t=>t[0]==p)?p:'home');
  const nav=$('nav');
  if(!nav.querySelector('.nav-item')){
    nav.innerHTML='<div class="nav-brand">Training</div><div class="nav-items">'+tabs().map(t=>`<button class="nav-item ${t[0]==tab?'active':''}" data-tab="${t[0]}" aria-label="${tabLbl(t[0],t[1])}"${t[0]==tab?' aria-current="page"':''}>${ic(t[2])}<span>${tabLbl(t[0],t[1])}</span></button>`).join('')+'</div>';
  }else{
    nav.querySelectorAll('.nav-item').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  }
  document.body.classList.toggle('in-day',p=='day');v.classList.remove('focus');
  v.classList.remove('view-enter');if(!keep){void v.offsetWidth;v.classList.add('view-enter')}
  window.scrollTo(0,keep?sy:(back?(route.sc[raw]||0):0));
  if(p=='day'&&!keep)setTimeout(()=>{const c=document.querySelector('.ex.flow-cur');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center',behavior:'smooth'})},140);
}
function render(){const sy=window.scrollY;route();window.scrollTo(0,sy)}
try{history.scrollRestoration='manual'}catch(e){}
function goTab(t){const same=location.hash=='#'+t||(!location.hash&&t=='home');location.replace('#'+t);if(same)route()}
window.addEventListener('hashchange',route);

/* ---------- timer recupero ---------- */
let R=null,RI=null,RP=null;
const lastRest=()=>{try{return +localStorage.getItem('tr_lastrest')||DEF_REST}catch(e){return DEF_REST}};
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.25,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.6);o.start();o.stop(a.currentTime+.6)}catch(e){}}
let _RT;const RT=()=>{if(_RT!==undefined)return _RT;try{_RT=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?window.Capacitor.registerPlugin('RestTimer'):null}catch(e){_RT=null}return _RT};
function restSheet(eid,si){
  const v=lastRest();RP={e:eid,s:si};
  sheet(tr('Quanto vuoi recuperare?','How long do you want to rest?'),
   `<div class="presets">${[30,60,90,120,180,240,300].map(x=>`<button class="chip ${x==v?'on':''}" data-a="rpre" data-v="${x}">${fmtT(x)}</button>`).join('')}</div>
    <div class="rp-cust"><div class="fld"><small>${tr('Minuti','Minutes')}</small><input inputmode="numeric" id="rp-m" data-rp="1" value="${Math.floor(v/60)}"></div><b>:</b><div class="fld"><small>${tr('Secondi','Seconds')}</small><input inputmode="numeric" id="rp-s" data-rp="1" value="${v%60}"></div></div>
    <p class="desc" style="margin:12px 0 0">${tr('Se non avvii il timer il recupero conta 2:00. Se lo fermi prima, conta il tempo trascorso.','If you do not start the timer rest counts as 2:00. If you stop it early, elapsed time counts.')}</p>`,
   `<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="rpgo">${ic('timer')}${tr('Avvia','Start')}</button>`);
}
function startRest(eid,si,sec){
  if(R&&!R.done)finishRest(true);
  const {e}=findE(eid);if(!e)return;
  try{localStorage.setItem('tr_lastrest',sec)}catch(_){}
  const label=e.n+', '+tr('serie','set')+' '+(si+1),now=Date.now();
  R={start:now,end:now+sec*1000,sec,eid,si,label,short:tr('Serie','Set')+' '+(si+1)+' · '+e.n,done:false,sr:-1};clearInterval(RI);
  const el=$('rest');el.className='rest';
  el.innerHTML=`<svg class="rc" viewBox="0 0 44 44" aria-hidden="true"><circle class="rc-bg" cx="22" cy="22" r="19"/><circle class="rc-fg" id="r-c" cx="22" cy="22" r="19" stroke-dasharray="119.38" stroke-dashoffset="0" transform="rotate(-90 22 22)"/></svg><div class="t" role="timer"><b id="r-t"></b><span id="r-l"></span></div><span class="sr" id="r-sr" aria-live="polite"></span><button data-a="addrest" id="r-add" aria-label="${tr('Aggiungi 15 secondi','Add 15 seconds')}">+15s</button><button data-a="skiprest" id="r-btn">${tr('Salta','Skip')}</button>`;
  nativeStart(label,sec,R.end);
  RI=setInterval(restTick,250);restTick();hap(12);
}
let _ch=false;
async function nativeStart(label,sec,end){
  const c=window.__cap,LN=c&&c.LocalNotifications;if(!LN||(S&&S.ui.restAlert===0))return;
  try{const p=await LN.requestPermissions();if(p.display!='granted')return;
    if(!_ch){_ch=true;try{await LN.createChannel({id:'rest_end',name:tr('Recupero finito','Rest over'),description:tr('Avviso a fine recupero','Alert when rest ends'),importance:5,visibility:1,vibration:true})}catch(e){}}
    await LN.cancel({notifications:[{id:1}]});
    await LN.schedule({notifications:[{id:1,channelId:'rest_end',title:tr('Recupero finito','Rest over'),body:label+tr(', tocca alla prossima serie',', time for the next set'),schedule:{at:new Date(end),allowWhileIdle:true}}]});
    const rt=RT();if(rt)rt.start({endAt:end,title:tr('Recupero in corso','Rest in progress'),text:label}).catch(()=>{});
  }catch(e){}
}
function nativeStop(){const LN=window.__cap&&window.__cap.LocalNotifications;if(LN)LN.cancel({notifications:[{id:1}]}).catch(()=>{});const rt=RT();if(rt)rt.stop().catch(()=>{})}
function recordRest(eid,si,sec){
  const {e,d}=findE(eid);if(!e||!e.s[si])return;
  const v=Math.max(1,Math.round(sec));e.s[si].c[6]=v;
  const t=$('rt_'+eid+'_'+si);if(t){t.classList.add('on');const m=t.querySelector('em');if(m)m.textContent=clock(v)}
  setBadge(e,si);refreshDay(d,e);save();return v;
}
function finishRest(early){
  if(!R)return 0;const el=Math.round((Date.now()-R.start)/1000);
  return recordRest(R.eid,R.si,early?Math.min(R.sec,Math.max(1,el)):R.sec);
}
function stopRest(){clearInterval(RI);R=null;nativeStop();$('rest').classList.add('hidden')}
function restTick(){
  if(!R)return;const el=$('rest'),t=$('r-t');if(!t)return;
  const ms=R.end-Date.now(),left=Math.max(0,Math.ceil(ms/1000)),c=$('r-c');
  if(c&&!R.done)c.style.strokeDashoffset=String(119.38*(1-Math.min(1,Math.max(0,ms/(R.sec*1000)))));
  if(left==0&&!R.done){R.done=true;R.doneAt=Date.now();finishRest(false);beep();hap([250,120,250]);el.classList.remove('low');el.classList.add('done');t.textContent=tr('Via!','Go!');$('r-l').textContent=tr('Prossima serie','Next set');if(c)c.style.strokeDashoffset='0';$('r-add').hidden=true;$('r-btn').textContent='Ok';$('r-sr').textContent=tr('Recupero finito','Rest over')}
  if(R.done){if(Date.now()-R.doneAt>4000)stopRest();return}
  el.classList.toggle('low',left<=5);
  if([30,10,5].includes(left)&&R.sr!==left){R.sr=left;$('r-sr').textContent=left+' '+tr('secondi','seconds')}
  t.textContent=clock(left);$('r-l').textContent=R.short;
}

/* ---------- costanza, record, calcolatore ---------- */
function recRow(x){
  const p=x.p,hs=p.h.slice(-12),mx=Math.max(...hs.map(q=>q.e),1);
  const bars=hs.map((q,i)=>{const hg=Math.max(4,Math.round(38*q.e/mx));return `<rect x="${i*13}" y="${40-hg}" width="9" height="${hg}" rx="3" fill="${col(x.e.g)}" opacity="${i==hs.length-1?1:.45}"><title>${fmtD(q.d)}: ${Math.round(toU(q.e))} ${uL()}</title></rect>`}).join('');
  return `<div class="card rec"><div class="rec-h">${exIcon(x.e.g)}<div class="t"><b>${esc(x.e.n)}</b><span>${esc(x.d.n)} · ${fmtD(p.d)}</span></div><div class="rec-b">${prBadge(prTxt(p.e))}</div></div>
  <div class="stats" style="margin:12px 0 0"><div class="stat"><b>${fmt(Math.round(toU(p.e)*10)/10)}<small> ${uL()}</small></b><span>${tr('Massimale teorico (Epley)','Estimated max (Epley)')}</span></div><div class="stat"><b>${fmt(rU(p.w))}<small> ${uL()}</small></b><span>${tr('Miglior serie','Best set')}: ${fmt(p.r)} rep</span></div></div>
  ${hs.length>1?`<svg class="recbars" viewBox="0 0 ${hs.length*13-4} 40" preserveAspectRatio="xMinYMax meet" role="img" aria-label="${tr('Progressione del record','Record progression')}">${bars}</svg>`:''}${recWhy(x)}</div>`;
}
function recordsHtml(){
  const rows=S.days.flatMap(d=>d.e.map(e=>({e,d,p:S.pr[e.id]}))).filter(x=>x.p);
  const si=streakInfo();
  let h=`<div class="card streak-explain"><div class="streak-explain-top"><span class="streak-explain-flame" aria-hidden="true">${ic('flame')}</span><div><b>${si.cur} ${tr('settimane consecutive','weeks in a row')}</b><p>${tr('È la stessa streak indicata dalla fiammella in Home. Una settimana conta quando completi almeno l\'80% della scheda.','This is the same streak shown by the flame on Home. A week counts when you complete at least 80% of your plan.')}</p></div></div></div>
  <div class="card"><h4>${tr('Calendario costanza','Consistency calendar')}</h4><p class="desc">${tr('Le ultime 52 settimane: ogni quadratino è una settimana, la più recente in basso a destra.','The last 52 weeks: each square is a week, the most recent at the bottom right.')}</p>${weekHeat(52,13)}
  <div class="stats" style="margin:12px 0 0"><div class="stat"><b>${si.cur}</b><span>${tr('Settimane di fila','Weeks in a row')}</span></div><div class="stat"><b>${si.best}</b><span>${tr('Record di fila','Best streak')}</span></div><div class="stat"><b>${si.valid}</b><span>${tr('Settimane valide','Valid weeks')}</span></div></div>${streakWhy()}</div>
  <div class="bar"><h2>${tr('I miei record','My records')}</h2></div>`;
  if(!rows.length)return h+`<div class="empty"><div class="ico">${ic('trophy')}</div><p>${tr('Registra rep e peso: quando superi il tuo massimale teorico compare il badge record.','Log reps and weight: when you beat your estimated max the record badge appears.')}</p></div>`;
  rows.sort((a,b)=>a.p.d<b.p.d?1:-1);
  return h+rows.map(recRow).join('');
}
let CQ=null,CQB=20;
function platesFor(total,bar){
  const U=uL(),pl=S.ui.plates[U].slice().sort((a,b)=>b-a);let side=(total-bar)/2;
  if(!(total>=bar))return null;const out=[];
  for(const p of pl){while(side+1e-9>=p){out.push(p);side-=p}}
  return{out,rest:Math.round(side*2*100)/100,bar};
}
function calcSheet(eid,mode){
  const {e}=findE(eid);if(!e)return;CQ=eid;CQB=barKg(e)!=null?Math.round(toU(barKg(e))*100)/100:S.ui.bar[uL()];
  const done=e.s.filter(x=>has(x.c)),src=done.length?done.reduce((a,b)=>e1(b.c[1],b.c[0])>e1(a.c[1],a.c[0])?b:a).c:((e.s.find(x=>has(x.p))||{}).p||null);
  const w0=src?rU(src[1]):'',r0=src?src[0]:'';
  const foot=`<span class="grow"></span><button class="btn-gold" data-a="closesheet">${tr('Chiudi','Close')}</button>`;
  if(mode=='plates')
    sheet(tr('Dischi','Plates')+' · '+esc(e.n),
     `<p class="desc" style="margin-top:0">${tr('Scrivi il peso totale che vuoi caricare, bilanciere compreso: ti dice quanti dischi mettere su ogni lato.','Enter the total weight you want to load, bar included: it tells you how many plates to put on each side.')}<br>${tr('Bilanciere','Bar')}: <b style="color:var(--ink)">${fmt(CQB)} ${uL()}</b>${barKg(e)!=null?` (${esc(eqLabel(e))})`:''}</p><div class="fg"><label for="cq-t">${tr('Peso totale da caricare','Total weight to load')} (${uL()})</label><input type="text" inputmode="decimal" id="cq-t" data-calc="1" value="${esc(w0)}" autocomplete="off"></div><div id="cq-plates"></div>`,foot);
  else
    sheet(tr('Massimale','Max')+' · '+esc(e.n),
     `<p class="desc" style="margin-top:0">${tr('Scrivi quante rep fai e con che peso: la stima usa la formula di Epley. La barra sotto confronta la stima con il tuo record; le percentuali sono i carichi di lavoro possibili.','Enter how many reps you do and with what weight: the estimate uses the Epley formula. The bar below compares the estimate with your record; the percentages are possible working loads.')}</p><div class="g2" style="margin-top:16px"><div class="fg"><label for="cq-r">${tr('Rep','Reps')}</label><input type="text" inputmode="decimal" id="cq-r" data-calc="1" value="${esc(r0)}" autocomplete="off"></div><div class="fg"><label for="cq-w">${tr('Peso della serie','Set weight')} (${uL()})</label><input type="text" inputmode="decimal" id="cq-w" data-calc="1" value="${esc(w0)}" autocomplete="off"></div></div><div id="cq-max"></div>`,foot);
  calcRender();
}
function calcRender(){
  const pe=$('cq-plates'),me=$('cq-max');if(!pe&&!me)return;
  const t=$('cq-t')?num($('cq-t').value):null,r=$('cq-r')?num($('cq-r').value):null,w=$('cq-w')?num($('cq-w').value):null,U=uL(),r1=v=>fmt(Math.round(v*100)/100);
  if(pe){
    if(!(t>0))pe.innerHTML='';
    else{
      const res=platesFor(t,CQB);
      if(!res)pe.innerHTML=`<p class="desc">${tr('Meno del peso del bilanciere','Below the bar weight')} (${fmt(CQB)} ${U}).</p>`;
      else{
        const maxP=Math.max(...S.ui.plates[U]);let Lx='',Rx='',xo=0;
        res.out.forEach(p=>{const hg=Math.round(22+46*p/maxP),wd=p>=maxP/2?10:7;Lx+=`<rect x="${96-xo-wd}" y="${40-hg/2}" width="${wd}" height="${hg}" rx="2"/>`;Rx+=`<rect x="${204+xo}" y="${40-hg/2}" width="${wd}" height="${hg}" rx="2"/>`;xo+=wd+2});
        pe.innerHTML=`<svg class="barsvg" viewBox="0 0 300 80" role="img" aria-label="${tr('Bilanciere con i dischi','Barbell with plates')}"><rect x="6" y="37" width="288" height="6" rx="3" class="bs-bar"/><rect x="96" y="30" width="8" height="20" rx="2" class="bs-bar"/><rect x="196" y="30" width="8" height="20" rx="2" class="bs-bar"/><g class="bs-pl">${Lx}${Rx}</g></svg>
        <p class="desc" style="margin:0"><b style="color:var(--ink)">${tr('Totale','Total')} ${r1(t)} ${U}</b> = ${tr('bilanciere','bar')} ${fmt(CQB)} ${U} + ${res.out.length?res.out.map(r1).join(' + '):'0'} ${U} ${tr('per lato','per side')}${res.rest>0?`<br>${tr('Attenzione: con i dischi che hai non torna esatto, mancherebbero','Note: with your plates it cannot be exact, missing')} ${r1(res.rest)} ${U}`:''}</p>`;
      }
    }
  }
  if(me){
    if(!(w>0&&r>0))me.innerHTML='';
    else{
      const m=e1(w,r),rec=S.pr[CQ]?toU(S.pr[CQ].e):0,top=Math.max(m,rec)||m,pw=Math.round(100*m/top);
      me.innerHTML=`<div class="max"><div class="max-n"><b>${fmt(Math.round(m*10)/10)}</b> ${U}<span>${tr('Massimale teorico (Epley)','Estimated max (Epley)')}</span></div>
       <svg class="gauge" viewBox="0 0 300 26" role="img" aria-label="${tr('Massimale rispetto al record','Max compared with record')}: ${pw}%"><rect x="0" y="9" width="300" height="8" rx="4" class="gb-bg"/><rect x="0" y="9" width="${3*pw}" height="8" rx="4" class="gb-fg"/></svg>
       <p class="desc" style="margin:0 0 8px">${rec?tr('Record','Record')+' '+fmt(Math.round(rec*10)/10)+' '+U+' · ':''}${pw}% ${tr('del massimo tra record e stima','of the highest of record and estimate')}</p>
       <div class="max-t">${[95,90,85,80,70,60].map(q=>`<span>${q}% · ${fmt(Math.round(m*q/10)/10)}</span>`).join('')}</div></div>`;
    }
  }
}

/* ---------- onboarding ---------- */
let OB={};
const obT=(it,en)=>OB.lang=='en'?en:it;
function startOnb(keep,user){
  OB={step:user?2:0,lang:lsLang(),name:(S.profile&&S.profile.name)||'',surname:'',country:'',sex:'m',age:'',h:'',w:'',mode:S.mode||'progress',seed:true,keep,acct:!!user};
  if(user){OB.name=user.first_name;OB.surname=user.last_name;OB.country=user.country;OB.sex=user.sex;OB.age=String(user.age);OB.h=String(user.height);OB.w=String(user.weight)}
  $('onb').classList.remove('hidden');renderOnb();
}
function renderOnb(){
  const st=OB.step,last=OB.keep?2:3,o=(a,k,cur,t,d)=>`<button class="opt ${cur==k?'on':''}" data-a="${a}" data-k="${k}"><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`;
  let b='';
  if(st==0)b=`<div class="onb-ico">${ic('dumb')}</div><h1>Training</h1><p class="onb-p">Scegli la lingua · Choose your language</p><div class="opts">${o('ob_lang','it',OB.lang,'Italiano')}${o('ob_lang','en',OB.lang,'English')}</div>`;
  else if(st==1)b=`<h1>${obT('Parlaci di te','Tell us about you')}</h1><p class="onb-p">${obT('Servono per salutarti e seguire il tuo peso. Restano solo sul telefono.','Used to greet you and track your weight. They stay on your phone.')}</p>
    <div class="fg"><label>${obT('Come ti chiami?','What is your name?')}</label><input type="text" data-ob="name" maxlength="30" value="${esc(OB.name)}" autocomplete="off"></div>
    <div class="fg"><span class="lbl">${obT('Sesso','Sex')}</span><div class="seg full">${[['m',obT('Uomo','Male')],['f',obT('Donna','Female')],['o',obT('Altro','Other')]].map(([k,l])=>`<button data-a="ob_sex" data-k="${k}" class="${OB.sex==k?'on':''}">${l}</button>`).join('')}</div></div>
    <div class="g3"><div class="fg"><label>${obT('Età','Age')}</label><input type="text" inputmode="numeric" data-ob="age" maxlength="3" value="${esc(OB.age)}" placeholder="30" autocomplete="off"></div><div class="fg"><label>${obT('Altezza (cm)','Height (cm)')}</label><input type="text" inputmode="decimal" data-ob="h" value="${esc(OB.h)}" placeholder="175" autocomplete="off"></div><div class="fg"><label>${obT('Peso (kg)','Weight (kg)')}</label><input type="text" inputmode="decimal" data-ob="w" value="${esc(OB.w)}" placeholder="70" autocomplete="off"></div></div>`;
  else if(st==2)b=`<h1>${obT('Che scheda vuoi?','Which plan do you want?')}</h1><p class="onb-p">${obT('Potrai cambiarla quando vuoi dalle Impostazioni.','You can change it any time in Settings.')}</p><div class="opts v">${o('ob_mode','progress',OB.mode,obT('Progresso','Progress'),obT('Serie costanti, ripetizioni che cambiano di settimana in settimana. Ti confronti con la volta scorsa.','Fixed sets, reps change week to week. You compare with last time.'))}${o('ob_mode','maintain',OB.mode,obT('Mantenimento','Maintenance'),obT('Serie e ripetizioni sempre uguali. Conta la costanza e mantenere i carichi.','Sets and reps always the same. Consistency and keeping your loads is what counts.'))}</div>`;
  else b=`<h1>${obT('Da dove partiamo?','Where do we start?')}</h1><p class="onb-p">${obT('Puoi usare un allenamento di esempio per capire come funziona, oppure partire da zero.','You can use a sample workout to see how it works, or start from scratch.')}</p><div class="opts v">${o('ob_seed','1',OB.seed?'1':'0',obT('Usa l\'esempio','Use the sample'))}${o('ob_seed','0',OB.seed?'1':'0',obT('Parto da zero','Start from scratch'))}</div>`;
  const f0=OB.acct?2:0,dots=Array.from({length:last+1-f0},(_,i)=>`<i class="${i+f0==st?'on':''}"></i>`).join('');
  $('onb').innerHTML=`<div class="onb-in"><div class="onb-dots">${dots}</div><div class="onb-body">${b}</div><div class="sheet-f">${st>f0?`<button class="btn-ghost" data-a="ob_back">${obT('Indietro','Back')}</button>`:''}<span class="grow"></span><button class="btn-gold" data-a="ob_next">${st==last?obT('Inizia','Start'):obT('Avanti','Next')}</button></div></div>`;
}
function obNext(){
  const last=OB.keep?2:3;
  if(OB.step==1){const h=num(OB.h),w=num(OB.w),ag=num(OB.age);
    if(!OB.name.trim()){toast(obT('Scrivi il tuo nome','Enter your name'));return}
    if(!ag||ag<10||ag>100){toast(obT('Età non valida (10-100 anni)','Invalid age (10-100 years)'));return}
    if(!h||h<100||h>250){toast(obT('Altezza non valida (100-250 cm)','Invalid height (100-250 cm)'));return}
    if(!w||w<30||w>300){toast(obT('Peso non valido (30-300 kg)','Invalid weight (30-300 kg)'));return}}
  if(OB.step<last){OB.step++;renderOnb();return}
  obFinish();
}
function obFinish(){
  const w=num(OB.w),h=num(OB.h);
  if(!OB.keep)S=OB.seed?seedState(OB.mode):norm({g:GR,days:[],hist:[],roll:lastSun()});
  S.lang=OB.lang;S.mode=OB.mode;S.profile={name:OB.name.trim(),surname:OB.surname||'',sex:OB.sex,age:Math.round(num(OB.age))||null,h,w,country:OB.country||''};
  if(!S.wlog.length)S.wlog=[{d:dkey(),w}];
  if(S.mode=='maintain')fillTargets();
  try{localStorage.setItem('tr_lang',S.lang)}catch(e){}
  document.documentElement.lang=S.lang;applyFs();
  flush();$('onb').classList.add('hidden');$('nav').innerHTML='';syncReminder();location.hash='home';route();
  toast(tr('Benvenuto, ','Welcome, ')+S.profile.name+'!');
}
const FONTS={sans:"system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',sans-serif",serif:"Georgia,'Times New Roman',Cambria,serif",mono:"ui-monospace,'SF Mono',Menlo,Consolas,'Roboto Mono',monospace"},DENS={compact:.8,normal:1,comfy:1.2};
function applyUi(){if(!S)return;const r=document.documentElement,u=S.ui;r.style.setProperty('--font',FONTS.sans);r.removeAttribute('data-motion')}
function applyFs(){const v=$('view');if(v&&S)v.style.zoom=S.ui.fs==1?'':S.ui.fs;applyUi()}
const MAINT_ID=8801;
const weekendNow=()=>{const d=new Date().getDay();return d==0||d==6};
function weekCloseCard(){
  if(CTX.mode!='self'||!S.days.length)return '';
  const we=weekendNow();
  return `<div class="card wkc ${we?'now':''}"><div class="wkc-row">${ic('flag')}<div class="wkc-t"><b>${tr('Fine settimana','End of the week')}</b><span>${tr('Da fare <b>solo a fine settimana</b>, a tutti gli allenamenti finiti.','To do <b>only at the end of the week</b>, once all workouts are done.')}</span></div><button class="${we?'btn-gold':'btn-ghost'} sm" data-a="${isM()?'maintclose':'rollnow'}">${tr('Chiudi','Close')}</button></div></div>`}
const weekWarn=()=>weekendNow()?'':`<p class="desc" style="margin:10px 0 0;color:var(--bad);font-weight:700">${tr('Attenzione: oggi non è fine settimana. Chiudila solo se hai davvero finito.','Careful: today is not the weekend. Close it only if you are really done.')}</p>`;
const maintBanner=()=>{if(!isM()||!S.days.length||!S.ui.hs.banner)return false;const n=new Date(),h=n.getHours();return n.getDay()===0&&h>=14&&h<20&&S.mc!==dkey()};
async function syncReminder(){
  const LN=window.__cap&&window.__cap.LocalNotifications;if(!LN||!S||CTX.mode!='self')return;
  try{await LN.cancel({notifications:[{id:2},{id:MAINT_ID}]})}catch(e){}
  try{
    if(S.mode!='maintain'||!S.ui.maint)return;
    const p=await LN.requestPermissions();if(p.display!='granted')return;
    const rt=RT();
    if(rt&&rt.ensureChannel){try{await rt.ensureChannel({id:'weekly_maintenance',name:tr('Termina la settimana','End of the week'),description:tr('Promemoria della domenica pomeriggio (scheda Mantenimento)','Sunday afternoon reminder (Maintenance plan)')})}catch(e){}}
    const [hh,mm]=S.ui.mh.split(':').map(Number);
    await LN.schedule({notifications:[{id:MAINT_ID,title:tr('Termina la settimana','End the week'),body:tr('Chiudi la settimana di Mantenimento: controlla carichi e costanza.','Close your Maintenance week: check loads and consistency.'),channelId:'weekly_maintenance',schedule:{on:{weekday:1,hour:hh,minute:mm},allowWhileIdle:true}}]})
  }catch(e){}
}
async function notifInit(){const LN=window.__cap&&window.__cap.LocalNotifications;if(!LN)return;try{const p=await LN.checkPermissions();if(p.display=='prompt'||p.display=='prompt-with-rationale')await LN.requestPermissions()}catch(e){}}
let _ka=false;
function keepAwake(on){const K=window.__cap&&window.__cap.KeepAwake;if(!K||on===_ka)return;_ka=on;try{(on?K.keepAwake():K.allowSleep()).catch(()=>{})}catch(e){}}
async function autoSnapshot(){
  const c=window.__cap,F=c&&c.Filesystem,D=c&&c.Directory;if(!F||!D||!S||CTX.mode!='self')return;
  try{
    const nm='snap-'+dkey()+'.json';let have=false;
    try{await F.stat({path:'snapshots/'+nm,directory:D.Data});have=true}catch(e){}
    if(!have)await F.writeFile({path:'snapshots/'+nm,data:JSON.stringify(S),directory:D.Data,encoding:'utf8',recursive:true});
    const names=(await snapNames()).slice().reverse();
    for(const n of names.slice(0,Math.max(0,names.length-7)))await F.deleteFile({path:'snapshots/'+n,directory:D.Data});
  }catch(e){}
}
async function snapNames(){const c=window.__cap,F=c&&c.Filesystem,D=c&&c.Directory;if(!F||!D)return[];
  try{const l=await F.readdir({path:'snapshots',directory:D.Data});return l.files.map(f=>f.name||f).filter(n=>/^snap-\d{4}-\d\d-\d\d\.json$/.test(n)).sort().reverse()}catch(e){return[]}}
function deloadHint(){if(!S.days.length)return '';const l=actLast();if(!l)return '';const g=dayDiff(dkey(),l);if(g<14)return '';if(S.ui.dl&&dayDiff(dkey(),S.ui.dl)<7)return '';
  return tr(`Sono passati ${g} giorni dall'ultimo allenamento: prova una settimana di scarico, circa il 40% di volume in meno (meno serie o carichi più leggeri). È solo un consiglio.`,`It has been ${g} days since your last workout: try a deload week with about 40% less volume (fewer sets or lighter loads). Just a suggestion.`)}

function profSheet(){
  PF={sex:(S.profile&&S.profile.sex)||'m'};const P=S.profile||{},lw=wLast();
  sheet(tr('Il tuo profilo','Your profile'),`<div class="g2"><div class="fg"><label for="pf-n">${tr('Nome','Name')}</label><input type="text" id="pf-n" maxlength="60" value="${esc(P.name||'')}" autocomplete="off"></div><div class="fg"><label for="pf-s">${tr('Cognome','Last name')}</label><input type="text" id="pf-s" maxlength="60" value="${esc(P.surname||'')}" autocomplete="off"></div></div>
   <div class="fg"><label for="pf-c">${tr('Paese','Country')}</label><select id="pf-c">${countryOpts(P.country||guessCountry())}</select></div>
   <div class="fg"><span class="lbl">${tr('Sesso','Sex')}</span><div class="seg full" id="pf-sex">${[['m',tr('Uomo','Male')],['f',tr('Donna','Female')],['o',tr('Altro','Other')]].map(([k,l])=>`<button data-a="pfsex" data-k="${k}" class="${PF.sex==k?'on':''}">${l}</button>`).join('')}</div></div>
   <div class="g3"><div class="fg"><label for="pf-a">${tr('Età','Age')}</label><input type="text" inputmode="numeric" id="pf-a" maxlength="3" value="${P.age||''}" autocomplete="off"></div><div class="fg"><label for="pf-h">${tr('Altezza (cm)','Height (cm)')}</label><input type="text" inputmode="decimal" id="pf-h" value="${P.h||''}" autocomplete="off"></div><div class="fg"><label for="pf-w">${tr('Peso (kg)','Weight (kg)')}</label><input type="text" inputmode="decimal" id="pf-w" value="${lw?esc(fmt(lw.w)):''}" autocomplete="off"></div></div>`,
   `<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="pfsave">${tr('Salva','Save')}</button>`);
}
let PF={};
function weightSheet(){
  const td=wToday(),lw=wLast();
  sheet(tr('Il tuo peso di oggi','Your weight today'),`<div class="fg"><label for="ws-in">kg</label><input type="text" inputmode="decimal" id="ws-in" placeholder="${lw?esc(fmt(lw.w)):'70'}" value="${td?esc(fmt(td.w)):''}" autocomplete="off"></div>`,
   `<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="wsave">${ic('check')}${tr('Salva','Save')}</button>`);
  setTimeout(()=>{const i=$('ws-in');if(i)i.focus()},150);
}
/* ======================= ACCOUNT, SINCRONIZZAZIONE, COACH, ADMIN ======================= */
const apiOn=()=>!!(window.TRAINING_API&&/^https?:\/\//.test(window.TRAINING_API));
const API=()=>window.TRAINING_API.replace(/\/?$/,'/');
let AUTH=null,TOKEN=null,META={uid:null,rev:{plan:0,log:0,settings:0},sent:{}},SYNC={state:'idle'},syncing=false,syncT=null,ENT=false;
const AUTHK='tr_auth',METAK='tr_meta';
const hs=str=>{let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)+'.'+str.length};
const COUNTRIES='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
const countryName=c=>{try{return new Intl.DisplayNames([L()=='en'?'en':'it'],{type:'region'}).of(c)||c}catch(e){return c}};
const guessCountry=()=>{const m=(navigator.language||'').match(/[-_]([A-Za-z]{2})$/);const c=m?m[1].toUpperCase():'IT';return COUNTRIES.includes(c)?c:'IT'};
const countryOpts=sel=>COUNTRIES.map(c=>[c,countryName(c)]).sort((a,b)=>a[1].localeCompare(b[1],L()=='en'?'en':'it')).map(([c,n])=>`<option value="${c}" ${c==sel?'selected':''}>${esc(n)}</option>`).join('');
const NAME_RE=/^[\p{L}][\p{L}\p{M} '’.\-]{0,59}$/u;
const curTheme=()=>{try{return localStorage.getItem('tr_theme')||'auto'}catch(e){return 'auto'}};
const profShape=p=>p?{name:p.name||'',surname:p.surname||'',sex:p.sex||'o',age:p.age||null,h:p.h||null,w:p.w||null,country:p.country||''}:null;
const profFromUser=u=>({name:u.first_name,surname:u.last_name,sex:u.sex,age:u.age,h:u.height,w:u.weight,country:u.country});

/* ---------- persistenza di sessione e di stato della sincronizzazione ---------- */
function persist(k,v){try{localStorage.setItem(k,v)}catch(e){}pset(k,v)}
const saveAuth=()=>persist(AUTHK,AUTH?JSON.stringify(AUTH):'');
const saveMeta=()=>persist(METAK,JSON.stringify(META));
async function loadAuth(){
  const rd=async k=>{let r=await pget(k);if(r==null){try{r=localStorage.getItem(k)}catch(e){}}return r};
  try{const j=JSON.parse(await rd(AUTHK));if(j&&/^[a-f0-9]{64}$/.test(j.token)&&j.user&&j.user.id){AUTH=j;TOKEN=j.token}}catch(e){}
  try{const m=JSON.parse(await rd(METAK));if(m&&m.rev&&m.sent)META=m}catch(e){}
}
async function wipeLocal(all){
  for(const k of [KEY,KEYB,'trn1']){try{localStorage.removeItem(k)}catch(e){}pset(k,'')}
  if(all){const c=window.__cap,F=c&&c.Filesystem;if(F)try{await F.rmdir({path:'snapshots',directory:c.Directory.Data,recursive:true})}catch(e){}}
}

/* ---------- chiamate al server ---------- */
async function api(path,body,opt={}){
  const h={};if(body!==undefined)h['Content-Type']='application/json';
  if(TOKEN&&!opt.noAuth)h.Authorization='Bearer '+TOKEN;
  let res,j;
  try{res=await fetch(API()+path,{method:body===undefined?'GET':'POST',headers:h,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'})}catch(e){return{ok:false,error:'network',status:0}}
  try{j=await res.json()}catch(e){j=null}
  if(!j||typeof j!='object')j={ok:false,error:'bad_response'};
  j.status=res.status;
  if(res.status==401&&TOKEN&&!opt.noAuth)onUnauthorized();
  return j;
}
function errMsg(r){
  const k=r&&r.error||'',m={
   network:['Non riesco a collegarmi al server. Controlla la connessione internet e riprova: i tuoi dati restano al sicuro sul telefono.','I cannot reach the server. Check your internet connection and try again: your data stays safe on the phone.'],
   bad_response:['Il server ha risposto in modo strano. Riprova tra poco; se continua, controlla l\'indirizzo in config.js.','The server replied in an odd way. Try again shortly; if it keeps happening, check the address in config.js.'],
   bad_credentials:['Email o password non corrette. Controlla di averle scritte giuste, oppure usa «Password dimenticata?».','Wrong email or password. Check you typed them correctly, or use “Forgot password?”.'],
   email_taken:['Questa email è già registrata. Accedi con quella, oppure usa «Password dimenticata?» se non ricordi la password.','This email is already registered. Sign in with it, or use “Forgot password?” if you do not remember the password.'],
   weak_password:['La password è troppo debole: servono almeno 8 caratteri, con almeno una lettera e un numero.','That password is too weak: use at least 8 characters, with a letter and a number.'],
   too_many_requests:['Hai fatto troppi tentativi ravvicinati. Aspetta qualche minuto e riprova.','Too many attempts in a short time. Wait a few minutes and try again.'],
   code_invalid:['Il codice non è corretto. Ricontrollalo (lo trovi in Impostazioni > Il tuo coach, sul telefono del cliente) e riprova.','That code is not correct. Check it again (it is in Settings > Your coach, on the client\'s phone) and retry.'],
   unauthorized:['La sessione è scaduta per sicurezza. Accedi di nuovo: i tuoi dati non si perdono.','Your session expired for security. Sign in again: your data is not lost.'],
   forbidden:['Questa azione non è permessa con il tuo account. Se pensi sia un errore, esci e rientra.','This action is not allowed with your account. If you think it is a mistake, sign out and back in.'],
   too_large:['Ci sono troppi dati da inviare in una volta. Accorcia le note o i nomi molto lunghi e riprova.','There is too much data to send at once. Shorten very long notes or names and try again.'],
   https_required:['Il server accetta solo connessioni sicure (https). Controlla l\'indirizzo in config.js.','The server only accepts secure connections (https). Check the address in config.js.'],
   origin_not_allowed:['Il server non riconosce questa app. Controlla l\'indirizzo in config.js o chiedi a chi gestisce il server.','The server does not recognise this app. Check the address in config.js or ask whoever runs the server.'],
   email_not_verified:['Prima devi confermare l\'email: apri il link che ti abbiamo mandato (guarda anche nello spam) e poi riprova.','Please confirm your email first: open the link we sent you (check spam too), then try again.'],
   server_error:['Il server ha avuto un problema, non è colpa tua. Riprova tra qualche minuto: i dati sul telefono sono al sicuro.','The server had a problem, it is not your fault. Try again in a few minutes: the data on your phone is safe.'],
   invalid_email:['L\'email non sembra corretta: controlla la @ e il dominio (per esempio nome@gmail.com).','That email does not look right: check the @ and the domain (for example name@gmail.com).'],
   invalid_country:['Scegli il Paese dalla lista.','Pick the country from the list.'],
   not_found:['Non trovo quello che cerchi: forse è stato eliminato. Torna indietro e riprova.','I cannot find what you are looking for: it may have been deleted. Go back and try again.'],
   bad_json:['La richiesta non è arrivata completa. Riprova; se succede ancora, aggiorna l\'app.','The request did not arrive complete. Try again; if it happens again, update the app.'],
   bad_request:['La richiesta non è arrivata completa. Riprova; se succede ancora, aggiorna l\'app.','The request did not arrive complete. Try again; if it happens again, update the app.'],
   json_required:['La richiesta non è arrivata completa. Riprova; se succede ancora, aggiorna l\'app.','The request did not arrive complete. Try again; if it happens again, update the app.'],
   method_not_allowed:['La richiesta non è arrivata completa. Riprova; se succede ancora, aggiorna l\'app.','The request did not arrive complete. Try again; if it happens again, update the app.']};
  if(m[k])return tr(m[k][0],m[k][1]);
  if(k.startsWith('invalid_'))return tr('Qualche dato non è valido. Ricontrolla i campi che hai compilato e riprova.','Some data is not valid. Check the fields you filled in and try again.');
  return tr('Non è andata a buon fine e non so dirti il motivo preciso. Riprova tra poco; se succede ancora, chiudi e riapri l\'app.','That did not work and I cannot tell exactly why. Try again shortly; if it keeps happening, close and reopen the app.')+(k?' ('+tr('codice','code')+': '+k+')':'');
}

/* ---------- stato dell'app <-> sezioni del server ---------- */
function splitState(s){
  const plan={mode:s.mode,g:s.g,days:s.days.map(d=>({id:d.id,n:d.n,color:d.color,e:d.e.map(e=>({id:e.id,n:e.n,g:e.g,gs:exG(e),eq:e.eq||'',bw:e.bw||null,note:e.note,tr:e.tr,...(e.ss?{ss:e.ss}:{}),s:e.s.map(t=>t.p)}))}))};
  const c={};s.days.forEach(d=>d.e.forEach(e=>{if(e.s.some(t=>t.c.some(x=>x!=null)))c[e.id]=e.s.map(t=>t.c)}));
  const log={v:3,c,hist:s.hist,pr:s.pr,act:s.act,wlog:s.wlog,roll:s.roll,last:s.last,mc:s.mc,cw:s.cw};
  const settings={v:1,lang:s.lang,ui:s.ui,gc:s.gc,accent:s.accent||curAccent(),theme:s.theme||curTheme()};
  const p=s.profile,profile=p?{first_name:p.name,last_name:p.surname||'',sex:p.sex,age:p.age,height:p.h,weight:p.w,country:p.country||''}:null;
  return{plan,log,settings,profile};
}
function combine(sec,user){
  const pl=sec.plan||{},lg=sec.log||{},st=sec.settings||{},c=lg.c||{};
  return{v:3,g:pl.g,mode:pl.mode,
    days:(pl.days||[]).map(d=>({id:d.id,n:d.n,color:d.color,e:(d.e||[]).map(e=>({id:e.id,n:e.n,g:e.g,gs:e.gs,eq:e.eq,bw:e.bw,note:e.note,tr:e.tr,ss:e.ss,s:(e.s||[]).map((p,i)=>({p,c:(c[e.id]&&c[e.id][i])||null}))}))})),
    hist:lg.hist,pr:lg.pr,act:lg.act,wlog:lg.wlog,roll:lg.roll,last:lg.last,mc:lg.mc,cw:lg.cw,
    lang:st.lang,ui:st.ui,gc:st.gc,accent:st.accent,theme:st.theme,profile:user?profFromUser(user):null};
}
const sentOf=x=>({plan:hs(JSON.stringify(x.plan)),log:hs(JSON.stringify(x.log)),settings:hs(JSON.stringify(x.settings)),profile:validProf(x.profile)?hs(JSON.stringify(x.profile)):''});
const validProf=p=>!!(p&&NAME_RE.test(p.first_name||'')&&NAME_RE.test(p.last_name||'')&&COUNTRIES.includes(p.country)&&p.age>=10&&p.age<=100&&p.height>=100&&p.height<=250&&p.weight>=30&&p.weight<=300&&['m','f','o'].includes(p.sex));
function localWrite(){let j='',ok=true;try{j=JSON.stringify(S);localStorage.setItem(KEYB,localStorage.getItem(KEY)||j);localStorage.setItem(KEY,j)}catch(e){ok=!!Pref()}pset(KEY,j);pset(KEYB,j);return ok}
function applyUiFromS(){
  document.documentElement.lang=S.lang;try{localStorage.setItem('tr_lang',S.lang)}catch(e){}
  if(S.theme){try{localStorage.setItem('tr_theme',S.theme)}catch(e){}const r=document.documentElement;if(S.theme=='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',S.theme)}
  if(S.accent){try{localStorage.setItem('tr_accent',S.accent)}catch(e){}}
  applyAccent(S.accent||curAccent());applyFs();$('nav').innerHTML='';
}

/* ---------- sincronizzazione dei propri dati ---------- */
const saveTime=()=>SV.t?new Date(SV.t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'}):'';
const acctOn=()=>apiOn()&&!!AUTH&&CTX.mode=='self';
const savedKind=()=>SV.st=='fail'?'bad':SV.st=='saving'?'busy':(acctOn()&&(SYNC.state=='error'||SYNC.state=='offline'))?'warn':'ok';
const syncChipHtml=()=>{
  if(SV.st=='fail')return ic('flag')+tr('Non salvato · tocca qui','Not saved · tap here');
  if(SV.st=='saving')return '<i class="spin"></i>'+tr('Salvo…','Saving…');
  const tm=saveTime(),t=tm?' · '+tm:'';
  if(!acctOn())return ic('check')+tr('Salvato sul telefono','Saved on phone')+t;
  const m={ok:tr('Salvato e sincronizzato','Saved and synced')+t,pending:tr('Salvato · sincronizzo…','Saved · syncing…'),offline:tr('Salvato sul telefono · offline','Saved on phone · offline'),error:tr('Salvato sul telefono · sync da riprovare','Saved on phone · sync to retry')};
  return ic('check')+(m[SYNC.state]||m.pending);
};
const savedChip=()=>`<div class="saved ${savedKind()}" id="saved" data-a="savedinfo" role="button" tabindex="0" aria-live="polite">${syncChipHtml()}</div>`;
function paintSaved(){const b=$('saved');if(!b)return;b.innerHTML=syncChipHtml();const k=savedKind();['ok','busy','warn','bad'].forEach(x=>b.classList.toggle(x,x==k))}
function setSyncUi(st){SYNC.state=st;paintSaved()}
function schedSync(delay){if(!apiOn()||!AUTH||CTX.mode!='self')return;clearTimeout(syncT);syncT=setTimeout(doSync,delay==null?2500:delay);if(SYNC.state!='offline')setSyncUi('pending')}
const isDirty=()=>{if(!S||!S.profile)return false;const h=sentOf(splitState(S));return['plan','log','settings','profile'].some(k=>h[k]!==(META.sent[k]||''))};
/* Conflitto su log/impostazioni: due dispositivi hanno scritto sulla stessa versione. Invece di sovrascrivere uno dei due, unisco i dati.
   Regole: elenchi (storico, peso) = unione; contatori = massimo; per il resto vince il dispositivo che sta scrivendo (locale). */
function mergeSec(k,srv,loc){
  srv=srv&&typeof srv=='object'?srv:{};loc=loc&&typeof loc=='object'?loc:{};
  if(k=='settings')return{...srv,...loc};
  const o={...srv,...loc},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
  o.c={...obj(srv.c),...obj(loc.c)};
  const un=(a,b,key)=>{const m=new Map();[...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])].forEach(x=>{if(x&&typeof x=='object')m.set(key(x),x)});return[...m.values()]};
  o.hist=un(srv.hist,loc.hist,x=>x.d).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map((x,i)=>({...x,n:i+1}));
  o.wlog=un(srv.wlog,loc.wlog,x=>x.d).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  const mx=(a,b,f)=>{const r={...obj(a)};for(const i in obj(b))r[i]=i in r?f(r[i],b[i]):b[i];return r};
  o.act=mx(srv.act,loc.act,(a,b)=>Math.max(+a||0,+b||0));
  o.cw=mx(srv.cw,loc.cw,(a,b)=>(+(b&&b.c)||0)>=(+(a&&a.c)||0)?b:a);
  o.pr=mx(srv.pr,loc.pr,(a,b)=>{const t=q=>{const h=q&&q.h&&q.h.at(-1);return h&&+h.t||0};return t(b)>=t(a)?b:a});
  if(srv.roll!=null&&loc.roll!=null)o.roll=Math.max(+srv.roll||0,+loc.roll||0);
  return o}
function adoptMerged(k,m){
  const x=splitState(S);x[k]=m;
  const j=combine({plan:x.plan,log:x.log,settings:x.settings},null);j.profile=S.profile;
  S=norm(j);emap=null;repairAllPR();applyUiFromS();localWrite();
  if(!document.querySelector('input:focus,textarea:focus')&&!document.querySelector('#sheet-root .modal'))route();
  toast(tr('Dati uniti con quelli di un altro dispositivo','Merged with data from another device'))}
function adoptPlan(q,x){
  const j=combine({plan:q.data,log:x.log,settings:x.settings},null);j.profile=S.profile;
  S=norm(j);emap=null;META.rev.plan=q.rev;META.sent.plan=sentOf(splitState(S)).plan;
  repairAllPR();localWrite();
  toast(noteCoach(q)?tr('Scheda aggiornata dal tuo coach','Plan updated by your coach'):tr('Scheda aggiornata dal server','Plan updated from the server'));render();
}
/* se l'ultima modifica alla scheda l'ha fatta qualcun altro (il coach) lo ricordo finche' l'utente non chiude l'avviso */
function noteCoach(q){if(q&&q.by&&AUTH&&q.by!==AUTH.user.id){META.coachNote=q.rev;saveMeta();return true}return false}
async function doSync(){
  if(!apiOn()||!AUTH||CTX.mode!='self'||!S||!S.profile||syncing||ENT)return;
  syncing=true;
  try{
    const x=splitState(S),h=sentOf(x),body={};
    ['plan','log','settings'].forEach(k=>{if(h[k]!==(META.sent[k]||''))body[k]={base_rev:META.rev[k],data:x[k]}});
    if(Object.keys(body).length){
      const r=await api('sync.php',body);
      if(!r.ok){setSyncUi(r.error=='network'?'offline':'error');return}
      const retry={};
      for(const k of ['plan','log','settings']){const q=r[k];if(!q)continue;
        if(!q.conflict){META.rev[k]=q.rev;META.sent[k]=h[k]}
        else if(k=='plan'){if(q.data!=null)adoptPlan(q,x)}          // se il coach ha cambiato la scheda vince il server
        else{const m=q.data!=null?mergeSec(k,q.data,x[k]):x[k];if(q.data!=null)adoptMerged(k,m);retry[k]={base_rev:q.rev,data:m}}}
      if(Object.keys(retry).length){const r2=await api('sync.php',retry);
        if(r2.ok)for(const k in retry){const q=r2[k];if(!q)continue;
          if(!q.conflict){META.rev[k]=q.rev;META.sent[k]=sentOf(splitState(S))[k]}
          else META.rev[k]=q.rev}}                       // altro conflitto: resta da inviare e al prossimo giro si unisce di nuovo, senza sovrascrivere
      saveMeta();
    }
    if(validProf(x.profile)&&h.profile!==(META.sent.profile||'')){
      const r=await api('sync.php',{profile:x.profile});
      if(r.ok){META.sent.profile=h.profile;saveMeta()}else if(r.error=='network'){setSyncUi('offline');return}
    }
    setSyncUi('ok');
  }finally{syncing=false}
}
async function pullSync(){
  if(!apiOn()||!AUTH||CTX.mode!='self'||ENT||syncing||!S)return;
  const r=await api('sync.php');if(!r.ok){setSyncUi(r.error=='network'?'offline':'error');return}
  AUTH.user=r.user;saveAuth();
  const x=splitState(S),h=sentOf(x),pick={},ch=[],merged=new Set();
  for(const k of ['plan','log','settings']){const q=r[k];if(q.rev===META.rev[k])continue;
    const dirty=h[k]!==(META.sent[k]||'');
    if(q.data!=null&&(!dirty||k=='plan')){pick[k]=q.data;ch.push(k)}
    else if(q.data!=null){pick[k]=mergeSec(k,q.data,x[k]);merged.add(k);ch.push(k)}
    else META.rev[k]=q.rev}
  const pu=profFromUser(r.user);let prof=S.profile;
  if(h.profile===(META.sent.profile||'')&&JSON.stringify(pu)!==JSON.stringify(profShape(S.profile))){prof=pu;ch.push('profile')}
  if(ch.length){
    const j=combine({plan:pick.plan||x.plan,log:pick.log||x.log,settings:pick.settings||x.settings},null);j.profile=prof;
    S=norm(j);emap=null;
    ch.forEach(k=>{if(k!='profile')META.rev[k]=r[k].rev});
    const nx=sentOf(splitState(S));['plan','log','settings'].forEach(k=>{if(pick[k]&&!merged.has(k))META.sent[k]=nx[k]});if(ch.includes('profile'))META.sent.profile=nx.profile;
    repairAllPR();applyUiFromS();localWrite();
    if(!document.querySelector('input:focus,textarea:focus')&&!document.querySelector('#sheet-root .modal'))route();
    if(pick.plan)toast(noteCoach(r.plan)?tr('Scheda aggiornata dal tuo coach','Plan updated by your coach'):tr('Scheda aggiornata dal server','Plan updated from the server'));
  }
  saveMeta();setSyncUi('ok');schedSync(400);
}
function onUnauthorized(){
  if(!AUTH)return;const em=AUTH.user.email;
  if(CTX.mode!='self')exitCtx(true);
  AUTH=null;TOKEN=null;saveAuth();showAuth('login',{email:em,err:tr('Sessione scaduta: accedi di nuovo.','Session expired: sign in again.')});
}
async function onAuthed(token,user){
  TOKEN=token;AUTH={token,user};saveAuth();$('nav').innerHTML='';
  if(META.uid!=null&&META.uid!=user.id){await wipeLocal(true);S=null;META={uid:null,rev:{plan:0,log:0,settings:0},sent:{}}}
  return initialPull();
}
function adoptAll(r){
  S=norm(combine({plan:r.plan.data,log:r.log.data,settings:r.settings.data},r.user));emap=null;
  const nx=sentOf(splitState(S));META={uid:r.user.id,rev:{plan:r.plan.rev,log:r.log.rev,settings:r.settings.rev},sent:nx};
  repairAllPR();applyUiFromS();localWrite();saveMeta();$('auth').classList.add('hidden');$('onb').classList.add('hidden');
  location.hash='home';route();tick();syncReminder();setSyncUi('ok');
}
async function initialPull(){
  const r=await api('sync.php');
  if(!r.ok)return r;
  AUTH.user=r.user;saveAuth();
  META.rev={plan:r.plan.rev,log:r.log.rev,settings:r.settings.rev};
  if(r.plan.data==null){                 // account ancora vuoto
    const legacy=S&&S.days&&S.days.length&&META.uid==null?S:null;
    META.uid=r.user.id;META.sent={};saveMeta();
    $('auth').classList.add('hidden');
    if(legacy){                          // dati gia' presenti sul telefono (versioni senza account): li porto nell'account
      S=legacy;S.profile=profFromUser(r.user);S.lang=S.lang||lsLang();if(!S.wlog.length)S.wlog=[{d:dkey(),w:r.user.weight}];
      flush();applyUiFromS();location.hash='home';route();syncReminder();return r}
    S=norm({g:GR,days:[],hist:[],roll:lastSun(),lang:lsLang()});S.profile=profFromUser(r.user);
    startOnb(false,r.user);return r}
  adoptAll(r);return r;
}
async function doLogout(){
  if(CTX.mode!='self')exitCtx(true);
  if(isDirty())await doSync();
  await api('logout.php',{});
  AUTH=null;TOKEN=null;saveAuth();await wipeLocal(true);
  META={uid:null,rev:{plan:0,log:0,settings:0},sent:{}};saveMeta();S=null;$('nav').innerHTML='';closeSheet();
  showAuth('login');
}

/* ---------- contesto coach: si lavora sull'account di un altro, salvando sul server ---------- */
const dayHash=id=>CTX.mode=='coach'?'staff/c/'+CTX.id+'/'+id:'day/'+id;
function ctxGuard(raw){
  const c=raw.match(/^staff\/c\/(\d+)/);
  if(CTX.mode=='coach'&&(!c||+c[1]!=CTX.id))exitCtx();
  if(c&&CTX.mode!='coach'){enterCtx('coach',+c[1]);return false}
  return true;
}
async function enterCtx(kind,id){
  if(ENT||!AUTH)return;
  if(CTX.mode!='self')exitCtx(true);
  ENT=true;$('view').innerHTML=`<div class="empty"><p>${tr('Carico…','Loading…')}</p></div>`;
  const own=S,lang=S.lang,r=await api('coach_plan.php?client='+id);
  ENT=false;
  if(!r.ok){toast(errMsg(r));location.replace('#staff');return}
  const ns=norm(combine({plan:r.data,log:null,settings:null},null));
  ns.roll=lastSun();ns.profile=null;
  CTX={mode:'coach',id,own,lang,label:r.label,user:null,rev:{plan:r.rev,log:0,settings:0},sent:sentOf(splitState(ns)),state:'ok'};
  S=ns;emap=null;route();
}
function exitCtx(silent){
  if(CTX.mode=='self')return;
  const dirty=sentOf(splitState(S)),c=CTX;
  if(['plan','log','settings','profile'].some(k=>dirty[k]!==(c.sent[k]||'')))ctxPush();   // invio finale (usa il contesto attuale)
  clearTimeout(c.t);S=c.own;CTX={mode:'self'};emap=null;
  if(!silent){$('nav').innerHTML='';applyFs();applyAccent(S.accent||curAccent())}
}
function ctxUi(st){if(CTX.mode=='self')return;CTX.state=st;const b=$('ctx-state');if(b)b.textContent=st=='ok'?tr('Salvato','Saved'):st=='pending'?tr('Salvo…','Saving…'):tr('Non salvato: controlla la connessione, riprovo da solo','Not saved: check your connection, I will retry')}
async function ctxPush(){
  const me=CTX;if(me.mode=='self')return;
  if(me.pushing){me.again=true;return}
  me.pushing=true;
  try{
    const x=splitState(S),h=sentOf(x);
    if(me.mode=='coach'){
      if(h.plan===(me.sent.plan||''))return;
      const r=await api('coach_plan.php',{client:me.id,base_rev:me.rev.plan,data:x.plan});
      if(!r.ok){if(CTX===me)ctxUi('error');return}
      if(!r.conflict){me.rev.plan=r.rev;me.sent.plan=h.plan;if(CTX===me)ctxUi('ok')}
      else if(CTX===me){me.rev.plan=r.rev;S=norm(combine({plan:r.data},null));S.roll=lastSun();S.profile=null;emap=null;me.sent.plan=sentOf(splitState(S)).plan;toast(tr('La scheda era stata modificata altrove: ho caricato l\'ultima versione','The plan was changed elsewhere: latest version loaded'));render()}
    }
  }finally{me.pushing=false;if(me.again){me.again=false;setTimeout(ctxPush,300)}}
}

/* ---------- schermata di accesso / registrazione ---------- */
let AU={},DL=null;
const at=(it,en)=>lsLang()=='en'?en:it;
let LG=null;
function showLangGate(mode,o){
  LG={mode,o};$('auth').classList.remove('hidden');$('onb').classList.add('hidden');
  $('auth').innerHTML=`<div class="onb-in"><div class="onb-body"><div class="onb-ico">${ic('dumb')}</div><h1>Scegli la lingua<br><span style="opacity:.7">Choose your language</span></h1><p class="onb-p">Potrai cambiarla dalle Impostazioni.<br>You can change it later in Settings.</p></div><div class="sheet-f" style="flex-direction:column;align-items:stretch"><button class="btn-gold" data-a="au_pick_lang" data-k="it">Italiano</button><button class="btn-gold" data-a="au_pick_lang" data-k="en">English</button></div></div>`;
}
function showAuth(mode,o={}){
  if(!langChosen()&&!AUTH)return showLangGate(mode,o);
  if(mode=='login'&&DL){o=Object.assign({email:DL.e||'',info:DL.k=='reset'?at('Password cambiata. Accedi con la nuova password.','Password changed. Sign in with your new password.'):at('Email confermata! Accedi per entrare.','Email confirmed! Sign in to enter.')},o);DL=null}
  AU=Object.assign({mode,email:'',password:'',pw2:'',first:'',last:'',sex:'m',age:'',h:'',w:'',country:guessCountry(),ok:false,busy:false,err:'',info:'',coolUntil:0},o);
  $('auth').classList.remove('hidden');$('onb').classList.add('hidden');renderAuth();
}
function renderAuth(){
  if(AU.mode=='pending')return renderPending();
  if(AU.mode=='forgot')return renderForgot();
  if(AU.mode=='forgot_sent')return renderForgotSent();
  const A=AU,reg=A.mode=='reg',fld=(k,l,type,extra='')=>`<div class="fg"><label>${l}</label><input type="${type}" data-au="${k}" value="${esc(A[k])}" autocomplete="${k=='password'||k=='pw2'?(reg?'new-password':'current-password'):k=='email'?'email':'off'}" ${extra}></div>`;
  let b=`<div class="onb-ico">${ic('dumb')}</div><h1>${reg?at('Crea il tuo account','Create your account'):at('Accedi','Sign in')}</h1><p class="onb-p">${reg?at('Il tuo account salva allenamenti e progressi: non li perdi se cambi telefono o reinstalli l\'app.','Your account keeps workouts and progress: you will not lose them if you change phone or reinstall the app.'):at('Accedi per ritrovare i tuoi allenamenti e i tuoi progressi.','Sign in to get your workouts and progress back.')}</p>`;
  b+=fld('email',at('Email','Email'),'email','inputmode="email" autocapitalize="off" spellcheck="false"');
  b+=fld('password','Password','password');
  if(!reg)b+=`<div style="margin:-6px 0 14px"><button class="btn-ghost" style="height:36px;font-size:13px" data-a="au_forgot">${at('Password dimenticata?','Forgot password?')}</button></div>`;
  if(reg){
    b+=fld('pw2',at('Ripeti la password','Repeat password'),'password')+`<p class="desc" style="margin:-6px 0 14px">${at('Almeno 8 caratteri, con una lettera e un numero.','At least 8 characters, with a letter and a number.')}</p>`;
    b+=`<div class="g2">${fld('first',at('Nome','First name'),'text','maxlength="60"')}${fld('last',at('Cognome','Last name'),'text','maxlength="60"')}</div>`;
    b+=`<div class="fg"><span class="lbl">${at('Sesso','Sex')}</span><div class="seg full">${[['m',at('Uomo','Male')],['f',at('Donna','Female')],['o',at('Altro','Other')]].map(([k,l])=>`<button data-a="au_sex" data-k="${k}" class="${A.sex==k?'on':''}">${l}</button>`).join('')}</div></div>`;
    b+=`<div class="g3">${fld('age',at('Età','Age'),'text','inputmode="numeric" maxlength="3" placeholder="30"')}${fld('h',at('Altezza (cm)','Height (cm)'),'text','inputmode="decimal" placeholder="175"')}${fld('w',at('Peso (kg)','Weight (kg)'),'text','inputmode="decimal" placeholder="70"')}</div>`;
    b+=`<div class="fg"><label>${at('Paese di provenienza','Country')}</label><select data-au="country">${countryOpts(A.country)}</select></div>`;
    b+=`<label class="chk"><input type="checkbox" data-au="ok" ${A.ok?'checked':''}><span>${at('Acconsento al salvataggio dei miei dati (account, scheda, progressi) sul server della palestra. Il mio coach potrà modificare solo allenamenti, esercizi, serie e tipo di scheda: non vedrà i miei dati personali.','I agree to my data (account, plan, progress) being stored on the gym server. My coach can only edit workouts, exercises, sets and plan type: they will not see my personal data.')}</span></label>`;
  }
  b+=authMsgs(A);
  $('auth').innerHTML=`<div class="onb-in"><div class="onb-body">${b}</div><div class="sheet-f" style="flex-direction:column;align-items:stretch"><button class="btn-gold" data-a="${reg?'au_reg':'au_login'}" ${A.busy?'disabled':''}>${A.busy?'…':reg?at('Crea account','Create account'):at('Accedi','Sign in')}</button><button class="btn-ghost" data-a="${reg?'au_to_login':'au_to_reg'}">${reg?at('Ho già un account','I already have an account'):at('Non ho un account: registrati','No account yet: sign up')}</button></div></div>`;
}
async function authSubmit(reg){
  const A=AU,em=A.email.trim().toLowerCase(),fail=m=>{A.err=m;A.busy=false;renderAuth()};
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return fail(at('Email non valida.','Invalid email.'));
  if(!A.password)return fail(at('Scrivi la password.','Enter your password.'));
  let body={email:em,password:A.password};
  if(reg){
    if(A.password.length<8||!/\p{L}/u.test(A.password)||!/\d/.test(A.password))return fail(errMsg({error:'weak_password'}));
    if(A.password!==A.pw2)return fail(at('Le due password non coincidono.','Passwords do not match.'));
    const h=num(A.h),w=num(A.w),ag=num(A.age);
    if(!NAME_RE.test(A.first.trim())||!NAME_RE.test(A.last.trim()))return fail(at('Scrivi nome e cognome (solo lettere).','Enter first and last name (letters only).'));
    if(!ag||ag<10||ag>100||ag!=Math.round(ag))return fail(at('Età non valida (10-100 anni).','Invalid age (10-100 years).'));
    if(!h||h<100||h>250)return fail(at('Altezza non valida (100-250 cm).','Invalid height (100-250 cm).'));
    if(!w||w<30||w>300)return fail(at('Peso non valido (30-300 kg).','Invalid weight (30-300 kg).'));
    if(!A.ok)return fail(at('Per registrarti devi accettare il salvataggio dei dati.','You must accept data storage to sign up.'));
    body=Object.assign(body,{lang:lsLang(),first_name:A.first.trim(),last_name:A.last.trim(),sex:A.sex,age:ag,height:h,weight:w,country:A.country});
  }
  A.busy=true;A.err='';renderAuth();
  const r=await api(reg?'register.php':'login.php',body,{noAuth:true});
  if(!r.ok){
    if(!reg&&r.error=='email_not_verified')return showAuth('pending',{email:em,password:A.password});
    return fail(errMsg(r));
  }
  if(reg||r.pending){
    const bad=r.mail_sent===false;
    return showAuth('pending',{email:em,password:A.password,coolUntil:bad?0:Date.now()+60000,err:bad?at('Non siamo riusciti a inviare l\'email. Tocca "Invia di nuovo".','We could not send the email. Tap "Send again".'):''});
  }
  A.password='';A.pw2='';
  const r2=await onAuthed(r.token,r.user);
  if(r2&&!r2.ok){AU.busy=false;AU.err=errMsg(r2);renderAuth()}
}


/* ---------- conferma email, password dimenticata ---------- */
const authMsgs=A=>`<p class="auth-err" role="alert">${esc(A.err)}</p>${A.info?`<p class="desc" style="color:var(--good);margin:-4px 0 14px">${esc(A.info)}</p>`:''}`;
const authShell=(b,foot)=>{$('auth').innerHTML=`<div class="onb-in"><div class="onb-body">${b}</div><div class="sheet-f" style="flex-direction:column;align-items:stretch">${foot}</div></div>`};
function mailProv(em){
  const d=(String(em).split('@')[1]||'').toLowerCase();
  if(/^(gmail|googlemail)\.com$/.test(d))return{n:'Gmail',u:'https://mail.google.com/',s:at('Spam (e Promozioni)','Spam (and Promotions)')};
  if(/^(libero\.it|iol\.it|inwind\.it|blu\.it|giallo\.it)$/.test(d))return{n:'Libero',u:'https://mail.libero.it/',s:'Spam'};
  if(/^(outlook|hotmail|live|msn)\.[a-z.]+$/.test(d))return{n:'Outlook',u:'https://outlook.live.com/mail/',s:at('Posta indesiderata','Junk email')};
  if(/^yahoo\./.test(d))return{n:'Yahoo',u:'https://mail.yahoo.com/',s:'Spam'};
  if(/^(icloud|me|mac)\.com$/.test(d))return{n:'iCloud Mail',u:'https://www.icloud.com/mail',s:at('Posta indesiderata','Junk')};
  return null;
}
const mailBtn=p=>p?`<a class="btn-gold" href="${p.u}" target="_blank" rel="noopener" style="text-decoration:none">${at('Apri '+p.n,'Open '+p.n)}</a>`:'';
const coolLeft=()=>Math.max(0,Math.ceil(((AU.coolUntil||0)-Date.now())/1000));
function cdTick(){if(AU.mode!='pending'&&AU.mode!='forgot_sent')return;renderAuth();if(coolLeft()>0)setTimeout(cdTick,1000)}
const stepList=a=>`<ol class="auth-steps">${a.map((t,i)=>`<li><i>${i+1}</i><span>${t}</span></li>`).join('')}</ol>`;
function renderPending(){
  const A=AU,p=mailProv(A.email),left=coolLeft();
  const spam=p?at(`Non la trovi? Guarda nella cartella <b>${p.s}</b>.`,`Cannot find it? Look in the <b>${p.s}</b> folder.`):at('Non la trovi? Guarda nella cartella <b>Spam</b> o Posta indesiderata.','Cannot find it? Look in the <b>Spam</b> or Junk folder.');
  const b=`<div class="onb-ico">${ic('shield')}</div><h1>${at('Registrazione non ancora finita','Sign-up not finished yet')}</h1>
   <p class="onb-p">${at(`Ti abbiamo scritto a <b>${esc(A.email)}</b>. Finché non confermi l'email non puoi entrare nell'app.`,`We emailed <b>${esc(A.email)}</b>. You cannot enter the app until you confirm your email.`)}</p>
   ${stepList([p?at(`Apri la tua casella <b>${p.n}</b>`,`Open your <b>${p.n}</b> inbox`):at('Apri la tua casella di posta','Open your mailbox'),at('Tocca il pulsante <b>Conferma il mio account</b> nell\'email','Tap the <b>Confirm my account</b> button in the email'),at('Torna qui: entri in automatico','Come back here: you are signed in automatically')])}
   <div class="auth-note">${spam}</div>${authMsgs(A)}`;
  authShell(b,`${mailBtn(p)}<button class="${p?'btn-ghost btn-out':'btn-gold'}" data-a="au_check" ${A.busy?'disabled':''}>${A.busy?'…':ic('check')+at('Ho confermato','I have confirmed')}</button>
   <div class="auth-help"><small>${at('Qualcosa non va?','Something wrong?')}</small>
    <button class="lnk" data-a="au_resend" ${A.busy||left>0?'disabled':''}>${left>0?at('Rinvia tra '+left+'s','Resend in '+left+'s'):at('Rinvia l\'email','Resend email')}</button>
    <button class="lnk" data-a="au_to_reg_mail">${at('Email sbagliata','Wrong email')}</button>
    <button class="lnk" data-a="au_to_login">${at('Torna all\'accesso','Back to sign in')}</button></div>`);
}
function renderForgot(){
  const A=AU;
  const b=`<div class="onb-ico">${ic('key')}</div><h1>${at('Password dimenticata','Forgot password')}</h1>
   <p class="onb-p">${at('Scrivi l\'email del tuo account: ti mandiamo un link per scegliere una nuova password.','Enter your account email: we will send you a link to choose a new password.')}</p>
   <div class="fg"><label>Email</label><input type="email" data-au="email" value="${esc(A.email)}" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false"></div>${authMsgs(A)}`;
  authShell(b,`<button class="btn-gold" data-a="au_forgot_go" ${A.busy?'disabled':''}>${A.busy?'…':at('Invia il link','Send the link')}</button><button class="btn-ghost" data-a="au_to_login">${at('Torna all\'accesso','Back to sign in')}</button>`);
}
function renderForgotSent(){
  const A=AU,p=mailProv(A.email),left=coolLeft();
  const spam=p?at(`Non la trovi? Guarda nella cartella <b>${p.s}</b>.`,`Cannot find it? Look in the <b>${p.s}</b> folder.`):at('Non la trovi? Guarda nella cartella <b>Spam</b> o Posta indesiderata.','Cannot find it? Look in the <b>Spam</b> or Junk folder.');
  const b=`<div class="onb-ico">${ic('key')}</div><h1>${at('Controlla la tua email','Check your email')}</h1>
   <p class="onb-p">${at(`Se <b>${esc(A.email)}</b> è registrata, ti abbiamo mandato un'email per scegliere una nuova password. Il link vale 60 minuti.`,`If <b>${esc(A.email)}</b> is registered, we emailed you a way to choose a new password. The link is valid for 60 minutes.`)}</p>
   ${stepList([p?at(`Apri la tua casella <b>${p.n}</b>`,`Open your <b>${p.n}</b> inbox`):at('Apri la tua casella di posta','Open your mailbox'),at('Tocca <b>Scegli una nuova password</b> e salvala','Tap <b>Choose a new password</b> and save it'),at('Torna qui e accedi con la nuova password','Come back here and sign in with the new password')])}
   <div class="auth-note">${spam}</div>${authMsgs(A)}`;
  authShell(b,`${mailBtn(p)}<button class="${p?'btn-ghost btn-out':'btn-gold'}" data-a="au_back_login">${ic('check')}${at('Ho cambiato la password: accedi','Password changed: sign in')}</button>
   <div class="auth-help"><small>${at('Qualcosa non va?','Something wrong?')}</small>
    <button class="lnk" data-a="au_forgot_resend" ${A.busy||left>0?'disabled':''}>${left>0?at('Rinvia tra '+left+'s','Resend in '+left+'s'):at('Rinvia l\'email','Resend email')}</button>
    <button class="lnk" data-a="au_forgot">${at('Email sbagliata','Wrong email')}</button></div>`);
}
async function authMailSend(path,okMsg){
  const A=AU;if(A.busy||coolLeft()>0)return;
  A.busy=true;A.err='';A.info='';renderAuth();
  const r=await api(path,{email:A.email.trim().toLowerCase(),lang:lsLang()},{noAuth:true});
  A.busy=false;
  if(!r.ok){A.err=errMsg(r);renderAuth();return}
  A.coolUntil=Date.now()+60000;A.info=okMsg;cdTick();
}
async function pendingTry(silent,fromLink){
  const A=AU;
  if(!A.password){showAuth('login',{email:A.email,info:fromLink?at('Email confermata! Accedi per entrare.','Email confirmed! Sign in to enter.'):''});return}
  if(A.busy)return;
  if(!silent){A.busy=true;A.err='';A.info='';renderAuth()}
  const r=await api('login.php',{email:A.email.trim().toLowerCase(),password:A.password},{noAuth:true});
  A.busy=false;
  if(r.ok&&r.token){A.password='';const r2=await onAuthed(r.token,r.user);if(r2&&!r2.ok){A.err=errMsg(r2);renderAuth()}return}
  if(silent&&!fromLink){return}
  A.err=r.error=='email_not_verified'?at('Non risulta ancora confermata: apri il link nell\'email e poi riprova.','Not confirmed yet: open the link in the email, then try again.'):errMsg(r);
  renderAuth();
}
async function forgotGo(){
  const A=AU,em=A.email.trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){A.err=at('Email non valida.','Invalid email.');renderAuth();return}
  A.busy=true;A.err='';renderAuth();
  const r=await api('forgot_password.php',{email:em,lang:lsLang()},{noAuth:true});
  if(!r.ok){A.busy=false;A.err=errMsg(r);renderAuth();return}
  showAuth('forgot_sent',{email:em,coolUntil:Date.now()+60000});cdTick();
}
/* il link nell'email apre l'app con training://verified?e=... oppure training://reset?e=... */
function deepLink(url){
  const m=/^training:\/\/(verified|reset)(?:\?(.*))?$/.exec(url||'');if(!m||AUTH)return;
  let e='';try{e=new URLSearchParams(m[2]||'').get('e')||''}catch(x){}
  if(m[1]=='verified'&&AU&&AU.mode=='pending'&&AU.password&&(!e||e==AU.email.trim().toLowerCase())){pendingTry(true,true);return}
  DL={k:m[1],e};
  const a=$('auth');if(a&&!a.classList.contains('hidden'))showAuth('login');
}
let _lastChk=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||AUTH||!AU||AU.mode!='pending'||!AU.password||AU.busy)return;
  if(Date.now()-_lastChk<3000)return;_lastChk=Date.now();pendingTry(true,false);
});

/* ---------- account: password, accesso coach, logout, eliminazione ---------- */
const roleLbl=r=>({user:tr('Cliente','Client'),coach:'Coach'}[r]||r);
function accountCard(){
  const u=AUTH.user;
  return `<div class="card"><h4>${tr('Account','Account')}</h4><p class="desc">${esc(u.email)} · <span class="rolebadge">${roleLbl(u.role)}</span></p>
   <div class="actions"><button class="btn-ghost" data-a="pwsheet">${ic('edit')}${tr('Cambia password','Change password')}</button></div>
   <div class="actions" style="margin-top:10px"><button class="btn-ghost" data-a="logout">${ic('logout')}${tr('Esci dall\'account','Sign out')}</button><button class="btn-danger" data-a="delacct">${ic('trash')}${tr('Elimina account','Delete account')}</button></div></div>`;
}
async function accSheet(){
  sheet(tr('Accesso del coach','Coach access'),`<p class="desc" style="margin-top:0">${tr('Dai questo codice al tuo coach: potrà costruire la tua scheda. Può modificare solo allenamenti, esercizi, serie e tipo di scheda; non vede i tuoi dati personali, i tuoi progressi né le tue impostazioni.','Give this code to your coach: they can build your plan. They can only edit workouts, exercises, sets and plan type; they cannot see your personal data, progress or settings.')}</p><div id="acc-body"><p class="desc">${tr('Carico…','Loading…')}</p></div>`,`<span class="grow"></span><button class="btn-gold" data-a="closesheet">${tr('Chiudi','Close')}</button>`);
  accLoad();
}
let ACC=null,ACCL=false;
const accMine=()=>ACC&&AUTH&&ACC.who==AUTH.user.email;
function coachCard(){
  if(!accMine()&&!ACCL){ACCL=true;setTimeout(()=>accLoad().finally(()=>{ACCL=false}),0)}
  return `<div class="card coachc" id="coach-card"><h4>${ic('users')}${tr('Il tuo coach','Your coach')}</h4>
   <p class="desc">${tr('Hai un coach che ti prepara la scheda? Collegarlo è semplice:','Do you have a coach who builds your plan? Linking them is simple:')}</p>
   <ol class="csteps"><li>${tr('Mostra o copia il tuo codice qui sotto e dallo al coach.','Show or copy your code below and give it to your coach.')}</li><li>${tr('Il coach lo inserisce nella sua app: da quel momento è collegato.','Your coach enters it in their app: from then on they are linked.')}</li><li>${tr('Può modificare solo la scheda (allenamenti, esercizi, serie). Non vede i tuoi progressi, il tuo peso né le tue impostazioni.','They can only edit the plan (workouts, exercises, sets). They cannot see your progress, weight or settings.')}</li></ol>
   <div id="acc-body">${accMine()?accHtml(ACC):`<p class="desc">${tr('Carico…','Loading…')}</p>`}</div></div>`}
function accHtml(r){
  const c=r.code,cs=r.coaches||[];
  return `<span class="lbl">${tr('Il tuo codice','Your code')}</span><div class="codebox"><b>${esc(c.slice(0,5)+'-'+c.slice(5))}</b><button class="btn-gold sm" data-a="acc_copy">${ic('copy')}${tr('Copia','Copy')}</button></div>
   <h4 style="margin:16px 0 6px">${tr('Coach collegati','Linked coaches')}</h4>${cs.length?cs.map(c=>`<div class="wkrow"><div class="t" style="flex:1;width:auto"><b>${esc(c.first_name+' '+c.last_name)}</b></div><button class="btn-danger sm" data-a="acc_unlink" data-id="${c.id}">${tr('Revoca','Revoke')}</button></div>`).join(''):`<p class="desc" style="margin:0">${tr('Nessun coach collegato.','No coach linked.')}</p>`}
   <p class="desc" style="margin:14px 0 8px">${tr('Il codice è finito a qualcuno sbagliato? Generane uno nuovo: quello vecchio smette di funzionare. I coach già collegati restano collegati.','Did the code reach the wrong person? Make a new one: the old one stops working. Linked coaches stay linked.')}</p>
   <button class="btn-ghost sm" data-a="acc_rotate">${ic('redo')}${tr('Nuovo codice','New code')}</button>`}
async function accLoad(body){
  const r=await api('access.php',body);const el=$('acc-body');if(r.ok&&AUTH)ACC={code:r.code,coaches:r.coaches,who:AUTH.user.email};if(!el)return;
  if(!r.ok){el.innerHTML=`<p class="desc">${esc(errMsg(r))}</p>`;return}
  if(r.ok){el.innerHTML=accHtml(r);return}
}
function pwSheet(){
  sheet(tr('Cambia password','Change password'),`<div class="fg"><label for="pw-o">${tr('Password attuale','Current password')}</label><input type="password" id="pw-o" autocomplete="current-password"></div><div class="fg"><label for="pw-n">${tr('Nuova password','New password')}</label><input type="password" id="pw-n" autocomplete="new-password"></div><p class="desc" style="margin:0" id="pw-e">${tr('Almeno 8 caratteri, con una lettera e un numero. Verrai scollegato dagli altri dispositivi.','At least 8 characters, with a letter and a number. You will be signed out of other devices.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="pwgo">${tr('Salva','Save')}</button>`);
}
const askPw=(title,desc,btn,act)=>sheet(title,`<p class="desc" style="margin-top:0">${desc}</p><div class="fg"><label for="ap-p">Password</label><input type="password" id="ap-p" autocomplete="current-password"></div><p class="desc" style="margin:0;color:var(--bad)" id="ap-e"></p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="${act}">${btn}</button>`);

/* ---------- area coach ---------- */
const ST2={clients:null,err:'',loadingC:false};
const isStaff=()=>!!(AUTH&&AUTH.user.role=='coach');
async function loadClients(){
  if(ST2.loadingC)return;ST2.loadingC=true;const r=await api('coach_clients.php');ST2.loadingC=false;
  if(r.ok){ST2.clients=r.clients;ST2.err=''}else{ST2.err=errMsg(r);ST2.clients=ST2.clients||[]}
  if(/^#staff$/.test(location.hash))render();
}
const staffHead=(title,sub,back)=>`<header class="page-head"><div class="hd">${back?`<button class="ico" data-go="${back}" aria-label="${tr('Indietro','Back')}">${ic('back')}</button>`:''}<div style="min-width:0"><h1>${esc(title)}</h1><p>${sub}</p></div></div></header>`;
function viewStaff(parts){
  if(!isStaff())return viewHome();
  if(parts[1]=='c'&&CTX.mode=='coach')return parts[3]?viewCoachDay(parts[3]):viewCoachClient();
  return viewStaffHub();
}
function viewStaffHub(){
  if(ST2.clients==null&&!ST2.loadingC)loadClients();
  const cl=ST2.clients;
  let h=staffHead('Coach',tr('I tuoi clienti e le loro schede','Your clients and their plans'));
  h+=`<div class="card"><h4>${tr('Collega un cliente','Link a client')}</h4><p class="desc">${tr('Il cliente trova il suo codice in Impostazioni › Account › Accesso del coach. Vedrai solo il nome che scegli tu qui sotto, non i suoi dati.','The client finds their code in Settings › Account › Coach access. You will only see the name you choose below, not their data.')}</p>
   <div class="fg"><label for="st-code">${tr('Codice cliente','Client code')}</label><input type="text" id="st-code" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" style="text-transform:uppercase;letter-spacing:.08em"></div>
   <div class="fg"><label for="st-alias">${tr('Come vuoi chiamarlo (solo per te)','What to call them (only for you)')}</label><input type="text" id="st-alias" maxlength="60" autocomplete="off"></div>
   <button class="btn-gold block" data-a="st_add">${ic('plus')}${tr('Collega cliente','Link client')}</button></div>`;
  if(ST2.err)h+=`<p class="desc">${esc(ST2.err)}</p>`;
  h+=`<div class="bar"><h2>${tr('Clienti','Clients')}</h2></div>`;
  if(cl==null)h+=`<p class="desc">${tr('Carico…','Loading…')}</p>`;
  else if(!cl.length)h+=`<div class="empty"><div class="ico">${ic('users')}</div><p>${tr('Nessun cliente collegato.','No clients linked.')}</p></div>`;
  else h+=`<div class="list">`+cl.map(c=>`<div class="row" style="--c:var(--accent)"><div class="row-main" data-go="staff/c/${c.id}"><b>${esc(c.label)}</b><span>${tr('Scheda aggiornata','Plan updated')}: ${c.plan_updated?fmtD(c.plan_updated.slice(0,10)):'–'}</span></div><button class="ico" data-a="st_rename" data-id="${c.id}" data-l="${esc(c.alias||'')}" aria-label="${tr('Rinomina','Rename')}">${ic('edit')}</button><button class="ico del" data-a="st_remove" data-id="${c.id}" aria-label="${tr('Scollega','Unlink')}">${ic('trash')}</button></div>`).join('')+`</div>`;
  return h;
}
const setSummary=(e,s,U)=>{const M=isM(),v=M?fixedVals(e,s):s.p;return `<span class="pv">${pvLine(v,0,U)}</span>${hasDrop(s.p)?`<span class="pv dr"><b>Drop</b><span>${pvLine(v,3,U)}</span></span>`:''}`};
function viewCoachClient(){
  const M=isM();
  let h=`<header class="page-head"><div class="hd"><button class="ico" data-go="staff" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(CTX.label)}</h1><p>${tr('Modifichi solo allenamenti, esercizi, serie e tipo di scheda','You only edit workouts, exercises, sets and plan type')}</p></div></div><div class="saved"><span id="ctx-state">${CTX.state=='ok'?tr('Salvato','Saved'):tr('Salvo…','Saving…')}</span></div></header>
  <div class="card"><h4>${tr('Tipo di scheda','Plan type')}</h4><p class="desc">${tr('Progresso: il cliente registra rep e peso e si confronta con la volta scorsa. Mantenimento: valori fissi, il cliente segna solo le serie fatte.','Progress: the client logs reps and weight and compares with last time. Maintenance: fixed values, the client only ticks done sets.')}</p><div class="seg full">${[['progress',tr('Progresso','Progress')],['maintain',tr('Mantenimento','Maintenance')]].map(([k,l])=>`<button data-a="coachmode" data-k="${k}" class="${S.mode==k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="bar"><h2>${tr('Allenamenti','Workouts')}</h2><button class="btn-gold sm" data-a="newday">${ic('plus')}${tr('Nuovo','New')}</button></div>`;
  if(!S.days.length)return h+`<div class="empty"><div class="ico">${ic('list')}</div><p>${tr('Nessun allenamento: creane uno con il pulsante «Nuovo».','No workouts: create one with the “New” button.')}</p></div>`;
  return h+`<div class="list">`+S.days.map(d=>`<div class="row" style="--c:${dayCol(d)}"><div class="row-main" data-go="staff/c/${CTX.id}/${d.id}"><b>${esc(d.n)}</b><span>${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')}, ${nSets(d)} ${tr('serie','sets')}</span></div><button class="ico" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button>${ic('chev','chev')}</div>`).join('')+`</div>`;
}
function viewCoachDay(did){
  const D=S.days.find(d=>d.id==did);if(!D)return viewCoachClient();const U=uL();
  let h=`<header class="page-head"><div class="hd"><button class="ico" data-go="staff/c/${CTX.id}" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(D.n)}</h1><p>${esc(CTX.label)}</p></div></div><button class="ico" data-a="editday" data-d="${D.id}" aria-label="${tr('Modifica allenamento','Edit workout')}">${ic('more')}</button></header>
  <p class="hint">${ic('edit')}${tr('Con la matita imposti rep, peso e spot di ogni serie (e l\'eventuale drop set). Sono i valori di riferimento del cliente.','Use the pencil to set reps, weight and spot of each set (and the drop set, if any). They are the client\'s reference values.')}</p>`;
  if(!D.e.length)h+=`<div class="empty"><div class="ico">${ic('dumb')}</div><p>${tr('Questo allenamento è vuoto.<br>Aggiungi il primo esercizio.','This workout is empty.<br>Add the first exercise.')}</p><button class="btn-gold" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button></div>`;
  h+=D.e.map(e=>`<div class="ex open" role="group" aria-label="${esc(e.n)}" style="--c:${col(exG(e)[0])}">
    <div class="ex-h"><div class="ex-tg"><span class="ex-t"><b>${esc(e.n)}</b>${exTags(e,isM())}</span></div><span class="ex-btns"><button class="ico" data-a="editex" data-e="${e.id}" aria-label="${tr('Modifica esercizio','Edit exercise')}">${ic('edit')}</button></span></div>
    <div class="ex-body"><div class="ex-in">${exNote(e)}
     ${e.s.map((s,i)=>`<div class="set"><div class="set-h"><span class="sn">${i+1}</span><div class="prev">${setSummary(e,s,U)}</div><button class="mini" data-a="editset" data-e="${e.id}" data-s="${i}" aria-label="${tr('Modifica serie','Edit set')}">${ic('edit')}</button></div></div>`).join('')}
     <div class="ex-f"><button class="btn-ghost sm" data-a="adds" data-e="${e.id}">${ic('plus')}${tr('Serie','Set')}</button><button class="btn-ghost sm" data-a="rms" data-e="${e.id}">${ic('minus')}${tr('Serie','Set')}</button></div>
    </div></div></div>`).join('');
  if(D.e.length)h+=`<button class="btn-ghost block" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button>`;
  return h;
}
function cloudClick(a,t){
  const id=+t.dataset.id;
  switch(a){
   case 'homeedit':HOME_DRAFT=JSON.parse(JSON.stringify(S.ui.home));homeEditSheet();break;
   case 'homeapply':S.ui.home=normHome(HOME_DRAFT||S.ui.home);HOME_DRAFT=null;flush();closeSheet();render();break;
   case 'homewidget':{const id=t.dataset.id;if(!HOME_WIDGET_IDS.includes(id))break;const h=HOME_DRAFT||(HOME_DRAFT=JSON.parse(JSON.stringify(S.ui.home))),a=h.widgets,i=a.indexOf(id);if(i>=0)a.splice(i,1);else{a.push(id);if(!h.order.includes(id))h.order.push(id)}homeEditSheet();break}
   case 'homesize':{const id=t.dataset.id,v=t.dataset.v;if(![...HOME_CORE_IDS,...HOME_WIDGET_IDS].includes(id)||!['half','wide','scroll'].includes(v)||(v=='scroll'&&id!='list'))break;const h=HOME_DRAFT||(HOME_DRAFT=JSON.parse(JSON.stringify(S.ui.home)));h.sizes[id]=v;homeEditSheet();break}
   case 'homereset':HOME_DRAFT=normHome(null);homeEditSheet();break;
   case 'au_pick_lang':{try{localStorage.setItem('tr_lang',t.dataset.k);localStorage.setItem('tr_lang_set','1')}catch(e){}document.documentElement.lang=t.dataset.k;const g=LG||{mode:'login',o:{}};LG=null;showAuth(g.mode,g.o);return true}
   case 'au_sex':AU.sex=t.dataset.k;renderAuth();return true;
   case 'au_to_reg':AU.mode='reg';AU.err='';renderAuth();return true;
   case 'au_to_login':showAuth('login',{email:AU.email});return true;
   case 'au_login':authSubmit(false);return true;
   case 'au_forgot':showAuth('forgot',{email:AU.email});return true;
   case 'au_forgot_go':forgotGo();return true;
   case 'au_forgot_resend':authMailSend('forgot_password.php',at('Email inviata di nuovo. Controlla anche lo spam.','Email sent again. Also check spam.'));return true;
   case 'au_back_login':showAuth('login',{email:AU.email});return true;
   case 'au_resend':authMailSend('resend_verification.php',at('Email inviata di nuovo. Controlla anche lo spam.','Email sent again. Also check spam.'));return true;
   case 'au_check':pendingTry(false,false);return true;
   case 'au_to_reg_mail':showAuth('reg',{email:AU.email});return true;
   case 'au_reg':authSubmit(true);return true;
   case 'accsheet':accSheet();return true;
   case 'acc_copy':{const c=ACC&&ACC.code;if(c&&navigator.clipboard)navigator.clipboard.writeText(c).then(()=>toast(tr('Codice copiato','Code copied'))).catch(()=>toast(c));else if(c)toast(c);return true}
   case 'acc_rotate':accLoad({action:'rotate'});return true;
   case 'acc_unlink':accLoad({action:'unlink',coach_id:id});return true;
   case 'pwsheet':pwSheet();return true;
   case 'pwgo':{const o=$('pw-o').value,n=$('pw-n').value,e=$('pw-e');
     if(n.length<8||!/\p{L}/u.test(n)||!/\d/.test(n)){e.textContent=errMsg({error:'weak_password'});e.style.color='var(--bad)';return true}
     api('password.php',{old:o,new:n}).then(r=>{if(r.ok){closeSheet();toast(tr('Password cambiata','Password changed'))}else{e.textContent=errMsg(r);e.style.color='var(--bad)'}});return true}
   case 'logout':sheet(tr('Uscire dall\'account?','Sign out?'),`<p class="desc" style="margin:0">${isDirty()?tr('Attenzione: hai modifiche non ancora sincronizzate. Se esci adesso potrebbero andare perse: connettiti a internet e riprova.','Warning: you have changes not synced yet. If you sign out now they may be lost: connect to the internet and try again.'):tr('I tuoi dati restano sul tuo account: li ritrovi accedendo di nuovo.','Your data stays on your account: you get it back by signing in again.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="logoutgo">${tr('Esci','Sign out')}</button>`);return true;
   case 'logoutgo':doLogout();return true;
   case 'delacct':askPw(tr('Eliminare l\'account?','Delete the account?'),tr('Verranno cancellati per sempre account, scheda, progressi e peso, anche dal server. Non si può annullare.','Account, plan, progress and weight will be permanently deleted, also from the server. This cannot be undone.'),tr('Elimina per sempre','Delete forever'),'delacctgo');return true;
   case 'delacctgo':{const e=$('ap-e');api('account.php',{password:$('ap-p').value}).then(async r=>{if(!r.ok){e.textContent=errMsg(r);return}AUTH=null;TOKEN=null;saveAuth();await wipeLocal(true);META={uid:null,rev:{plan:0,log:0,settings:0},sent:{}};saveMeta();S=null;closeSheet();$('nav').innerHTML='';showAuth('login')});return true}
   case 'ctx_exit':{const uid=CTX.id;exitCtx();location.hash='staff/u/'+uid;return true}
   case 'coachmode':S.mode=t.dataset.k;if(isM())fillTargets();flush();render();return true;
   case 'st_add':{const code=$('st-code').value.trim(),alias=$('st-alias').value.trim();if(!code){toast(tr('Scrivi il codice del cliente','Enter the client code'));return true}
     api('coach_clients.php',{action:'add',code,alias}).then(r=>{if(!r.ok){toast(errMsg(r));return}ST2.clients=r.clients;toast(tr('Cliente collegato','Client linked'));render()});return true}
   case 'st_rename':sheet(tr('Rinomina cliente','Rename client'),`<div class="fg"><label for="st-n">${tr('Nome (solo per te)','Name (only for you)')}</label><input type="text" id="st-n" maxlength="60" value="${t.dataset.l||''}" autocomplete="off"></div>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="st_renamego" data-id="${id}">${tr('Salva','Save')}</button>`);return true;
   case 'st_renamego':api('coach_clients.php',{action:'rename',client_id:id,alias:$('st-n').value.trim()}).then(r=>{if(r.ok){ST2.clients=r.clients;closeSheet();render()}else toast(errMsg(r))});return true;
   case 'st_remove':sheet(tr('Scollegare il cliente?','Unlink the client?'),`<p class="desc" style="margin:0">${tr('Non potrai più modificare la sua scheda. Per ricollegarlo servirà di nuovo il suo codice.','You will no longer be able to edit their plan. You will need their code again to link them.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="st_removego" data-id="${id}">${tr('Scollega','Unlink')}</button>`);return true;
   case 'st_removego':api('coach_clients.php',{action:'remove',client_id:id}).then(r=>{if(r.ok){ST2.clients=r.clients;closeSheet();render()}else toast(errMsg(r))});return true;
  }
  return false;
}

/* ---------- eventi ---------- */
const num=v=>{v=String(v).trim().replace(',','.');if(v==='')return null;const n=parseFloat(v);return isNaN(n)?null:n};
const findE=id=>{if(!emap){emap=new Map();S.days.forEach(d=>d.e.forEach(e=>emap.set(e.id,{e,d})))}return emap.get(id)||{}};
function setBadge(e,i){const s=e.s[i],b=$('bd_'+e.id+'_'+i);if(!b)return;const sx=$('set_'+e.id+'_'+i);if(sx)sx.classList.toggle('done',has(s.c));const k=chk(s),c='bd '+bdCls(k);if(b.className.replace(' pop','')!=c){b.className=c+' pop';b.innerHTML=badge(k);if(k)hap(25);setTimeout(()=>b.classList.remove('pop'),300)}}
let progT=null;
function refreshDay(d,e){const t=nSets(d),f=nDone(d),ed=d.e.filter(exDone).length,et=d.e.length;clearTimeout(progT);progT=setTimeout(()=>{const p=$('day-prog'),c=$('day-cnt');if(p)p.style.transform='scaleX('+(t?f/t:0)+')';if(c)c.textContent=f+'/'+t+' '+tr('serie','sets');const ep=$('day-ex-prog'),ec=$('day-ex-cnt');if(ep)ep.style.transform='scaleX('+(et?ed/et:0)+')';if(ec)ec.textContent=ed+'/'+et;d.e.forEach((x,i)=>{const b=$('ovx_'+x.id);if(!b)return;const ok=exDone(x);b.classList.toggle('done',ok);const state=b.querySelector('.day-ex-state'),status=b.querySelector('.day-ex-status');if(state)state.innerHTML=ok?ic('check'):String(i+1);if(status)status.textContent=ok?tr('Completato','Completed'):x.s.filter(q=>has(q.c)).length+'/'+x.s.length+' '+tr('serie','sets')})},80);if(e){const x=$('xd_'+e.id);if(x)x.innerHTML=xdelta(e)}flowPaint(d);finPaint(d)}
document.addEventListener('input',ev=>{const t=ev.target;
  if(t.dataset.au){AU[t.dataset.au]=t.type=='checkbox'?t.checked:t.value;return}
  if(t.dataset.calc){calcRender();return}
  if(t.dataset.ob){OB[t.dataset.ob]=t.value;return}
  if(t.dataset.rp){document.querySelectorAll('.presets .chip').forEach(c=>c.classList.remove('on'));return}
  if(t.dataset.i==null||!t.closest('#view'))return;const{e,d}=findE(t.dataset.e);if(!e)return;const i=+t.dataset.s;const j=+t.dataset.i,v=num(t.value);e.s[i].c[j]=(j==1||j==4)?fromU(v):v;setBadge(e,i);if(j>=3&&j<=5){const dp=$('dp_'+e.id+'_'+i);if(dp)dp.innerHTML=dropPill(e.s[i]);const sy=$('set_'+e.id+'_'+i);if(sy)sy.classList.toggle('has-drop',hasDrop(e.s[i].p)||hasDrop(e.s[i].c))}refreshDay(d,e);refreshPR(e,{deferNew:true});save()});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.au){AU[t.dataset.au]=t.type=='checkbox'?t.checked:t.value;return}if(t.dataset.i==null||!t.closest('#view'))return;const{e}=findE(t.dataset.e);if(!e)return;trackSet(e,+t.dataset.s)});
const hasKbd=()=>!!(window.__cap&&window.__cap.Keyboard);
document.addEventListener('focusin',ev=>{const t=ev.target;if(t.matches('input:not([type=checkbox]):not([type=radio]):not([enterkeyhint])'))t.setAttribute('enterkeyhint','done');if(t.matches('input,textarea')&&!hasKbd())document.body.classList.add('kb');if(t.matches('.fld input'))setTimeout(()=>{try{t.select()}catch(e){}},0)});
document.addEventListener('focusout',ev=>{if(ev.target.matches('input,textarea'))setTimeout(()=>{if(!hasKbd()&&(!document.activeElement||!document.activeElement.matches('input,textarea')))document.body.classList.remove('kb')},60)});
document.addEventListener('keydown',ev=>{if((ev.key=='Enter'||ev.keyCode==13)&&ev.target.matches('input')){ev.preventDefault();ev.target.blur()}});

function dayForm(D){
  sheet(D?tr('Modifica allenamento','Edit workout'):tr('Nuovo allenamento','New workout'),`<div class="fg"><label for="f-n">${tr('Nome','Name')}</label><input type="text" id="f-n" maxlength="40" placeholder="${tr('es. Petto e spalle','e.g. Chest and shoulders')}" value="${D?esc(D.n):''}" autocomplete="off"></div>`,
   `${D?`<button class="btn-danger" data-a="delday" data-d="${D.id}">${ic('trash')}${tr('Elimina','Delete')}</button>`:''}<span class="grow"></span><button class="btn-gold" data-a="saveday" data-d="${D?D.id:''}">${D?tr('Salva','Save'):tr('Crea allenamento','Create workout')}</button>`);
}
/* ---------- backup: file .json nativo su APK, clipboard come fallback ---------- */
const Cap=()=>window.__cap;
async function exportBackup(j){
  const c=Cap(),F=c&&c.Filesystem,D=c&&c.Directory,Sh=c&&c.Share;
  if(F&&D&&Sh){try{
    const name='training-backup-'+new Date().toISOString().slice(0,10)+'.json';
    const b64=btoa(unescape(encodeURIComponent(j)));
    await F.writeFile({path:name,data:b64,directory:D.Documents,recursive:true});
    const u=await F.getUri({path:name,directory:D.Documents});
    await Sh.share({title:'Backup Training',text:'Backup dei dati Training',files:[u.uri],dialogTitle:'Esporta backup'});
    return true}catch(e){}}
  return false;
}
function expClipboard(j){let ok=false;try{const ta=document.createElement('textarea');ta.value=j;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){}
  if(!ok&&navigator.clipboard){navigator.clipboard.writeText(j).then(()=>toast(tr('Backup copiato. Incollalo in una nota o in un messaggio','Backup copied. Paste it into a note or message'))).catch(()=>{});return}
  if(ok)toast(tr('Backup copiato. Incollalo in una nota o in un messaggio','Backup copied. Paste it into a note or message'));else sheet('Backup','<div class="fg"><label>Copia tutto il testo</label><textarea id="bk" readonly></textarea></div>','<span class="grow"></span><button class="btn-gold" data-a="closesheet">Chiudi</button>'),$('bk').value=j;}
function pickBackupFile(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const b=$('bk');if(b){b.value=r.result;toast(tr('File caricato: tocca Importa','File loaded: tap Import'))}};r.readAsText(f)};i.click()}

/* ---------- superset: esercizi consecutivi con lo stesso e.ss ---------- */
function normSS(a){const seen=new Set();let i=0;
  while(i<a.length){const k=a[i].ss||'';let j=i+1;if(k)while(j<a.length&&a[j].ss===k)j++;
    if(!k||j-i<2){a[i].ss='';i++;continue}
    let id=k;if(seen.has(k)){id=uid();for(let x=i;x<j;x++)a[x].ss=id}
    seen.add(id);i=j}
  return a}
const ssLinked=(D,i)=>i>0&&!!D.e[i].ss&&D.e[i].ss===D.e[i-1].ss;
function ssToggle(D,i){const a=D.e[i-1],b=D.e[i];if(!a||!b)return false;
  if(a.ss&&a.ss===b.ss){const old=b.ss,n=uid();for(let k=i;k<D.e.length&&D.e[k].ss===old;k++)D.e[k].ss=n;normSS(D.e);return false}
  const ids=[a.ss,b.ss].filter(Boolean),id=ids[0]||uid();D.e.forEach(x=>{if(ids.includes(x.ss))x.ss=id});a.ss=id;b.ss=id;normSS(D.e);return true}
function ssMap(D){const m={};let g=0,i=0;
  while(i<D.e.length){const k=D.e[i].ss;if(!k){i++;continue}let j=i;while(j<D.e.length&&D.e[j].ss===k)j++;
    if(j-i>1){const L=String.fromCharCode(65+g%26);g++;for(let x=i;x<j;x++)m[D.e[x].id]={l:L+(x-i+1),p:x==i?'first':x==j-1?'last':'mid'}}i=j}
  return m}
const ssTag=x=>x?`<span class="tg ss sstag">${ic('link')}Superset ${x.l}</span>`:'';
/* dopo uno spostamento: chi finisce in mezzo a un superset ne entra a far parte, chi ne esce lo lascia */
function fixSS(a,m){const i=a.indexOf(m),p=a[i-1],n=a[i+1];
  if(p&&n&&p.ss&&p.ss===n.ss)m.ss=p.ss;
  else if(m.ss&&!(p&&p.ss===m.ss)&&!(n&&n.ss===m.ss))m.ss='';
  return normSS(a)}

/* ---------- copia di un esercizio / di un allenamento ---------- */
const cloneJ=x=>JSON.parse(JSON.stringify(x));
function copyName(n,max){const suf=' '+tr('(copia)','(copy)'),base=String(n).replace(/\s*\((copia|copy)\)$/i,'');return base.slice(0,max-suf.length)+suf}
function copyEx(e){const n=cloneJ(e);n.id=uid();n.n=copyName(e.n,60);n.s.forEach(s=>{s.c=b7()});return n}
function copyDay(d){const n=cloneJ(d),mp={};n.id=uid();n.n=copyName(d.n,40);
  n.e.forEach(e=>{e.id=uid();if(e.ss){mp[e.ss]=mp[e.ss]||uid();e.ss=mp[e.ss]}e.s.forEach(s=>{s.c=b7()})});return n}

/* ---------- riordino a trascinamento: tieni premuto e trascina ----------
   Gli altri elementi si spostano come cariche dello stesso segno che si respingono: appena l'elemento
   tenuto in mano copre piu' della meta' di un altro, quello scivola nello spazio lasciato libero. */
const SRT={on:null,hold:null,swallow:0,swallowId:null,dirty:false},SORT_HOLD=300,SORT_SLOP=9;
const curDayObj=()=>{const m=location.hash.match(/^#(?:day\/|staff\/c\/\d+\/)(.+)$/);return m&&S&&S.days.find(d=>d.id==m[1])};
function sortCfg(t){
  if(!t||!t.closest)return null;
  const tile=t.closest('.home-item');
  if(tile&&tile.classList.contains('home-next'))return null;
  if(tile&&tile.parentNode&&tile.parentNode.classList.contains('home-grid')&&!t.closest('button,a,input,select,textarea,[data-go],[role=button]'))return{kind:'home',it:tile,box:tile.parentNode};
  const grip=t.closest('.home-drag');
  if(grip){const it=grip.closest('.home-item');if(it&&it.parentNode&&it.parentNode.classList.contains('home-grid'))return{kind:'home',it,box:it.parentNode}}
  const h=t.closest('.ex-h');
  if(h&&!t.closest('.ex-btns')){const it=h.parentNode;if(it&&it.classList.contains('ex')&&it.parentNode&&it.parentNode.id=='view')return{kind:'ex',it,box:it.parentNode}}
  const w=t.closest('.wk');
  if(w&&!t.closest('.tools')&&w.parentNode&&w.parentNode.classList.contains('wk-grid'))return{kind:'day',it:w,box:w.parentNode};
  return null}
const sortItems=c=>[...c.box.children].filter(x=>x.classList.contains(c.kind=='ex'?'ex':c.kind=='home'?'home-item':'wk')&&!(c.kind=='home'&&x.classList.contains('home-next')));
const pageBox=el=>{const r=el.getBoundingClientRect();return{x:r.left+window.scrollX,y:r.top+window.scrollY,w:r.width,h:r.height}};
/* indice di arrivo: lista = il bordo avanzato supera il centro dell'elemento vicino; griglia = cella piu' vicina */
function sortTarget(s){
  const r=s.rects,d=s.from,R=r[d];
  if(s.mode=='grid'){const cx=s.X+R.w/2,cy=s.T+R.h/2;let b=d,bd=Infinity;
    r.forEach((q,k)=>{const dx=cx-(q.x+q.w/2),dy=cy-(q.y+q.h/2),dd=dx*dx+dy*dy;if(dd<bd){bd=dd;b=k}});return b}
  const T=s.T,B=T+R.h;let j=d;
  for(let k=d+1;k<r.length&&r[k].y+r[k].h/2<B;k++)j=k;
  if(j==d)for(let k=d-1;k>=0&&r[k].y+r[k].h/2>T;k--)j=k;
  return j}
/* spostamento (rispetto alla posizione di partenza) di ogni elemento quando l'elemento d sta nello slot j */
function sortLayout(s,j){
  const r=s.rects,d=s.from,n=r.length,out=new Array(n),order=[];
  for(let k=0;k<n;k++)if(k!=d)order.push(k);order.splice(j,0,d);
  if(s.mode=='grid'){order.forEach((k,p)=>{out[k]={x:r[p].x-r[k].x,y:r[p].y-r[k].y}});return out}
  let y=r[0].y;order.forEach(k=>{out[k]={x:0,y:y-r[k].y};y+=r[k].h+s.mb[k]});return out}
const tf=(x,y,sc)=>`translate3d(${Math.round(x*100)/100}px,${Math.round(y*100)/100}px,0)${sc?' scale('+sc+')':''}`;
function sortPaint(s){
  const r=s.rects,d=s.from,R=r[d];
  const top=Math.min(...r.map(q=>q.y)),bot=Math.max(...r.map(q=>q.y+q.h));
  let T=Math.min(Math.max(s.py-s.gy,top-10),bot-R.h+10),X=R.x;
  if(s.mode=='grid'){const l=Math.min(...r.map(q=>q.x)),rt=Math.max(...r.map(q=>q.x+q.w));X=Math.min(Math.max(s.px-s.gx,l-10),rt-R.w+10)}
  s.T=T;s.X=X;
  const j=sortTarget(s);
  if(j!=s.cur){s.cur=j;
    if(s.c.kind=='home')s.items.forEach((x,k)=>x.classList.toggle('srt-target',k==j&&k!=d));
    else{s.lay=sortLayout(s,j);s.items.forEach((x,k)=>{if(k==d)return;const o=s.lay[k];x.style.transform=o.x||o.y?tf(o.x,o.y):''})}
    hap(8)}
  s.items[d].style.transform=tf(X-R.x,T-R.y,1.025)}
function sortLoop(){const s=SRT.on;if(!s)return;
  const H=window.innerHeight,zt=90,zb=H-110;let v=0;
  if(s.cy<zt)v=-Math.ceil((zt-s.cy)/zt*16);else if(s.cy>zb)v=Math.ceil((s.cy-zb)/(H-zb)*16);
  if(v){const y0=window.scrollY;window.scrollBy(0,v);if(window.scrollY!=y0){s.py=s.cy+window.scrollY;sortPaint(s)}}
  s.raf=requestAnimationFrame(sortLoop)}
function sortCancelHold(){if(SRT.hold){clearTimeout(SRT.hold.t);SRT.hold=null}}
function sortContext(c){
 if(c.kind=='home'){HOME_DRAFT=JSON.parse(JSON.stringify(S.ui.home));homeEditSheet();return}
 const id=c.kind==='day'?c.it.querySelector('[data-d]')?.dataset.d||c.it.dataset.d:c.it.id.replace(/^x_/, '');
 const label=c.kind==='day'?c.it.querySelector('h4')?.textContent||'':c.it.querySelector('.ex-name,.ex-title,.ex-t b')?.textContent||'';
 sheet(label||tr(c.kind==='day'?'Allenamento':'Esercizio',c.kind==='day'?'Workout':'Exercise'),`<div class="context-actions"><button class="btn-ghost block" data-a="contextedit" data-k="${c.kind}" data-id="${id}">${ic('edit')}${tr('Modifica','Edit')}</button><button class="btn-danger block" data-a="contextdelete" data-k="${c.kind}" data-id="${id}">${ic('trash')}${tr('Elimina','Delete')}</button></div>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`)
}
function sortStart(){
  const hd=SRT.hold;if(!hd)return;SRT.hold=null;
  const c=hd.cfg;if(!document.body.contains(c.it))return;
  const items=sortItems(c);if(items.length<2)return;
  const pre=pageBox(c.it),gx0=hd.x+window.scrollX-pre.x,gy0=hd.y+window.scrollY-pre.y;
  if(c.kind=='ex')c.box.classList.add('srt-on');            /* durante il riordino gli esercizi aperti si compattano */
  const rects=items.map(pageBox),from=items.indexOf(c.it),R=rects[from];
  const mb=items.map(x=>parseFloat(getComputedStyle(x).marginBottom)||0);
  const mode=rects.every(q=>Math.abs(q.x-rects[0].x)<1&&Math.abs(q.w-rects[0].w)<1)?'list':'grid';
  const s=SRT.on={c,items,rects,mb,mode,from,cur:from,cx:hd.x,cy:hd.y,px:hd.x+window.scrollX,py:hd.y+window.scrollY,id:hd.id,raf:0,
    gx:Math.min(Math.max(gx0,16),Math.max(16,R.w-16)),gy:Math.min(Math.max(gy0,16),Math.max(16,R.h-16))};
  s.lay=sortLayout(s,from);
  items.forEach((x,k)=>{if(k!=from)x.classList.add('srt-item')});
  c.it.classList.add('srt-lift','srt-settle');document.body.classList.add('srt-body');
  hap(20);sortPaint(s);
  setTimeout(()=>c.it.classList.remove('srt-settle'),180);
  s.raf=requestAnimationFrame(sortLoop)}
function sortDrop(cancel){
  const s=SRT.on;if(!s||s.ending)return;s.ending=true;cancelAnimationFrame(s.raf);
  const d=s.from,j=cancel?d:s.cur,lay=cancel?sortLayout(s,d):s.lay,el=s.items[d];
  if(s.c.kind=='home'){
    SRT.swallow=Date.now()+2500;SRT.swallowId=el.dataset.homeId||el.id||null;
    s.items.forEach(x=>{x.style.transform='';x.classList.remove('srt-item','srt-lift','srt-drop','srt-settle','srt-target')});
    document.body.classList.remove('srt-body');SRT.on=null;
    if(!cancel&&j!=d)sortCommit(s,j);else if(SRT.dirty){SRT.dirty=false;render()}
    return;
  }
  el.classList.remove('srt-settle');el.classList.add('srt-drop');
  s.items.forEach((x,k)=>{if(k!=d){const o=lay[k];x.style.transform=o.x||o.y?tf(o.x,o.y):''}});
  el.style.transform=tf(lay[d].x,lay[d].y);
  SRT.swallow=Date.now()+2500;SRT.swallowId=el.id||el.dataset.homeId||null;
  s.fin=()=>{if(SRT.on!==s)return;SRT.on=null;clearTimeout(s.t);
    s.items.forEach(x=>{x.style.transform='';x.classList.remove('srt-item','srt-lift','srt-drop','srt-settle')});
    document.body.classList.remove('srt-body');
    const unlock=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>s.c.box.classList.remove('srt-on')));
    if(j!=d){sortCommit(s,j);if(s.c.kind=='ex')unlock()}
    else{if(s.c.kind=='ex')unlock();if(SRT.dirty){SRT.dirty=false;render()}}};
  s.t=setTimeout(s.fin,220)}
function sortCommit(s,j){
  const u=undoSnap(tr('Ordine cambiato','Order changed'));
  if(s.c.kind=='day'){if(S.days.length!=s.items.length){render();return}const m=S.days.splice(s.from,1)[0];S.days.splice(j,0,m)}
  else if(s.c.kind=='home'){
    const moved=s.items.map(x=>x.dataset.homeId).filter(Boolean);if(moved.length!=s.items.length){render();return}
    const ordered=moved.slice();const x=ordered.splice(s.from,1)[0];ordered.splice(j,0,x);
    S.ui.home.order=[...ordered,...S.ui.home.order.filter(k=>!moved.includes(k))];
  }else{const D=curDayObj();if(!D||D.e.length!=s.items.length){render();return}const m=D.e.splice(s.from,1)[0];D.e.splice(j,0,m);fixSS(D.e,m)}
  SRT.dirty=false;flush();render();u()}
document.addEventListener('pointerdown',ev=>{
  if(SRT.on||SRT.hold||ev.isPrimary===false||(ev.pointerType=='mouse'&&ev.button!==0))return;
  if(!S||($('sheet-root')&&$('sheet-root').firstElementChild))return;
  const cfg=sortCfg(ev.target);if(!cfg)return;
  const h=SRT.hold={cfg,x:ev.clientX,y:ev.clientY,id:ev.pointerId,ready:false};h.t=setTimeout(()=>{if(SRT.hold===h){h.ready=true;sortStart()}},SORT_HOLD)},{passive:true});
document.addEventListener('pointermove',ev=>{
  if(SRT.hold){if(Math.hypot(ev.clientX-SRT.hold.x,ev.clientY-SRT.hold.y)>SORT_SLOP){if(SRT.hold.ready)sortStart();else sortCancelHold()}return}
  const s=SRT.on;if(!s||s.ending||(s.id!=null&&ev.pointerId!=null&&ev.pointerId!==s.id))return;
  s.cx=ev.clientX;s.cy=ev.clientY;s.px=s.cx+window.scrollX;s.py=s.cy+window.scrollY;sortPaint(s)},{passive:true});
document.addEventListener('pointerup',()=>{if(SRT.hold){const h=SRT.hold;sortCancelHold();if(h.ready)sortContext(h.cfg);return}if(SRT.on){const s=SRT.on;if(s.cur===s.from){sortDrop(true);sortContext(s.c)}else sortDrop(false)}});
document.addEventListener('pointercancel',()=>{if(SRT.hold)sortCancelHold();else if(SRT.on)sortDrop(true)});
document.addEventListener('touchmove',ev=>{if(SRT.on&&ev.cancelable)ev.preventDefault()},{passive:false});
document.addEventListener('contextmenu',ev=>{if(SRT.on||SRT.hold)ev.preventDefault()});
document.addEventListener('click',ev=>{
  if(SRT.swallow<=Date.now()){SRT.swallow=0;SRT.swallowId=null;return}
  if(!SRT.swallowId)return;
  const card=ev.target.closest('.ex,.home-item');
  const key=card?(card.dataset.homeId||card.id):null;
  if(key===SRT.swallowId){SRT.swallow=0;SRT.swallowId=null;ev.stopImmediatePropagation();ev.preventDefault()}
},true);

/* ---------- export CSV ---------- */
const csvSep=()=>L()=='en'?',':';',csvDec=()=>L()=='en'?'.':',';
const r1=v=>v==null||isNaN(v)?null:Math.round(v*10)/10,r2=v=>v==null||isNaN(v)?null:Math.round(v*100)/100;
function csvCell(v){
  if(v==null||v==='')return '';
  if(typeof v=='number')return isFinite(v)?String(v).replace('.',csvDec()):'';
  let t=String(v);
  if(/^[=+\-@\t\r]/.test(t))t="'"+t;                       /* niente formule: i nomi li puo' scrivere anche un coach */
  return t.includes(csvSep())||/["\r\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}
const csvText=d=>'\ufeff'+[d.head,...d.rows].map(r=>r.map(csvCell).join(csvSep())).join('\r\n')+'\r\n';
function csvData(k){
  const U=uL(),day=dkey();
  if(k=='hist')return{k,name:`training-storico-${day}.csv`,title:tr('Storico settimanale','Weekly history'),
    sub:tr('Una riga per settimana chiusa, con la media e ogni gruppo muscolare','One row per closed week, with the average and each muscle group'),
    head:[tr('Settimana','Week'),tr('Data chiusura','Closing date'),tr('Media (%)','Average (%)'),tr('Variazione forza (%)','Strength change (%)'),...S.g],
    rows:S.hist.map(h=>[h.n,h.d?dkey(new Date(h.d)):'',r1(avgp(h.v)),r1(h.x),...S.g.map(g=>r1(h.v[g]))])};
  if(k=='sets'){const lab=x=>[tr('rep','reps'),`${tr('peso','weight')} (${U})`,'spot',`drop ${tr('rep','reps')}`,`drop ${tr('peso','weight')} (${U})`,'drop spot',`${tr('recupero','rest')} (s)`].map(t=>x+' '+t),
      v7=a=>a.map((v,i)=>i==1||i==4?r2(toU(v)):v),rows=[];
    S.days.forEach(d=>d.e.forEach(e=>e.s.forEach((s,i)=>rows.push([d.n,e.n,exG(e).join(' + '),e.eq?eqLabel(e):'',i+1,...v7(s.p),...v7(s.c)]))));
    return{k,name:`training-serie-${day}.csv`,title:tr('Serie della scheda','Plan sets'),
      sub:tr('Ogni serie con i valori della volta scorsa e della settimana in corso','Every set with last time\'s values and this week\'s'),
      head:[tr('Allenamento','Workout'),tr('Esercizio','Exercise'),tr('Gruppi','Groups'),tr('Attrezzo','Equipment'),tr('Serie','Set'),...lab(tr('Scorsa volta','Last time')),...lab(tr('Corrente','Current'))],rows}}
  if(k=='records'){const rows=[];
    Object.keys(S.pr).forEach(id=>{const x=findE(id).e,nm=x?x.n:tr('(esercizio eliminato)','(deleted exercise)');S.pr[id].h.forEach(q=>rows.push([nm,q.d,r1(toU(q.e)),r1(toU(q.w)),q.r]))});
    rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:(a[1]<b[1]?-1:a[1]>b[1]?1:0));
    return{k,name:`training-record-${day}.csv`,title:tr('Record personali','Personal records'),
      sub:tr('Ogni nuovo record per esercizio, con il massimale teorico','Every new record per exercise, with the estimated max'),
      head:[tr('Esercizio','Exercise'),tr('Data','Date'),`${tr('Massimale teorico','Estimated max')} (${U})`,`${tr('Peso','Weight')} (${U})`,tr('Rep','Reps')],rows}}
  return{k:'weight',name:`training-peso-${day}.csv`,title:tr('Peso corporeo','Body weight'),sub:tr('Una riga per ogni pesata','One row per weigh-in'),
    head:[tr('Data','Date'),tr('Peso (kg)','Weight (kg)')],rows:S.wlog.map(x=>[x.d,x.w])}}
const CSV_KEYS=['hist','sets','records','weight'];
function csvSheet(){
  const ds=CSV_KEYS.map(csvData),tot=ds.reduce((a,d)=>a+(d.rows.length?1:0),0);
  sheet(tr('Esporta in CSV','Export to CSV'),
   `<p class="desc" style="margin:0 0 10px">${tr('File da aprire con Excel o Fogli Google. I dati per-serie si conservano solo per la volta scorsa e la settimana in corso: lo storico settimanale e i record restano per intero.','Files for Excel or Google Sheets. Per-set values are kept only for last time and the current week: the weekly history and the records are kept in full.')}</p>
    <div class="list">${ds.map(d=>`<button class="row" data-a="csvgo" data-k="${d.k}" ${d.rows.length?'':'disabled'}><div class="row-main"><b>${d.title}</b><span>${d.sub} · ${d.rows.length} ${tr('righe','rows')}</span></div>${ic('export','chev')}</button>`).join('')}
    <button class="row" data-a="csvgo" data-k="all" ${tot?'':'disabled'}><div class="row-main"><b>${tr('Tutti i file','All files')}</b><span>${tot} ${tr('file in un solo invio','files in one go')}</span></div>${ic('export','chev')}</button></div>`,
   `<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`)}
function b64utf8(t){const u=new TextEncoder().encode(t);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
async function shareFiles(files,title){
  const c=Cap(),F=c&&c.Filesystem,D=c&&c.Directory,Sh=c&&c.Share;
  if(F&&D&&Sh){try{const uris=[];
    for(const f of files){await F.writeFile({path:f.name,data:b64utf8(f.text),directory:D.Documents,recursive:true});uris.push((await F.getUri({path:f.name,directory:D.Documents})).uri)}
    await Sh.share({title,files:uris,dialogTitle:title});return true}catch(e){if(/cancel/i.test(String(e&&(e.message||e))))return true}}
  try{for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.text],{type:'text/csv;charset=utf-8'}));a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}return true}catch(e){return false}}
async function csvExport(k){
  const ds=(k=='all'?CSV_KEYS:[k]).map(csvData).filter(d=>d.rows.length);if(!ds.length)return;
  const ok=await shareFiles(ds.map(d=>({name:d.name,text:csvText(d)})),'Training CSV');
  if(ok){closeSheet();toast(tr('CSV esportato','CSV exported'))}else toast(tr('Esportazione non riuscita','Export failed'))}

let XF={gs:[],eq:'',bw:null,n:3};
const bwChip=v=>`<button type="button" class="chip ${XF.bw==v?'on':''}" data-a="pickbw" data-v="${v}" aria-pressed="${XF.bw==v}">${fmt(v)} kg</button>`;
const eqHtml=()=>`<div class="chips">${['db','bb','cab','none'].map(k=>`<button type="button" class="chip ${XF.eq==k?'on':''}" data-a="pickeq" data-k="${k}" aria-pressed="${XF.eq==k}">${ic(EQI[k])}${k=='none'?tr('Macchinario / nessuno','Machine / none'):eqName(k)}</button>`).join('')}</div>`+
  (XF.eq=='bb'?`<div class="bw"><div class="bw-g"><small>${tr('Corto','Short')}</small><div class="chips">${[5,7.5].map(bwChip).join('')}</div></div><div class="bw-g"><small>${tr('Lungo','Long')}</small><div class="chips">${[15,20].map(bwChip).join('')}</div></div></div>`:'')+
  (XF.eq=='none'?`<p class="desc" style="margin:8px 0 0">${tr('Né manubri, né bilanciere, né cavi: ad esempio una macchina dedicata.','No dumbbells, barbell or cables: for example a dedicated machine.')}</p>`:'');
function exForm(E){
  XF={gs:E?exG(E).slice():[S.g[0]||''],eq:E?(E.eq||''):'',bw:E?(E.bw||null):null,n:E?E.s.length:3};const M=isM();
  sheet(E?tr('Modifica esercizio','Edit exercise'):tr('Nuovo esercizio','New exercise'),`<div class="fg"><label for="f-n">${tr('Nome','Name')}</label><input type="text" id="f-n" maxlength="60" enterkeyhint="done" placeholder="${tr('es. Panca piana','e.g. Bench press')}" value="${E?esc(E.n):''}" autocomplete="off"></div>
   <div class="fg"><span class="lbl">${tr('Gruppi muscolari','Muscle groups')}</span><div class="chips" id="f-g">${S.g.map(g=>`<button type="button" class="chip ${XF.gs.includes(g)?'on':''}" style="--c:${col(g)}" data-a="pickg" data-g="${esc(g)}" aria-pressed="${XF.gs.includes(g)}"><i></i>${esc(g)}</button>`).join('')}</div><p class="desc" style="margin:8px 0 0">${tr('Puoi sceglierne più di uno. Il primo che selezioni è quello principale; in Progress l\'esercizio conta in tutti.','You can pick more than one. The first one you select is the main one; in Progress the exercise counts in all of them.')}</p></div>
   <div class="fg"><span class="lbl">${tr('Attrezzo','Equipment')}</span><div id="f-eq">${eqHtml()}</div></div>
   <div class="fg"><label for="f-note">${tr('Note aggiuntive','Additional notes')}</label><textarea id="f-note" class="note-in" maxlength="200" rows="3" placeholder="${tr('es. discesa lenta, presa stretta, pausa in basso…','e.g. slow negative, close grip, pause at the bottom…')}" autocomplete="off">${E?esc(E.note):''}</textarea></div>
   ${E&&!M?'':`<div class="fg"><span class="lbl">${tr('Numero di serie','Number of sets')}</span><div class="stepper"><button class="ico" data-a="nm" aria-label="-">${ic('minus')}</button><b id="f-ns">${XF.n}</b><button class="ico" data-a="np" aria-label="+">${ic('plus')}</button></div></div>`}
   ${M?`<div class="fg"><label for="f-tr">${tr('Ripetizioni per serie (fisse)','Reps per set (fixed)')}</label><input type="text" inputmode="numeric" id="f-tr" enterkeyhint="done" value="${E&&E.tr||10}" autocomplete="off"></div>`:''}`,
   `${E?`<button class="btn-danger" data-a="delex" data-e="${E.id}">${ic('trash')}${tr('Elimina','Delete')}</button>`:''}<span class="grow"></span><button class="btn-gold" data-a="saveex" data-e="${E?E.id:''}">${E?tr('Salva','Save'):tr('Aggiungi','Add')}</button>`);
}

let PDEL=null;
function askDelete(kind,id){PDEL={kind,id};const isDay=kind==='day';sheet(isDay?tr('Eliminare allenamento?','Delete workout?'):tr('Eliminare esercizio?','Delete exercise?'),`<p class="desc" style="margin:0">${tr('Questa operazione non si può annullare direttamente. Vuoi continuare?','This action cannot be directly undone. Do you want to continue?')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="confirmdelete">${tr('Elimina','Delete')}</button>`)}
const undoSnap=(msg)=>{const snap=JSON.stringify(S);return()=>toast(msg,tr('Annulla','Undo'),()=>{S=norm(JSON.parse(snap));flush();route()})};
document.addEventListener('click',ev=>{
  const g=ev.target.closest('[data-go]');if(g){if(g.dataset.start){S.last=g.dataset.start;save()}location.hash=g.dataset.go;return}
  const tb=ev.target.closest('[data-tab]');if(tb){goTab(tb.dataset.tab);return}
  const t=ev.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,{e:E,d:ED}=S?findE(t.dataset.e):{};
  const curDay=()=>{const m=location.hash.match(/^#(?:day\/|staff\/c\/\d+\/)(.+)$/);return m&&S.days.find(d=>d.id==m[1])};
  switch(a){
   case 'ob_lang':OB.lang=t.dataset.k;renderOnb();break;
   case 'ob_sex':OB.sex=t.dataset.k;renderOnb();break;
   case 'ob_mode':OB.mode=t.dataset.k;renderOnb();break;
   case 'ob_seed':OB.seed=t.dataset.k=='1';renderOnb();break;
   case 'ob_next':obNext();break;
   case 'ob_back':if(OB.step>0){OB.step--;renderOnb()}break;
   case 'back':if(history.length>1)history.back();else goTab(/^#settings/.test(location.hash)?'settings':'workouts');break;
   case 'closesheet':closeSheet();break;
   case 'finish':{const D=S.days.find(d=>d.id==t.dataset.d);if(!D)break;if(!nDone(D)){toast(tr('Registra almeno una serie prima di terminare.','Log at least one set before finishing.'));break}S.last=D.id;flush();goTab('home');break}

   case 'streak':V.pm='records';goTab('progress');break;
   case 'contextedit':{const id=t.dataset.id,k=t.dataset.k;closeSheet();if(k==='day')dayForm(S.days.find(d=>d.id==id));else{const z=findE(id);if(z.e)exForm(z.e)}break}
   case 'contextdelete':{const id=t.dataset.id,k=t.dataset.k;askDelete(k,id);break;}
   case 'savedinfo':savedSheet();break;
   case 'saveretry':{closeSheet();flush();toast(SV.st=='saved'?tr('Salvato','Saved'):tr('Ancora niente da fare: libera memoria e riprova.','Still no luck: free up storage and try again.'));break}
   case 'syncretry':{closeSheet();if(acctOn()){SYNC.state='pending';paintSaved();doSync()}break}
   case 'newday':dayForm(null);break;
   case 'editday':dayForm(S.days.find(d=>d.id==t.dataset.d));break;
   case 'saveday':{const n=$('f-n').value.trim();if(!n){toast(tr('Scrivi il nome dell\'allenamento','Enter the workout name'));break}
     if(t.dataset.d){const d=S.days.find(d=>d.id==t.dataset.d);d.n=n;flush();closeSheet();render()}else{const d={id:uid(),n,color:null,e:[]};S.days.push(d);flush();closeSheet();location.hash=dayHash(d.id)}break}
   case 'delday':{const D=S.days.find(d=>d.id==t.dataset.d);if(!D)break;askDelete('day',D.id);break}
   case 'confirmdelete':{const q=PDEL;PDEL=null;closeSheet();if(!q)break;if(q.kind==='day'){const D=S.days.find(d=>d.id==q.id);if(!D)break;const u=undoSnap(tr('Allenamento eliminato','Workout deleted'));S.days=S.days.filter(d=>d.id!=q.id);if(S.last==q.id)S.last=null;flush();u();if(/^#(day\/|staff\/c\/\d+\/)/.test(location.hash))goBackFromDay();else render()}else{const found=findE(q.id),D=found.d,E=found.e;if(!D||!E)break;const u=undoSnap(tr('Esercizio eliminato','Exercise deleted'));D.e=D.e.filter(x=>x.id!=q.id);flush();u();render()}break}
   case 'newex':exForm(null);break;
   case 'editex':exForm(E);break;
   case 'pickg':{const g=t.dataset.g,k=XF.gs.indexOf(g);if(k>=0){if(XF.gs.length==1){toast(tr('Serve almeno un gruppo muscolare','At least one muscle group is needed'));break}XF.gs.splice(k,1)}else XF.gs.push(g);document.querySelectorAll('#f-g .chip').forEach(c=>{const on=XF.gs.includes(c.dataset.g);c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});break}
   case 'pickeq':{XF.eq=XF.eq==t.dataset.k?'':t.dataset.k;XF.bw=XF.eq=='bb'?(XF.bw||20):null;$('f-eq').innerHTML=eqHtml();break}
   case 'pickbw':XF.bw=+t.dataset.v;$('f-eq').innerHTML=eqHtml();break;
   case 'nm':XF.n=Math.max(1,XF.n-1);$('f-ns').textContent=XF.n;break;
   case 'np':XF.n=Math.min(10,XF.n+1);$('f-ns').textContent=XF.n;break;
   case 'saveex':{const n=$('f-n').value.trim();if(!n){toast(tr('Scrivi il nome dell\'esercizio','Enter the exercise name'));break}const note=$('f-note').value.trim();
     const trv=isM()?Math.max(1,Math.min(100,Math.round(num($('f-tr').value)||10))):null;
     if(t.dataset.e){E.n=n;E.gs=XF.gs.slice();E.g=E.gs[0];E.note=note;E.eq=XF.eq;E.bw=XF.eq=='bb'?XF.bw:null;if(isM()){E.tr=trv;while(E.s.length<XF.n){const l=E.s.at(-1);E.s.push({p:l?l.p.slice():b7(),c:b7()})}while(E.s.length>XF.n)E.s.pop()}}
     else{const D=curDay();if(!D)break;const nid=uid();EXO.add(nid);D.e.push({id:nid,n,g:XF.gs[0],gs:XF.gs.slice(),note,eq:XF.eq,bw:XF.eq=='bb'?XF.bw:null,tr:trv,s:Array.from({length:XF.n},()=>({p:b7(),c:b7()}))})}
     flush();closeSheet();render();if(!t.dataset.e)setTimeout(()=>window.scrollTo(0,document.body.scrollHeight),50);break}
   case 'delex':{askDelete('ex',t.dataset.e);break}
   case 'adds':{const l=E.s.at(-1);E.s.push({p:l?l.p.slice():b7(),c:b7()});flush();render();break}
   case 'rms':if(E.s.length>1){const l=E.s.at(-1);const hadData=l.c.some(x=>x!=null);const u=undoSnap(tr('Serie rimossa','Set removed'));E.s.pop();flush();render();if(hadData)u()}break;
   case 'extog':{const xe=t.closest('.ex');if(!xe)break;const on=!xe.classList.contains('open');xe.classList.toggle('open',on);on?EXO.add(xe.id.slice(2)):EXO.delete(xe.id.slice(2));const tg=xe.querySelector('.ex-tg'),ch=xe.querySelector('.ex-chev');if(tg)tg.setAttribute('aria-expanded',on);if(ch)ch.setAttribute('aria-expanded',on);if(!on&&t.closest('.ex-body'))xe.scrollIntoView({block:'nearest',behavior:'smooth'});break}
   case 'dayexpand':{const D0=curDay();if(!D0)break;D0.e.forEach(e=>EXO.add(e.id));render();break}
   case 'daycollapse':{const D0=curDay();if(!D0)break;D0.e.forEach(e=>EXO.delete(e.id));render();break}
   case 'drop':{const st=t.closest('.set'),on=!st.classList.contains('open');st.classList.toggle('open',on);if(st.dataset.k)DROPM.set(st.dataset.k,on);t.setAttribute('aria-expanded',on);break}
   case 'same':{const s=E.s[+t.dataset.s];if(!has(s.p)){toast(tr('Non c\'è una volta scorsa da ripetere: scrivi tu rep e peso.','There is no last time to repeat: enter reps and weight yourself.'));break}s.c=s.p.slice();s.c[6]=null;trackSet(E,+t.dataset.s);flush();render();break}
   case 'editset':setSheet(t.dataset.e,+t.dataset.s);break;
   case 'setsave':{const {e:X}=findE(ST.e);if(!X)break;const sI=ST.s,p=X.s[sI].p,g=j=>{const el=$('es-'+j),v=el?num(el.value):null;if(v!=null&&(v<0||v>5000))return undefined;return v};
     const vals=[0,1,2,3,4,5].map(g);if(vals.includes(undefined)){toast(tr('Valore non valido: usa solo numeri tra 0 e 5000 (per i decimali va bene la virgola).','Invalid value: use numbers between 0 and 5000 (a comma works for decimals).'));hap('warn');break}
     [0,1,2,3,4,5].forEach(j=>{p[j]=(j==1||j==4)?fromU(vals[j]):vals[j]});
     if(isM()&&has(X.s[sI].c)){const r=X.s[sI].c[6];X.s[sI].c=fixedVals(X,X.s[sI]).slice(0,6).concat([r]);X.s[sI].c[0]=X.s[sI].c[0]!=null?X.s[sI].c[0]:1;if(X.s[sI].c[1]==null)X.s[sI].c[1]=0}
     flush();closeSheet();render();break}
   case 'mdone':{const sI=+t.dataset.s,st=E.s[sI];if(has(st.c)){st.c=b7()}else{const v=fixedVals(E,st),r=st.c[6];st.c=[v[0]!=null?v[0]:1,v[1]!=null?v[1]:0,v[2],v[3],v[4],v[5],r];hap(25)}
     trackSet(E,sI);flush();render();break}
   case 'rest':restSheet(t.dataset.e,+t.dataset.s);break;
   case 'rpre':{const v=+t.dataset.v;$('rp-m').value=Math.floor(v/60);$('rp-s').value=v%60;document.querySelectorAll('.presets .chip').forEach(c=>c.classList.toggle('on',+c.dataset.v==v));break}
   case 'rpgo':{const sec=Math.round((num($('rp-m').value)||0)*60+(num($('rp-s').value)||0));if(sec<5||sec>5999){toast(tr('Scegli un tempo tra 5 secondi e 99 minuti','Pick a time between 5 seconds and 99 minutes'));hap('warn');break}closeSheet();startRest(RP.e,RP.s,sec);break}
   case 'addrest':{if(R&&!R.done){R.end+=15000;R.sec+=15;restTick();nativeStart(R.label,Math.ceil((R.end-Date.now())/1000),R.end);hap(12)}break}
   case 'plates':calcSheet(t.dataset.e,'plates');break;
   case 'max':calcSheet(t.dataset.e,'max');break;
   case 'uiset':{const k=t.dataset.k;let v=t.dataset.v;if(k=='fs'||k=='radius')v=+v;S.ui[k]=v;applyFs();flush();if(k=='mh')syncReminder();render();break}
   case 'uitog':{const k=t.dataset.k;S.ui[k]=S.ui[k]?0:1;if(k=='keep')keepAwake(false);flush();if(k=='maint')syncReminder();render();break}
   case 'platetog':{const v=+t.dataset.v,a=S.ui.plates[uL()],ix=a.indexOf(v);if(ix>=0){if(a.length>1)a.splice(ix,1)}else{a.push(v);a.sort((x,y)=>x-y)}flush();render();break}
   case 'barset':{S.ui.bar[uL()]=+t.dataset.v;flush();render();break}
   case 'dldismiss':{S.ui.dl=dkey();flush();render();break}
   case 'coachok':{delete META.coachNote;saveMeta();render();break}
   case 'maintclose':{const st=weekStats();sheet(tr('Chiudi la settimana','Close the week'),`<div class="stats" style="margin:0 0 12px"><div class="stat"><b>${st.done}<small>/${st.tot}</small></b><span>${tr('Serie completate','Sets completed')}</span></div><div class="stat"><b>${st.g}</b><span>${tr('Carichi mantenuti','Loads kept')}</span></div><div class="stat"><b>${st.up}</b><span>${tr('Con più carico','With more load')}</span></div></div><p class="desc" style="margin:0">${tr('Da fare solo a fine settimana. I risultati vanno nello storico e diventano "la volta scorsa".','Do this only at the end of the week. Results go to history and become "last time".')}</p>${weekWarn()}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-gold" data-a="maintgo">${tr('Chiudi settimana','Close week')}</button>`);break}
   case 'maintgo':{closeSheet();const u=undoSnap(tr('Settimana chiusa','Week closed'));roll(true);S.mc=dkey();flush();u();goTab('progress');break}
   case 'snaps':snapNames().then(ns=>{sheet(tr('Copie automatiche','Automatic copies'),ns.length?`<p class="desc" style="margin:0 0 10px">${tr('Una copia al giorno, le ultime 7. Tocca per ripristinare.','One copy a day, the last 7. Tap to restore.')}</p><div class="list">${ns.map(n=>`<button class="row" data-a="snaprest" data-n="${n}"><div class="row-main"><b>${fmtD(n.slice(5,15))}</b><span>${n.slice(5,15)}</span></div>${ic('chev','chev')}</button>`).join('')}</div>`:`<p class="desc" style="margin:0">${tr('Nessuna copia ancora: la prima viene creata alla prossima apertura dell\'app.','No copies yet: the first is created next time you open the app.')}</p>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`)});break;
   case 'snaprest':{const nm=t.dataset.n,cp=window.__cap,Fs=cp&&cp.Filesystem,Dr=cp&&cp.Directory;if(!Fs||!/^snap-\d{4}-\d\d-\d\d\.json$/.test(nm))break;
     Fs.readFile({path:'snapshots/'+nm,directory:Dr.Data,encoding:'utf8'}).then(r=>{const j=JSON.parse(typeof r.data=='string'?r.data:'');if(!j||!Array.isArray(j.days))throw 0;closeSheet();const u=undoSnap(tr('Copia ripristinata','Copy restored'));S=norm(j);flush();applyFs();u();goTab('home')}).catch(()=>toast(tr('Non riesco a leggere questa copia: forse è danneggiata. Provane un\'altra data oppure importa un backup esportato.','I cannot read this copy: it may be damaged. Try another date or import an exported backup.')));break}
   case 'skiprest':{if(R&&!R.done){const v=finishRest(true);toast(tr('Recupero registrato: ','Rest logged: ')+clock(v))}stopRest();break}
   case 'pm':V.pm=t.dataset.m;render();break;
   case 'tg':{const g=t.dataset.g;V.h=V.h.includes(g)?V.h.filter(x=>x!=g):[...V.h,g];if(!V.h.length)V.h=['AVG'];render();break}
   case 'setaccent':{const k=t.dataset.k;if(!ACCENTS[k])break;S.accent=k;if(CTX.mode=='self'){try{localStorage.setItem('tr_accent',k)}catch(_){}document.documentElement.classList.add('theming');applyAccent(k);setTimeout(()=>document.documentElement.classList.remove('theming'),400)}flush();render();hap(12);break}
   case 'theme':{const k=t.dataset.t;S.theme=k;if(CTX.mode!='self'){flush();render();break}try{localStorage.setItem('tr_theme',k)}catch(_){}const r=document.documentElement;r.classList.add('theming');if(k=='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',k);applyAccent();flush();render();setTimeout(()=>r.classList.remove('theming'),400);break}
   case 'setlang':S.lang=t.dataset.k;if(CTX.mode=='self'){try{localStorage.setItem('tr_lang',S.lang)}catch(_){}document.documentElement.lang=S.lang;$('nav').innerHTML=''}flush();syncReminder();render();break;
   case 'setmode':{const pend=S.roll<lastSun();S.mode=t.dataset.k;if(!pend)S.roll=lastSun();if(isM())fillTargets();flush();syncReminder();render();toast(isM()?tr('Scheda mantenimento attiva','Maintenance plan on'):tr('Scheda progresso attiva','Progress plan on'));break}
   case 'setfs':S.ui.fs=+t.dataset.k;applyFs();flush();render();break;
   case 'hstog':{const k=t.dataset.k;S.ui.hs[k]=S.ui.hs[k]?0:1;flush();render();break}
   case 'wsheet':weightSheet();break;
   case 'wsave':{const i=$('ws-in')||$('w-in'),v=num(i?i.value:'');if(!v||v<20||v>400){toast(tr('Il peso sembra sbagliato: scrivilo in kg, tra 20 e 400 (per esempio 72,5).','That weight looks wrong: enter it in kg, between 20 and 400 (for example 72.5).'));hap('warn');break}
     const k=dkey(),x=S.wlog.find(w=>w.d==k);if(x)x.w=v;else S.wlog.push({d:k,w:v});S.wlog.sort((a,b)=>a.d<b.d?-1:1);if(S.profile)S.profile.w=v;flush();closeSheet();render();toast(tr('Peso salvato','Weight saved'));break}
   case 'wdel':{const u=undoSnap(tr('Pesata eliminata','Entry deleted'));S.wlog=S.wlog.filter(x=>x.d!=t.dataset.d);flush();u();render();break}
   case 'editprof':profSheet();break;
   case 'pfsex':PF.sex=t.dataset.k;document.querySelectorAll('#pf-sex button').forEach(b=>b.classList.toggle('on',b.dataset.k==PF.sex));break;
   case 'pfsave':{const n=$('pf-n').value.trim(),h=num($('pf-h').value),w=num($('pf-w').value),ag=num($('pf-a').value);
     if(!ag||ag<10||ag>100){toast(tr('Età non valida (10-100 anni)','Invalid age (10-100 years)'));break}
     if(!n){toast(tr('Scrivi il tuo nome','Enter your name'));break}if(!h||h<100||h>250){toast(tr('Altezza non valida (100-250 cm)','Invalid height (100-250 cm)'));break}
     const sn=$('pf-s').value.trim();if(apiOn()&&!NAME_RE.test(sn)){toast(tr('Scrivi il cognome','Enter the last name'));break}
     S.profile={name:n,surname:sn,sex:PF.sex,age:Math.round(ag),h,w:w||(S.profile&&S.profile.w)||null,country:$('pf-c').value};
     if(w&&w>=20&&w<=400){const k=dkey(),x=S.wlog.find(q=>q.d==k);if(x)x.w=w;else S.wlog.push({d:k,w});S.wlog.sort((a,b)=>a.d<b.d?-1:1)}
     flush();closeSheet();render();break}
   case 'addg':{const i=$('ng'),n=i.value.trim();if(!n)break;if(S.g.some(x=>x.toLowerCase()==n.toLowerCase())){toast(tr('Questo gruppo esiste già','This group already exists'));break}S.g.push(n);flush();render();break}
   case 'renameg':{const g=t.dataset.g;sheet(tr('Rinomina gruppo','Rename group'),`<div class="fg"><label for="rg-n">${tr('Nome del gruppo','Group name')}</label><input type="text" id="rg-n" maxlength="40" value="${esc(g)}" autocomplete="off"></div><p class="desc" style="margin:0">${tr('Il nuovo nome vale ovunque: esercizi, progressi e storico. Il colore resta lo stesso.','The new name applies everywhere: exercises, progress and history. The color stays the same.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="renamego" data-g="${esc(g)}">${tr('Salva','Save')}</button>`);break}
   case 'renamego':{const old=t.dataset.g,i=$('rg-n'),n=i?i.value.trim().slice(0,40):'';if(!n){toast(tr('Scrivi un nome','Enter a name'));break}
     if(n==old){closeSheet();break}
     if(S.g.some(x=>x!=old&&x.toLowerCase()==n.toLowerCase())){toast(tr('Questo gruppo esiste già','This group already exists'));break}
     S.g=S.g.map(x=>x==old?n:x);if(S.gc)delete S.gc[old];
     S.days.forEach(d=>d.e.forEach(e=>{if(e.g==old)e.g=n;if(Array.isArray(e.gs))e.gs=e.gs.map(x=>x==old?n:x)}));
     S.hist.forEach(h=>{if(h.v&&Object.prototype.hasOwnProperty.call(h.v,old)){h.v[n]=h.v[old];delete h.v[old]}});
     closeSheet();flush();render();toast(tr('Gruppo rinominato','Group renamed'));break}
   case 'delg':{const gn=t.dataset.g;const used=S.days.reduce((a,d)=>a+d.e.filter(e=>exG(e).includes(gn)).length,0);if(used){toast(tr(`${used} ${pl(used,'esercizio usa','esercizi usano','','')} questo gruppo: cambialo prima`,`${used} ${pl(used,'','','exercise uses','exercises use')} this group: change it first`));break}S.g=S.g.filter(x=>x!=gn);if(S.gc)delete S.gc[gn];flush();render();break}
   case 'rollnow':sheet(tr('Chiudere la settimana?','Close the week?'),`<p class="desc" style="margin:0">${tr('Da fare solo a fine settimana, quando hai finito tutti gli allenamenti. I risultati attuali vanno nello storico e diventano "la volta scorsa"; i campi di questa settimana si svuotano.','Do this only at the end of the week, once all workouts are done. Current results go to history and become "last time"; this week\'s fields are cleared.')}</p>${weekWarn()}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-gold" data-a="rollgo">${tr('Chiudi settimana','Close week')}</button>`);break;
   case 'rollgo':{closeSheet();const u=undoSnap(tr('Settimana chiusa','Week closed'));roll(true);S.mc=dkey();flush();u();goTab('progress');break}
   case 'exgo':{const D0=curDay();if(!D0)break;FX[D0.id]=t.dataset.e;V.ov=0;render();window.scrollTo(0,0);break}
   case 'exov':V.ov=!V.ov;render();break;
   case 'exprev':case 'exnext':{const D0=curDay();if(!D0)break;const i=D0.e.findIndex(x=>x.id==FX[D0.id]),n=i+(a=='exnext'?1:-1);
     if(n>=D0.e.length){V.ov=1;render();const fb=$('fin');if(fb&&fb.scrollIntoView)fb.scrollIntoView({block:'center'});break}
     if(n<0)break;FX[D0.id]=D0.e[n].id;render();window.scrollTo(0,0);hap(12);break}
   case 'ss':{const D=ED,i=D?D.e.indexOf(E):-1;if(i<1)break;const on=ssToggle(D,i);flush();render();toast(on?tr('Superset creato','Superset created'):tr('Superset rimosso','Superset removed'));hap(12);break}
   case 'dupex':{const D=ED;if(!E||!D)break;if(D.e.length>=60){toast(tr('Massimo 60 esercizi per allenamento','Maximum 60 exercises per workout'));break}
     const u=undoSnap(tr('Esercizio copiato','Exercise copied')),n=copyEx(E);D.e.splice(D.e.indexOf(E)+1,0,n);EXO.add(n.id);flush();render();u();
     setTimeout(()=>{const x=$('x_'+n.id);if(x&&x.scrollIntoView)x.scrollIntoView({block:'nearest',behavior:'smooth'})},80);break}
   case 'dupday':{const D=S.days.find(d=>d.id==t.dataset.d);if(!D)break;if(S.days.length>=20){toast(tr('Massimo 20 allenamenti','Maximum 20 workouts'));break}
     const u=undoSnap(tr('Allenamento copiato','Workout copied'));S.days.splice(S.days.indexOf(D)+1,0,copyDay(D));flush();render();u();break}
   case 'csv':csvSheet();break;
   case 'csvgo':csvExport(t.dataset.k);break;
   case 'exp':{const j=JSON.stringify(S);exportBackup(j).then(ok=>{if(!ok)expClipboard(j)});break}
   case 'pickbk':pickBackupFile();break;
   case 'imp':sheet(tr('Importa backup','Import backup'),`<div class="fg"><label for="bk">${tr('Incolla qui il backup','Paste the backup here')}</label><textarea id="bk"></textarea></div><div class="actions" style="margin-bottom:12px"><button class="btn-ghost sm" data-a="pickbk">${tr('Scegli file .json','Choose .json file')}</button></div><p class="desc" style="margin:0">${tr('Sostituisce i dati attuali. Accetta anche i backup della vecchia app Training.','Replaces current data. Old Training app backups are accepted too.')}</p>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-gold" data-a="impgo">${tr('Importa','Import')}</button>`);break;
   case 'impgo':{try{const j=JSON.parse($('bk').value);if(!j||!Array.isArray(j.days))throw 0;const u=undoSnap(tr('Backup importato','Backup imported'));S=norm(j);if(!S.profile&&AUTH)S.profile=profFromUser(AUTH.user);if(!S.profile){flush();closeSheet();startOnb(true);break}flush();closeSheet();u();goTab('home')}catch(e){toast(tr('Questo testo non sembra un backup di Training. Copialo di nuovo per intero (inizia con { e finisce con }) oppure scegli il file .json.','This text does not look like a Training backup. Copy it again in full (it starts with { and ends with }) or pick the .json file.'))}break}
   case 'wipe':sheet(tr('Cancellare tutti i dati?','Delete all data?'),`<p class="desc" style="margin:0">${tr('Allenamenti, esercizi, serie, peso e storico vengono eliminati da questo telefono. Ripartirai dalla configurazione iniziale.','Workouts, exercises, sets, weight and history are deleted from this phone. You will restart from the initial setup.')}</p>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-danger" data-a="wipego">${tr('Cancella tutto','Delete everything')}</button></div>`.replace('</div>',''));break;
   case 'wipego':{closeSheet();S=norm({g:GR,days:[],hist:[],roll:lastSun(),lang:S.lang});if(AUTH){META.sent={};S.profile=null}flush();startOnb(false,AUTH?AUTH.user:null);break}
   default:cloudClick(a,t)
  }
});
/* ---------- bridge Capacitor (no-op su web) ---------- */
function syncStatus(){const c=window.__cap&&window.__cap.StatusBar;if(!c)return;const r=document.documentElement;
  const dark=r.getAttribute('data-theme')=='dark'||(r.getAttribute('data-theme')!='light'&&(r.getAttribute('data-sys')=='dark'||matchMedia('(prefers-color-scheme:dark)').matches));
  try{c.setStyle({style:dark?c.Style.Dark:c.Style.Light});c.setBackgroundColor({color:dark?'#09090B':'#FAFAFA'})}catch(e){}}
function capInit(){const c=window.__cap;if(!c)return;
  try{c.SplashScreen&&c.SplashScreen.hide({fadeOutDuration:200}).catch(()=>{})}catch(e){}
  try{c.App&&c.App.addListener('appUrlOpen',ev=>deepLink(ev&&ev.url))}catch(e){}
  try{c.App&&c.App.addListener('backButton',({canGoBack})=>{if($('sheet-root').firstElementChild){closeSheet();return}if(canGoBack)history.back();else c.App.exitApp()})}catch(e){}
  try{if(c.Keyboard){c.Keyboard.addListener('keyboardWillShow',()=>document.body.classList.add('kb'));c.Keyboard.addListener('keyboardWillHide',()=>document.body.classList.remove('kb'))}}catch(e){}
}
function firstRun(){if(hadStore)return;try{if(localStorage.getItem('tr_seeded'))return;localStorage.setItem('tr_seeded','1')}catch(e){}
  sheet('Vuoi un esempio per iniziare?','<p class="desc" style="margin:0">Puoi usare un allenamento di esempio per capire come funziona, oppure partire da zero.</p>',
  `<button class="btn-ghost" data-a="seedzero">Inizia da zero</button><span class="grow"></span><button class="btn-gold" data-a="seedex">Usa esempio</button>`)}
window.__setSys=function(dark){document.documentElement.setAttribute('data-sys',dark?'dark':'light');applyAccent(curAccent())};
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){flush();if(CTX.mode!='self')ctxPush()}else{tick();if(R)restTick();autoSnapshot();if(AUTH&&CTX.mode=='self')pullSync()}});
window.addEventListener('pagehide',()=>{if(S){flush();if(CTX.mode!='self')ctxPush()}});
window.addEventListener('online',()=>{if(AUTH&&CTX.mode=='self'){SYNC.state='pending';doSync()}});
(async()=>{
  applyAccent(curAccent());
  await loadAuth();
  S=await load();
  capInit();setInterval(tick,6e4);
  if(apiOn()){
    if(!AUTH){if(S){document.documentElement.lang=S.lang;applyFs();autoSnapshot()}showAuth('login');return}
    if(S&&META.uid!=null&&META.uid!=AUTH.user.id)S=null;
    if(!S||!S.profile){const r=await initialPull();if(r&&!r.ok&&AUTH)showAuth('login',{email:AUTH.user.email,err:errMsg(r)});notifInit();return}
  }
  S=S||norm({g:GR,days:[],hist:[],roll:lastSun()});
  document.documentElement.lang=S.lang;repairAllPR();
  if(AUTH)applyUiFromS();else applyFs();
  tick();notifInit();autoSnapshot();
  if(!S.profile)startOnb(hadStore);else{route();syncReminder()}
  if(AUTH)pullSync();
})();
