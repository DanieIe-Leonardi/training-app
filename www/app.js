'use strict';
let CTX={mode:'self'};
const KEY='training_state_v2',KEYB='training_state_v2_bak';
const THEMES={
 violet:{light:{accent:'#6857E8',ink:'#FFFFFF',soft:'#EEEBFF',hero:'#4338B9',hero2:'#9A78FF',gradient:'linear-gradient(135deg,#5142C9 0%,#9274F6 100%)'},dark:{accent:'#A99AFF',ink:'#171329',soft:'#30285B',hero:'#35277D',hero2:'#8068E8',gradient:'linear-gradient(135deg,#332675 0%,#6851C9 100%)'}},
 blue:{light:{accent:'#3478F6',ink:'#FFFFFF',soft:'#E8F0FF',hero:'#1747A6',hero2:'#58A4FF',gradient:'linear-gradient(135deg,#2456CB 0%,#4D9AF7 100%)'},dark:{accent:'#82B5FF',ink:'#0D1A31',soft:'#1D3459',hero:'#173A79',hero2:'#347FE2',gradient:'linear-gradient(135deg,#17356E 0%,#2866BC 100%)'}},
 teal:{light:{accent:'#149D9A',ink:'#FFFFFF',soft:'#E1F7F5',hero:'#075C63',hero2:'#38C6B8',gradient:'linear-gradient(135deg,#087B82 0%,#42C7B4 100%)'},dark:{accent:'#58D4C8',ink:'#082B2B',soft:'#174745',hero:'#10565A',hero2:'#2BA99C',gradient:'linear-gradient(135deg,#10484F 0%,#238C83 100%)'}},
 emerald:{light:{accent:'#199B69',ink:'#FFFFFF',soft:'#E1F5EB',hero:'#07583D',hero2:'#46C58C',gradient:'linear-gradient(135deg,#08754F 0%,#44BF84 100%)'},dark:{accent:'#62D6A0',ink:'#0C2B1E',soft:'#194B39',hero:'#104C37',hero2:'#2CA978',gradient:'linear-gradient(135deg,#104832 0%,#278B62 100%)'}},
 rose:{light:{accent:'#DF6385',ink:'#FFFFFF',soft:'#FCEAF0',hero:'#8C3151',hero2:'#F18BA8',gradient:'linear-gradient(135deg,#B83F68 0%,#F18CA8 100%)'},dark:{accent:'#F39AB4',ink:'#351421',soft:'#54283A',hero:'#6E2C46',hero2:'#C85B81',gradient:'linear-gradient(135deg,#67253F 0%,#B84F75 100%)'}},
 orange:{light:{accent:'#E47742',ink:'#FFFFFF',soft:'#FFF0E8',hero:'#91401D',hero2:'#F4A06B',gradient:'linear-gradient(135deg,#B94D27 0%,#F39B61 100%)'},dark:{accent:'#FFB184',ink:'#35190F',soft:'#59301F',hero:'#70351F',hero2:'#C96B3D',gradient:'linear-gradient(135deg,#6E321D 0%,#B95F36 100%)'}},
 slate:{light:{accent:'#687385',ink:'#FFFFFF',soft:'#EDF0F4',hero:'#303A49',hero2:'#909BAA',gradient:'linear-gradient(135deg,#3E4A5B 0%,#929CAB 100%)'},dark:{accent:'#B3BECC',ink:'#1B222B',soft:'#343E4C',hero:'#2F3947',hero2:'#697789',gradient:'linear-gradient(135deg,#283341 0%,#566477 100%)'}}
};
const ACCENT_MIGRATION={red:'rose',coral:'orange',yellow:'orange',amber:'orange',lime:'emerald',grass:'emerald',cyan:'teal',sky:'blue',indigo:'violet',purple:'violet',magenta:'rose',pink:'rose',brown:'orange',wine:'rose'};
const normalizedAccent=a=>THEMES[a]?a:(isHexAcc(a)?String(a).toUpperCase():(ACCENT_MIGRATION[a]||'violet'));
const ACCENT_EN={violet:'Violet',blue:'Blue',teal:'Teal',emerald:'Emerald',rose:'Rose',orange:'Orange',slate:'Slate'};
const ACCENT_LBL={violet:'Viola',blue:'Blu',teal:'Turchese',emerald:'Smeraldo',rose:'Rosa',orange:'Arancio',slate:'Ardesia'};
const isHexAcc=a=>/^#[0-9a-f]{6}$/i.test(String(a||''));
function themeFromHex(x){
  const[h,sa,l]=hex2hsl(x),S2=Math.max(15,sa),mid=Math.min(58,Math.max(45,l)),a=hsl2hex(h,S2,Math.min(l,48)),b=hsl2hex(h,S2,mid),da=hsl2hex(h,S2,Math.max(l,66)),db=hsl2hex(h,S2,Math.max(48,mid));
  return{light:{accent:a,ink:'#ffffff',soft:hsl2hex(h,Math.min(S2,90),94),hero:hsl2hex(h,Math.min(S2,75),20),hero2:b,gradient:`linear-gradient(135deg,${a},${b})`},
         dark:{accent:da,ink:hsl2hex(h,60,10),soft:hsl2hex(h,Math.min(S2,60),22),hero:hsl2hex(h,Math.min(S2,70),22),hero2:db,gradient:`linear-gradient(135deg,${hsl2hex(h,Math.min(S2,70),22)},${db})`}}}
