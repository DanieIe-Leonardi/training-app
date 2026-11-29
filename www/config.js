/* ============================================================
   CONFIGURAZIONE DEL SERVER  (l'unica riga da modificare nell'app)
   Metti l'indirizzo della cartella "api" che hai caricato su Altervista.
   Deve finire con /api/ e iniziare con https://
   Esempio:  'https://miapalestra.altervista.org/training-api/api/'
   Lasciandolo vuoto l'app funziona come prima, solo sul telefono, senza account.
   ============================================================ */
window.TRAINING_API = 'https://leonardidaniele.altervista.org/training-api/api/';

/* Controllo: se l'indirizzo e' sbagliato l'app resterebbe "solo locale" senza dire nulla. */
(function () {
  var u = window.TRAINING_API;
  if (u && !/^https:\/\/.+\/api\/$/.test(u)) {
    console.warn('[config] TRAINING_API non valido (deve iniziare con https:// e finire con /api/):', u);
    window.TRAINING_API_ERROR = true;
  }
})();
