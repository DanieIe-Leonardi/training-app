// Patcha il progetto Android dopo `npx cap add android`. Ogni passo e' idempotente: si puo' rilanciare
// quante volte si vuole e un passo gia' fatto non blocca quelli successivi.
//  - installa il plugin nativo RestTimer e lo registra in MainActivity (senza sovrascrivere codice tuo)
//  - dichiara i permessi (notifiche, alarm esatti per l'avviso di fine recupero)
//  - aggiunge lo scheme training:// (link nelle email di conferma / password dimenticata)
//  - rimuove LAUNCHER da MainActivity e aggiunge un activity-alias per ogni colore tema (icona dinamica)
// Uso: node scripts/patch-android.js
'use strict';
const fs = require('fs'), path = require('path');

const PKG = 'it.training.app';
const PKG_DIR = PKG.split('.');
const COLORS = ['red', 'coral', 'orange', 'amber', 'yellow', 'lime', 'grass', 'emerald', 'teal', 'cyan',
  'sky', 'blue', 'indigo', 'violet', 'purple', 'magenta', 'pink', 'rose', 'brown', 'slate'];
const DEFAULT = 'violet';
const ROOT = path.join(__dirname, '..');
const MAIN_DIR = path.join(ROOT, 'android', 'app', 'src', 'main');
const MANIFEST = path.join(MAIN_DIR, 'AndroidManifest.xml');
const JAVA = path.join(MAIN_DIR, 'java', ...PKG_DIR);
const cap = k => k[0].toUpperCase() + k.slice(1);
const problems = [];
const warn = msg => { console.log('ATTENZIONE: ' + msg); problems.push(msg); };

if (!fs.existsSync(MANIFEST)) { console.log('AndroidManifest non trovato: salta patch (lancia prima `npx cap add android`).'); process.exit(0); }

/* ---------- 1) plugin nativo RestTimer + MainActivity ---------- */
const pluginSrc = path.join(__dirname, 'RestTimerPlugin.java');
if (!fs.existsSync(pluginSrc)) { console.error('ERRORE: manca ' + pluginSrc); process.exit(1); }
fs.mkdirSync(JAVA, { recursive: true });
fs.copyFileSync(pluginSrc, path.join(JAVA, 'RestTimerPlugin.java'));

