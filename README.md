# Training

App Android (Capacitor) per allenamenti di forza. Tutto resta sul telefono.
Il dettaglio delle funzioni è in `LEGGIMI.txt`.

## Come si genera l'APK

Il push su `main` avvia la GitHub Action `.github/workflows/apk.yml`.
Quando finisce, `Training.apk` si trova in **Releases** (prerelease `v<numero>`).
Stato della build: tab **Actions** del repo.

La build si ferma (e non pubblica nulla) se i controlli automatici falliscono (`npm run verify`:
sintassi + prove jsdom, in `tests/`) o se mancano i Secrets della firma. L'APK è firmato sempre con
la stessa chiave: la procedura (una tantum) è in `LEGGIMI.txt`, sezione «FIRMA DELL'APK».

## Comandi da lanciare ogni volta che modifichi qualcosa

Dalla cartella del progetto:

```bash
# 1. solo se hai cambiato dipendenze o la versione in package.json:
#    aggiorna package-lock.json (senza, "npm ci" fallisce su GitHub)
npm install

# 2. (facoltativo) ricostruisci www/cap.js in locale; la CI lo rifà comunque
npm run cap:bundle

# 3. controlla cosa sta per partire
git status
git diff --stat

# 4. salva e carica
git add -A
git commit -m "Descrizione breve della modifica"
git push origin main
```

## Prima volta soltanto

```bash
git init
git branch -M main
git remote add origin https://github.com/DanieIe-Leonardi/training-app.git
echo "node_modules/" > .gitignore   # evita di caricare node_modules
git add -A
git commit -m "Primo upload"
git push -u origin main
```

## Se il push viene rifiutato

Succede se hai modificato qualcosa direttamente su GitHub:

```bash
git pull --rebase origin main
git push origin main
```

## Tornare indietro su una modifica sbagliata

```bash
git revert HEAD
git push origin main
```

## Promemoria

- Se cambi la versione in `package.json`, lancia `npm install`: aggiorna da solo anche `package-lock.json`.
- L'interfaccia è divisa in tre file in `www/`: `index.html` (struttura), `app.css` (stili) e `app.js` (logica). Si modificano direttamente, senza passaggi di build; `npm run verify` li controlla insieme.
- Non caricare `android/` né `node_modules/`: la CI li ricrea ogni volta.
- Se aggiungi un colore tema, aggiorna sia `THEMES` in `scripts/gen-android-icons.js` sia `COLORS` in `scripts/patch-android.js`, più `THEMES`, `ACCENT_LBL` e `ACCENT_EN` in `www/app.js`.
- Se aggiungi un plugin Capacitor: `npm install <plugin>`, importalo in `cap-entry.js` ed esponilo in `window.__cap`.
- `.github/` è una cartella nascosta: includila quando carichi il progetto.