const curAccent=()=>{try{const a=localStorage.getItem('tr_accent')||'violet';return normalizedAccent(a)}catch(e){return 'violet'}};
function applyAccent(name){
  const t=isHexAcc(name)?themeFromHex(name):(THEMES[name]||THEMES.violet),r=document.documentElement;
  const isDark=r.getAttribute('data-theme')=='dark'||
    (r.getAttribute('data-theme')!='light'&&
     (r.getAttribute('data-sys')=='dark'||matchMedia('(prefers-color-scheme:dark)').matches));
  const p=isDark?t.dark:t.light;
  r.style.setProperty('--accent',p.accent);
  r.style.setProperty('--accent-ink',p.ink);
  r.style.setProperty('--accent-soft',p.soft);
  r.style.setProperty('--hero',p.hero);
  r.style.setProperty('--hero-2',p.hero2);
  r.style.setProperty('--theme-gradient',p.gradient||`linear-gradient(135deg,${p.hero},${p.hero2})`);
  r.setAttribute('data-accent',isHexAcc(name)?'custom':name);
  syncStatus();
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>applyAccent(curAccent()));
const GR=['Petto','Schiena','Bicipiti','Tricipiti','Quadricipiti','Femorali','Polpacci','Spalle','Avambracci'];
const CO={Petto:'#F0616D',Schiena:'#4C9BFF',Bicipiti:'#FFA94D',Tricipiti:'#C77DFF',Quadricipiti:'#4FD18B',Femorali:'#2BD4B4',Polpacci:'#F2C94C',Spalle:'#5CC8FF',Avambracci:'#F78FB3'};
const DAYC=['#6C5CFF','#00B8D9','#FF6B8B','#F5A524','#2BD4A0','#FF8A5B'];
const SEED=[{"n":"Chest and Back","e":[{"n":"Bench press 30°","g":"Petto","note":"","s":[[[9,30,1,null,null,null,120],[null,null,null,null,null,null,120]],[[6,35,2,null,null,null,120],[null,null,null,null,null,null,120]],[[4,35,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Chest press","g":"Petto","note":"","s":[[[10,128,3,null,null,null,120],[null,null,null,null,null,null,120]],[[9,120,3,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pectoarl machine","g":"Petto","note":"","s":[[[12,85,2,null,null,null,120],[null,null,null,null,null,null,120]],[[9,85,3,null,null,null,120],[null,null,null,null,null,null,120]],[[8,85,3,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Cables row up","g":"Schiena","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine bar","g":"Schiena","note":"","s":[[[10,70,1,7,60,1,120],[null,null,null,null,null,null,120]],[[9,70,1,7,60,1,120],[null,null,null,null,null,null,120]],[[8,70,1,7,60,1,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine narrow","g":"Schiena","note":"","s":[[[9,112,2,10,65,2,120],[null,null,null,null,null,null,120]],[[6,112,2,9,65,2,120],[null,null,null,null,null,null,120]],[[6,112,2,8,65,2,120],[null,null,null,null,null,null,120]]]},{"n":"Single narrow pulley","g":"Schiena","note":"","s":[[[11,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[9,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,45,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Hyperextension","g":"Schiena","note":"","s":[[[9,17.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[8,17.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Legs","e":[{"n":"Ack squat","g":"Quadricipiti","note":"","s":[[[12,80,1,null,null,null,120],[13,80,1,null,null,null,120]],[[11,80,2,null,null,null,120],[12,80,1,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single leg extension","g":"Quadricipiti","note":"2s + / low negative","s":[[[13,75,2,null,null,null,120],[13,75,1,null,null,null,120]],[[11,75,1,null,null,null,120],[12,75,1,null,null,null,120]],[[11,75,2,null,null,null,120],[11,75,1,null,null,null,120]]]},{"n":"Leg press","g":"Quadricipiti","note":"","s":[[[10,165,1,null,null,null,120],[10,165,1,null,null,null,120]],[[9,165,1,null,null,null,120],[7,165,1,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Leg extension","g":"Quadricipiti","note":"low negative","s":[[[9,105,0,3,105,1,120],[9,105,0,4,105,1,120]],[[8,105,1,3,105,1,120],[8,105,0,4,105,1,120]],[[6,105,1,3,105,1,120],[6,105,0,4,105,2,120]]]},{"n":"Standing leg curl","g":"Femorali","note":"","s":[[[16,60,2,null,null,null,120],[17,60,3,null,null,null,120]],[[13,60,3,null,null,null,120],[14,60,3,null,null,null,120]],[[11,60,2,null,null,null,120],[12,60,3,null,null,null,120]]]},{"n":"Calves press","g":"Polpacci","note":"","s":[[[18,200,0,4,200,1,120],[19,200,1,4,200,1,120]],[[14,200,1,3,200,1,120],[15,200,1,3,200,0,120]],[[11,200,1,3,200,1,120],[12,200,1,3,200,0,120]]]}]},{"n":"Arms","e":[{"n":"Single push down straps","g":"Tricipiti","note":"","s":[[[11,20,3,7,12.5,2,120],[null,null,null,null,null,null,120]],[[9,20,4,6,12.5,2,120],[null,null,null,null,null,null,120]],[[7,20,3,6,12.5,2,120],[null,null,null,null,null,null,120]]]},{"n":"Push down bar","g":"Tricipiti","note":"","s":[[[27,80,0,null,null,null,120],[null,null,null,null,null,null,120]],[[20,80,0,null,null,null,120],[null,null,null,null,null,null,120]],[[13,80,0,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single dumbell french press","g":"Tricipiti","note":"","s":[[[13,16,1,7,12,2,120],[null,null,null,null,null,null,120]],[[9,16,1,5,12,2,120],[null,null,null,null,null,null,120]],[[9,16,3,4,12,2,120],[null,null,null,null,null,null,120]]]},{"n":"Cable curl superset","g":"Bicipiti","note":"","s":[[[5,32.5,0,null,null,null,120],[null,null,null,null,null,null,120]],[[5,32.5,2,null,null,null,120],[null,null,null,null,null,null,120]],[[5,32.5,4,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Curl scott bench + curl","g":"Bicipiti","note":"","s":[[[11,15,0,6,16,1,120],[null,null,null,null,null,null,120]],[[10,15,1,6,16,1,120],[null,null,null,null,null,null,120]],[[5,17.5,1,7,16,1,120],[null,null,null,null,null,null,120]]]},{"n":"Single cable curl","g":"Bicipiti","note":"","s":[[[9,20,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,20,2,null,null,null,120],[null,null,null,null,null,null,120]],[[6,20,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Upper forearms push","g":"Avambracci","note":"","s":[[[13,40,1,7,32.5,2,120],[null,null,null,null,null,null,120]],[[12,48,1,7,32.5,2,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lower forearm pull","g":"Avambracci","note":"","s":[[[11,37.5,1,null,null,null,120],[null,null,null,null,null,null,120]],[[10,37.5,1,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Legs and shoulders","e":[{"n":"Stiff-legged deadlift","g":"Femorali","note":"","s":[[[12,32,1,null,null,null,120],[null,null,null,null,null,null,120]],[[11,32,1,null,null,null,120],[null,null,null,null,null,null,120]],[[9,32,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Single standing leg curl","g":"Femorali","note":"","s":[[[11,68,2,null,null,null,120],[12,60,2,null,null,null,120]],[[10,60,2,null,null,null,128],[null,null,null,null,null,null,128]],[[9,60,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Leg curl","g":"Femorali","note":"","s":[[[10,60,2,7,45,1,120],[11,60,2,9,45,2,120]],[[8,60,2,7,45,1,120],[7,60,2,9,45,2,120]],[[6,60,1,6,45,1,120],[6,60,2,7,45,2,120]]]},{"n":"Seated leg curl","g":"Femorali","note":"","s":[[[8,60,2,null,null,null,120],[null,null,null,null,null,null,120]],[[8,60,3,null,null,null,120],[null,null,null,null,null,null,120]],[[8,60,5,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Calves press","g":"Polpacci","note":"","s":[[[18,200,1,4,200,1,120],[null,null,null,null,null,null,120]],[[14,200,1,3,200,0,120],[null,null,null,null,null,null,120]],[[11,200,1,3,200,0,120],[null,null,null,null,null,null,120]]]},{"n":"Leg extension","g":"Quadricipiti","note":"","s":[[[9,105,0,7,105,1,120],[null,null,null,null,null,null,120]],[[9,105,0,6,105,1,120],[null,null,null,null,null,null,120]],[[9,105,0,5,105,1,120],[null,null,null,null,null,null,120]]]},{"n":"Lateral push","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Db lateral","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]},{"n":"Upper body","e":[{"n":"Bench press","g":"Petto","note":"","s":[[[19,40,1,null,null,null,120],[null,null,null,null,null,null,120]],[[14,40,1,null,null,null,120],[null,null,null,null,null,null,120]],[[12,40,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pleck fly","g":"Petto","note":"","s":[[[11,85,3,null,null,null,120],[null,null,null,null,null,null,120]],[[10,85,4,null,null,null,120],[null,null,null,null,null,null,120]],[[9,85,4,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lat machine single","g":"Schiena","note":"","s":[[[9,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[7,45,1,null,null,null,120],[null,null,null,null,null,null,120]],[[6,45,1,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Pulley","g":"Schiena","note":"","s":[[[18,80,1,null,null,null,120],[null,null,null,null,null,null,120]],[[7,85,1,null,null,null,120],[null,null,null,null,null,null,120]],[[8,85,2,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Bench Curl + Hammer","g":"Bicipiti","note":"","s":[[[9,16,1,5,16,1,120],[null,null,null,null,null,null,120]],[[8,16,1,4,16,1,120],[null,null,null,null,null,null,120]],[[7,16,1,3,16,2,120],[null,null,null,null,null,null,120]]]},{"n":"Curl pulley","g":"Schiena","note":"","s":[[[8,40,1,5,30,2,120],[null,null,null,null,null,null,120]],[[6,40,1,5,30,2,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Cable push down + dip","g":"Tricipiti","note":"","s":[[[10,32.5,2,25,85,1,120],[null,null,null,null,null,null,120]],[[9,32.5,2,21,85,1,120],[null,null,null,null,null,null,120]],[[6,32.5,2,21,85,1,120],[null,null,null,null,null,null,120]]]},{"n":"Overhead triceps extension","g":"Tricipiti","note":"","s":[[[11,25,1,5,15,1,120],[null,null,null,null,null,null,120]],[[7,25,1,6,15,1,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]},{"n":"Lateral upper push","g":"Spalle","note":"","s":[[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]],[[null,null,null,null,null,null,120],[null,null,null,null,null,null,120]]]}]}];
const $=id=>document.getElementById(id),uid=()=>crypto.randomUUID?crypto.randomUUID():(Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,13);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hsl2hex=(h,s,l)=>{h=((+h%360)+360)%360;s=Math.min(100,Math.max(0,+s));l=Math.min(100,Math.max(0,+l));s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('').toUpperCase()};
const hex2hsl=x=>{const r=parseInt(x.slice(1,3),16)/255,g=parseInt(x.slice(3,5),16)/255,b=parseInt(x.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[Math.round(h)%360,Math.round(s*100),Math.round(l*100)]};
const normHex=v=>{v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():null};
const defCol=g=>CO[g]||hsl2hex([...String(g)].reduce((a,c)=>a+c.charCodeAt(0)*7,0)%360,70,62);
const GCOL='#8D95A3';
const col=g=>GCOL;
/* sfumature di grigio (solo per distinguere le linee del grafico storico) */
const gShade=g=>`color-mix(in srgb,var(--ink) ${Math.max(35,85-12*Math.max(0,S.g.indexOf(g)))}%,var(--surface))`;
const hap=ms=>{try{if(S&&S.ui&&S.ui.haptic===0)return;const c=window.__cap,H=c&&c.Haptics;
  if(H){if(ms==='warn')H.notification({type:c.NotificationType.Warning}).catch(()=>{});else if(Array.isArray(ms))H.notification({type:c.NotificationType.Success}).catch(()=>{});else H.impact({style:ms>=20?c.ImpactStyle.Medium:c.ImpactStyle.Light}).catch(()=>{});return}
  navigator.vibrate&&navigator.vibrate(ms==='warn'?[30,40,30]:ms)}catch(e){}};
const dayCol=d=>d.color||DAYC[0];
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
const prBadge=n=>{n=String(n);return `<svg class="prm" viewBox="0 0 40 44" role="img" aria-label="${tr('Nuovo record','New record')}"><path d="M11 2h7l4 10h-7z" fill="var(--accent)" opacity=".6"/><path d="M29 2h-7l-4 10h7z" fill="var(--accent)"/><circle cx="20" cy="29" r="13" fill="var(--warn)"/><circle cx="20" cy="29" r="10" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/><text x="20" y="${n.length>3?32.2:33}" text-anchor="middle" font-size="${n.length>3?8:10.5}" font-weight="800" fill="#fff" style="font-family:var(--font)">${n}</text></svg>`};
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
function exIcon(g){const c=col(g);return `<svg class="exi" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="${c}" opacity=".18"/><g fill="${c}"><rect x="21" y="22.8" width="6" height="2.4" rx="1"/><rect x="10" y="14" width="5.5" height="20" rx="1.5"/><rect x="32.5" y="14" width="5.5" height="20" rx="1.5"/><rect x="15.5" y="18" width="3.5" height="12" rx="1"/><rect x="29" y="18" width="3.5" height="12" rx="1"/></g></svg>`}
function trackSet(e,i){
  const c=e.s[i].c,k=dkey();
  if(CTX.mode=='self'&&has(c)){
    S.act[k]=Math.max(S.act[k]||0,S.days.reduce((a,d)=>a+nDone(d),0)||1);
    const D=findE(e.id).d,W=S.ui.widgets;
    if(D){const w=W.workout;if(w.started&&(w.day!==k||(w.id&&w.id!==D.id)))finishWorkoutTimer();if(!w.started)startWorkoutTimer(D.id);else if(!w.id)w.id=D.id}
    if(D&&nSets(D)>0){const pct=100*nDone(D)/nSets(D);if(pct>=80){const old=W.done.find(x=>x.d===k&&x.id===D.id);if(old)old.pct=Math.round(pct);else W.done.push({d:k,id:D.id,pct:Math.round(pct)});W.done=W.done.filter(x=>dayDiff(k,x.d)<=180).slice(-180)}}
  }
  refreshPR(e,{announce:true});checkLiftAchievements();save();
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
 water:'<path d="M12 3.2c3.3 4.1 5.7 6.9 5.7 10.1a5.7 5.7 0 0 1-11.4 0c0-3.2 2.4-6 5.7-10.1z"/>',scale:'<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 9.2a5.6 5.6 0 0 1 8 0M12 13.2l2-3"/>',play:'<path d="M8.5 5.8v12.4L18.6 12z"/>',stop:'<rect x="6.8" y="6.8" width="10.4" height="10.4" rx="2.4"/>',
 more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M13.5 7.5l3 3"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2h5"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 minus:'<path d="M6 12h12"/>',eq:'<path d="M6 9h12M6 15h12"/>',
 redo:'<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 paste:'<path d="M9 4h6v3H9zM7 5.5H5.5A1.5 1.5 0 0 0 4 7v12a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V7a1.5 1.5 0 0 0-1.5-1.5H17"/><path d="M8 12h8M8 16h5"/>',
 barbell:'<path d="M2 12h20M5 7.5v9M8 5.5v13M16 5.5v13M19 7.5v9"/>',car:'<path d="M3.5 15.5v-3l2-4.5h13l2 4.5v3zM3.5 15.5v2M20.5 15.5v2M6 12.5h12"/><circle cx="7.5" cy="15.5" r=".7"/><circle cx="16.5" cy="15.5" r=".7"/>',truck:'<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M3 11h18M9 5v6M15 5v6M6.5 17v2M17.5 17v2"/>',plane:'<path d="M21 15l-8-3V6.5a1.5 1.5 0 0 0-3 0V12l-8 3v1.5l8-1.5v3.5l-2 1.5V21l3.5-1 3.5 1v-2l-2-1.5V15l8 1.5z"/>',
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
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  export:'<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 flame:'<path d="M12 3c.9 3.4 5 5.4 5 10a5 5 0 0 1-10 0c0-2 .9-3.3 2-4.3.2 1.5.9 2.3 1.8 2.6C10.5 8.8 10.9 5.8 12 3z"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-1.4-1.2-1.7-1.2-2.8 0-.9.8-1.4 1.7-1.4H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><path d="M7.5 11h.01M9.5 7.5h.01M14 7h.01"/>',
 user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>'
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
const WIDGET_SIZES=['4x1','4x2','4x3','4x4','3x4','2x4','1x4','3x1','3x2','3x3','2x1','2x2','1x1','1x2','1x3','2x3'];
const WIDGET_ALLOWED={hydration:['3x2','2x2'],weeklyGoal:['2x2'],streak:['2x2'],rest:['4x3'],weight:['2x2'],pr:['2x2'],workoutTimer:['2x2'],trainingDays:['2x2'],strengthTrend:['2x2'],totalSets:['2x2'],liftedTotal:['2x2']};
const widgetSizesOf=id=>WIDGET_ALLOWED[id]||WIDGET_SIZES;
const WIDGET_DEFAULT_HIDDEN=['totalSets','trainingDays','strengthTrend','currentWorkout','exerciseCount','muscleFocus','weeklyActivity','bestSet'];
const WIDGET_ORDER=['hydration','streak','weight','pr','rest','workoutTimer','weeklyGoal','liftedTotal','totalSets','trainingDays','strengthTrend','currentWorkout','exerciseCount','muscleFocus','weeklyActivity','bestSet'];
const WIDGET_IDS=['hydration','streak','weight','pr','rest','workoutTimer','weeklyGoal','liftedTotal','totalSets','trainingDays','strengthTrend','currentWorkout','exerciseCount','muscleFocus','weeklyActivity','bestSet'];
const WIDGET_BG_IDS=['next','workouts',...WIDGET_IDS];
const WIDGET_META={
 hydration:{it:'Idratazione',en:'Hydration',icon:'water',size:'2x2'},
 streak:{it:'Streak attiva',en:'Active streak',icon:'flame',size:'2x2'},
 weight:{it:'Peso corporeo',en:'Body weight',icon:'scale',size:'2x2'},
 pr:{it:'PR tracker',en:'PR tracker',icon:'trophy',size:'2x2'},
 rest:{it:'Rest timer',en:'Rest timer',icon:'timer',size:'4x3'},
 workoutTimer:{it:'Workout timer',en:'Workout timer',icon:'timer',size:'2x2'},
 weeklyGoal:{it:'Obiettivo settimanale',en:'Weekly goal',icon:'target',size:'2x2'},
 liftedTotal:{it:'Chili sollevati',en:'Total lifted',icon:'dumb',size:'2x2'},
 totalSets:{it:'Serie completate',en:'Sets completed',icon:'check',size:'2x2'},
 trainingDays:{it:'Giorni attivi',en:'Active days',icon:'calendar',size:'2x2'},
 strengthTrend:{it:'Trend forza',en:'Strength trend',icon:'up',size:'2x2'},
 currentWorkout:{it:'Allenamento in corso',en:'Current workout',icon:'dumb',size:'2x2'},
 exerciseCount:{it:'Libreria esercizi',en:'Exercise library',icon:'list',size:'2x1'},
 muscleFocus:{it:'Focus muscolare',en:'Muscle focus',icon:'target',size:'2x2'},
 weeklyActivity:{it:'Attività settimanale',en:'Weekly activity',icon:'chart',size:'3x2'},
 bestSet:{it:'Miglior serie',en:'Best set',icon:'trophy',size:'2x2'}
};
function normWidgetPrefs(raw){
  raw=raw&&typeof raw=='object'?raw:{};
  const hidden=[...new Set((Array.isArray(raw.hidden)?raw.hidden:WIDGET_DEFAULT_HIDDEN).filter(x=>WIDGET_IDS.includes(x)))];
  const order=[...new Set((Array.isArray(raw.order)?raw.order:WIDGET_ORDER).filter(x=>WIDGET_IDS.includes(x)&&!hidden.includes(x)))];
  WIDGET_ORDER.forEach(x=>{if(!hidden.includes(x)&&!order.includes(x))order.push(x)});
  const workoutsHidden=!!raw.workoutsHidden;
  const layoutSource=Array.isArray(raw.layout)?raw.layout:['workouts',...order];
  const layout=[...new Set(layoutSource.filter(x=>x==='workouts'||(WIDGET_IDS.includes(x)&&!hidden.includes(x))))];
  if(!workoutsHidden&&!layout.includes('workouts'))layout.unshift('workouts');
  if(workoutsHidden){const i=layout.indexOf('workouts');if(i>=0)layout.splice(i,1)}
  WIDGET_ORDER.forEach(x=>{if(!hidden.includes(x)&&!layout.includes(x))layout.push(x)});
  const sizes={};if(raw.sizes&&typeof raw.sizes=='object')for(const [k,v] of Object.entries(raw.sizes))if(WIDGET_IDS.includes(k)&&widgetSizesOf(k).includes(v))sizes[k]=v;
  const backgrounds={};if(raw.backgrounds&&typeof raw.backgrounds=='object')for(const [k,v] of Object.entries(raw.backgrounds))if(WIDGET_BG_IDS.includes(k)&&['accent','default'].includes(v))backgrounds[k]=v;if(!Object.prototype.hasOwnProperty.call(backgrounds,'next'))backgrounds.next='accent';
  const w=raw.water&&typeof raw.water=='object'?raw.water:{};
  const log=(Array.isArray(w.log)?w.log:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({d:x.d,ml:Math.max(0,Math.min(10000,Math.round(+x.ml||0)))})).slice(-90);
  const r=raw.rest&&typeof raw.rest=='object'?raw.rest:{};
  const t=raw.workout&&typeof raw.workout=='object'?raw.workout:{};
  const sessions=(Array.isArray(t.sessions)?t.sessions:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d||'')&&+x.s>0).map(x=>({d:x.d,id:String(x.id||'').slice(0,80),s:Math.max(1,Math.min(86400,Math.round(+x.s||0)))})).slice(-240);
  const done=(Array.isArray(raw.done)?raw.done:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&typeof x.id=='string').map(x=>({d:x.d,id:x.id,pct:Math.max(80,Math.min(100,+x.pct||80))})).slice(-180);
  return{order,hidden,sizes,backgrounds,layout,workoutsHidden,water:{day:/^\d{4}-\d\d-\d\d$/.test(w.day||'')?w.day:dkey(),ml:Math.max(0,Math.min(10000,Math.round(+w.ml||0))),goal:Math.max(.5,Math.min(8,+w.goal||2.5)),log},rest:{endAt:Math.max(0,+r.endAt||0),duration:Math.max(15,Math.min(3600,+r.duration||90))},workout:{day:/^\d{4}-\d\d-\d\d$/.test(t.day||'')?t.day:'',started:Math.max(0,+t.started||0),id:String(t.id||'').slice(0,80),sessions},done};
}
function norm(j){
  const ju=j.ui&&typeof j.ui=='object'?j.ui:{},ver=+j.v||2,fx=a=>{const r=b7(a);if(ver<3)r[6]=null;return r};
  const pf=j.profile&&typeof j.profile=='object'?j.profile:null;
  const hs=Object.assign({stats:1,list:1,top:1,weight:1,banner:1,streak:1},j.ui&&j.ui.hs||{});
  const s={v:3,g:Array.isArray(j.g)&&j.g.length?j.g.map(String):[...GR],days:[],hist:[],roll:+j.roll||lastSun(),last:j.last||null,gc:{},
    lang:j.lang=='en'?'en':(j.lang=='it'?'it':lsLang()),mode:j.mode=='maintain'?'maintain':'progress',
    profile:pf?{name:String(pf.name||'').slice(0,60),surname:String(pf.surname||'').slice(0,60),sex:['m','f','o'].includes(pf.sex)?pf.sex:'o',age:+pf.age>=10&&+pf.age<=100?Math.round(+pf.age):null,h:+pf.h||null,w:+pf.w||null,country:/^[A-Z]{2}$/.test(pf.country||'')?pf.country:''}:null,
    accent:j.accent?normalizedAccent(j.accent):null,theme:['auto','light','dark'].includes(j.theme)?j.theme:null,
    wlog:(Array.isArray(j.wlog)?j.wlog:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&+x.w>0).map(x=>({d:x.d,w:+x.w})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),
    ui:{v:1,fs:[.92,1].includes(+ju.fs)?+ju.fs:1,hs,font:['sans','serif','mono'].includes(ju.font)?ju.font:'sans',radius:ju.radius!=null&&[0,8,16,24].includes(+ju.radius)?+ju.radius:24,dens:['compact','normal','comfy'].includes(ju.dens)?ju.dens:'normal',motion:ju.motion=='reduced'?'reduced':'normal',unit:ju.unit=='lb'?'lb':'kg',keep:ju.keep===0?0:1,haptic:ju.haptic===0?0:1,restAlert:ju.restAlert===0?0:1,maint:ju.maint===0?0:1,mh:['14:00','14:30','16:00','18:00'].includes(ju.mh)?ju.mh:'14:30',bar:{kg:+(ju.bar&&ju.bar.kg)||20,lb:+(ju.bar&&ju.bar.lb)||45},plates:{kg:okPl(ju.plates&&ju.plates.kg,[1.25,2.5,5,10,20]),lb:okPl(ju.plates&&ju.plates.lb,[2.5,5,10,25,45])},dl:/^\d{4}-\d\d-\d\d$/.test(ju.dl||'')?ju.dl:'',widgets:normWidgetPrefs(ju.widgets)},
    lift:null,pr:{},act:{},cw:{},mc:/^\d{4}-\d\d-\d\d$/.test(j.mc||'')?j.mc:''};
  if(j.gc&&typeof j.gc=='object')for(const k in j.gc){const x=normHex(j.gc[k]);if(x&&s.g.includes(k))s.gc[k]=x}
  if(j.pr&&typeof j.pr=='object')for(const k in j.pr){const x=j.pr[k];if(x&&+x.e>0)s.pr[k]={w:+x.w||0,r:+x.r||0,e:+x.e,d:String(x.d||''),h:(Array.isArray(x.h)?x.h:[]).filter(q=>q&&+q.e>0).map(q=>({d:String(q.d||''),e:+q.e,w:q.w==null?null:+q.w,r:q.r==null?null:+q.r,t:q.t==null?null:+q.t})).slice(-24)}}
  if(j.act&&typeof j.act=='object')for(const k in j.act)if(/^\d{4}-\d\d-\d\d$/.test(k))s.act[k]=Math.max(1,Math.round(+j.act[k])||1);
  if(j.cw&&typeof j.cw=='object')for(const k in j.cw){const x=j.cw[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&x&&+x.t>0)s.cw[k]={c:Math.max(0,Math.min(100,+x.c||0)),d:Math.max(0,+x.d||0),t:+x.t}}
  (j.days||[]).forEach((d,di)=>s.days.push({id:d.id||uid(),n:d.n||'Allenamento',color:d.color||DAYC[di%DAYC.length],e:(d.e||[]).map(e=>({id:e.id||uid(),n:e.n||'Esercizio',g:gsOf(e,s.g)[0]||'',gs:gsOf(e,s.g),note:String(e.note||'').slice(0,200),eq:eqOf(e.eq),bw:bwOf(e),tr:+e.tr>0?Math.round(+e.tr):null,ss:/^[A-Za-z0-9_-]{1,64}$/.test(e.ss||'')?e.ss:'',
    s:(e.s&&e.s.length?e.s:[0,1,2].map(()=>({}))).map(t=>Array.isArray(t)?{p:fx(t[0]),c:fx(t[1])}:{p:fx(t.p),c:fx(t.c)})}))}));
  s.days.forEach(d=>normSS(d.e));
  s.hist=(j.hist||[]).map(h=>({n:h.n,d:h.d||null,v:h.v||{},x:h.x==null||isNaN(h.x)?null:+h.x}));
  if(j.cw==null)backfillCW(s);
  /* Il ledger cumulativo comprende già i volumi delle settimane chiuse. I valori p
     sono uno snapshot modificabile dell'ultima settimana: in fase di caricamento
     applichiamo una sola volta la differenza rispetto allo snapshot salvato. */
  const prevVolume=Math.round(s.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.reduce((c,x)=>c+setVol(x.p),0),0),0)*10)/10;
  const hasLiftLedger=j.lift!=null&&j.lift!==''&&Number.isFinite(+j.lift)&&+j.lift>=0;
  const hasLiftSnapshot=j.liftLastWeek!=null&&j.liftLastWeek!==''&&Number.isFinite(+j.liftLastWeek)&&+j.liftLastWeek>=0;
  const oldLiftSnapshot=hasLiftLedger&&hasLiftSnapshot?+j.liftLastWeek:prevVolume;
  const liftLedger=hasLiftLedger?+j.lift:prevVolume;
  s.lift=Math.round(Math.max(0,liftLedger+prevVolume-oldLiftSnapshot)*10)/10;
  s.liftLastWeek=prevVolume;
  const currentVolume=s.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.reduce((c,x)=>c+setVol(x.c),0),0),0);
  const actualLift=Math.max(0,Math.round((s.lift+currentVolume)*10)/10);
  s.liftBadges=LIFT_TIERS.filter(g=>liftGoalReached(g,actualLift)).map(g=>g.id);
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
  reconcilePreviousLift();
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
function setVol(a){if(!a||a[0]==null||a[1]==null)return 0;return Math.max(0,(+a[0]||0)*(+a[1]||0))+Math.max(0,(+a[3]||0)*(+a[4]||0))}
function weekLift(){return S.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.reduce((c,x)=>c+setVol(x.c),0),0),0)}
function previousWeekLift(){return S.days.reduce((a,d)=>a+d.e.reduce((b,e)=>b+e.s.reduce((c,x)=>c+setVol(x.p),0),0),0)}
const LIFT_TIERS=[
 {id:'cars',at:1500,tonnes:1.5,icon:'cars',it:'Macchine',en:'Cars',unitIt:'auto',unitEn:'cars'},
 {id:'bus',at:15000,tonnes:15,icon:'bus',it:'Bus',en:'Buses',unitIt:'bus',unitEn:'buses'},
 {id:'airplane',at:180000,tonnes:180,icon:'airplane',it:'Aeroplano',en:'Airplane',unitIt:'aerei',unitEn:'airplanes'},
 {id:'iss',at:420000,tonnes:420,icon:'iss',it:'Stazione Spaziale Internazionale',en:'International Space Station',unitIt:'ISS',unitEn:'ISS'},
 {id:'saturnV',at:2900000,tonnes:2900,icon:'rocket',it:'Razzo Saturn V',en:'Saturn V rocket',unitIt:'razzi Saturn V',unitEn:'Saturn V rockets'},
 {id:'eiffel',at:10000000,tonnes:10000,icon:'eiffel',it:'Torre Eiffel',en:'Eiffel Tower',unitIt:'Torri Eiffel',unitEn:'Eiffel Towers'},
 {id:'cruise',at:250000000,tonnes:250000,icon:'cruise',it:'Nave da crociera',en:'Cruise ship',unitIt:'navi da crociera',unitEn:'cruise ships'},
 {id:'supertanker',at:650000000,tonnes:650000,icon:'tanker',it:'Super petroliera',en:'Supertanker',unitIt:'super petroliere',unitEn:'supertankers'},
 {id:'cheops',at:6000000000,tonnes:6000000,icon:'pyramid',it:'Piramide di Cheope',en:'Great Pyramid of Giza',unitIt:'Piramidi di Cheope',unitEn:'Great Pyramids of Giza'},
 {id:'trophy',at:6000000000,tonnes:null,icon:'trophy',it:'Trofeo',en:'Trophy',unitIt:'trofei',unitEn:'trophies'}
];
const LIFT_ICON_PATHS={
 cars:'<g><path d="M2.5 19v-4l2.2-5.2A3 3 0 0 1 7.5 8h9a3 3 0 0 1 2.8 1.8l2.2 5.2v4H2.5Z"/><path d="M4.5 14h15M6 19v2M18 19v2M7 11h10"/><circle cx="6.5" cy="17" r=".8"/><circle cx="17.5" cy="17" r=".8"/></g><g transform="translate(1 0) scale(.63 .63)"><path d="M2.5 19v-4l2.2-5.2A3 3 0 0 1 7.5 8h9a3 3 0 0 1 2.8 1.8l2.2 5.2v4H2.5Z"/><path d="M4.5 14h15M6 19v2M18 19v2"/></g>',
 bus:'<rect x="4" y="3" width="16" height="17" rx="3"/><path d="M4 13h16M8 6h3v4H8zM13 6h3v4h-3zM6.5 20v1.5M17.5 20v1.5M7 16h.01M17 16h.01"/>',
 airplane:'<path d="M21.5 15.2 13 12V5.8a1.5 1.5 0 0 0-3 0V12l-7.5 3.2v1.7L10 15.7v3.4l-2 1.4v1.3l3.5-1 3.5 1v-1.3l-2-1.4v-3.4l8.5 1.2z"/>',
 iss:'<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M2 8h6v8H2zM16 8h6v8h-6zM4 5v3M6 5v3M18 5v3M20 5v3M4 16v3M6 16v3M18 16v3M20 16v3M9 12H7M17 12h-2M12 9V6M12 18v-3M10 10l-2-2M14 14l2 2"/>',
 rocket:'<path d="M12 2.5c3.8 2.4 5.2 6.1 5.2 10.1L12 18l-5.2-5.4C6.8 8.6 8.2 4.9 12 2.5Z"/><path d="m7 10-3.2 2.1-.8 5.4 5.1-2.6M17 10l3.2 2.1.8 5.4-5.1-2.6M10 18l2 3.5 2-3.5"/><circle cx="12" cy="9" r="1.7"/>',
 eiffel:'<path d="M12 2.5 8.7 8h6.6L12 2.5ZM8.7 8 6.8 13h10.4l-1.9-5M6.8 13 4.5 20h15L17.2 13M9 20l3-7 3 7M7.5 16h9M10 10h4M8 22h8"/>',
 cruise:'<path d="M3 16h18l-2.5 4H6zM6 16V9h12v7M8 9V6h8v3M10 6V4h4v2M8 12h2M12 12h2M16 12h1M5 22q2-1.4 4 0t4 0 4 0 3 0"/>',
 tanker:'<path d="M2 16h20l-2.5 4H5zM5 16V9h3v7M9 16V7h5v9M15 16V9h4v7M10 9V5h3v4M2 22q2-1.2 4 0t4 0 4 0 4 0 4 0"/><path d="M6 11h1M10 9h3M16 11h2"/>',
 pyramid:'<path d="m3 20 9-16 9 16H3Z"/><path d="M12 4v16M7.5 12h9M5.2 16h13.6M9.3 8h5.4"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M9 17h6"/>'
};
function liftObjectIcon(goal,extra=''){return `<svg class="lift-object-icon ${extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${LIFT_ICON_PATHS[goal.icon]||LIFT_ICON_PATHS.trophy}</svg>`}
const liftGoalReached=(goal,kg)=>kg>=goal.at;
const compactNumber=n=>{const a=Math.abs(+n||0),unit=a>=1e6?'M':a>=1e3?'k':'',v=unit?(n/(unit==='M'?1e6:1e3)):n;return (Number(v).toLocaleString(loc(),{maximumFractionDigits:1,minimumFractionDigits:0}))+unit};
function reconcilePreviousLift(){
  if(!S||CTX.mode!=='self')return false;
  const now=Math.round(previousWeekLift()*10)/10,was=Math.max(0,+S.liftLastWeek||0),base=Math.max(0,+S.lift||0);
  const delta=Math.round((now-was)*10)/10;
  if(Math.abs(delta)>.0001)S.lift=Math.round(Math.max(0,base+delta)*10)/10;
  S.liftLastWeek=now;
  return Math.abs(delta)>.0001;
}
const totalLifted=()=>{reconcilePreviousLift();return Math.round(((+S.lift||0)+weekLift())*10)/10};
function liftUnlocked(kg=totalLifted()){return LIFT_TIERS.filter(g=>liftGoalReached(g,kg))}
async function notifyLiftAchievements(goals){const LN=window.__cap&&window.__cap.LocalNotifications;if(!LN||!goals.length)return;try{let p=await LN.checkPermissions();if(p.display!=='granted'){if(p.display==='prompt'||p.display==='prompt-with-rationale')p=await LN.requestPermissions();if(p.display!=='granted')return}try{await LN.createChannel({id:'lift-achievements',name:tr('Obiettivi Total Lifted','Total Lifted achievements'),description:tr('Notifiche quando raggiungi un nuovo obiettivo di sollevamento','Notifications when you reach a new lifting milestone'),importance:5})}catch(e){}const notifications=goals.map(({goal,index})=>({id:9300+index,title:tr('Nuovo obiettivo raggiunto!','New milestone reached!'),body:`${L()=='en'?goal.en:goal.it}${goal.tonnes?' · '+goal.tonnes.toLocaleString(loc())+'T':''}`,channelId:'lift-achievements',schedule:{at:new Date(Date.now()+500+index*250)}}));await LN.schedule({notifications})}catch(e){}}
function checkLiftAchievements(options={}){if(!S||CTX.mode!=='self')return;const kg=totalLifted(),previous=new Set(Array.isArray(S.liftBadges)?S.liftBadges:[]),reached=liftUnlocked(kg),nextIds=reached.map(g=>g.id),fresh=reached.filter(g=>!previous.has(g.id)),changed=nextIds.length!==previous.size||nextIds.some(id=>!previous.has(id));S.liftBadges=nextIds;if(changed)save();if(options.notify!==false&&fresh.length){fresh.forEach(g=>{const goalIndex=LIFT_TIERS.findIndex(x=>x.id===g.id);toast(tr('Nuovo obiettivo raggiunto: ','New milestone reached: ')+(L()=='en'?g.en:g.it));hap([45,35,65])});notifyLiftAchievements(fresh.map(goal=>({goal,index:LIFT_TIERS.findIndex(x=>x.id===goal.id)})))}return{fresh,changed}}
function liftBadgeStrip(){const unlocked=liftUnlocked();return unlocked.length?`<div class="lift-earned" aria-label="${tr('Obiettivi raggiunti','Achievements unlocked')}">${unlocked.map(g=>`<span class="lift-earned-badge" title="${esc(L()=='en'?g.en:g.it)}">${liftObjectIcon(g)}</span>`).join('')}</div>`:''}
function liftAchievementsHtml(){const kg=totalLifted(),unlocked=new Set(liftUnlocked(kg).map(g=>g.id));return `<section class="card lift-achievements"><h4>${tr('Obiettivi Total Lifted','Total Lifted milestones')}</h4><p class="desc">${tr('Ogni traguardo sblocca un oggetto. Le icone illuminate sono già conquistate.','Each milestone unlocks an object. Bright icons have been earned.')}</p><div class="lift-achievement-grid">${LIFT_TIERS.map(g=>{const on=unlocked.has(g.id),name=L()=='en'?g.en:g.it,target=g.tonnes?`${g.tonnes.toLocaleString(loc())}T`:tr('Finale','Final');return `<div class="lift-achievement ${on?'earned':'locked'}"><span>${liftObjectIcon(g)}</span><b>${esc(name)}</b><small>${target}</small></div>`}).join('')}</div></section>`}
function liftMilestoneRow(goal,state){
  const name=L()=='en'?goal.en:goal.it,target=goal.tonnes!=null?`${compactNumber(goal.tonnes)} T`:tr('Premio finale','Final reward');
  const label=state==='earned'?tr('Raggiunta','Reached'):state==='next'?tr('Prossima','Next'):tr('Da raggiungere','To reach');
  return `<div class="lift-milestone-row ${state}"><span class="lift-milestone-icon">${liftObjectIcon(goal)}</span><span class="lift-milestone-name"><b>${esc(name)}</b><small>${target}</small></span><em>${label}</em></div>`;
}
function liftMilestonesSheet(){
  const kg=totalLifted(),reached=liftUnlocked(kg),reachedIds=new Set(reached.map(g=>g.id)),current=reached.at(-1)||null,next=LIFT_TIERS.find(g=>!reachedIds.has(g.id))||null,future=LIFT_TIERS.filter(g=>!reachedIds.has(g.id)&&g.id!==next?.id);
  const currentHtml=current?liftMilestoneRow(current,'earned'):`<div class="lift-milestone-empty">${ic('dumb')}<span>${tr('Non hai ancora raggiunto una milestone','No milestone reached yet')}</span></div>`;
  const nextHtml=next?liftMilestoneRow(next,'next'):`<div class="lift-milestone-empty">${ic('check')}<span>${tr('Hai raggiunto tutti gli obiettivi!','You reached every milestone!')}</span></div>`;
  const reachedHtml=reached.length?reached.map(g=>liftMilestoneRow(g,'earned')).join(''):`<p class="desc">${tr('Gli obiettivi conquistati appariranno qui.','Unlocked milestones will appear here.')}</p>`;
  const futureHtml=future.length?future.map(g=>liftMilestoneRow(g,g.id===next?.id?'next':'locked')).join(''):`<p class="desc">${tr('Non restano altri obiettivi da sbloccare.','There are no more milestones to unlock.')}</p>`;
  const body=`<div class="lift-milestone-popup"><div class="lift-milestone-total"><span>${tr('Peso totale sollevato','Total weight lifted')}</span><b>${compactNumber(kg)} kg</b></div><section><h4>${tr('La tua milestone','Your current milestone')}</h4>${currentHtml}</section><section><h4>${tr('La prossima da raggiungere','Next milestone')}</h4>${nextHtml}</section><section><h4>${tr('Milestone raggiunte','Milestones reached')} <small>${reached.length}/${LIFT_TIERS.length}</small></h4><div class="lift-milestone-list">${reachedHtml}</div></section><section><h4>${tr('Milestone che potrai raggiungere','Milestones ahead')}</h4><div class="lift-milestone-list">${futureHtml}</div></section></div>`;
  sheet(tr('Obiettivi Total Lifted','Total Lifted milestones'),body,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`);
}
function liftProgressData(kg){const weighted=LIFT_TIERS.filter(g=>g.tonnes!=null),current=weighted.filter(g=>kg>=g.at).at(-1)||null,next=weighted.find(g=>kg<g.at)||null,from=current?current.at:0,to=next?next.at:from,pct=next?Math.max(0,Math.min(100,100*(kg-from)/Math.max(1,to-from))):100,ratioGoal=current||next,ratio=ratioGoal?kg/ratioGoal.at:0,ratioName=ratioGoal?(L()=='en'?ratioGoal.unitEn:ratioGoal.unitIt):'';return{current,next,pct,ratio,ratioName}}
function closeWeek(){
  const closedVolume=weekLift();
  S.lift=Math.round(((+S.lift||0)+closedVolume)*10)/10;
  const o=cur(),w=weekStats();
  if(w.tot){const k=rollDate(),c=Math.round(100*w.done/w.tot),q=S.cw[k];if(!q||c>q.c)S.cw[k]={c,d:w.done,t:w.tot};
    const ks=Object.keys(S.cw).sort();ks.slice(0,Math.max(0,ks.length-156)).forEach(x=>delete S.cw[x])}
  const rs=S.days.flatMap(d=>d.e.flatMap(e=>e.s.filter(s=>has(s.p)&&has(s.c)&&sc(s.p)>0).map(s=>sc(s.c)/sc(s.p)-1))),x=rs.length?100*mean(rs):null;
  if(avgp(o)!=null)S.hist.push({n:(S.hist.at(-1)?.n||0)+1,d:S.roll,v:o,x});
  S.days.forEach(d=>d.e.forEach(e=>e.s.forEach(s=>{if(has(s.c))s.p=s.c.slice();s.c=b7()})));
  S.liftLastWeek=Math.round(previousWeekLift()*10)/10;checkLiftAchievements();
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
function ring(p,c='var(--accent)',cls=''){return `<svg class="ring ${cls}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" style="stroke:var(--surface-2)" stroke-width="7"/>${p?`<circle cx="32" cy="32" r="26" fill="none" style="stroke:${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${p*1.634} 164" transform="rotate(-90 32 32)"/>`:''}<text x="32" y="37">${p==null?'–':Math.round(p)}</text></svg>`}
function deltaChip(v,unit='pt'){if(v==null)return '';const r=Math.round(v);const c=r>0?'up':r<0?'down':'';return `<span class="delta ${c}">${ic(r>0?'up':r<0?'down':'minus')}${r>0?'+':''}${r} ${unit}</span>`}
function badge(k){return k==null?'':k?ic('up'):ic('minus')}
const bdCls=k=>k==null?'':k?'good':'bad';
function toast(msg,label,fn){const t=$('toast');t.innerHTML=`<span>${esc(msg)}</span>${label?`<button id="toast-a">${esc(label)}</button>`:''}`;t.classList.add('show');if(label)$('toast-a').onclick=()=>{fn();t.classList.remove('show')};clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),label?5500:2200)}
function undoable(msg){const snap=JSON.stringify(S);flush();toast(msg,tr('Annulla','Undo'),()=>{S=norm(JSON.parse(snap));flush();route()})}
function sheet(title,body,foot){const r=$('sheet-root');r.innerHTML=`<div class="modal" id="mdl"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"><i></i></div><div class="sheet-h"><h3>${esc(title)}</h3><button class="ico" data-a="closesheet" aria-label="${tr('Chiudi','Close')}">${ic('close')}</button></div>${body}<div class="sheet-f">${foot}</div></div></div>`;$('mdl').addEventListener('click',e=>{if(e.target.id=='mdl')closeSheet()})}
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
const widgetPrefs=()=>S.ui.widgets;
const widgetName=id=>id==='workouts'?tr('Tutti gli allenamenti','All workouts'):id==='next'?tr('Prossimo allenamento','Next workout'):(L()=='en'?WIDGET_META[id].en:WIDGET_META[id].it);
function widgetSize(id){const a=widgetSizesOf(id),s=widgetPrefs().sizes[id];return a.includes(s)?s:WIDGET_META[id].size}
function widgetBackground(id){const bg=widgetPrefs().backgrounds[id];return id==='next'?(bg==='default'?'default':'accent'):(bg==='accent'?'accent':'default')}
function widgetCard(id,title,body,size,icon,pinned=false,fixedSize=false,bare=false,preview=false){
  const editing=!preview&&WIDGET_EDIT&&!pinned;
  const tools=editing?`<span class="widget-tools"><button class="widget-tool" data-a="widgetsize" data-id="${id}" data-widget-nodrag="1" aria-label="${tr('Personalizza widget','Widget settings')}">${ic('sliders')}</button><button class="widget-tool remove" data-a="widgetremove" data-id="${id}" data-widget-nodrag="1" aria-label="${tr('Rimuovi widget','Remove widget')}">${ic('minus')}</button></span>`:'';
  const pinnedTool=!preview&&WIDGET_EDIT&&pinned?`<button class="widget-pinned-config" data-a="widgetsize" data-id="${id}" data-widget-nodrag="1" aria-label="${tr('Personalizza sfondo','Customize background')}">${ic('palette')}</button>`:'';
  const head=bare?'':`<div class="widget-head"><b class="widget-title">${title}</b>${tools||`<span class="widget-symbol">${ic(icon||'chart')}</span>`}</div>`;
  const go=id==='workouts'?'workouts':(id==='weight'||id==='pr'?'progress':'');
  const pm=id==='weight'?'weight':id==='pr'?'records':'';
  const liftAction=!preview&&id==='liftedTotal'&&!WIDGET_EDIT?`data-a="liftmilestones" role="button" tabindex="0" aria-haspopup="dialog" aria-label="${tr('Apri le milestone Total Lifted','Open Total Lifted milestones')}"`:'';
  return `<article class="widget-card ${pinned?'widget-pinned':''} widget-bg-${widgetBackground(id)} ${editing?'widget-editing':''} ${!preview&&WIDGET_EDIT&&pinned?'widget-pinned-edit':''} ${liftAction?'widget-lift-clickable':''}" data-widget="${id}" data-size="${size}" ${go?`data-go="${go}"`:''} ${pm?`data-pm="${pm}"`:''} ${pinned?'data-pinned="1"':''} ${liftAction}>${head}${pinnedTool}<div class="widget-body">${body}</div></article>`;
}
function waterToday(){const w=widgetPrefs().water,k=dkey();if(w.day===k)return w.ml;const x=w.log.find(z=>z.d===k);return x?x.ml:0}
function setWater(delta){const w=widgetPrefs().water,k=dkey(),old=waterToday();w.day=k;w.ml=Math.max(0,Math.min(10000,old+delta));const x=w.log.find(z=>z.d===k);if(x)x.ml=w.ml;else w.log.push({d:k,ml:w.ml});w.log=w.log.slice(-90);flush();if(!waterLive())render()}
function waterProgress(){const w=widgetPrefs().water,ml=waterToday(),goal=w.goal*1000;return{ml,goal,pct:Math.min(100,100*ml/goal)}}
const fmtL1=ml=>(ml/1000).toFixed(1).replace('.',L()=='en'?'.':',');
const BOWL_D="M32 24.8A36 36 0 1 0 68 24.8Z";
function waterWidget(){const w=waterProgress(),lv=Math.min(100,w.pct||0);
  return `<div class="hy-wrap"><svg class="bowl" viewBox="0 0 100 96" style="--lvl:${lv}" aria-hidden="true"><defs><clipPath id="bowlclip"><path d="${BOWL_D}"/></clipPath></defs><ellipse class="bowl-shadow" cx="50" cy="93.6" rx="21" ry="2.2"/><path class="bowl-in" d="${BOWL_D}"/><g clip-path="url(#bowlclip)"><g class="liq"><g class="wave wb"><path d="M-50 30 q12.5 -5 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V100 H-50Z"/></g><g class="wave wa"><path d="M-50 32 q12.5 -5 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V100 H-50Z"/></g><circle class="bub b1" cx="40" cy="80" r="1.8"/><circle class="bub b2" cx="56" cy="84" r="1.3"/><circle class="bub b3" cx="64" cy="78" r="2"/></g></g><path class="bowl-gloss" d="M21.8 45.8A30 30 0 0 0 24 71"/><path class="bowl-rim" d="${BOWL_D}"/><path class="bowl-lip" d="M28.5 24.8H35M65 24.8H71.5"/></svg><div class="hy-side"><div class="water-line"><b><span class="hy-v">${fmtL1(w.ml)}</span><small>L</small></b><span class="hy-of">${tr('di','of')} ${fmtL1(w.goal)} L</span></div><div class="hy-btns"><button class="step-mini" data-a="waterminus" aria-label="-250 ml">−</button><button class="step-mini" data-a="waterplus" aria-label="+250 ml">+</button></div></div></div><button class="widget-link hy-more" data-go="hydration">${tr('Dettagli','Details')} ${ic('chev')}</button>`}
/* aggiorna la bowl sul posto, cosi' il livello sale/scende con una transizione fluida */
function waterLive(){const q=document.querySelector('.widget-card[data-widget="hydration"] .bowl');if(!q)return false;const c=q.closest('.widget-card'),w=waterProgress();
  q.style.setProperty('--lvl',Math.min(100,w.pct||0));q.classList.remove('slosh');void q.getBoundingClientRect();q.classList.add('slosh');
  const v=c.querySelector('.hy-v'),o=c.querySelector('.hy-of');if(v)v.textContent=fmtL1(w.ml);if(o)o.textContent=tr('di','of')+' '+fmtL1(w.goal)+' L';return true}
/* workout completati questa settimana: calcolati dalle serie reali (>= STREAK_PCT% delle serie di quell'allenamento), quindi sempre allineati */
function weeklyDoneIds(){const s=new Set();S.days.forEach(d=>{const n=nSets(d);if(n>0&&100*nDone(d)/n>=STREAK_PCT)s.add(d.id)});return s}
/* giorni attivi della settimana (lun-dom): un giorno con almeno una serie registrata, stessa fonte per numero, barrette e puntini */
function weekActiveDays(){const start=weekKey(dkey()),end=addDays(start,7),a=new Set();
  Object.keys(S.act||{}).forEach(k=>{if(k>=start&&k<end&&S.act[k]>0)a.add(k)});
  widgetPrefs().done.forEach(x=>{if(x.d>=start&&x.d<end)a.add(x.d)});return a}
function weekDayTicks(){const start=weekKey(dkey()),done=weekActiveDays();return Array.from({length:7},(_,i)=>{const d=addDays(start,i);return `<i class="day-tick ${done.has(d)?'on':''}" title="${fmtD(d)}"></i>`}).join('')}
function weekDayDots(){const start=weekKey(dkey()),done=weekActiveDays(),today=dkey();return Array.from({length:7},(_,i)=>{const d=addDays(start,i),l=new Date(2024,0,1+i).toLocaleDateString(loc(),{weekday:'narrow'}).toUpperCase(),on=done.has(d);return `<span class="wd ${on?'on':''} ${d===today?'today':''}" title="${fmtD(d)}"><i>${on?ic('check'):''}</i><em>${l}</em></span>`}).join('')}
const FLAME_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="flg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF6A00"/><stop offset="1" stop-color="#FFC24A"/></linearGradient></defs><path class="fl-o" d="M12 2.4c.9 3.7 5.7 5.8 5.7 10.8a5.7 5.7 0 0 1-11.4 0c0-2.2 1-3.8 2.2-4.9.2 1.6 1 2.6 2 2.9C10.2 8.7 10.6 5.6 12 2.4z" fill="url(#flg)"/><path class="fl-i" d="M12 11.2c.5 1.5 2.4 2.4 2.4 4.3a2.4 2.4 0 0 1-4.8 0c0-1 .5-1.7 1-2.2.1.7.4 1 .8 1.1-.1-1 .1-2 .6-3.2z" fill="#FFF1BF"/></svg>';
function weekWeightChange(){const start=weekKey(dkey()),xs=S.wlog.filter(x=>x.d>=start);if(xs.length>=2)return xs.at(-1).w-xs[0].w;const prev=S.wlog.filter(x=>x.d<start).at(-1),last=xs.at(-1);return prev&&last?last.w-prev.w:null}
function weightSparkline(){const p=S.wlog.slice(-7);if(p.length<2)return `<div class="weight-spark-empty">${tr('Aggiungi altre pesate per vedere il grafico','Add more weigh-ins to see the graph')}</div>`;const lo=Math.min(...p.map(x=>x.w)),hi=Math.max(...p.map(x=>x.w)),span=Math.max(.2,hi-lo),xy=p.map((x,i)=>[(i*200/(p.length-1)).toFixed(1),(6+(hi-x.w)/span*30).toFixed(1)]),line=xy.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join('');return `<svg class="weight-spark" viewBox="0 0 200 44" preserveAspectRatio="none" role="img" aria-label="${tr('Grafico del peso','Weight graph')}"><defs><linearGradient id="wsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs><path d="${line}L200 44L0 44Z" fill="url(#wsg)"/><path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`}
function bestPR(){return S.days.flatMap(d=>d.e.map(e=>({e,d,p:S.pr[e.id]}))).filter(x=>x.p&&x.p.w>0).sort((a,b)=>b.p.w-a.p.w)[0]||null}
function bestLoadedSet(){const a=S.days.flatMap(d=>d.e.flatMap(e=>e.s.filter(x=>has(x.c)).map(x=>({e,d,w:x.c[1],r:x.c[0]})))).filter(x=>x.w>0).sort((a,b)=>b.w-a.w);return a[0]||null}
function muscleFocus(){const a={};S.days.forEach(d=>d.e.forEach(e=>exG(e).forEach(g=>a[g]=(a[g]||0)+1)));return Object.entries(a).sort((x,y)=>y[1]-x[1])[0]||null}
function restState(){const r=widgetPrefs().rest,run=r.endAt>Date.now(),remaining=run?Math.max(0,Math.ceil((r.endAt-Date.now())/1000)):0,shown=run?remaining:(r.duration||90),p=run?Math.max(0,Math.min(1,remaining/(r.duration||90))):1;return{run,shown,dash:169.65*(1-p)}}
function restWidget(){const rs=restState(),remaining=rs.run?1:0,dash=rs.dash;return `<div class="rest-widget"><div class="rest-dial"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="rtg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--hero)"/><stop offset="1" style="stop-color:var(--hero-2)"/></linearGradient></defs><circle class="rest-dial-bg" cx="32" cy="32" r="27"/><circle class="rest-dial-fg" id="widget-rest-ring" cx="32" cy="32" r="27" stroke-dasharray="169.65" stroke-dashoffset="${dash}"/></svg><b id="widget-rest-time">${clock(rs.shown)}</b></div><div class="rest-controls"><button data-a="restwidget-minus" aria-label="-15 s">−15s</button><button class="skip" data-a="restwidget-skip">${tr('Salta','Skip')}</button><button data-a="restwidget-plus" aria-label="+15 s">+15s</button></div><button class="rest-start" data-a="restwidget-start">${remaining?tr('Riavvia','Restart'):tr('Avvia recupero','Start rest')}</button></div>`}
function workoutTimeString(vert){const w=widgetPrefs().workout,run=!!(w.started&&w.day===dkey());if(!run)return vert?'00\n00\n00':'00:00';const n=Math.max(0,Math.floor((Date.now()-w.started)/1000));return [Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(x=>String(x).padStart(2,'0')).join(vert?'\n':':')}
function finishWorkoutTimer(){const w=widgetPrefs().workout;if(!w.started)return 0;const sec=Math.max(0,Math.floor((Date.now()-w.started)/1000)),d=/^\d{4}-\d\d-\d\d$/.test(w.day||'')?w.day:dkey(),id=String(w.id||'').slice(0,80);if(sec>0){const old=w.sessions.find(x=>x.d===d&&x.id===id);if(old)old.s=Math.min(86400,old.s+sec);else w.sessions.push({d,id,s:Math.min(86400,sec)});w.sessions=w.sessions.slice(-240)}w.started=0;return sec}
function startWorkoutTimer(id){const w=widgetPrefs().workout,d=dkey(),nextId=String(id||w.id||S.last||'').slice(0,80);if(w.started&&w.day===d&&(!w.id||w.id===nextId)){if(!w.id)w.id=nextId;return}if(w.started)finishWorkoutTimer();w.day=d;w.id=nextId;w.started=Date.now()}
function workoutTimeData(){const w=widgetPrefs().workout,map=new Map();(w.sessions||[]).forEach((x,i)=>{const key=x.d+'|'+(x.id||i),old=map.get(key);if(old)old.s+=x.s;else map.set(key,{d:x.d,id:x.id||'',s:x.s})});if(w.started&&w.day===dkey()){const d=w.day,id=w.id||'',key=d+'|'+id,sec=Math.max(0,Math.floor((Date.now()-w.started)/1000)),old=map.get(key);if(old)old.s+=sec;else map.set(key,{d,id,s:sec,live:true})}const rows=[...map.values()].filter(x=>x.s>0).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),total=rows.reduce((a,x)=>a+x.s,0);return{rows,total,average:rows.length?total/rows.length:0,count:rows.length}}
function formatDuration(seconds){const n=Math.max(0,Math.floor(+seconds||0)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?`${h}h ${String(m).padStart(2,'0')}m`:m?`${m}m ${String(s).padStart(2,'0')}s`:`${s}s`}
function workoutTimeChart(rows){if(!rows.length)return `<div class="wtime-empty">${tr('Avvia il Workout Timer o registra una serie per iniziare a raccogliere i tempi.','Start the Workout Timer or log a set to begin collecting times.')}</div>`;const a=rows.slice(-12),max=Math.max(60,...a.map(x=>x.s)),W=330,H=152,base=112,top=12,slot=(W-28)/a.length,bw=Math.max(8,Math.min(18,slot*.58));return `<svg class="wtime-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr('Durata totale per allenamento','Total duration per workout')}"><line x1="12" y1="${base}" x2="${W-8}" y2="${base}"/><line x1="12" y1="${top}" x2="${W-8}" y2="${top}"/><text x="12" y="9">${formatDuration(max)}</text>${a.map((x,i)=>{const bh=Math.max(3,(x.s/max)*(base-top-8)),cx=14+slot*i+slot/2;return `<g><title>${esc(fmtD(x.d))}: ${formatDuration(x.s)}</title><rect class="wtime-bar ${x.live?'live':''}" x="${cx-bw/2}" y="${base-bh}" width="${bw}" height="${bh}" rx="4"/><text class="wtime-x" x="${cx}" y="132">${esc(x.d.slice(8,10))}</text></g>`}).join('')}</svg>`}
function workoutTimeHtml(){const d=workoutTimeData(),rows=d.rows.slice(-12).reverse();return `<div class="wtime-stats"><div class="card"><span>${tr('Tempo totale','Total time')}</span><b id="wtime-total">${formatDuration(d.total)}</b></div><div class="card"><span>${tr('Tempo medio','Average time')}</span><b id="wtime-average">${formatDuration(d.average)}</b></div><div class="card"><span>${tr('Allenamenti cronometrati','Timed workouts')}</span><b id="wtime-count">${d.count}</b></div></div><div class="card wtime-card"><h4>${tr('Durata degli allenamenti','Workout durations')}</h4><p class="desc">${tr('Ogni barra corrisponde a una sessione salvata dal widget Workout Timer.','Each bar represents a session saved by the Workout Timer widget.')}</p><div id="wtime-chart">${workoutTimeChart(d.rows)}</div></div><div class="card wtime-history"><h4>${tr('Sessioni recenti','Recent sessions')}</h4>${rows.length?rows.map(x=>{const w=S.ui.widgets.workout,s=S.days.find(y=>y.id===x.id);return `<div class="wkrow"><div class="t"><b>${esc(s?s.n:tr('Allenamento','Workout'))}</b><span>${esc(fmtD(x.d))}</span></div><span class="grow"></span><b>${formatDuration(x.s)}</b></div>`}).join(''):`<p class="desc">${tr('Nessuna sessione registrata.','No sessions recorded.')}</p>`}</div>${liftAchievementsHtml()}`}
function workoutTimerWidget(){const w=widgetPrefs().workout,active=!!(w.started&&w.day===dkey());return `<div class="workout-time"><div><b id="workout-widget-time">${workoutTimeString(widgetSize('workoutTimer')==='1x4')}</b><span>${active?tr('Timer attivo','Timer running'):tr('Parte alla prima serie','Starts with your first set')}</span></div><div class="wt-btns"><button class="wt-btn ${active?'':'on'}" data-a="workoutstart" aria-label="${tr('Avvia','Start')}">${ic('play')}</button><button class="wt-btn" data-a="workoutstop" aria-label="${tr('Ferma','Stop')}" ${active?'':'disabled'}>${ic('stop')}</button></div></div>`}
function widgetBody(id){
  const st=weekStats(),nDoneIds=weeklyDoneIds(),total=S.days.length,done=Math.min(total,nDoneIds.size),pct=total?100*done/total:0;
  switch(id){
    case'hydration':return waterWidget();
    case'streak':{const si=streakInfo();return `<div class="streak-widget"><div class="streak-count"><span class="streak-fire">${FLAME_SVG}</span><b>${si.cur}</b><small>${pl(si.cur,'settimana','settimane','week','weeks')}</small></div><div class="week-dots">${weekDayDots()}</div></div>`}
    case'weight':{const delta=weekWeightChange(),lw=wLast(),lost=delta==null?null:-delta,note=lost==null?tr('Registra il tuo peso in Progress','Log your weight in Progress'):Math.abs(lost)<.05?tr('Peso stabile questa settimana','Weight steady this week'):lost>0?`${fmt(lost)} kg ${tr('persi questa settimana','lost this week')}`:`+${fmt(-lost)} kg ${tr('questa settimana','this week')}`;return `<div class="metric-big">${lw?fmt(lw.w):'–'}<small> kg</small></div>${weightSparkline()}<p class="wnote">${note}</p>`}
    case'pr':{const x=bestPR();return x?`<div class="pr-line"><div class="pr-main"><span class="pr-ex">${esc(x.e.n)}</span><div class="metric-big">${fmt(toU(x.p.w))}<small> ${uL()}</small></div></div><span class="pr-cup">${ic('trophy')}</span></div><p>${tr('Miglior record registrato','Best recorded personal record')}</p>`:`<div class="metric-empty">${tr('Il tuo prossimo PR apparirà qui','Your next PR will appear here')}</div>`}
    case'rest':return restWidget();
    case'workoutTimer':return workoutTimerWidget();
    case'weeklyGoal':return `<div class="goal-widget"><div class="goal-txt"><b>${done}<small> / ${total}</small></b><span>${tr('workout completati','workouts completed')}</span></div>${ring(pct,'var(--accent)','lg')}</div><div class="widget-track"><i style="width:${pct}%"></i></div>`;
    case'totalSets':return `<div class="metric-big">${st.done}<small> / ${st.tot}</small></div><p>${tr('serie registrate questa settimana','sets logged this week')}</p><div class="widget-track"><i style="width:${st.tot?100*st.done/st.tot:0}%"></i></div>`;
    case'trainingDays':{const days=weekActiveDays().size;return `<div class="metric-big">${days}<small> / 7</small></div><p>${tr('giorni con attività','days with activity')}</p><div class="week-ticks">${weekDayTicks()}</div>`}
    case'strengthTrend':{const v=weekGain();return `<div class="metric-big">${v==null?'–':(v>0?'+':'')+fmt(Math.round(v*10)/10)+'%'}</div><p>${tr('miglioramento medio confrontabile','average comparable improvement')}</p><span class="widget-accent-line"></span>`}
    case'currentWorkout':{const nx=nextDay(),d=nx&&nx.d;if(!d)return `<div class="metric-empty">${tr('Crea il tuo primo allenamento','Create your first workout')}</div>`;const a=nDone(d),b=nSets(d);return `<b class="widget-strong">${esc(d.n)}</b><div class="metric-big small">${a}<small> / ${b}</small></div><div class="widget-track"><i style="width:${b?100*a/b:0}%"></i></div>`}
    case'exerciseCount':{const count=S.days.reduce((a,d)=>a+d.e.length,0);return `<div class="metric-big">${count}</div><p>${tr('esercizi nelle tue schede','exercises in your plans')}</p>`}
    case'muscleFocus':{const x=muscleFocus();return x?`<div class="metric-big small">${esc(x[0])}</div><p>${x[1]} ${tr('esercizi dedicati','targeted exercises')}</p>`:`<div class="metric-empty">${tr('Aggiungi esercizi per vedere il focus','Add exercises to see your focus')}</div>`}
    case'weeklyActivity':return `<div class="activity-days">${weekDayTicks()}</div><p>${tr('Giorni con almeno una serie registrata','Days with at least one set logged')}</p><small>${tr('Settimana da lunedì a domenica','Monday to Sunday')}</small>`;
    case'liftedTotal':{const kg=totalLifted(),txt=compactNumber(Math.round(toU(kg)));
      if(!(kg>0))return `<div class="lift-empty"><span class="lp-ico on">${ic('dumb')}</span><div class="metric-empty">${tr('Registra una serie per iniziare','Log a set to get started')}</div></div>`;
      const p=liftProgressData(kg),ratio=Number(p.ratio.toFixed(1)).toLocaleString(loc()),left=p.current,right=p.next;
      return `<div class="lift-big ${txt.length>=7?'compact':''}"><b>${txt}</b><small>${uL()}</small></div><div class="lift-ratio">≈ <b>${ratio} ${esc(p.ratioName)}</b></div><div class="lift-progress"><div class="lift-progress-ends"><span title="${left?esc(L()=='en'?left.en:left.it):tr('Inizio','Start')}">${left?liftObjectIcon(left):liftObjectIcon(LIFT_TIERS[0])}</span><span title="${right?esc(L()=='en'?right.en:right.it):tr('Tutti gli obiettivi raggiunti','All goals reached')}">${right?liftObjectIcon(right):ic('check')}</span></div><div class="lift-progress-track"><i style="width:${p.pct}%"></i></div></div>`}
    case'bestSet':{const x=bestLoadedSet();return x?`<div class="metric-big">${fmt(toU(x.w))}<small> ${uL()}</small></div><b class="widget-strong">${esc(x.e.n)}</b><p>${x.r||0} ${tr('ripetizioni nella serie migliore','reps in the best set')}</p>`:`<div class="metric-empty">${tr('Registra una serie per iniziare','Log a set to get started')}</div>`}
  }
  return '';
}
function refreshLiftedWidget(){const body=document.querySelector('.widget-card[data-widget=\"liftedTotal\"] .widget-body');if(body&&S)body.innerHTML=widgetBody('liftedTotal')}
let WIDGET_EDIT=false,WIDGET_EDIT_STATE=false;
function stopWidgetEdit(shouldRender=true){
  if(!WIDGET_EDIT)return false;
  WIDGET_EDIT=false;widgetDragCancel();
  if(WDRAG.on){cancelAnimationFrame(WDRAG.raf);WDRAG.raf=0;WDRAG.on.card.classList.remove('widget-dragging');WDRAG.on.card.style.translate='';WDRAG.on=null;document.body.classList.remove('widget-drag-active')}
  const pop=WIDGET_EDIT_STATE;WIDGET_EDIT_STATE=false;if(pop)try{history.back()}catch(e){}
  if(shouldRender)render();return true;
}
function toggleWidgetEdit(){
  if(WIDGET_EDIT){stopWidgetEdit();return}
  WIDGET_EDIT=true;
  try{const state=history.state&&typeof history.state==='object'?{...history.state}:{};state.__trainingWidgetEdit=true;history.pushState(state,'',location.href);WIDGET_EDIT_STATE=true}catch(e){}
  render();
}
function widgetBackgroundOptions(id){
  const current=widgetBackground(id);
  return `<div class="widget-bg-settings"><b>${tr('Sfondo del widget','Widget background')}</b><div class="widget-bg-choices"><button class="widget-bg-choice ${current==='default'?'on':''}" data-a="widgetsetbg" data-id="${id}" data-bg="default"><span class="widget-bg-sample default"></span><span>${tr('Nero / predefinito','Default / black')}</span>${current==='default'?ic('check'):''}</button><button class="widget-bg-choice ${current==='accent'?'on':''}" data-a="widgetsetbg" data-id="${id}" data-bg="accent"><span class="widget-bg-sample accent"></span><span>${tr('Colore app','App color')}</span>${current==='accent'?ic('check'):''}</button></div></div>`;
}
function widgetSizeSheet(id){
  if(!WIDGET_BG_IDS.includes(id))return;
  const bg=widgetBackgroundOptions(id),title=widgetName(id);
  if(id==='next'){
    sheet(title,`<p class="desc">${tr('Posizione e dimensioni restano fisse. Puoi personalizzare lo sfondo del widget.','Position and size stay fixed. You can customize the widget background.')}</p>${bg}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`);return;
  }
  if(id==='workouts'){
    sheet(title,`<p class="desc">${tr('La larghezza si adatta al numero di allenamenti. Puoi spostare questo widget nella Home.','Width adapts to the number of workouts. You can move this widget around the Home screen.')}</p>${bg}`,`<button class="btn-danger" data-a="widgetremove" data-id="workouts">${ic('trash')}${tr('Rimuovi widget','Remove widget')}</button><span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`);return;
  }
  if(!WIDGET_IDS.includes(id))return;
  const sizes=widgetSizesOf(id).length>1?`<p class="desc">${tr('Scegli quante colonne × righe occupa questo widget.','Choose how many columns × rows this widget occupies.')}</p><div class="widget-size-grid">${widgetSizesOf(id).map(x=>`<button class="widget-size-option ${widgetSize(id)==x?'on':''}" data-a="widgetsetsize" data-id="${id}" data-size="${x}">${x}</button>`).join('')}</div>`:'';
  sheet(title,`${sizes}${bg}`,`<button class="btn-danger" data-a="widgetremove" data-id="${id}">${ic('trash')}${tr('Rimuovi widget','Remove widget')}</button><span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`)
}
function nextWorkoutWidgetBody(){
  const nx=nextDay(),nd=nx&&nx.d,np=nd&&nSets(nd)?Math.round(100*nDone(nd)/nSets(nd)):0;
  return nd?`<div class="next-top"><span class="widget-eyebrow"><i></i>${nx.resume?tr('Riprendi allenamento','Resume workout'):tr('Prossimo allenamento','Next workout')}</span><span class="next-chip">${np}%</span></div><h2>${esc(nd.n)}</h2><p class="now-meta"><b>${nd.e.length}</b> ${pl(nd.e.length,'esercizio','esercizi','exercise','exercises')} · <b>${nDone(nd)}</b>/${nSets(nd)} ${tr('serie','sets')}</p><div class="widget-track light"><i style="width:${np}%"></i></div><button class="next-widget-go" data-go="day/${nd.id}" data-start="${nd.id}">${ic('dumb')}${nx.resume?tr('Continua','Continue'):tr('Inizia allenamento','Start workout')}</button>`:`<div class="next-top"><span class="widget-eyebrow"><i></i>${tr('Prossimo allenamento','Next workout')}</span></div><h2>${tr('Pronto a iniziare?','Ready to start?')}</h2><p class="now-meta">${tr('Crea la tua prima scheda di allenamento.','Create your first workout plan.')}</p><button class="next-widget-go" data-a="newday">${ic('plus')}${tr('Crea allenamento','Create workout')}</button>`;
}
function workoutsWidgetBody(){
  if(S.days.length)return `<p class="hint wl-hint">${ic('target')}${tr('Il numero nel cerchio è il progresso di quell\'allenamento: la percentuale di serie migliorate rispetto all\'ultima volta (– se non c\'è ancora nulla da confrontare).','The number in the circle is that workout\'s progress: the percentage of sets improved vs last time (– if there is nothing to compare yet).')}</p><div class="list wl">${sortedDays().map(d=>`<div class="row" style="--c:${dayCol(d)}"><div class="row-main" data-go="day/${d.id}"><b>${esc(d.n)}</b><span>${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')} · ${nDone(d)}/${nSets(d)} ${tr('serie','sets')}</span></div><div class="rg" role="img" aria-label="${tr('Progresso: serie migliorate rispetto alla volta scorsa','Progress: sets improved vs last time')}">${ring(dpct(d))}<small>${tr('Progresso','Progress')}</small></div><button class="ico" data-a="dupday" data-d="${d.id}" aria-label="${tr('Copia','Copy')}">${ic('copy')}</button><button class="ico" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button></div>`).join('')}</div>`;
  return `<div class="metric-empty">${tr('Nessun allenamento aggiunto','No workouts added')}</div><button class="widget-link" data-a="newday">${tr('Crea il primo','Create the first')} ${ic('plus')}</button>`;
}
function widgetCatalogPreview(id,size='2x2'){
  const parts=String(size||'2x2').split('x').map(Number),cols=Math.max(1,Math.min(4,parts[0]||2)),rows=Math.max(1,Math.min(4,parts[1]||2));
  // Renderizza la card con le stesse misure CSS della Home e scala l'intero widget:
  // in questo modo font, spaziature e grafica mantengono le proporzioni reali.
  const homeGrid=document.querySelector('.widget-grid'),gridCss=homeGrid&&window.getComputedStyle?window.getComputedStyle(homeGrid):null;
  const screenCell=Math.max(48,(Math.min(window.innerWidth-32,560)-30)/4);
  const gridRect=homeGrid&&homeGrid.getBoundingClientRect?homeGrid.getBoundingClientRect():null;
  const gapValue=gridCss?Number.parseFloat(gridCss.columnGap||gridCss.getPropertyValue('--gap')):NaN;
  const gap=Number.isFinite(gapValue)&&gapValue>=0?gapValue:10;
  const cellValue=gridCss?Number.parseFloat(gridCss.getPropertyValue('--cell')):NaN;
  const measuredCell=gridRect&&gridRect.width>0?(gridRect.width-3*gap)/4:NaN;
  const cell=Number.isFinite(measuredCell)&&measuredCell>0?measuredCell:Number.isFinite(cellValue)&&cellValue>0?cellValue:screenCell;
  const naturalW=cols*cell+(cols-1)*gap,naturalH=rows*cell+(rows-1)*gap;
  const maxPreviewW=window.innerWidth<=370?88:104,maxPreviewH=window.innerWidth<=370?100:104;
  const scale=Math.min(maxPreviewW/naturalW,maxPreviewH/naturalH);
  const width=Math.round(naturalW*scale),height=Math.round(naturalH*scale);
  const body=id==='next'?nextWorkoutWidgetBody():id==='workouts'?workoutsWidgetBody():widgetBody(id);
  const title=id==='workouts'?tr('Tutti gli allenamenti','All workouts'):widgetName(id),icon=id==='workouts'?'list':id==='next'?'dumb':WIDGET_META[id].icon;
  const card=widgetCard(id,title,body,size,icon,id==='next',false,id==='next',true);
  return `<div class="widget-catalog-preview" data-widget-add-id="${id}" style="width:${width}px;height:${height}px" aria-label="${tr('Tieni premuto per aggiungere e trascinare','Press and hold to add and drag')} ${esc(title)}"><div class="widget-catalog-preview-inner" style="width:${naturalW}px;height:${naturalH}px;transform:scale(${scale});--cell:${cell}px;--gap:${gap}px">${card}</div></div>`;
}
function widgetCatalog(){
  const w=widgetPrefs(),wcols=Math.max(2,Math.min(4,S.days.length||4)),SECS=[
    {it:'Allenamento',en:'Workout',ids:['next','workouts','currentWorkout','workoutTimer','rest','exerciseCount','muscleFocus']},
    {it:'Progressi',en:'Progress',ids:['strengthTrend','pr','bestSet','liftedTotal','totalSets']},
    {it:'Costanza',en:'Consistency',ids:['weeklyGoal','streak','trainingDays','weeklyActivity']},
    {it:'Salute',en:'Health',ids:['hydration','weight']}];
  const known=new Set(SECS.reduce((a,s)=>a.concat(s.ids),[])),extra=WIDGET_IDS.filter(id=>!known.has(id));
  if(extra.length)SECS.push({it:'Altri',en:'Other',ids:extra});
  const homeCount=id=>id==='next'?1:id==='workouts'?(w.workoutsHidden||!w.layout.includes(id)?0:1):(w.hidden.includes(id)||!w.layout.includes(id)?0:w.layout.filter(x=>x===id).length);
  const sizeLabel=id=>id==='next'?'2x4':id==='workouts'?`${wcols} ${tr('col. · altezza dinamica','cols · dynamic height')}`:widgetSize(id);
  const row=id=>{
    const count=homeCount(id),fixed=id==='next',canAdd=!fixed&&count===0,action=fixed?'widgetsize':canAdd?'widgetadd':null;
    const actionLabel=fixed?tr('Sfondo','Background'):canAdd?tr('Aggiungi','Add'):tr('In Home','On Home');
    const previewSize=id==='next'?'2x4':id==='workouts'?`${wcols}x4`:widgetSize(id);
    return `<div class="widget-catalog-row">${widgetCatalogPreview(id,previewSize)}<div class="widget-catalog-info"><b>${widgetName(id)}</b><span>${tr('Dimensioni','Size')}: <strong>${sizeLabel(id)}</strong></span><small>${tr('Nella Home','On Home')}: <strong>${count}</strong></small></div><button class="btn-ghost sm widget-catalog-action" ${action?`data-a="${action}" data-id="${id}"`:'disabled'}>${action?ic(fixed?'palette':'plus'):ic('check')}${actionLabel}</button></div>`;
  };
  const html=SECS.map(sec=>{
    const ids=sec.ids.filter(id=>id==='next'||id==='workouts'||WIDGET_IDS.includes(id));if(!ids.length)return '';
    const on=ids.reduce((n,id)=>n+homeCount(id),0);
    return `<div class="widget-catalog-sec"><span>${tr(sec.it,sec.en)}</span><em>${on}/${ids.length} ${tr('nella Home','on Home')}</em></div>${ids.map(row).join('')}`;
  }).join('');
  sheet(tr('Aggiungi widget','Add widgets'),`<p class="desc">${tr('Tieni premuta una miniatura per aggiungere o spostare il widget trascinandolo nella posizione desiderata.','Press and hold a preview to add or move the widget by dragging it to the position you want.')}</p><div class="widget-catalog">${html}</div>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Fatto','Done')}</button>`)
}
function viewHome(){
  const nm=S.profile&&S.profile.name,si=streakInfo();
  const date=cap(new Date().toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'}));
  let h=`<header class="top dashboard-top"><div><div class="home-greeting"><h1>${greet()}${nm?', '+esc(nm):''}</h1></div><p>${date}</p></div><div class="top-right"><button class="ico" data-a="widgetedit" aria-label="${tr('Personalizza','Customize')}">${ic('sliders')}</button><button class="streak-home" data-a="streak" aria-label="${si.cur} ${tr('settimane di streak','streak weeks')}"><span class="streak-flame">${ic('flame')}</span><b>${si.cur}</b></button></div></header><div class="saved-row">${savedChip()}</div>`;
  if(WIDGET_EDIT)h+=`<div class="widget-edit-note">${tr('Tieni premuto un widget per spostarlo. Tienilo premuto più a lungo per cambiare dimensione o rimuoverlo.','Hold a widget to move it. Hold longer to resize or remove it.')}</div>`;
  const mb=maintBanner();_mb=mb;
  if(mb)h+=`<div class="remind">${ic('flag')}<div><b>${tr('Termina la settimana','End the week')}</b><span>${tr('Chiudi la settimana di Mantenimento.','Close your Maintenance week.')}</span></div><button class="btn-ghost sm" data-a="maintclose">${tr('Chiudi','Close')}</button></div>`;
  if(CTX.mode=='self'&&META.coachNote)h+=`<div class="remind">${ic('users')}<div><b>${tr('Scheda aggiornata dal tuo coach','Plan updated by your coach')}</b><span>${tr('Controlla allenamenti ed esercizi.','Review workouts and exercises.')}</span></div><button class="btn-ghost sm" data-a="coachok">Ok</button></div>`;
  const dlh=deloadHint();if(dlh)h+=`<div class="remind">${ic('flag')}<div><b>${tr('Riparti con uno scarico','Ease back in')}</b><span>${dlh}</span></div><button class="btn-ghost sm" data-a="dldismiss">Ok</button></div>`;
  const nextBody=nextWorkoutWidgetBody();
  const workoutsBody=workoutsWidgetBody();
  const wd=widgetPrefs(),visible=wd.layout.filter(id=>id==='workouts'?!wd.workoutsHidden:!wd.hidden.includes(id));
  const wcols=Math.max(2,Math.min(4,S.days.length||4));
  const cards=visible.map(id=>id==='workouts'?widgetCard('workouts',tr('Tutti gli allenamenti','All workouts'),workoutsBody,`${wcols}x4`,'list',false,true):widgetCard(id,widgetName(id),widgetBody(id),widgetSize(id),WIDGET_META[id].icon)).join('');
  h+=`<div class="widget-wrap"><div class="widget-grid" id="widget-grid">${widgetCard('next',tr('Prossimo allenamento','Next workout'),nextBody,'2x4','dumb',true,true,true)}${cards}</div></div>`;
  const wk=weekCloseCard();if(wk)h+=wk;
  h+=`<div class="dashboard-actions"><button class="btn-ghost" data-a="widgetedit">${ic('sliders')}${WIDGET_EDIT?tr('Fine modifica','Done'):tr('Personalizza','Customize')}</button><button class="btn-ghost" data-a="widgetcatalog">${ic('plus')}${tr('Aggiungi widget','Add widget')}</button></div>`;
  return h;
}
function viewHydration(){
  const w=waterProgress(),W=widgetPrefs().water,fmtL=x=>(x/1000).toFixed(2).replace('.',L()=='en'?'.':','),today=dkey();
  const hist=Array.from({length:7},(_,i)=>{const k=addDays(today,i-6),x=W.log.find(z=>z.d===k);return{d:k,ml:k===today?w.ml:(x?x.ml:0)}});
  return `<header class="page-head"><div class="hd"><button class="ico" data-go="home" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div><h1>${tr('Idratazione','Hydration')}</h1><p>${tr('Tieni traccia dell’acqua durante la giornata','Track your water throughout the day')}</p></div></div></header>
  <section class="hydration-detail"><span>${tr('Oggi','Today')}</span><div><b>${fmtL(w.ml)}</b><small> L</small></div><p>${tr('obiettivo','goal')} ${fmt(W.goal)} L</p><div class="widget-track"><i style="width:${w.pct}%"></i></div><div class="hydration-percent">${Math.round(w.pct)}% ${tr('completato','completed')}</div><div class="hydration-controls"><button class="btn-ghost" data-a="waterminus">− 250 ml</button><button class="btn-gold" data-a="waterplus">+ 250 ml</button></div><button class="widget-link" data-a="watergoal">${ic('edit')}${tr('Modifica obiettivo','Edit goal')}</button></section>
  <section class="card hydration-history"><h3>${tr('Ultimi 7 giorni','Last 7 days')}</h3>${hist.map(x=>`<div class="hydration-day"><span>${esc(fmtD(x.d))}</span><div class="widget-track"><i style="width:${Math.min(100,100*x.ml/(W.goal*1000))}%"></i></div><b>${fmtL(x.ml)} L</b></div>`).join('')}</section>`;
}
let NEW_WORKOUT_ID='';
function viewWorkouts(){
  let h=`<header class="page-head"><div><h1>${tr('Allenamenti','Workouts')}</h1><p>${tr('Apri un allenamento per registrare le serie','Open a workout to log your sets')}</p></div></header>`;
  if(!S.days.length)return h+`<div class="empty"><div class="ico acc">${ic('list')}</div><p>${tr('Nessun allenamento ancora.','No workouts yet.')}</p><button class="btn-gold" data-a="newday">${ic('plus')}${tr('Nuovo allenamento','New workout')}</button></div>`;
  h+=`<div class="wk-grid">`+sortedDays().map(d=>{const t=nSets(d),f=nDone(d);
    const pc=t?Math.round(100*f/t):0,op=WKO.has(String(d.id));
    return `<div class="wk${op?' open':''}${NEW_WORKOUT_ID===d.id?' workout-created-pulse':''}" data-d="${d.id}" style="--c:${dayCol(d)}"><h4>${esc(d.n)}</h4><div class="tools"><button class="ico" data-a="dupday" data-d="${d.id}" aria-label="${tr('Copia allenamento','Copy workout')}">${ic('copy')}</button><button class="ico" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button><button class="ico del" data-a="delday" data-d="${d.id}" aria-label="${tr('Elimina','Delete')}">${ic('trash')}</button></div>
    <button class="wk-tg" data-a="wktog" data-d="${d.id}" aria-expanded="${op}" aria-label="${tr('Completamento','Completion')}: ${pc}%. ${tr('Mostra o nascondi gli esercizi','Show or hide exercises')}"><span class="wk-cmp${t&&f>=t?' full':''}"><span class="wk-cmp-tile" style="--wk-pct:${pc}%"><b>${pc}<small>%</small></b></span><span class="wk-cmp-meta"><b class="wk-cmp-total">${f}/${t} ${tr('serie completate','sets completed')}</b><small class="wk-cmp-detail">${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')}</small></span><span class="wk-chev">${ic('chev')}</span></span></button>
    <div class="wk-body"><div class="wk-in"><ul>${d.e.map(e=>`<li><i style="--c:${col(e.g)}"></i><em>${esc(e.n)}</em><span>${exInfo(e)}</span></li>`).join('')}${!d.e.length?`<li class="more">${tr('Nessun esercizio','No exercises')}</li>`:''}</ul>
    <button class="btn-ghost block" data-go="day/${d.id}" data-start="${d.id}">${ic('dumb')}${tr('Apri allenamento','Open workout')}</button></div></div></div>`}).join('')+`</div>`;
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
  return `<div class="ex-tags">${ssTag(sm)}${exG(e).map(g=>`<span class="tg" style="--c:${col(g)}"><i></i>${esc(g)}</span>`).join('')}${e.eq?`<span class="tg eq">${ic(EQI[e.eq])}${esc(eqLabel(e))}</span>`:''}${M&&e.tr?`<span class="tg">${e.s.length}×${e.tr}</span>`:''}</div>`;
}
/* esercizi a tendina: chiusi di default, quelli aperti a mano restano aperti tra un render e l'altro */
const EXO=new Set();
const WKO=new Set();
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
    const p=$('xp_'+e.id);if(p)p.innerHTML=pipsIn(e)});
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
let ST={};
function viewDay(id){
  const D=S.days.find(d=>d.id==id);if(!D)return viewHome();
  const t=nSets(D),f=nDone(D),M=isM();
  let h=`<header class="page-head"><div class="hd"><button class="ico" data-a="back" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(D.n)}</h1><p id="day-sub">${D.e.length} ${pl(D.e.length,'esercizio','esercizi','exercise','exercises')}</p></div></div><button class="ico" data-a="editday" data-d="${D.id}" aria-label="${tr('Modifica allenamento','Edit workout')}">${ic('more')}</button></header>
  <div class="daybar"><div class="prog"><i id="day-prog" style="transform:scaleX(${t?f/t:0})"></i></div><b id="day-cnt">${f}/${t} ${tr('serie','sets')}</b></div>
  ${CTX.mode=='self'?`<div class="savedrow">${savedChip()}</div>`:''}
  <p class="hint">${ic('timer')}${tr('Tocca un esercizio per aprirlo o chiuderlo. I rettangolini sotto il nome indicano quante serie hai registrato; per cambiare rep, peso o spot usa la matita.','Tap an exercise to open or close it. The small bars under its name show how many sets you have logged; use the pencil to change reps, weight or spot.')}${tr(' Tieni premuto un esercizio e trascinalo per cambiare l\'ordine.',' Press and hold an exercise and drag it to change the order.')}</p>${kindsLegend()}`;
  if(!D.e.length)h+=`<div class="empty"><div class="ico acc">${ic('dumb')}</div><p>${tr('Questo allenamento è vuoto.<br>Aggiungi il primo esercizio.','This workout is empty.<br>Add your first exercise.')}</p><button class="btn-gold" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button></div>`;
  const SM=ssMap(D),FL=flowOf(D);
  h+=D.e.map((e,ei)=>{const open=EXO.has(e.id),sm=SM[e.id],lk=ssLinked(D,ei);
   return `<div class="ex ${open?'open':''} ${sm?'ss ss-'+sm.p:''} ${FL[e.id]?'flow-'+FL[e.id]:''}" role="group" aria-label="${esc(e.n)}, ${esc(exG(e).join(', '))}" id="x_${e.id}">
    <div class="ex-h"><button class="ex-tg" data-a="extog" data-e="${e.id}" aria-expanded="${open}" aria-controls="xb_${e.id}"><span class="ex-t"><span class="flow-wrap" id="xf_${e.id}">${flowTag(FL[e.id])}</span><b>${esc(e.n)}</b><span class="ex-sum">${ssTag(sm)}${exSum(e)}${M&&e.tr?' · '+e.s.length+'×'+e.tr:''}</span><span class="xpips" id="xp_${e.id}" aria-hidden="true">${pipsIn(e)}</span></span></button>
     <div class="ex-head-actions"><button class="ico" data-a="dupex" data-e="${e.id}" aria-label="${tr('Copia esercizio','Copy exercise')}" title="${tr('Copia esercizio','Copy exercise')}">${ic('copy')}</button>${hasBar(e)?`<button class="ico" data-a="plates" data-e="${e.id}" aria-label="${tr('Calcolatore dischi','Plate calculator')}" title="${tr('Calcolatore dischi','Plate calculator')}">${ic('plates')}</button>`:''}<button class="ico" data-a="max" data-e="${e.id}" aria-label="${tr('Calcolatore massimale','Max calculator')}" title="${tr('Calcolatore massimale','Max calculator')}">${ic('calc')}</button><button class="ico" data-a="editex" data-e="${e.id}" aria-label="${tr('Modifica esercizio','Edit exercise')}" title="${tr('Modifica esercizio','Edit exercise')}">${ic('edit')}</button><button class="ex-chev" data-a="extog" data-e="${e.id}" aria-expanded="${open}" aria-label="${tr('Apri o chiudi esercizio','Expand or collapse exercise')}">${ic('chev')}</button></div></div>
    <div class="ex-body" id="xb_${e.id}"><div class="ex-in">
     <div class="ex-tools">${ei>0?`<button class="chip ${lk?'on':''}" data-a="ss" data-e="${e.id}" aria-pressed="${lk}">${ic('link')}${lk?tr('Rimuovi dal superset','Remove from superset'):tr('Superset con quello sopra','Superset with the one above')}</button>`:''}</div>
     ${exNote(e)}
     ${e.s.map((s,i)=>setHtml(e,s,i)).join('')}
     <div class="ex-f">${M?'':`<button class="btn-ghost sm" data-a="adds" data-e="${e.id}">${ic('plus')}${tr('Serie','Set')}</button><button class="btn-ghost sm" data-a="rms" data-e="${e.id}">${ic('minus')}${tr('Serie','Set')}</button>`}<span class="grow"></span><button class="btn-ghost sm" data-a="extog" data-e="${e.id}">${ic('chev','up90')}${tr('Chiudi','Collapse')}</button></div>
    </div></div></div>`}).join('');
  if(D.e.length)h+=`<button class="btn-ghost block" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button>`;
  return h+finHtml(D);
}
const xdelta=e=>{const v=exDelta(e);return v==null?'':`<span class="delta ${v>0?'up':v<0?'down':''}">${ic(v>0?'up':v<0?'down':'minus')}${v>0?'+':''}${Math.round(v)}%</span>`};
function lineChart(ser,lab){
  const W=340,H=190,L=34,R=326,y=v=>155-v*1.3,x=i=>L+i*((R-L)/Math.max(1,lab.length-1));
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento settimanale">`;
  for(let i=0;i<=4;i++){const v=i*25;s+=`<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v}</text>`}
  const step=Math.ceil(lab.length/6);lab.forEach((l,i)=>{if(i%step==0||i==lab.length-1)s+=`<text x="${x(i)}" y="176" text-anchor="middle">${esc(l)}</text>`});
  ser.forEach((r,k)=>{let p='',m=0,ap='',ai=[];r.v.forEach((v,i)=>{if(v!=null){p+=(m?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);m=1;ai.push(i)}else m=0});
    if(k==0&&r.area&&ai.length>1){ai.forEach(i=>{const v=r.v[i];ap+=(ap?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)});ap+=`L${x(ai.at(-1)).toFixed(1)} 155L${x(ai[0]).toFixed(1)} 155Z`;s+=`<path d="${ap}" style="fill:${r.c};opacity:.12"/>`}
    s+=`<path class="ln" d="${p}" style="stroke:${r.c}"/>`;r.v.forEach((v,i)=>v!=null&&(s+=`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.6" style="fill:${r.c}"/>`))});
  return s+'</svg>';
}

function weightHtml(){
  const td=wToday(),lw=wLast(),P=wPts(),tt=wTrend(),bmi=S.profile&&S.profile.h&&lw?lw.w/Math.pow(S.profile.h/100,2):null;
  let h=`<div class="card"><h4>${tr('Il tuo peso oggi','Your weight today')}</h4><p class="desc">${tr('Inseriscilo ogni giorno, meglio al mattino: il grafico mostra la tendenza vera, non le oscillazioni di un giorno.','Log it every day, ideally in the morning: the chart shows the real trend, not one-day swings.')}</p>
   <div class="add-line"><input type="text" inputmode="decimal" id="w-in" placeholder="kg" value="${td?esc(fmt(td.w)):''}" autocomplete="off"><button class="btn-gold" data-a="wsave">${ic('check')}${td?tr('Aggiorna','Update'):tr('Salva','Save')}</button></div></div>`;
  if(P.length<2)return h+`<div class="empty"><div class="ico acc">${ic('chart')}</div><p>${tr('Inserisci il peso per almeno due giorni diversi per vedere il grafico.','Log your weight on at least two different days to see the chart.')}</p></div>`;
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
  let h=`<header class="page-head"><div><h1>Progress</h1><p>${M?tr('Quanto sei costante con la tua scheda','How consistent you are with your plan'):tr('Come stai andando rispetto alla volta scorsa','How you are doing vs last time')}</p></div><button class="ico" data-a="csv" aria-label="${tr('Esporta in CSV','Export to CSV')}">${ic('export')}</button></header>
  <div class="seg full" style="margin-bottom:14px"><button data-a="pm" data-m="week" class="${V.pm=='week'?'on':''}">${tr('Settimana','Week')}</button><button data-a="pm" data-m="hist" class="${V.pm=='hist'?'on':''}">${tr('Storico','History')}</button><button data-a="pm" data-m="weight" class="${V.pm=='weight'?'on':''}">${tr('Peso','Weight')}</button><button data-a="pm" data-m="records" class="${V.pm=='records'?'on':''}">${tr('Record','Records')}</button><button data-a="pm" data-m="time" class="${V.pm=='time'?'on':''}">${tr('Tempo','Time')}</button></div>`;
  if(V.pm=='weight')return h+weightHtml();
  if(V.pm=='records')return h+recordsHtml();
  if(V.pm=='time')return h+workoutTimeHtml();
  if(V.pm=='week'){
    const meas=st.g+st.b;
    if(!meas)h+=`<div class="empty"><div class="ico acc">${ic('target')}</div><p>${M?tr('Registra rep e kg in un allenamento: qui vedrai quante serie hai completato e se hai mantenuto i carichi.','Log reps and kg in a workout: here you will see how many sets you completed and whether you kept your loads.'):tr('Registra rep e kg in un allenamento: qui vedrai subito quali serie sono migliorate rispetto alla volta scorsa.','Log reps and kg in a workout: here you will immediately see which sets improved vs last time.')}</p><button class="btn-gold" data-tab="home">${ic('dumb')}${tr('Vai agli allenamenti','Go to workouts')}</button></div>`;
    else{
      const big=M?(st.tot?100*st.done/st.tot:0):av;
      h+=`<section class="now big"><span class="now-state"><i></i>${M?tr('Serie completate','Sets completed'):tr('Serie migliorate','Improved sets')}</span><div class="big-n">${Math.round(big)}<small>%</small></div>
      <div class="now-meta">${M?`<b>${st.done}</b> ${tr('su','of')} <b>${st.tot}</b> ${tr('serie della settimana','sets this week')}`:`<b>${st.g}</b> ${tr('su','of')} <b>${meas}</b> ${tr('serie confrontabili','comparable sets')} ${la!=null?deltaChip(av-la):''}`}</div>
      <div class="stack"><i class="g" style="width:${100*st.g/st.tot}%"></i><i class="b" style="width:${100*st.b/st.tot}%"></i><i class="n" style="width:${100*st.n/st.tot}%"></i></div>
      <div class="legend"><span><i style="background:#7DF0C8"></i>${st.g} ${M?tr('mantenute','kept'):tr('migliorate','improved')}</span><span><i style="background:rgba(255,255,255,.78)"></i>${st.b} ${M?tr('sotto il livello','below level'):tr('uguali o peggiori','same or worse')}</span><span><i style="background:rgba(255,255,255,.35)"></i>${st.n} ${M?tr('da fare','to do'):tr('senza confronto','no comparison')}</span></div></section>`;
      h+=whyCard(deltaWhy(weekGain())+streakWhy());
      const lv=H.at(-1)?.v||{};
      h+=`<div class="card"><h4>${tr('Per gruppo muscolare','By muscle group')}</h4><p class="desc">${M?tr('Percentuale di serie completate.','Share of completed sets.'):tr('Percentuale di serie migliorate. La freccia confronta con la settimana chiusa. Un esercizio con più gruppi conta in ciascuno dei suoi gruppi.','Share of improved sets. The arrow compares with the closed week. An exercise with several groups counts in each of its groups.')}</p>`+S.g.map(g=>{const v=o[g],pv=lv[g],dl=v!=null&&pv!=null?v-pv:null;
        return `<div class="grp"><span class="nm"><i style="--c:${col(g)}"></i>${esc(g)}</span><div class="track"><i style="--c:${col(g)};width:${v||0}%"></i></div><b>${pct(v)}</b><span class="dl ${dl>0?'up':dl<0?'down':''}">${dl>0?ic('up'):dl<0?ic('down'):''}</span></div>`}).join('')+`</div>`;
      if(!M){const ex=S.days.flatMap(d=>d.e.map(e=>({e,d,v:exDelta(e)}))),withd=ex.filter(x=>x.v!=null).sort((a,b)=>b.v-a.v),nod=ex.length-withd.length;
      h+=`<div class="card"><h4>${tr('Esercizi','Exercises')}</h4><p class="desc">${M?tr('Variazione della forza stimata rispetto alla volta scorsa: se è vicina a 0 stai mantenendo.','Estimated strength change vs last time: near 0 means you are maintaining.'):tr('Variazione media della forza stimata rispetto alla volta scorsa.','Average change in estimated strength vs last time.')}</p>`+withd.map(x=>{const k=x.v>0?'':x.v<0?'down':'flat';
        return `<div class="exr"><div class="rank ${k}">${ic(x.v>0?'up':x.v<0?'down':'minus')}</div><div class="t"><b>${esc(x.e.n)}</b><span>${esc(x.d.n)}, ${esc(exG(x.e).join(', '))}</span><div class="pips">${x.e.s.map(s=>{const c=chk(s);return `<i class="${c==null?'':c?'g':'b'}"></i>`}).join('')}</div>${deltaWhy(x.v)}${stillWhy(x.e)}</div><span class="delta ${x.v>0?'up':x.v<0?'down':''}">${x.v>0?'+':''}${Math.round(x.v)}%</span></div>`}).join('')+(nod?`<p class="desc" style="margin:10px 0 0">${nod} ${pl(nod,'esercizio senza','esercizi senza','exercise without','exercises without')} ${tr('dati confrontabili.','comparable data.')}</p>`:'')+`</div>`}
    }
  }else{
    if(!H.length)h+=`<div class="empty"><div class="ico acc">${ic('chart')}</div><p>${tr('Lo storico si riempie ogni domenica alle 10:00, quando la settimana viene chiusa.<br>Puoi chiuderla anche a mano da Home o Impostazioni.','History fills up every Sunday at 10:00, when the week is closed.<br>You can also close it manually from Home or Settings.')}</p></div>`;
    else{
      const opts=['AVG',...S.g],ser=opts.filter(g=>V.h.includes(g)).map(g=>g=='AVG'?{c:'var(--accent)',v:H.map(x=>avgp(x.v)),area:true}:{c:gShade(g),v:H.map(x=>x.v[g]==null?null:x.v[g])});
      h+=`<div class="card"><h4>${tr('Andamento','Trend')}</h4><p class="desc">${M?tr('Serie completate, settimana per settimana.','Completed sets, week by week.'):tr('Serie migliorate, settimana per settimana.','Improved sets, week by week.')}</p><div class="chips" style="margin-bottom:10px">`+opts.map(g=>`<button class="chip ${V.h.includes(g)?'on':''}" style="--c:${g=='AVG'?'var(--accent)':gShade(g)}" data-a="tg" data-g="${esc(g)}"><i></i>${g=='AVG'?tr('Media','Average'):esc(g)}</button>`).join('')+`</div><div class="chart-wrap">${lineChart(ser,H.map(wkLabel))}</div></div>
      ${whyCard(histWhy())}
      <div class="card"><h4>${tr('Settimane chiuse','Closed weeks')}</h4>`+H.slice().reverse().map(x=>{const v=avgp(x.v);return `<div class="wkrow"><div class="t"><b>${tr('Settimana','Week')} ${x.n}</b><span>${wkLabel(x)}</span></div><div class="track"><i style="width:${v||0}%"></i></div><b class="v">${pct(v)}</b></div>`}).join('')+`</div>`;
    }
  }
  return h;
}
const accOf=()=>(S&&S.accent)||curAccent();
function accCustomRow(){
  const a=accOf(),cu=isHexAcc(a),base=cu?a:((THEMES[a]||THEMES.violet).light.accent),hs=hex2hsl(base),cl=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const sa=cl(hs[1],10,100),li=cl(hs[2],25,70),nm=cu?tr('Personalizzato','Custom'):(L()=='en'?ACCENT_EN[a]:ACCENT_LBL[a]);
  return `<div class="acust"><div class="acust-h"><div><b>${tr('Colore personalizzato','Custom color')}</b><span id="ac-hex">${cu?a:nm}</span></div></div>
   <div class="fg"><span class="lbl">${tr('Tonalità','Hue')}</span><input type="range" class="rng hue" id="ac-h" min="0" max="360" value="${hs[0]}" data-ac="1" aria-label="${tr('Tonalità','Hue')}"></div>
   <div class="fg"><span class="lbl">${tr('Saturazione','Saturation')}</span><input type="range" class="rng" id="ac-s" min="10" max="100" value="${sa}" data-ac="1" style="background:linear-gradient(90deg,${hsl2hex(hs[0],0,li)},${hsl2hex(hs[0],100,li)})" aria-label="${tr('Saturazione','Saturation')}"></div>
   <div class="fg"><span class="lbl">${tr('Luminosità','Brightness')}</span><input type="range" class="rng" id="ac-l" min="25" max="70" value="${li}" data-ac="1" style="background:linear-gradient(90deg,#000,${hsl2hex(hs[0],sa,50)},#fff)" aria-label="${tr('Luminosità','Brightness')}"></div></div>`}
let ACC_OPEN=false;
function accCustomDot(){
  const a=accOf(),cu=isHexAcc(a),base=cu?a:((THEMES[a]||THEMES.violet).light.accent),nm=tr('Personalizzato','Custom');
  return `<button class="pdot pcus ${cu?'on set':''}" id="ac-dot-g" style="--c:${base}" data-a="acustom" role="radio" aria-checked="${cu}" aria-label="${nm}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="pr" cx="24" cy="24" r="21"/></svg><i></i></button>`}
function acInput(){
  const h=+$('ac-h').value,sa=+$('ac-s').value,l=+$('ac-l').value,hex=hsl2hex(h,sa,l);
  S.accent=hex;if(CTX.mode=='self'){try{localStorage.setItem('tr_accent',hex)}catch(_){}applyAccent(hex)}
  document.querySelectorAll('.pdot.on').forEach(x=>{if(x.id!='ac-dot-g'){x.classList.remove('on');x.setAttribute('aria-checked','false')}});
  const d=$('ac-dot-g');if(d){d.style.setProperty('--c',hex);d.classList.add('on','set');d.setAttribute('aria-checked','true')}
  const hx=$('ac-hex');if(hx)hx.textContent=hex;
  $('ac-s').style.background=`linear-gradient(90deg,${hsl2hex(h,0,l)},${hsl2hex(h,100,l)})`;$('ac-l').style.background=`linear-gradient(90deg,#000,${hsl2hex(h,sa,50)},#fff)`;
  save()}
function viewSettingsBase(){
  let th=S.theme||'auto';try{if(CTX.mode=='self'&&!S.theme)th=localStorage.getItem('tr_theme')||'auto'}catch(e){}
  const P=S.profile||{},hs=S.ui.hs,M=isM(),U=uL();
  const sg=(k,o,cv)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="uiset" data-k="${k}" data-v="${v}" class="${cv==v?'on':''}">${l}</button>`).join('')}</div>`;
  const tu=(k,l)=>`<button class="chip ${S.ui[k]?'on':''}" data-a="uitog" data-k="${k}" aria-pressed="${!!S.ui[k]}">${S.ui[k]?ic('check'):''}${l}</button>`;
  const PLO={kg:[0.5,1.25,2.5,5,10,15,20,25],lb:[2.5,5,10,25,35,45]},BARS={kg:[15,20],lb:[35,45]};
  const sexL={m:tr('Uomo','Male'),f:tr('Donna','Female'),o:tr('Altro','Other')};
  const tg=(k,l)=>`<button class="chip ${hs[k]?'on':''}" data-a="hstog" data-k="${k}">${hs[k]?ic('check'):''}${l}</button>`;
  const C={};
  C.profile=`
  <div class="card"><h4>${tr('Profilo','Profile')}</h4><p class="desc">${esc(((P.name||'')+' '+(P.surname||'')).trim()||'–')} · ${esc(sexL[P.sex]||'–')} · ${P.h?P.h+' cm':'–'} · ${wLast()?fmt(wLast().w)+' kg':'–'}</p><button class="btn-ghost" data-a="editprof">${ic('edit')}${tr('Modifica profilo','Edit profile')}</button></div>
  <div class="card"><h4>${tr('Lingua','Language')}</h4><div class="seg">${[['it','Italiano'],['en','English']].map(([k,l])=>`<button data-a="setlang" data-k="${k}" class="${S.lang==k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="card"><h4>${tr('Tipo di scheda','Plan type')}</h4><p class="desc">${tr('Progresso: serie costanti, rep che cambiano di settimana in settimana, confronto con la volta scorsa. Mantenimento: serie e rep sempre uguali, conta la costanza.','Progress: fixed sets, reps change week to week, compared with last time. Maintenance: sets and reps always the same, consistency is what counts.')}</p><div class="seg full">${[['progress',tr('Progresso','Progress')],['maintain',tr('Mantenimento','Maintenance')]].map(([k,l])=>`<button data-a="setmode" data-k="${k}" class="${S.mode==k?'on':''}">${l}</button>`).join('')}</div></div>
  `;
  C.look=`
  <div class="card"><h4>${tr('Tema','Theme')}</h4><p class="desc">${tr('Tema chiaro, scuro oppure automatico (segue il telefono).','Light, dark or automatic (follows the phone).')}</p><div class="seg" id="theme-seg">${[['auto','Auto'],['light',tr('Chiaro','Light')],['dark',tr('Scuro','Dark')]].map(([k,l])=>`<button data-a="theme" data-t="${k}" class="${th==k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="card"><h4>${tr('Colore dell\'app','App color')}</h4><p class="desc">${tr('Sette palette gradient e un colore personalizzabile, per tema chiaro e scuro.','Seven gradient palettes and one custom color, for light and dark mode.')}</p><div class="pgrid" role="radiogroup" aria-label="${tr('Colore dell\'app','App color')}">${Object.entries(THEMES).map(([k,t])=>{const nm=L()=='en'?ACCENT_EN[k]:ACCENT_LBL[k],on=k==accOf();return `<button class="pdot ${on?'on':''}" style="--c:${t.light.accent}" data-a="setaccent" data-k="${k}" role="radio" aria-checked="${on}" aria-label="${nm}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="pr" cx="24" cy="24" r="21"/></svg><i></i></button>`}).join('')}${accCustomDot()}</div>${(ACC_OPEN||isHexAcc(accOf()))?accCustomRow():''}</div>
  <div class="card"><h4>${tr('Personalizzazione','Customization')}</h4>
   <div class="opt-row"><span>${tr('Dimensione testo','Text size')}</span>${sg('fs',[[.92,'S'],[1,'M']],S.ui.fs)}</div>
   <div class="opt-row"><span>${tr('Densità','Density')}</span>${sg('dens',[['compact',tr('Compatta','Compact')],['normal',tr('Normale','Normal')],['comfy',tr('Comoda','Comfy')]],S.ui.dens)}</div>
   <div class="opt-row"><span>${tr('Unità dei carichi','Load units')}</span>${sg('unit',[['kg','kg'],['lb','lb']],S.ui.unit)}</div></div>
  <div class="card"><h4>${tr('Cosa vedere in Home','What to show on Home')}</h4><p class="desc">${tr('Tocca per mostrare o nascondere le sezioni.','Tap to show or hide sections.')}</p><div class="chips">${tg('weight',tr('Peso','Weight'))}${tg('stats',tr('Chiusura settimana','Week countdown'))}${tg('list',tr('Lista allenamenti','Workout list'))}${M?tg('banner',tr('Promemoria settimana','Week reminder')):tg('top',tr('Migliori progressi','Best progress'))}</div></div>
  `;
  C.training=`
  <div class="card"><h4>${tr('Recupero tra le serie','Rest between sets')}</h4><p class="desc">${tr('Su ogni serie tocca il cronometro e scegli il tempo (30s, 1m, 1m 30s, 2m, 3m, 4m, 5m o quello che vuoi). Se non lo usi, il recupero vale 2:00. Se lo fermi prima, conta il tempo trascorso. Le formule di miglioramento tengono conto del recupero.','On each set tap the stopwatch and pick a time (30s, 1m, 1m 30s, 2m, 3m, 4m, 5m or custom). If you do not use it, rest counts as 2:00. If you stop it early, elapsed time counts. Improvement formulas take rest into account.')}</p></div>
  <div class="card"><h4>${tr('Durante l\'allenamento','During workouts')}</h4><div class="chips">${tu('keep',tr('Schermo sempre acceso','Keep screen on'))}${tu('haptic',tr('Vibrazione tattile','Haptic feedback'))}${tu('restAlert',tr('Notifica di recupero','Rest notification'))}</div></div>
  <div class="card"><h4>${tr('Dischi e bilanciere','Plates and bar')}</h4><p class="desc">${tr('Li usano i calcolatori dentro ogni esercizio (icone bilanciere e calcolatrice).','Used by the calculators inside each exercise (barbell and calculator icons).')}</p>
   <div class="opt-row"><span>${tr('Bilanciere','Bar')}</span><div class="seg">${BARS[U].map(v=>`<button data-a="barset" data-v="${v}" class="${S.ui.bar[U]==v?'on':''}">${v} ${U}</button>`).join('')}</div></div>
   <div class="chips" style="margin-top:10px">${PLO[U].map(v=>{const on=S.ui.plates[U].includes(v);return `<button class="chip ${on?'on':''}" data-a="platetog" data-v="${v}" aria-pressed="${on}">${on?ic('check'):''}${v}</button>`}).join('')}</div></div>
  `;
  C.notifications=`
  <div class="card"><h4>${tr('Notifiche','Notifications')}</h4><p class="desc">${tr('Il promemoria "Termina la settimana" vale solo per la scheda Mantenimento e arriva la domenica pomeriggio.','The "End the week" reminder only applies to the Maintenance plan and arrives on Sunday afternoon.')}</p><div class="chips">${tu('maint',tr('Promemoria Mantenimento','Maintenance reminder'))}</div><div class="opt-row" style="margin-top:12px"><span>${tr('Orario','Time')}</span>${sg('mh',['14:00','14:30','16:00','18:00'].map(x=>[x,x]),S.ui.mh)}</div></div>
  `;
  C.groups=`
  <div class="card"><h4>${tr('Gruppi muscolari','Muscle groups')}</h4><p class="desc">${tr('Usa la matita per cambiare il nome di un gruppo o il cestino per eliminarlo.','Use the pencil to rename a group or the bin to delete it.')}</p><div class="glist">${S.g.map(g=>{const n=S.days.reduce((a,d)=>a+d.e.filter(e=>e.g==g).length,0);return `<div class="gitem"><div class="gname">${esc(g)}<small>${n} ${pl(n,'esercizio','esercizi','exercise','exercises')}</small></div><button class="ico" data-a="renameg" data-g="${esc(g)}" aria-label="${tr('Rinomina','Rename')} ${esc(g)}">${ic('edit')}</button><button class="ico del" data-a="delg" data-g="${esc(g)}" aria-label="${tr('Elimina','Delete')} ${esc(g)}">${ic('trash')}</button></div>`}).join('')}</div>
   <div class="add-line"><input type="text" id="ng" placeholder="${tr('Nuovo gruppo muscolare','New muscle group')}" autocomplete="off"><button class="btn-gold" data-a="addg">${ic('plus')}${tr('Aggiungi','Add')}</button></div></div>
  `;
  C.week=`
  <div class="card"><h4>${tr('Chiusura settimana','Week close')} <span class="rolebadge">${tr('solo a fine settimana','weekend only')}</span></h4><p class="desc">${M?tr('Con Mantenimento la settimana si chiude da sola la domenica alle 20:00. Dalle 14:00 alle 20:00 trovi in Home il pulsante per chiuderla a mano. Se l\'app era chiusa, succede appena la riapri.','With Maintenance the week closes by itself on Sunday at 20:00. From 14:00 to 20:00 Home shows a button to close it manually. If the app was closed it happens as soon as you reopen it.'):tr('Ogni domenica alle 10:00 i risultati vanno nello storico e i valori attuali diventano "la volta scorsa". Se l\'app era chiusa, succede appena la riapri.','Every Sunday at 10:00 results go to history and current values become "last time". If the app was closed it happens as soon as you reopen it.')}</p>${isM()?`<button class="btn-ghost" data-a="maintclose">${ic('flag')}${tr('Chiudi la settimana','Close the week')}</button>`:''}</div>
  `;
  C.data=`
  <div class="card"><h4>${tr('I tuoi dati','Your data')}</h4><p class="desc">${apiOn()?tr('I tuoi dati sono salvati sul tuo account e su questo telefono: cambiando telefono basta accedere. Il backup manuale resta come copia di sicurezza.','Your data is stored on your account and on this phone: to switch phone just sign in. Manual backup stays as a safety copy.'):tr('Tutto resta solo su questo telefono, dentro l\'app. Nessun account, nessun sito, nessuna connessione. Per cambiare telefono o fare una copia di sicurezza usa il backup.','Everything stays on this phone, inside the app. No account, no website, no connection. Use backup to switch phone or keep a safety copy.')}}</p>
   <div class="actions"><button class="btn-ghost" data-a="exp">${ic('copy')}${tr('Copia backup','Copy backup')}</button><button class="btn-ghost" data-a="imp">${ic('paste')}${tr('Importa backup','Import backup')}</button></div>
   <div class="actions" style="margin-top:10px"><button class="btn-ghost" data-a="snaps">${ic('redo')}${tr('Copie automatiche (7 giorni)','Automatic copies (7 days)')}</button></div>
   <div class="actions" style="margin-top:10px"><button class="btn-danger" data-a="wipe">${ic('trash')}${tr('Cancella tutti i dati','Delete all data')}</button></div></div>
  `;
  const SEC=[
   ['profile','user',tr('Profilo e scheda','Profile and plan'),tr('Nome, lingua, tipo di scheda','Name, language, plan type')],
   ['look','palette',tr('Aspetto','Appearance'),tr('Tema, colore, testo e Home','Theme, color, text and Home')],
   ['training','dumb',tr('Allenamento','Workout'),tr('Recupero, schermo, dischi','Rest, screen, plates')],
   ['notifications','bell',tr('Notifiche','Notifications'),tr('Promemoria di fine settimana','End-of-week reminder')],
   ['groups','target',tr('Gruppi muscolari','Muscle groups'),tr('Aggiungi, rinomina, colori','Add, rename, colors')],
   ['week','flag',tr('Chiusura settimana','Week close'),tr('Quando e come si chiude','When and how it closes')],
   ['data','shield',tr('I tuoi dati','Your data'),tr('Account, coach, backup','Account, coach, backup')]];
  return {C,SEC};
}

function viewSettings(sec){
  const {C,SEC}=viewSettingsBase(),self=CTX.mode=='self';
  if(self&&apiOn()&&AUTH)C.data=accountCard()+coachCard()+C.data;
  const list=SEC.filter(x=>x[0]!='data'||self),cur=list.find(x=>x[0]==sec);
  if(cur)return `<header class="page-head"><div class="hd"><button class="ico" data-go="settings" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${cur[2]}</h1><p>${cur[3]}</p></div></div></header>${C[cur[0]]}`;
  return `<header class="page-head"><div><h1>${tr('Impostazioni','Settings')}</h1><p>${tr('Rendi l\'app tua','Make the app yours')}</p></div></header>
  <div class="menu">${list.map(x=>`<button class="menu-row" data-go="settings/${x[0]}"><span class="mr-i">${ic(x[1])}</span><span class="mr-t"><b>${x[2]}</b><small>${x[3]}</small></span>${ic('chev','mr-c')}</button>`).join('')}</div>`;
}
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
const TABS=[['home','Home','home'],['workouts','Allenamenti','list'],['progress','Progress','chart'],['settings','Impostazioni','sliders']];
const tabs=()=>isStaff()?TABS.concat([['staff','Coach','users']]):TABS;
const TABEN={home:'Home',workouts:'Workouts',progress:'Progress',settings:'Settings'};
const tabLbl=(k,it)=>L()=='en'?(TABEN[k]||it):it;
function placeNavInd(instant){
  const nav=$('nav'),a=nav&&nav.querySelector('.nav-item.active'),ind=$('nav-ind');
  if(!a||!ind)return;
  if(instant)ind.classList.add('nt');
  ind.style.width=a.offsetWidth+'px';ind.style.height=a.offsetHeight+'px';
  ind.style.transform=`translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  if(instant){void ind.offsetWidth;ind.classList.remove('nt')}
}
window.addEventListener('resize',()=>placeNavInd(true));
function route(){
  if(SRT.on){SRT.dirty=true;return}
  const raw=location.hash.slice(1)||'home',[p,id]=raw.split('/'),v=$('view'),keep=route.last==raw;
  if(!S||(!S.profile&&CTX.mode=='self'))return;if(!ctxGuard(raw))return;const sy=v.scrollTop||window.scrollY;
  const prev=route.last;route.sc=route.sc||{};if(!keep&&prev!=null)route.sc[prev]=sy;const back=!keep&&/^day\//.test(prev||'')&&!/^day\//.test(raw);
  let h;
  if(p=='day')h=viewDay(id);else if(p=='hydration')h=viewHydration();else if(p=='workouts')h=viewWorkouts();else if(p=='progress')h=viewProgress();else if(p=='settings')h=viewSettings(id);else if(p=='staff')h=viewStaff(raw.split('/'));else h=viewHome();
  v.innerHTML=h;route.last=raw;keepAwake(p=='day'&&S.ui.keep!==0);
  const tab=p=='day'?'workouts':(tabs().some(t=>t[0]==p)?p:'home');
  const nav=$('nav');
  if(!nav.querySelector('.nav-item')){
    nav.innerHTML='<span class="nav-ind" id="nav-ind"></span>'+tabs().map(t=>`<button class="nav-item ${t[0]==tab?'active':''}" data-tab="${t[0]}">${ic(t[2])}<span>${tabLbl(t[0],t[1])}</span></button>`).join('');
    placeNavInd(true);
  }else{
    nav.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    requestAnimationFrame(()=>placeNavInd(false));
  }
  v.classList.remove('view-enter');if(!keep){void v.offsetWidth;v.classList.add('view-enter')}
  let fab=$('fab');
  // Il FAB e' previsto nel markup; ricrealo se un vecchio index.html lo omette.
  if(!fab){fab=document.createElement('button');fab.id='fab';fab.type='button';fab.className='fab';fab.dataset.a='newday';fab.setAttribute('aria-label','Nuovo allenamento');document.getElementById('app').appendChild(fab)}
  const sp=raw.split('/'),coachOn=p=='staff'&&CTX.mode=='coach';fab.hidden=!(p=='home'||p=='workouts'||!p||coachOn);   // nell'allenamento il + coprirebbe campi e pulsanti: si aggiunge dal pulsante in fondo alla lista
  if(p=='day'||(coachOn&&sp.length>3)){fab.dataset.a='newex';delete fab.dataset.e;fab.setAttribute('aria-label','Aggiungi esercizio')}
  else{fab.dataset.a='newday';delete fab.dataset.e;fab.setAttribute('aria-label','Nuovo allenamento')}
  fab.innerHTML=ic('plus');if(!keep)fab.classList.remove('away');
  window.scrollTo(0,keep?sy:(back?(route.sc[raw]||0):0));
  if(p=='day'&&!keep)setTimeout(()=>{const c=document.querySelector('.ex.flow-cur');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center',behavior:'smooth'})},140);
}
function render(){const sy=window.scrollY;route();window.scrollTo(0,sy)}
/* "Tutti gli allenamenti": altezza reale del contenuto, senza usare lo spazio
   gia' assegnato dalla griglia come misura (altrimenti l'altezza cresce a ogni passaggio). */
function fitWorkouts(){
  const c=document.querySelector('.widget-card[data-widget="workouts"]');if(!c)return;
  const g=c.parentElement,b=c.querySelector('.widget-body');if(!g||!b)return;
  const cs=getComputedStyle(g),row=parseFloat(cs.gridAutoRows),gap=parseFloat(cs.rowGap)||0;if(!(row>0))return;
  const children=[...b.children],bs=getComputedStyle(b),bodyGap=parseFloat(bs.rowGap)||0;
  // I figli sono flex:none: il loro bounding box rappresenta la loro altezza naturale.
  // Non usare b.scrollHeight: quando il contenuto e' piu' corto del widget, vale
  // comunque l'intera altezza assegnata dalla griglia e gonfia la misura.
  const natural=children.reduce((sum,x)=>{
    const k=getComputedStyle(x),r=x.getBoundingClientRect();
    return sum+r.height+(parseFloat(k.marginTop)||0)+(parseFloat(k.marginBottom)||0);
  },0)+Math.max(0,children.length-1)*bodyGap;
  const cr=c.getBoundingClientRect(),br=b.getBoundingClientRect();
  const fixed=Math.max(0,cr.height-br.height),target=Math.ceil(fixed+natural);
  const rows=Math.max(1,Math.ceil((target+gap)/(row+gap))),v='span '+rows;
  if(c.style.gridRow!==v)c.style.gridRow=v;
  if(c.style.alignSelf!=='start')c.style.alignSelf='start';
  if(Math.abs(cr.height-target)>1)c.style.height=target+'px';
}
(function(){let q=0;const go=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(()=>{try{fitWorkouts()}catch(e){}})};
  const v=document.getElementById('view');if(v&&window.MutationObserver)new MutationObserver(()=>{go();setTimeout(go,250)}).observe(v,{childList:true});
  window.addEventListener('resize',go);window.addEventListener('orientationchange',go);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);setTimeout(go,300)})();
/* il pulsante + si nasconde scorrendo verso il basso e torna scorrendo verso l'alto: non copre piu' campi e pulsanti */
(()=>{let ly=window.scrollY||0,tk=false;
 window.addEventListener('scroll',()=>{if(tk)return;tk=true;requestAnimationFrame(()=>{tk=false;const y=window.scrollY||0,f=$('fab');if(!f){ly=y;return}
  const d=y-ly;if(y<80)f.classList.remove('away');else if(d>8)f.classList.add('away');else if(d<-8)f.classList.remove('away');
  if(Math.abs(d)>8||y<80)ly=y})},{passive:true});
})();
try{history.scrollRestoration='manual'}catch(e){}
function goTab(t){const same=location.hash=='#'+t||(!location.hash&&t=='home');location.replace('#'+t);if(same)route()}
window.addEventListener('hashchange',route);
window.addEventListener('popstate',()=>{if(WIDGET_EDIT){WIDGET_EDIT=false;WIDGET_EDIT_STATE=false;widgetDragCancel();if(WDRAG.on){cancelAnimationFrame(WDRAG.raf);WDRAG.raf=0;WDRAG.on.card.classList.remove('widget-dragging');WDRAG.on.card.style.translate='';WDRAG.on=null;document.body.classList.remove('widget-drag-active')}render()}});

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
  R={start:now,end:now+sec*1000,sec,eid,si,label,short:tr('Serie','Set')+' '+(si+1)+' · '+e.n,done:false,sr:-1};
  const prefs=widgetPrefs().rest;prefs.endAt=R.end;prefs.duration=sec;flush();clearInterval(RI);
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
  if(early&&S){const prefs=widgetPrefs().rest;prefs.endAt=0;prefs.duration=R.sec}
  return recordRest(R.eid,R.si,early?Math.min(R.sec,Math.max(1,el)):R.sec);
}
function stopRest(){clearInterval(RI);if(S){const prefs=widgetPrefs().rest;prefs.endAt=0;if(R)prefs.duration=R.sec}R=null;nativeStop();const el=$('rest');if(el)el.classList.add('hidden');flush()}
function restTick(){
  if(!R)return;const el=$('rest'),t=$('r-t');if(!t)return;
  const ms=R.end-Date.now(),left=Math.max(0,Math.ceil(ms/1000)),c=$('r-c');
  const prefs=widgetPrefs().rest;prefs.endAt=R.done?0:R.end;prefs.duration=R.sec;
  if(c&&!R.done)c.style.strokeDashoffset=String(119.38*(1-Math.min(1,Math.max(0,ms/(R.sec*1000)))));
  if(left==0&&!R.done){R.done=true;R.doneAt=Date.now();prefs.endAt=0;finishRest(false);flush();beep();hap([250,120,250]);el.classList.remove('low');el.classList.add('done');t.textContent=tr('Via!','Go!');$('r-l').textContent=tr('Prossima serie','Next set');if(c)c.style.strokeDashoffset='0';$('r-add').hidden=true;$('r-btn').textContent='Ok';$('r-sr').textContent=tr('Recupero finito','Rest over')}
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
  if(!rows.length)return h+`<div class="empty"><div class="ico acc">${ic('trophy')}</div><p>${tr('Registra rep e peso: quando superi il tuo massimale teorico compare il badge record.','Log reps and weight: when you beat your estimated max the record badge appears.')}</p></div>`;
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
function applyUi(){if(!S)return;const r=document.documentElement,u=S.ui;r.style.setProperty('--font',FONTS.sans);r.style.setProperty('--r','24px');r.style.setProperty('--dens',DENS[u.dens]||1);r.removeAttribute('data-motion')}
function applyFs(){const v=$('view');if(v&&S)v.style.zoom=S.ui.fs==1?'':S.ui.fs;applyUi()}
const MAINT_ID=8801;
const weekendNow=()=>{const d=new Date().getDay();return d==0||d==6};
function weekCloseCard(){
  if(CTX.mode!='self'||!S.days.length)return '';
  const we=weekendNow();
  return `<div class="card wkc ${we?'now':''}"><div class="wkc-h">${ic('flag')}<b>${tr('Fine settimana','End of the week')}</b>${we?`<em>${tr('È il momento','It is time')}</em>`:''}</div>
   <p>${tr('Da fare <b>solo a fine settimana</b>, quando hai finito tutti gli allenamenti. I risultati vanno nello storico e i valori attuali diventano "la volta scorsa".','To do <b>only at the end of the week</b>, once all workouts are done. Results go to history and current values become "last time".')}</p>
   <button class="${we?'btn-gold':'btn-ghost'} block" data-a="${isM()?'maintclose':'rollnow'}">${ic('flag')}${tr('Chiudi la settimana','Close the week')}</button>
   ${we?'':`<small>${tr('Oggi non è fine settimana: usalo solo se ti serve davvero.','Today is not the weekend: use it only if you really need to.')}</small>`}</div>`}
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
  const log={v:3,c,hist:s.hist,pr:s.pr,act:s.act,wlog:s.wlog,roll:s.roll,last:s.last,mc:s.mc,cw:s.cw,lift:Math.max(0,Math.round((+s.lift||0)*10)/10),liftLastWeek:s.liftLastWeek||0,liftBadges:s.liftBadges||[]};
  const settings={v:1,lang:s.lang,ui:s.ui,gc:s.gc,accent:s.accent||curAccent(),theme:s.theme||curTheme()};
  const p=s.profile,profile=p?{first_name:p.name,last_name:p.surname||'',sex:p.sex,age:p.age,height:p.h,weight:p.w,country:p.country||''}:null;
  return{plan,log,settings,profile};
}
function combine(sec,user){
  const pl=sec.plan||{},lg=sec.log||{},st=sec.settings||{},c=lg.c||{};
  return{v:3,g:pl.g,mode:pl.mode,
    days:(pl.days||[]).map(d=>({id:d.id,n:d.n,color:d.color,e:(d.e||[]).map(e=>({id:e.id,n:e.n,g:e.g,gs:e.gs,eq:e.eq,bw:e.bw,note:e.note,tr:e.tr,ss:e.ss,s:(e.s||[]).map((p,i)=>({p,c:(c[e.id]&&c[e.id][i])||null}))}))})),
    hist:lg.hist,pr:lg.pr,act:lg.act,wlog:lg.wlog,roll:lg.roll,last:lg.last,mc:lg.mc,cw:lg.cw,lift:lg.lift,liftLastWeek:lg.liftLastWeek,liftBadges:lg.liftBadges,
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
  if(loc.lift!=null)o.lift=Math.max(0,+loc.lift||0);else if(srv.lift!=null)o.lift=Math.max(0,+srv.lift||0);
  if(loc.liftLastWeek!=null)o.liftLastWeek=Math.max(0,+loc.liftLastWeek||0);else if(srv.liftLastWeek!=null)o.liftLastWeek=Math.max(0,+srv.liftLastWeek||0);
  o.liftBadges=Array.isArray(loc.liftBadges)?[...new Set(loc.liftBadges)]:Array.isArray(srv.liftBadges)?[...new Set(srv.liftBadges)]:[];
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
  else if(!cl.length)h+=`<div class="empty"><div class="ico acc">${ic('users')}</div><p>${tr('Nessun cliente collegato.','No clients linked.')}</p></div>`;
  else h+=`<div class="list">`+cl.map(c=>`<div class="row" style="--c:var(--accent)"><div class="row-main" data-go="staff/c/${c.id}"><b>${esc(c.label)}</b><span>${tr('Scheda aggiornata','Plan updated')}: ${c.plan_updated?fmtD(c.plan_updated.slice(0,10)):'–'}</span></div><button class="ico" data-a="st_rename" data-id="${c.id}" data-l="${esc(c.alias||'')}" aria-label="${tr('Rinomina','Rename')}">${ic('edit')}</button><button class="ico del" data-a="st_remove" data-id="${c.id}" aria-label="${tr('Scollega','Unlink')}">${ic('trash')}</button></div>`).join('')+`</div>`;
  return h;
}
const setSummary=(e,s,U)=>{const M=isM(),v=M?fixedVals(e,s):s.p;return `<span class="pv">${pvLine(v,0,U)}</span>${hasDrop(s.p)?`<span class="pv dr"><b>Drop</b><span>${pvLine(v,3,U)}</span></span>`:''}`};
function viewCoachClient(){
  const M=isM();
  let h=`<header class="page-head"><div class="hd"><button class="ico" data-go="staff" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(CTX.label)}</h1><p>${tr('Modifichi solo allenamenti, esercizi, serie e tipo di scheda','You only edit workouts, exercises, sets and plan type')}</p></div></div><div class="saved"><span id="ctx-state">${CTX.state=='ok'?tr('Salvato','Saved'):tr('Salvo…','Saving…')}</span></div></header>
  <div class="card"><h4>${tr('Tipo di scheda','Plan type')}</h4><p class="desc">${tr('Progresso: il cliente registra rep e peso e si confronta con la volta scorsa. Mantenimento: valori fissi, il cliente segna solo le serie fatte.','Progress: the client logs reps and weight and compares with last time. Maintenance: fixed values, the client only ticks done sets.')}</p><div class="seg full">${[['progress',tr('Progresso','Progress')],['maintain',tr('Mantenimento','Maintenance')]].map(([k,l])=>`<button data-a="coachmode" data-k="${k}" class="${S.mode==k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="bar"><h2>${tr('Allenamenti','Workouts')}</h2></div>`;
  if(!S.days.length)return h+`<div class="empty"><div class="ico acc">${ic('list')}</div><p>${tr('Nessun allenamento: creane uno con il pulsante +','No workouts: create one with the + button')}</p></div>`;
  return h+`<div class="list">`+S.days.map(d=>`<div class="row" style="--c:${dayCol(d)}"><div class="row-main" data-go="staff/c/${CTX.id}/${d.id}"><b>${esc(d.n)}</b><span>${d.e.length} ${pl(d.e.length,'esercizio','esercizi','exercise','exercises')}, ${nSets(d)} ${tr('serie','sets')}</span></div><button class="ico" data-a="editday" data-d="${d.id}" aria-label="${tr('Modifica','Edit')}">${ic('edit')}</button>${ic('chev','chev')}</div>`).join('')+`</div>`;
}
function viewCoachDay(did){
  const D=S.days.find(d=>d.id==did);if(!D)return viewCoachClient();const U=uL();
  let h=`<header class="page-head"><div class="hd"><button class="ico" data-go="staff/c/${CTX.id}" aria-label="${tr('Indietro','Back')}">${ic('back')}</button><div style="min-width:0"><h1>${esc(D.n)}</h1><p>${esc(CTX.label)}</p></div></div><button class="ico" data-a="editday" data-d="${D.id}" aria-label="${tr('Modifica allenamento','Edit workout')}">${ic('more')}</button></header>
  <p class="hint">${ic('edit')}${tr('Con la matita imposti rep, peso e spot di ogni serie (e l\'eventuale drop set). Sono i valori di riferimento del cliente.','Use the pencil to set reps, weight and spot of each set (and the drop set, if any). They are the client\'s reference values.')}</p>`;
  if(!D.e.length)h+=`<div class="empty"><div class="ico acc">${ic('dumb')}</div><p>${tr('Questo allenamento è vuoto.<br>Aggiungi il primo esercizio.','This workout is empty.<br>Add the first exercise.')}</p><button class="btn-gold" data-a="newex">${ic('plus')}${tr('Aggiungi esercizio','Add exercise')}</button></div>`;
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
function refreshDay(d,e){const t=nSets(d),f=nDone(d);clearTimeout(progT);progT=setTimeout(()=>{const p=$('day-prog'),c=$('day-cnt');if(p)p.style.transform='scaleX('+(t?f/t:0)+')';if(c)c.textContent=f+'/'+t+' '+tr('serie','sets')},120);if(e){const x=$('xd_'+e.id);if(x)x.innerHTML=xdelta(e)}flowPaint(d);finPaint(d)}
document.addEventListener('input',ev=>{const t=ev.target;
  if(t.dataset.au){AU[t.dataset.au]=t.type=='checkbox'?t.checked:t.value;return}
  if(t.dataset.calc){calcRender();return}
  if(t.dataset.ob){OB[t.dataset.ob]=t.value;return}
  if(t.dataset.rp){document.querySelectorAll('.presets .chip').forEach(c=>c.classList.remove('on'));return}
  if(t.dataset.ac){acInput();return}
  if(t.dataset.cp){if(t.dataset.cp=='hex'){const x=normHex(t.value);if(x)cpApply(x,'in')}else{const h=+$('cp-h').value,l=+$('cp-l').value,sa=Math.max(CP.s,60);CP.h=h;CP.l=l;CP.s=sa;cpApply(hsl2hex(h,sa,l),'sl')}return}
  if(t.dataset.i==null||!t.closest('#view'))return;const{e,d}=findE(t.dataset.e);if(!e)return;const i=+t.dataset.s;const j=+t.dataset.i,v=num(t.value);e.s[i].c[j]=(j==1||j==4)?fromU(v):v;setBadge(e,i);if(j>=3&&j<=5){const dp=$('dp_'+e.id+'_'+i);if(dp)dp.innerHTML=dropPill(e.s[i]);const sy=$('set_'+e.id+'_'+i);if(sy)sy.classList.toggle('has-drop',hasDrop(e.s[i].p)||hasDrop(e.s[i].c))}refreshDay(d,e);refreshPR(e,{deferNew:true});reconcilePreviousLift();checkLiftAchievements({notify:false});refreshLiftedWidget();save()});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.au){AU[t.dataset.au]=t.type=='checkbox'?t.checked:t.value;return}if(t.dataset.i==null||!t.closest('#view'))return;const{e}=findE(t.dataset.e);if(!e)return;trackSet(e,+t.dataset.s)});
const hasKbd=()=>!!(window.__cap&&window.__cap.Keyboard);
document.addEventListener('focusin',ev=>{const t=ev.target;if(t.matches('input:not([type=checkbox]):not([type=radio]):not([enterkeyhint])'))t.setAttribute('enterkeyhint','done');if(t.matches('input,textarea')&&!hasKbd())document.body.classList.add('kb');if(t.matches('.fld input'))setTimeout(()=>{try{t.select()}catch(e){}},0)});
document.addEventListener('focusout',ev=>{if(ev.target.matches('input,textarea'))setTimeout(()=>{if(!hasKbd()&&(!document.activeElement||!document.activeElement.matches('input,textarea')))document.body.classList.remove('kb')},60)});
document.addEventListener('keydown',ev=>{if((ev.key=='Enter'||ev.keyCode==13)&&ev.target.matches('input')){ev.preventDefault();ev.target.blur()}});

const PAL=['#F0616D','#FF7A59','#FFA94D','#F2C94C','#A3D95B','#4FD18B','#2BD4B4','#36C5E0','#4C9BFF','#6C7BFF','#8E80FF','#C77DFF','#E86DE0','#F78FB3','#FF6B8B','#B08968','#8A94A6','#5F6B85'];
let CP={g:'',hex:'#000000',h:0,s:70,l:60};
function colorSheet(g){
  const hex=col(g),hs=hex2hsl(hex);CP={g,hex,h:hs[0],s:hs[1],l:hs[2]};
  sheet(tr('Colore del gruppo','Group color'),`<div class="cp-prev"><span class="cp-dot" id="cp-dot" style="--c:${hex}"></span><div><b>${esc(g)}</b><span class="cp-hexl" id="cp-hexl">${hex}</span></div></div>
   <div class="palette">${PAL.map(c=>`<button class="pal ${c==hex?'on':''}" style="--c:${c}" data-a="setcol" data-c="${c}" data-cp-pal="1" aria-label="${c}"></button>`).join('')}</div>
   <div class="fg"><span class="lbl">${tr('Tonalità','Hue')}</span><input type="range" class="rng hue" id="cp-h" min="0" max="360" value="${hs[0]}" data-cp="h"></div>
   <div class="fg"><span class="lbl">${tr('Luminosità','Brightness')}</span><input type="range" class="rng" id="cp-l" min="30" max="78" value="${Math.min(78,Math.max(30,hs[2]))}" data-cp="l"></div>
   <div class="fg"><label for="cp-in">${tr('Codice colore','Color code')}</label><input type="text" class="hexin" id="cp-in" data-cp="hex" maxlength="7" value="${hex}" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>`,
   `<button class="btn-ghost" data-a="resetcol">${tr('Predefinito','Default')}</button><span class="grow"></span><button class="btn-gold" data-a="cpdone">${tr('Fatto','Done')}</button>`);
  cpPaint();
}
function cpPaint(src){
  const q=id=>document.getElementById(id);if(!q('cp-dot'))return;
  q('cp-dot').style.setProperty('--c',CP.hex);q('cp-hexl').textContent=CP.hex;
  if(src!='in')q('cp-in').value=CP.hex;
  document.querySelectorAll('.pal').forEach(p=>p.classList.toggle('on',p.dataset.c==CP.hex));
  if(src!='sl'){q('cp-h').value=Math.round(CP.h);q('cp-l').value=Math.min(78,Math.max(30,Math.round(CP.l)))}
  q('cp-l').style.background='linear-gradient(90deg,hsl('+CP.h+','+Math.max(CP.s,60)+'%,30%),hsl('+CP.h+','+Math.max(CP.s,60)+'%,78%))';
}
function cpApply(hex,src,reset){
  hex=hex.toUpperCase();CP.hex=hex;
  if(src!='sl'){const hs=hex2hsl(hex);CP.h=hs[0];CP.s=hs[1];CP.l=hs[2]}
  if(reset)delete S.gc[CP.g];else S.gc[CP.g]=hex;
  save();cpPaint(src);
}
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
const SRT={on:null,hold:null,swallow:0,swallowItem:null,dirty:false},SORT_HOLD=300,SORT_SLOP=9;
const curDayObj=()=>{const m=location.hash.match(/^#(?:day\/|staff\/c\/\d+\/)(.+)$/);return m&&S&&S.days.find(d=>d.id==m[1])};
function sortCfg(t){
  if(!t||!t.closest)return null;
  const h=t.closest('.ex-h');
  if(h&&!t.closest('.ex-btns')){const it=h.parentNode;if(it&&it.classList.contains('ex')&&it.parentNode&&it.parentNode.id=='view')return{kind:'ex',it,box:it.parentNode}}
  const w=t.closest('.wk');
  if(w&&!t.closest('.tools')&&w.parentNode&&w.parentNode.classList.contains('wk-grid'))return{kind:'day',it:w,box:w.parentNode};
  return null}
const sortItems=c=>[...c.box.children].filter(x=>x.classList.contains(c.kind=='ex'?'ex':'wk'));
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
  if(j!=s.cur){s.cur=j;s.lay=sortLayout(s,j);
    s.items.forEach((x,k)=>{if(k==d)return;const o=s.lay[k];x.style.transform=o.x||o.y?tf(o.x,o.y):''});hap(8)}
  s.items[d].style.transform=tf(X-R.x,T-R.y,1.025)}
function sortLoop(){const s=SRT.on;if(!s)return;
  const H=window.innerHeight,zt=90,zb=H-110;let v=0;
  if(s.cy<zt)v=-Math.ceil((zt-s.cy)/zt*16);else if(s.cy>zb)v=Math.ceil((s.cy-zb)/(H-zb)*16);
  if(v){const y0=window.scrollY;window.scrollBy(0,v);if(window.scrollY!=y0){s.py=s.cy+window.scrollY;sortPaint(s)}}
  s.raf=requestAnimationFrame(sortLoop)}
function sortCancelHold(){if(SRT.hold){clearTimeout(SRT.hold.t);SRT.hold=null}}
function sortContext(c){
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
  el.classList.remove('srt-settle');el.classList.add('srt-drop');
  s.items.forEach((x,k)=>{if(k!=d){const o=lay[k];x.style.transform=o.x||o.y?tf(o.x,o.y):''}});
  el.style.transform=tf(lay[d].x,lay[d].y);
  SRT.swallow=Date.now()+300;SRT.swallowItem=el;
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
  else{const D=curDayObj();if(!D||D.e.length!=s.items.length){render();return}const m=D.e.splice(s.from,1)[0];D.e.splice(j,0,m);fixSS(D.e,m)}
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
  const target=ev.target&&ev.target.nodeType===1?ev.target:null;
  const card=target&&target.closest?target.closest('.ex,.wk'):null;
  const sameDraggedCard=!!(SRT.swallowItem&&card&&(
    card===SRT.swallowItem ||
    (SRT.swallowItem.id&&card.id===SRT.swallowItem.id) ||
    (SRT.swallowItem.dataset&&SRT.swallowItem.dataset.d&&card.dataset.d===SRT.swallowItem.dataset.d)
  ));
  if(sameDraggedCard || (!SRT.swallowItem&&SRT.swallow>Date.now())){
    SRT.swallow=0;SRT.swallowItem=null;ev.stopImmediatePropagation();ev.preventDefault();
  }
},true);

/* ---------- widget dashboard: press-hold to drag, longer hold for options ---------- */
const WDRAG={hold:null,on:null,catalogHold:null,raf:0,px:0,py:0,suppressClick:false},WIDGET_DRAG_HOLD=360,WIDGET_OPTIONS_HOLD=720;
const WIDGET_FLIP_ANIMS=new WeakMap();
function widgetAlreadyOnHome(id){const w=widgetPrefs();return id==='workouts'?(!w.workoutsHidden&&w.layout.includes('workouts')):WIDGET_IDS.includes(id)&&!w.hidden.includes(id)&&w.layout.includes(id)}
function widgetMarkupForHome(id){if(id==='workouts'){const cols=Math.max(2,Math.min(4,S.days.length||4));return widgetCard('workouts',tr('Tutti gli allenamenti','All workouts'),workoutsWidgetBody(),`${cols}x4`,'list',false,true)}return widgetCard(id,widgetName(id),widgetBody(id),widgetSize(id),WIDGET_META[id].icon)}
/* Aggiunge un widget direttamente alla griglia esistente: nessuna route()/ricostruzione della Home. */
function widgetAddToHome(id,persist=true){
  if(id==='next'||!(id==='workouts'||WIDGET_IDS.includes(id)))return null;
  const w=widgetPrefs();
  if(id==='workouts'){w.workoutsHidden=false;if(!w.layout.includes(id))w.layout.unshift(id)}
  else{w.hidden=w.hidden.filter(x=>x!==id);if(!w.order.includes(id))w.order.push(id);if(!w.layout.includes(id))w.layout.push(id)}
  const grid=$('widget-grid');
  if(!grid)return null;
  let card=grid.querySelector(`.widget-card[data-widget="${id}"]`);
  if(!card){
    widgetFlip(grid,()=>grid.insertAdjacentHTML('beforeend',widgetMarkupForHome(id)),null);
    card=grid.querySelector(`.widget-card[data-widget="${id}"]`);
    if(card&&typeof card.animate==='function')card.animate([{opacity:0,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],{duration:230,easing:'cubic-bezier(.2,.8,.2,1)'});
    if(id==='workouts')requestAnimationFrame(()=>fitWorkouts());
  }
  if(persist)flush();
  return card;
}
function widgetCatalogCancelHold(){const h=WDRAG.catalogHold;if(!h)return;clearTimeout(h.timer);h.preview.classList.remove('widget-catalog-press');WDRAG.catalogHold=null}
function widgetCatalogBeginDrag(id,h){
  if(!h||WDRAG.catalogHold!==h)return;WDRAG.catalogHold=null;h.preview.classList.remove('widget-catalog-press');
  if(!['workouts',...WIDGET_IDS].includes(id)||id==='next'){hap('warn');return}
  const grid=$('widget-grid');if(!grid){closeSheet();return}
  const already=widgetAlreadyOnHome(id);let card=already?[...grid.querySelectorAll('.widget-card')].find(x=>x.dataset.widget===id):widgetAddToHome(id,false);
  closeSheet();if(!card){if(!already)flush();return}
  const r=card.getBoundingClientRect();WDRAG.on={card,id:h.pointerId,gx:h.x-(r.left+r.width/2),gy:h.y-(r.top+r.height/2),w:r.width,h:r.height,lastTarget:null};card.classList.add('widget-dragging');document.body.classList.add('widget-drag-active');
  WDRAG.px=h.x;WDRAG.py=h.y;if(!already)flush();hap(18);if(!WDRAG.raf)WDRAG.raf=requestAnimationFrame(widgetAutoScroll);
}
document.addEventListener('pointerdown',ev=>{const preview=ev.target.closest&&ev.target.closest('.widget-catalog-preview[data-widget-add-id]');if(!preview||WDRAG.on||WDRAG.hold||WDRAG.catalogHold||ev.isPrimary===false||(ev.pointerType==='mouse'&&ev.button!==0))return;const id=preview.dataset.widgetAddId;if(id==='next')return;const h={preview,id,x:ev.clientX,y:ev.clientY,pointerId:ev.pointerId};preview.classList.add('widget-catalog-press');h.timer=setTimeout(()=>widgetCatalogBeginDrag(id,h),WIDGET_DRAG_HOLD);WDRAG.catalogHold=h},{passive:true});
function widgetDragCancel(){if(WDRAG.hold){clearTimeout(WDRAG.hold.timer);WDRAG.hold.card.classList.remove('widget-press');WDRAG.hold=null}}
document.addEventListener('click',ev=>{if(WDRAG.suppressClick){ev.preventDefault();ev.stopImmediatePropagation()}},true);
function widgetOrderSave(){const grid=$('widget-grid');if(!grid)return;const w=widgetPrefs(),ids=[...grid.querySelectorAll('.widget-card:not(.widget-pinned)')].map(x=>x.dataset.widget).filter(x=>x==='workouts'||WIDGET_IDS.includes(x));w.layout=ids;w.order=ids.filter(x=>WIDGET_IDS.includes(x));flush()}
/* FLIP: la griglia cambia ordine nel DOM e gli altri widget raggiungono la nuova cella senza ricreare la pagina. */
function widgetFlip(grid,move,skip){
  const cards=[...grid.children].filter(c=>c!==skip&&c.classList.contains('widget-card')&&!c.classList.contains('widget-pinned'));
  const before=new Map(cards.map(c=>[c,c.getBoundingClientRect()]));
  move();
  const bounds=grid.getBoundingClientRect();
  cards.forEach(card=>{
    const old=before.get(card);if(!old)return;
    const x=bounds.left+card.offsetLeft,y=bounds.top+card.offsetTop,dx=old.left-x,dy=old.top-y;
    const previous=WIDGET_FLIP_ANIMS.get(card);if(previous){try{previous.cancel()}catch(_){}WIDGET_FLIP_ANIMS.delete(card)}
    if(Math.abs(dx)<.6&&Math.abs(dy)<.6){card.classList.remove('widget-flip-moving');return}
    card.classList.add('widget-flip-moving');
    if(typeof card.animate==='function'){
      const anim=card.animate([
        {transform:`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`},
        {transform:`translate3d(${(-dx*.035).toFixed(2)}px,${(-dy*.035).toFixed(2)}px,0)`},
        {transform:'translate3d(0,0,0)'}
      ],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'});
      WIDGET_FLIP_ANIMS.set(card,anim);
      anim.onfinish=()=>{if(WIDGET_FLIP_ANIMS.get(card)===anim)WIDGET_FLIP_ANIMS.delete(card);card.classList.remove('widget-flip-moving')};
      anim.oncancel=()=>{if(WIDGET_FLIP_ANIMS.get(card)===anim)WIDGET_FLIP_ANIMS.delete(card);card.classList.remove('widget-flip-moving')};
    }else{
      card.style.transition='none';card.style.transform=`translate3d(${dx}px,${dy}px,0)`;card.offsetWidth;
      requestAnimationFrame(()=>{card.style.transition='transform 300ms cubic-bezier(.2,.8,.2,1)';card.style.transform='translate3d(0,0,0)';
        setTimeout(()=>{card.style.transition='';card.style.transform='';card.classList.remove('widget-flip-moving')},310)});
    }
  });
}
function widgetSwapNodes(a,b){
  if(!a||!b||a===b||a.parentNode!==b.parentNode)return;
  const p=a.parentNode,marker=document.createComment('widget-swap');
  p.replaceChild(marker,a);p.replaceChild(a,b);p.replaceChild(b,marker);
}
/* L'area bersaglio e' l'intero widget, non una sottile fascia al centro: basta sovrapporsi in modo chiaro per scambiarli. */
function widgetDropTargetAt(grid,d,bounds){
  bounds=bounds||grid.getBoundingClientRect();
  const cx=WDRAG.px-d.gx,cy=WDRAG.py-d.gy,w=d.w||d.card.offsetWidth,h=d.h||d.card.offsetHeight;
  const l=cx-w/2,t=cy-h/2,r=l+w,b=t+h,dragArea=Math.max(1,w*h);
  let best=null,bestScore=0;
  for(const item of grid.children){
    if(item===d.card||!item.classList.contains('widget-card')||item.classList.contains('widget-pinned'))continue;
    const il=bounds.left+item.offsetLeft,it=bounds.top+item.offsetTop,ir=il+item.offsetWidth,ib=it+item.offsetHeight;
    const iw=Math.max(0,Math.min(r,ir)-Math.max(l,il)),ih=Math.max(0,Math.min(b,ib)-Math.max(t,it)),area=iw*ih;
    const targetArea=Math.max(1,item.offsetWidth*item.offsetHeight),ratio=area/Math.min(dragArea,targetArea);
    // La sovrapposizione del 20% evita i falsi agganci sui bordi, ma rende tutta la card un bersaglio facile.
    if(ratio>=.20&&ratio>bestScore){best=item;bestScore=ratio}
  }
  return best?{target:best,ratio:bestScore}:null;
}
function widgetFollow(bounds){
  const d=WDRAG.on;if(!d)return;const card=d.card,grid=$('widget-grid');if(!grid)return;
  const gr=bounds||grid.getBoundingClientRect(),cx=gr.left+card.offsetLeft+card.offsetWidth/2,cy=gr.top+card.offsetTop+card.offsetHeight/2;
  card.style.translate=(WDRAG.px-d.gx-cx)+'px '+(WDRAG.py-d.gy-cy)+'px';
}
function widgetDragUpdate(){
  const d=WDRAG.on;if(!d)return;const grid=$('widget-grid');if(!grid)return;
  const bounds=grid.getBoundingClientRect(),card=d.card,hit=widgetDropTargetAt(grid,d,bounds),target=hit&&hit.target;
  if(d.lastTarget&&!target)d.lastTarget=null;
  if(target&&target!==d.lastTarget){
    d.lastTarget=target;target.classList.add('widget-drop-target');
    widgetFlip(grid,()=>widgetSwapNodes(card,target),card);
    widgetFollow(bounds);
    const active=target;setTimeout(()=>active.classList.remove('widget-drop-target'),340);
  }else widgetFollow(bounds);
}
function widgetAutoScroll(){
  if(!WDRAG.on){WDRAG.raf=0;return}
  const h=window.innerHeight,y=WDRAG.py;let v=0;
  if(y<110)v=-Math.min(18,Math.max(1,(110-y)*.17));else if(y>h-170)v=Math.min(18,Math.max(1,(y-(h-170))*.17));
  if(v)window.scrollBy(0,v);
  widgetDragUpdate();
  WDRAG.raf=requestAnimationFrame(widgetAutoScroll);
}
document.addEventListener('pointerdown',ev=>{
  if(WDRAG.hold||WDRAG.on||ev.isPrimary===false||(ev.pointerType==='mouse'&&ev.button!==0))return;
  const card=ev.target.closest('.widget-card');if(!card||ev.target.closest('button,input,select,textarea,[data-widget-nodrag]'))return;
  const h={card,x:ev.clientX,y:ev.clientY,id:ev.pointerId,ready:false,moved:false,pinned:card.classList.contains('widget-pinned'),started:Date.now()};
  h.timer=setTimeout(()=>{if(WDRAG.hold===h){h.ready=true;card.classList.add('widget-press');hap(12)}},WIDGET_DRAG_HOLD);WDRAG.hold=h;
},{passive:true});
document.addEventListener('pointermove',ev=>{
  const ch=WDRAG.catalogHold;if(ch){if(ev.pointerId!==ch.pointerId)return;if(Math.hypot(ev.clientX-ch.x,ev.clientY-ch.y)>10)widgetCatalogCancelHold();return}
  const h=WDRAG.hold;if(h){if(ev.pointerId!==h.id)return;const distance=Math.hypot(ev.clientX-h.x,ev.clientY-h.y);if(!h.ready&&distance>10){widgetDragCancel();return}
    if(h.pinned&&distance>10){widgetDragCancel();return}
    if(!h.pinned&&h.ready&&distance>8){
      const r=h.card.getBoundingClientRect();h.moved=true;clearTimeout(h.timer);h.card.classList.remove('widget-press');WDRAG.hold=null;
      WDRAG.on={card:h.card,id:h.id,gx:h.x-(r.left+r.width/2),gy:h.y-(r.top+r.height/2),w:r.width,h:r.height,lastTarget:null};h.card.classList.add('widget-dragging');document.body.classList.add('widget-drag-active');hap(15);
      WDRAG.px=ev.clientX;WDRAG.py=ev.clientY;if(!WDRAG.raf)WDRAG.raf=requestAnimationFrame(widgetAutoScroll);
    }
  }
  const d=WDRAG.on;if(!d||d.id!==ev.pointerId)return;
  /* pointermove registra soltanto l'ultima posizione; il lavoro grafico viene accorpato a un solo frame. */
  WDRAG.px=ev.clientX;WDRAG.py=ev.clientY;
},{passive:true});
document.addEventListener('pointerup',ev=>{
  const ch=WDRAG.catalogHold;if(ch&&ev.pointerId===ch.pointerId){widgetCatalogCancelHold();return}
  const h=WDRAG.hold;if(h&&ev.pointerId===h.id){clearTimeout(h.timer);h.card.classList.remove('widget-press');WDRAG.hold=null;if(Date.now()-h.started>=WIDGET_OPTIONS_HOLD&&!h.moved)widgetSizeSheet(h.card.dataset.widget);return}
  const d=WDRAG.on;if(!d||d.id!==ev.pointerId)return;WDRAG.px=ev.clientX;WDRAG.py=ev.clientY;widgetDragUpdate();WDRAG.on=null;cancelAnimationFrame(WDRAG.raf);WDRAG.raf=0;
  if(d.lastTarget)d.lastTarget.classList.remove('widget-drop-target');
  const c=d.card;c.classList.remove('widget-dragging');document.body.classList.remove('widget-drag-active');
  WDRAG.suppressClick=true;setTimeout(()=>{WDRAG.suppressClick=false},0);
  c.style.transition='translate .28s cubic-bezier(.2,.8,.2,1)';c.style.translate='';setTimeout(()=>{c.style.transition=''},320);
  widgetOrderSave();
});
document.addEventListener('pointercancel',()=>{widgetCatalogCancelHold();widgetDragCancel();if(WDRAG.on){cancelAnimationFrame(WDRAG.raf);WDRAG.raf=0;if(WDRAG.on.lastTarget)WDRAG.on.lastTarget.classList.remove('widget-drop-target');const c=WDRAG.on.card;c.classList.remove('widget-dragging');c.style.translate='';c.style.transition='';WDRAG.on=null;document.body.classList.remove('widget-drag-active')}});
document.addEventListener('contextmenu',ev=>{if(ev.target.closest&&ev.target.closest('.widget-card')&&(WDRAG.hold||WDRAG.on))ev.preventDefault()});
document.addEventListener('touchmove',ev=>{if((WDRAG.on||(WDRAG.hold&&WDRAG.hold.ready))&&ev.cancelable)ev.preventDefault()},{passive:false});
document.addEventListener('contextmenu',ev=>{if(WDRAG.hold||WDRAG.on)ev.preventDefault()});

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
  const g=ev.target.closest('[data-go]');if(g){const cardRoot=g.classList.contains('widget-card'),innerControl=ev.target.closest('[data-a],button,input,select,textarea');if(!(cardRoot&&innerControl&&innerControl!==g)){if(g.dataset.pm)V.pm=g.dataset.pm;if(g.dataset.start){S.last=g.dataset.start;save()}location.hash=g.dataset.go;return}}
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
   case 'back':if(history.length>1)history.back();else goTab('workouts');break;
   case 'closesheet':closeSheet();break;
   case 'finish':{const D=S.days.find(d=>d.id==t.dataset.d);if(!D)break;if(!nDone(D)){toast(tr('Registra almeno una serie prima di terminare.','Log at least one set before finishing.'));break}if(widgetPrefs().workout.started&&(!widgetPrefs().workout.id||widgetPrefs().workout.id===D.id))finishWorkoutTimer();S.last=D.id;flush();goTab('home');break}

   case 'widgetedit':toggleWidgetEdit();break;
   case 'widgetcatalog':widgetCatalog();break;
   case 'liftmilestones':liftMilestonesSheet();break;
   case 'widgetadd':{const id=t.dataset.id;if(!widgetAddToHome(id,false))break;closeSheet();flush();break}
   case 'widgetremove':{const id=t.dataset.id,w=widgetPrefs();if(id==='workouts'){w.workoutsHidden=true;w.layout=w.layout.filter(x=>x!=='workouts')}else if(WIDGET_IDS.includes(id)){w.hidden=[...new Set([...w.hidden,id])];w.order=w.order.filter(x=>x!==id);w.layout=w.layout.filter(x=>x!==id)}else break;closeSheet();stopWidgetEdit(false);flush();render();break}
   case 'widgetsize':widgetSizeSheet(t.dataset.id);break;
   case 'widgetsetsize':{const id=t.dataset.id,size=t.dataset.size;if(WIDGET_IDS.includes(id)&&widgetSizesOf(id).includes(size)){widgetPrefs().sizes[id]=size;closeSheet();flush();render()}break}
   case 'widgetsetbg':{const id=t.dataset.id,bg=t.dataset.bg;if(WIDGET_BG_IDS.includes(id)&&['default','accent'].includes(bg)){widgetPrefs().backgrounds[id]=bg;closeSheet();flush();render()}break}
   case 'waterplus':setWater(250);break;
   case 'waterminus':setWater(-250);break;
   case 'watergoal':sheet(tr('Obiettivo giornaliero','Daily goal'),`<div class="fg"><label for="water-goal">${tr('Litri al giorno','Litres per day')}</label><input id="water-goal" type="number" min="0.5" max="8" step="0.25" value="${widgetPrefs().water.goal}"></div>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-gold" data-a="watergoalsave">${tr('Salva','Save')}</button>`);break;
   case 'watergoalsave':{const x=num($('water-goal')?.value);if(!x||x<.5||x>8){toast(tr('Inserisci un obiettivo tra 0,5 e 8 litri.','Enter a goal between 0.5 and 8 litres.'));break}widgetPrefs().water.goal=Math.round(x*4)/4;closeSheet();flush();render();break}
   case 'restwidget-start':{const r=widgetPrefs().rest;r.endAt=Date.now()+(r.duration||90)*1000;if(R&&!R.done){R.start=Date.now();R.sec=r.duration;R.end=r.endAt;R.done=false;R.sr=-1;restTick();nativeStart(R.label,R.sec,R.end)}flush();render();break}
   case 'restwidget-plus':{const r=widgetPrefs().rest,now=Date.now();if(r.endAt>now){r.endAt+=15000;if(R&&!R.done){R.end=r.endAt;R.sec=Math.max(1,Math.ceil((R.end-R.start)/1000));r.duration=R.sec;restTick();nativeStart(R.label,R.sec,R.end)}else r.duration=Math.min(3600,(r.duration||90)+15)}else r.duration=Math.min(3600,(r.duration||90)+15);flush();render();break}
   case 'restwidget-minus':{const r=widgetPrefs().rest,now=Date.now();if(r.endAt>now){const before=Math.max(1,Math.ceil((r.endAt-now)/1000));r.endAt=Math.max(now+1000,r.endAt-15000);const after=Math.max(1,Math.ceil((r.endAt-now)/1000));if(R&&!R.done){R.end=r.endAt;R.sec=Math.max(1,Math.ceil((R.end-R.start)/1000));r.duration=R.sec;restTick();nativeStart(R.label,R.sec,R.end)}else r.duration=Math.max(15,(r.duration||90)-(before-after))}else r.duration=Math.max(15,(r.duration||90)-15);flush();render();break}
   case 'restwidget-skip':{const r=widgetPrefs().rest;if(R&&!R.done){finishRest(true);stopRest()}else{r.endAt=0;flush()}render();break}
   case 'workoutstop':{finishWorkoutTimer();flush();render();break}
   case 'workoutstart':{startWorkoutTimer(widgetPrefs().workout.id||S.last||'');flush();render();break}
   case 'streak':V.pm='records';goTab('progress');break;
   case 'contextedit':{const id=t.dataset.id,k=t.dataset.k;closeSheet();if(k==='day')dayForm(S.days.find(d=>d.id==id));else{const z=findE(id);if(z.e)exForm(z.e)}break}
   case 'contextdelete':{const id=t.dataset.id,k=t.dataset.k;askDelete(k,id);break;}
   case 'savedinfo':savedSheet();break;
   case 'saveretry':{closeSheet();flush();toast(SV.st=='saved'?tr('Salvato','Saved'):tr('Ancora niente da fare: libera memoria e riprova.','Still no luck: free up storage and try again.'));break}
   case 'syncretry':{closeSheet();if(acctOn()){SYNC.state='pending';paintSaved();doSync()}break}
   case 'newday':dayForm(null);break;
   case 'editday':dayForm(S.days.find(d=>d.id==t.dataset.d));break;
   case 'saveday':{const n=$('f-n').value.trim();if(!n){toast(tr('Scrivi il nome dell\'allenamento','Enter the workout name'));break}
     if(t.dataset.d){const d=S.days.find(d=>d.id==t.dataset.d);if(!d)break;d.n=n;flush();closeSheet();render()}
     else{const d={id:uid(),n,color:DAYC[S.days.length%DAYC.length],e:[]};S.days.push(d);NEW_WORKOUT_ID=d.id;flush();closeSheet();goTab('workouts');setTimeout(()=>{const card=document.querySelector(`.wk[data-d="${d.id}"]`);if(card){card.classList.remove('workout-created-pulse');void card.offsetWidth;card.classList.add('workout-created-pulse');if(card.scrollIntoView)card.scrollIntoView({block:'center',behavior:'smooth'})}setTimeout(()=>{if(NEW_WORKOUT_ID===d.id)NEW_WORKOUT_ID='';if(card)card.classList.remove('workout-created-pulse')},1750)},180)}break}
   case 'delday':{const D=S.days.find(d=>d.id==t.dataset.d);if(!D)break;askDelete('day',D.id);break}
   case 'confirmdelete':{const q=PDEL;PDEL=null;closeSheet();if(!q)break;if(q.kind==='day'){const D=S.days.find(d=>d.id==q.id);if(!D)break;const u=undoSnap(tr('Allenamento eliminato','Workout deleted'));S.days=S.days.filter(d=>d.id!=q.id);if(S.last==q.id)S.last=null;flush();u();if(/^#(day\/|staff\/c\/\d+\/)/.test(location.hash))goBackFromDay();else render()}else{const found=findE(q.id),D=found.d,E=found.e;if(!D||!E)break;const u=undoSnap(tr('Esercizio eliminato','Exercise deleted'));D.e=D.e.filter(x=>x.id!=q.id);flush();u();render()}break}
   case 'pickcol':colorSheet(t.dataset.g);break;
   case 'setcol':cpApply(t.dataset.c);break;
   case 'resetcol':cpApply(defCol(CP.g),'reset',true);break;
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
   case 'wktog':{const w=t.closest('.wk');if(!w)break;const on=!w.classList.contains('open'),k=String(w.dataset.d);w.classList.toggle('open',on);on?WKO.add(k):WKO.delete(k);t.setAttribute('aria-expanded',on);break}
   case 'extog':{const xe=t.closest('.ex');if(!xe)break;const on=!xe.classList.contains('open');xe.classList.toggle('open',on);on?EXO.add(xe.id.slice(2)):EXO.delete(xe.id.slice(2));const tg=xe.querySelector('.ex-tg'),ch=xe.querySelector('.ex-chev');if(tg)tg.setAttribute('aria-expanded',on);if(ch)ch.setAttribute('aria-expanded',on);if(!on&&t.closest('.ex-body'))xe.scrollIntoView({block:'nearest',behavior:'smooth'});break}
   case 'drop':{const st=t.closest('.set'),on=!st.classList.contains('open');st.classList.toggle('open',on);if(st.dataset.k)DROPM.set(st.dataset.k,on);t.setAttribute('aria-expanded',on);break}
   case 'same':{const s=E.s[+t.dataset.s];if(!has(s.p)){toast(tr('Non c\'è una volta scorsa da ripetere: scrivi tu rep e peso.','There is no last time to repeat: enter reps and weight yourself.'));break}s.c=s.p.slice();s.c[6]=null;trackSet(E,+t.dataset.s);flush();render();break}
   case 'editset':setSheet(t.dataset.e,+t.dataset.s);break;
   case 'setsave':{const {e:X}=findE(ST.e);if(!X)break;const sI=ST.s,p=X.s[sI].p,g=j=>{const el=$('es-'+j),v=el?num(el.value):null;if(v!=null&&(v<0||v>5000))return undefined;return v};
     const vals=[0,1,2,3,4,5].map(g);if(vals.includes(undefined)){toast(tr('Valore non valido: usa solo numeri tra 0 e 5000 (per i decimali va bene la virgola).','Invalid value: use numbers between 0 and 5000 (a comma works for decimals).'));hap('warn');break}
     [0,1,2,3,4,5].forEach(j=>{p[j]=(j==1||j==4)?fromU(vals[j]):vals[j]});
     if(isM()&&has(X.s[sI].c)){const r=X.s[sI].c[6];X.s[sI].c=fixedVals(X,X.s[sI]).slice(0,6).concat([r]);X.s[sI].c[0]=X.s[sI].c[0]!=null?X.s[sI].c[0]:1;if(X.s[sI].c[1]==null)X.s[sI].c[1]=0}
     reconcilePreviousLift();checkLiftAchievements();flush();closeSheet();render();break}
   case 'mdone':{const sI=+t.dataset.s,st=E.s[sI];if(has(st.c)){st.c=b7()}else{const v=fixedVals(E,st),r=st.c[6];st.c=[v[0]!=null?v[0]:1,v[1]!=null?v[1]:0,v[2],v[3],v[4],v[5],r];hap(25)}
     trackSet(E,sI);flush();render();break}
   case 'rest':restSheet(t.dataset.e,+t.dataset.s);break;
   case 'rpre':{const v=+t.dataset.v;$('rp-m').value=Math.floor(v/60);$('rp-s').value=v%60;document.querySelectorAll('.presets .chip').forEach(c=>c.classList.toggle('on',+c.dataset.v==v));break}
   case 'rpgo':{const sec=Math.round((num($('rp-m').value)||0)*60+(num($('rp-s').value)||0));if(sec<5||sec>5999){toast(tr('Scegli un tempo tra 5 secondi e 99 minuti','Pick a time between 5 seconds and 99 minutes'));hap('warn');break}closeSheet();startRest(RP.e,RP.s,sec);break}
   case 'addrest':{if(R&&!R.done){R.end+=15000;R.sec+=15;const prefs=widgetPrefs().rest;prefs.endAt=R.end;prefs.duration=R.sec;restTick();flush();nativeStart(R.label,Math.ceil((R.end-Date.now())/1000),R.end);hap(12)}break}
   case 'plates':calcSheet(t.dataset.e,'plates');break;
   case 'max':calcSheet(t.dataset.e,'max');break;
   case 'uiset':{const k=t.dataset.k;let v=t.dataset.v;if(k=='fs'||k=='radius')v=+v;S.ui[k]=v;applyFs();flush();if(k=='mh')syncReminder();render();break}
   case 'uitog':{const k=t.dataset.k;S.ui[k]=S.ui[k]?0:1;if(k=='keep')keepAwake(false);flush();if(k=='maint')syncReminder();render();break}
   case 'platetog':{const v=+t.dataset.v,a=S.ui.plates[uL()],ix=a.indexOf(v);if(ix>=0){if(a.length>1)a.splice(ix,1)}else{a.push(v);a.sort((x,y)=>x-y)}flush();render();break}
   case 'barset':{S.ui.bar[uL()]=+t.dataset.v;flush();render();break}
   case 'dldismiss':{S.ui.dl=dkey();flush();render();break}
   case 'coachok':{delete META.coachNote;saveMeta();render();break}
   case 'maintclose':{const st=weekStats();sheet(tr('Chiudi la settimana','Close the week'),`<div class="stats" style="margin:0 0 12px"><div class="stat"><b>${st.done}<small>/${st.tot}</small></b><span>${tr('Serie completate','Sets completed')}</span></div><div class="stat"><b>${st.g}</b><span>${tr('Carichi mantenuti','Loads kept')}</span></div><div class="stat"><b>${st.up}</b><span>${tr('Con più carico','With more load')}</span></div></div><p class="desc" style="margin:0">${tr('Da fare solo a fine settimana. I risultati vanno nello storico e diventano "la volta scorsa".','Do this only at the end of the week. Results go to history and become "last time".')}</p>${weekWarn()}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-gold" data-a="maintgo">${tr('Chiudi settimana','Close week')}</button>`);break}
   case 'maintgo':{sheet(tr('Conferma chiusura','Confirm week closure'),`<p class="desc" style="margin:0">${tr('Confermi una seconda volta? I valori attuali diventeranno la volta scorsa e la settimana verrà chiusa.','Confirm one more time? Current values will become last time and the week will be closed.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="maintconfirm">${tr('Conferma chiusura','Confirm closure')}</button>`);break}
   case 'maintconfirm':{closeSheet();const u=undoSnap(tr('Settimana chiusa','Week closed'));roll(true);S.mc=dkey();flush();u();goTab('progress');break}
   case 'snaps':snapNames().then(ns=>{sheet(tr('Copie automatiche','Automatic copies'),ns.length?`<p class="desc" style="margin:0 0 10px">${tr('Una copia al giorno, le ultime 7. Tocca per ripristinare.','One copy a day, the last 7. Tap to restore.')}</p><div class="list">${ns.map(n=>`<button class="row" data-a="snaprest" data-n="${n}"><div class="row-main"><b>${fmtD(n.slice(5,15))}</b><span>${n.slice(5,15)}</span></div>${ic('chev','chev')}</button>`).join('')}</div>`:`<p class="desc" style="margin:0">${tr('Nessuna copia ancora: la prima viene creata alla prossima apertura dell\'app.','No copies yet: the first is created next time you open the app.')}</p>`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Chiudi','Close')}</button>`)});break;
   case 'snaprest':{const nm=t.dataset.n,cp=window.__cap,Fs=cp&&cp.Filesystem,Dr=cp&&cp.Directory;if(!Fs||!/^snap-\d{4}-\d\d-\d\d\.json$/.test(nm))break;
     Fs.readFile({path:'snapshots/'+nm,directory:Dr.Data,encoding:'utf8'}).then(r=>{const j=JSON.parse(typeof r.data=='string'?r.data:'');if(!j||!Array.isArray(j.days))throw 0;closeSheet();const u=undoSnap(tr('Copia ripristinata','Copy restored'));S=norm(j);flush();applyFs();u();goTab('home')}).catch(()=>toast(tr('Non riesco a leggere questa copia: forse è danneggiata. Provane un\'altra data oppure importa un backup esportato.','I cannot read this copy: it may be damaged. Try another date or import an exported backup.')));break}
   case 'skiprest':{if(R&&!R.done){const v=finishRest(true);toast(tr('Recupero registrato: ','Rest logged: ')+clock(v))}stopRest();break}
   case 'pm':V.pm=t.dataset.m;render();break;
   case 'tg':{const g=t.dataset.g;V.h=V.h.includes(g)?V.h.filter(x=>x!=g):[...V.h,g];if(!V.h.length)V.h=['AVG'];render();break}
   case 'theme':{const k=t.dataset.t;S.theme=k;if(CTX.mode!='self'){flush();render();break}try{localStorage.setItem('tr_theme',k)}catch(_){}const r=document.documentElement;r.classList.add('theming');if(k=='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',k);applyAccent(accOf());flush();render();setTimeout(()=>r.classList.remove('theming'),400);break}
   case 'acustom':{if(!isHexAcc(accOf())){const a=accOf(),hx=((THEMES[a]||THEMES.violet).light.accent).toUpperCase();S.accent=hx;if(CTX.mode=='self'){try{localStorage.setItem('tr_accent',hx)}catch(_){}document.documentElement.classList.add('theming');applyAccent(hx);setTimeout(()=>document.documentElement.classList.remove('theming'),400)}}ACC_OPEN=true;flush();render();break}
   case 'setaccent':{const k=t.dataset.k;ACC_OPEN=false;S.accent=k;if(CTX.mode=='self'){try{localStorage.setItem('tr_accent',k)}catch(_){}document.documentElement.classList.add('theming');applyAccent(k);setTimeout(()=>document.documentElement.classList.remove('theming'),400)}flush();render();break}
   case 'cpdone':closeSheet();render();break;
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
     const keep=col(old);S.g=S.g.map(x=>x==old?n:x);S.gc=S.gc||{};delete S.gc[old];S.gc[n]=keep;
     S.days.forEach(d=>d.e.forEach(e=>{if(e.g==old)e.g=n;if(Array.isArray(e.gs))e.gs=e.gs.map(x=>x==old?n:x)}));
     S.hist.forEach(h=>{if(h.v&&Object.prototype.hasOwnProperty.call(h.v,old)){h.v[n]=h.v[old];delete h.v[old]}});
     closeSheet();flush();render();toast(tr('Gruppo rinominato','Group renamed'));break}
   case 'delg':{const gn=t.dataset.g;const used=S.days.reduce((a,d)=>a+d.e.filter(e=>exG(e).includes(gn)).length,0);if(used){toast(tr(`${used} ${pl(used,'esercizio usa','esercizi usano','','')} questo gruppo: cambialo prima`,`${used} ${pl(used,'','','exercise uses','exercises use')} this group: change it first`));break}S.g=S.g.filter(x=>x!=gn);delete S.gc[gn];flush();render();break}
   case 'rollnow':sheet(tr('Chiudere la settimana?','Close the week?'),`<p class="desc" style="margin:0">${tr('Da fare solo a fine settimana, quando hai finito tutti gli allenamenti. I risultati attuali vanno nello storico e diventano "la volta scorsa"; i campi di questa settimana si svuotano.','Do this only at the end of the week, once all workouts are done. Current results go to history and become "last time"; this week\'s fields are cleared.')}</p>${weekWarn()}`,`<span class="grow"></span><button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><button class="btn-gold" data-a="rollgo">${tr('Chiudi settimana','Close week')}</button>`);break;
   case 'rollgo':{sheet(tr('Seconda conferma','Second confirmation'),`<p class="desc" style="margin:0">${tr('Sei sicuro di voler chiudere la settimana? Questa azione aggiorna lo storico e azzera i campi della settimana.','Are you sure you want to close the week? This updates history and clears the current week fields.')}</p>`,`<button class="btn-ghost" data-a="closesheet">${tr('Annulla','Cancel')}</button><span class="grow"></span><button class="btn-danger" data-a="rollconfirm">${tr('Sì, chiudi settimana','Yes, close week')}</button>`);break}
   case 'rollconfirm':{closeSheet();const u=undoSnap(tr('Settimana chiusa','Week closed'));roll(true);S.mc=dkey();flush();u();goTab('progress');break}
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
function updateWidgetClocks(){
  const time=$('widget-rest-time'),ring=$('widget-rest-ring');
  if(time||ring){const rs=restState();if(time)time.textContent=clock(rs.shown);if(ring)ring.style.strokeDashoffset=String(rs.dash)}
  const wt=$('workout-widget-time');if(wt){const cd=wt.closest('.widget-card');wt.textContent=workoutTimeString(!!(cd&&cd.dataset.size==='1x4'))}
  if(location.hash==='#progress'&&V.pm==='time'){const d=workoutTimeData(),a=$('wtime-total'),b=$('wtime-average'),c=$('wtime-count'),chart=$('wtime-chart');if(a)a.textContent=formatDuration(d.total);if(b)b.textContent=formatDuration(d.average);if(c)c.textContent=String(d.count);if(chart)chart.innerHTML=workoutTimeChart(d.rows)}
}
setInterval(updateWidgetClocks,1000);

/* ---------- bridge Capacitor (no-op su web) ---------- */
function syncStatus(){const c=window.__cap&&window.__cap.StatusBar;if(!c)return;const r=document.documentElement;
  const dark=r.getAttribute('data-theme')=='dark'||(r.getAttribute('data-theme')!='light'&&(r.getAttribute('data-sys')=='dark'||matchMedia('(prefers-color-scheme:dark)').matches));
  try{c.setStyle({style:dark?c.Style.Dark:c.Style.Light});c.setBackgroundColor({color:dark?'#0C0D18':'#F3F4FB'})}catch(e){}}
function capInit(){const c=window.__cap;if(!c)return;
  try{c.SplashScreen&&c.SplashScreen.hide({fadeOutDuration:200}).catch(()=>{})}catch(e){}
  try{c.App&&c.App.addListener('appUrlOpen',ev=>deepLink(ev&&ev.url))}catch(e){}
  try{c.App&&c.App.addListener('backButton',({canGoBack})=>{if($('sheet-root').firstElementChild){closeSheet();return}if(stopWidgetEdit())return;if(canGoBack)history.back();else c.App.exitApp()})}catch(e){}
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
  if(CTX.mode==='self'&&S.ui.widgets.workout.started&&S.ui.widgets.workout.day!==dkey()){finishWorkoutTimer();flush()}
  document.documentElement.lang=S.lang;repairAllPR();
  if(AUTH)applyUiFromS();else applyFs();
  tick();notifInit();autoSnapshot();
  if(!S.profile)startOnb(hadStore);else{route();syncReminder()}
  if(AUTH)pullSync();
})();