const mainPath = path.join(JAVA, 'MainActivity.java');
const mainTpl = `package ${PKG};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RestTimerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
if (!fs.existsSync(mainPath)) {
  fs.writeFileSync(mainPath, mainTpl);
  console.log('MainActivity.java creata con il plugin RestTimer.');
} else {
  let j = fs.readFileSync(mainPath, 'utf8');
  if (j.includes('registerPlugin(RestTimerPlugin.class)')) console.log('MainActivity.java: plugin gia\' registrato (non la tocco).');
  else if (/super\.onCreate\(\w+\);/.test(j)) {
    // MainActivity personalizzata: aggiungo solo la registrazione, il resto del codice resta com'e'
    j = j.replace(/([ \t]*)(super\.onCreate\(\w+\);)/, '$1registerPlugin(RestTimerPlugin.class);\n$1$2');
    fs.writeFileSync(mainPath, j);
    console.log('MainActivity.java: aggiunta la registrazione del plugin.');
  } else if (/public\s+class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}/.test(j)) {
    fs.writeFileSync(mainPath, mainTpl); // template vuoto di Capacitor: lo sostituisco
    console.log('MainActivity.java (vuota) sostituita con quella che registra il plugin.');
  } else warn('MainActivity.java e\' personalizzata e non so dove registrare RestTimerPlugin: aggiungi registerPlugin(RestTimerPlugin.class) prima di super.onCreate().');
}

/* ---------- 2) manifest ---------- */
let m = fs.readFileSync(MANIFEST, 'utf8');
const save = () => fs.writeFileSync(MANIFEST, m);

// 2a) permessi. POST_NOTIFICATIONS: notifiche (Android 13+). Alarm esatti: senza, l'avviso di fine recupero
// (programmato da local-notifications) ripiega su un alarm inesatto che con lo schermo spento puo' arrivare in ritardo.
// SCHEDULE_EXACT_ALARM vale fino ad Android 12L, USE_EXACT_ALARM (concesso in automatico) da Android 13.
const PERMS = [
  ['android.permission.POST_NOTIFICATIONS', ''],
  ['android.permission.SCHEDULE_EXACT_ALARM', ' android:maxSdkVersion="32"'],
  ['android.permission.USE_EXACT_ALARM', ''],
];
for (const [name, extra] of PERMS) {
  if (m.includes(`android:name="${name}"`)) continue;
  if (!m.includes('<application')) { warn('tag <application> non trovato: permesso ' + name + ' non aggiunto'); continue; }
  m = m.replace('<application', `<uses-permission android:name="${name}"${extra} />\n    <application`);
  console.log('Permesso aggiunto: ' + name);
}
save();

// 2b) individua l'activity principale (nome relativo o completo) e controlla android:exported
const MAIN_RE = new RegExp(`<activity\\b[^>]*android:name="(?:\\.|${PKG.replace(/\./g, '\\.')}\\.)MainActivity"[\\s\\S]*?<\\/activity>`);
const act = m.match(MAIN_RE);
if (!act) warn('activity MainActivity non trovata nel manifest (intent-filter, LAUNCHER e alias NON patchati).');
else {
  let a = act[0];
  const openTag = a.match(/^<activity\b[^>]*>/)[0];
  if (!/android:exported=/.test(openTag)) {           // Android 12+: obbligatorio, altrimenti la build fallisce
    a = a.replace(/^<activity\b/, '<activity android:exported="true"');
    console.log('android:exported="true" aggiunto a MainActivity.');
  }
  // 2c) link training://verified e training://reset (email di conferma account / password dimenticata)
  if (!/android:scheme="training"/.test(a)) {
    a = a.replace(/<\/activity>$/, `    <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="training" />
            </intent-filter>
        </activity>`);
    console.log('Intent-filter training:// aggiunto.');
  }
  // 2d) niente LAUNCHER sull'activity: lo hanno gli alias (altrimenti icone doppie)
  a = a.replace(/<category\s+android:name="android\.intent\.category\.LAUNCHER"\s*\/>/g, '');
  m = m.replace(act[0], a);
  save();
}

// 2e) un activity-alias per colore, solo quelli che mancano; aggiungo anche roundIcon
const missing = COLORS.filter(k => !m.includes(`android:name=".MainActivity${cap(k)}"`));
if (missing.length) {
  if (!m.includes('</application>')) { console.error('ERRORE: tag </application> non trovato'); process.exit(1); }
  const aliases = missing.map(k => `        <activity-alias
            android:name=".MainActivity${cap(k)}"
            android:enabled="${k === DEFAULT}"
            android:exported="true"
            android:icon="@mipmap/ic_launcher_${k}"
            android:roundIcon="@mipmap/ic_launcher_${k}_round"
            android:targetActivity=".MainActivity">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>`).join('\n');
  m = m.replace('</application>', aliases + '\n    </application>');
  save();
  console.log('Alias icona aggiunti: ' + missing.length + ' (gia\' presenti: ' + (COLORS.length - missing.length) + ').');
} else console.log('Alias icona: tutti gia\' presenti.');

/* ---------- 3) build.gradle: versionCode/versionName e firma release ----------
   Il keystore NON sta nel repo: la build lo legge da variabili d'ambiente (le imposta il workflow dai Secrets di GitHub).
   Senza KEYSTORE_FILE l'APK release esce non firmato (build locale); il workflow si ferma prima se mancano i Secrets.
   versionCode/versionName: VERSION_CODE (numero della build, sempre crescente) e VERSION_NAME (da package.json). */
const GRADLE = path.join(MAIN_DIR, '..', '..', 'build.gradle');
if (!fs.existsSync(GRADLE)) warn('android/app/build.gradle non trovato: versione e firma release NON configurate.');
else {
  let g = fs.readFileSync(GRADLE, 'utf8');
  if (g.includes('KEYSTORE_FILE')) console.log('build.gradle: firma e versione gia\' configurate.');
  else {
    const before = g;
    g = g.replace(/versionCode\s+\d+/, "versionCode Integer.parseInt(System.getenv('VERSION_CODE') ?: '1')")
         .replace(/versionName\s+"[^"]*"/, "versionName System.getenv('VERSION_NAME') ?: '1.0'");
    g = g.replace(/(\n\s*)buildTypes\s*\{/, `$1signingConfigs {
        release {
            def ksFile = System.getenv('KEYSTORE_FILE')
            if (ksFile) {
                storeFile file(ksFile)
                storePassword System.getenv('KEYSTORE_PASSWORD')
                keyAlias System.getenv('KEY_ALIAS')
                keyPassword System.getenv('KEY_PASSWORD')
            }
        }
    }
    buildTypes {`);
    g = g.replace(/(release\s*\{\s*\n)(\s*)minifyEnabled/, `$1$2if (System.getenv('KEYSTORE_FILE')) { signingConfig signingConfigs.release }\n$2minifyEnabled`);
    if (g === before || !g.includes('KEYSTORE_FILE') || !g.includes('VERSION_CODE') || !/signingConfig signingConfigs\.release/.test(g)) warn('build.gradle ha un formato inatteso: firma release / versione NON configurate (controlla android/app/build.gradle).');
    else { fs.writeFileSync(GRADLE, g); console.log('build.gradle: aggiunti versionCode/versionName da variabili e firma release.'); }
  }
}

/* ---------- 4) verifica finale: se qualcosa manca la build si ferma invece di produrre un APK rotto ---------- */
m = fs.readFileSync(MANIFEST, 'utf8');
const need = [
  ['permesso POST_NOTIFICATIONS', m.includes('android.permission.POST_NOTIFICATIONS')],
  ['scheme training://', /android:scheme="training"/.test(m)],
  ['alias icona (' + COLORS.length + ')', COLORS.every(k => m.includes(`android:name=".MainActivity${cap(k)}"`))],
  ['plugin in MainActivity', fs.existsSync(mainPath) && fs.readFileSync(mainPath, 'utf8').includes('RestTimerPlugin')],
  ['firma release e versione in build.gradle', fs.existsSync(GRADLE) && /KEYSTORE_FILE/.test(fs.readFileSync(GRADLE, 'utf8')) && /VERSION_CODE/.test(fs.readFileSync(GRADLE, 'utf8')) && /signingConfig signingConfigs\.release/.test(fs.readFileSync(GRADLE, 'utf8'))],
];
const bad = need.filter(x => !x[1]).map(x => x[0]);
if (bad.length) { console.error('ERRORE: patch incompleta, manca: ' + bad.join(', ')); process.exit(1); }
console.log('Manifest e plugin OK.' + (problems.length ? ' (' + problems.length + ' avvisi sopra)' : ''));
