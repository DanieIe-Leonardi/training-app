// Patcha AndroidManifest.xml dopo `npx cap add android`:
//  - rimuove LAUNCHER da MainActivity (per non avere icone duplicate)
//  - aggiunge un activity-alias per ogni colore tema (icona dinamica)
// Uso: node scripts/patch-android.js
'use strict';
const fs = require('fs'), path = require('path');

const COLORS = ['red', 'coral', 'orange', 'amber', 'yellow', 'lime', 'grass', 'emerald', 'teal', 'cyan',
  'sky', 'blue', 'indigo', 'violet', 'purple', 'magenta', 'pink', 'rose', 'brown', 'slate'];
const DEFAULT = 'violet';
const ROOT = path.join(__dirname, '..');
const MANIFEST = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(MANIFEST)) { console.log('AndroidManifest non trovato: salta patch.'); process.exit(0); }

// 0) plugin nativo RestTimer: notifica "Recupero" con conto alla rovescia di sistema
const JAVA = path.join(ROOT, 'android', 'app', 'src', 'main', 'java', 'it', 'training', 'app');
fs.mkdirSync(JAVA, { recursive: true });
fs.copyFileSync(path.join(__dirname, 'RestTimerPlugin.java'), path.join(JAVA, 'RestTimerPlugin.java'));
fs.writeFileSync(path.join(JAVA, 'MainActivity.java'), `package it.training.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RestTimerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`);
console.log('Plugin RestTimer installato.');

let m = fs.readFileSync(MANIFEST, 'utf8');
if (!m.includes('POST_NOTIFICATIONS')) {
  m = m.replace('<application', '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application');
  fs.writeFileSync(MANIFEST, m);
}
// 0b) link training://verified e training://reset (dalle email di conferma account / password dimenticata)
if (!m.includes('android:scheme="training"')) {
  const mainRe = /(<activity\b[^>]*android:name="\.MainActivity"[\s\S]*?)(<\/activity>)/;
  if (mainRe.test(m)) {
    m = m.replace(mainRe, (all, a, b) => a + `    <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="training" />
            </intent-filter>
        ` + b);
    fs.writeFileSync(MANIFEST, m);
    console.log('Intent-filter training:// aggiunto.');
  } else console.log('ATTENZIONE: activity .MainActivity non trovata (link email)');
}
if (m.includes('MainActivityViolet')) { console.log('Manifest già patchato.'); process.exit(0); }

// 1) rimuovi il category LAUNCHER dentro l'activity .MainActivity
const actRe = /<activity\b[^>]*android:name="\.MainActivity"[\s\S]*?<\/activity>/;
const act = m.match(actRe);
if (act) {
  const patched = act[0].replace(/<category\s+android:name="android\.intent\.category\.LAUNCHER"\s*\/>/g, '');
  m = m.replace(act[0], patched);
} else console.log('ATTENZIONE: activity .MainActivity non trovata');

// 2) activity-alias per ogni colore
const aliases = COLORS.map(k => `        <activity-alias
            android:name=".MainActivity${k[0].toUpperCase() + k.slice(1)}"
            android:enabled="${k === DEFAULT}"
            android:exported="true"
            android:icon="@mipmap/ic_launcher_${k}"
            android:targetActivity=".MainActivity">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>`).join('\n');

if (!m.includes('</application>')) { console.error('Tag </application> non trovato'); process.exit(1); }
m = m.replace('</application>', aliases + '\n    </application>');
fs.writeFileSync(MANIFEST, m);
console.log('AndroidManifest patchato: ' + COLORS.length + ' alias icona.');
