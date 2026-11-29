package it.training.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Notifica "Recupero" con conto alla rovescia gestito dal sistema (cronometro), anche ad app in background.
 *
 * L'avviso sonoro di FINE recupero NON e' qui: lo programma il JS con @capacitor/local-notifications
 * (canale "rest_end", allowWhileIdle). Questa notifica e' solo il conto alla rovescia: senza suono,
 * e si rimuove da sola alla scadenza (setTimeoutAfter). Per avere l'avviso di fine puntuale
 * patch-android.js dichiara i permessi per gli alarm esatti.
 */
@CapacitorPlugin(name = "RestTimer")
public class RestTimerPlugin extends Plugin {
    private static final String CH = "rest_timer_live2";
    private static final int NID = 4242;
    private long endAt = 0;

    /** Crea il canale una sola volta (le impostazioni di un canale gia' esistente non si possono cambiare da codice). */
    private void ensureChannel(String id, String name, String desc, int importance, boolean silent) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(id) != null) return;
        NotificationChannel ch = new NotificationChannel(id, name, importance);
        if (desc != null && !desc.isEmpty()) ch.setDescription(desc);
        ch.setShowBadge(false);
        if (silent) {
            ch.setSound(null, null);
            ch.enableVibration(false);
        }
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    @PluginMethod
    public void start(PluginCall call) {
        long end = call.getData().optLong("endAt", 0);
        String title = call.getString("title", "Recupero");
        String text = call.getString("text", "");
        Context c = getContext();
        long left = end - System.currentTimeMillis();
        JSObject res = new JSObject();
        res.put("enabled", NotificationManagerCompat.from(c).areNotificationsEnabled());
        if (left <= 0) { res.put("shown", false); call.resolve(res); return; }
        endAt = end;
        ensureChannel(CH, "Recupero", "Conto alla rovescia del recupero tra le serie", NotificationManager.IMPORTANCE_HIGH, true);
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getActivity(c, 0, i, fl);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(true)
            .setWhen(end)
            .setUsesChronometer(true)
            .setChronometerCountDown(true)
            .setTimeoutAfter(left)
            .setCategory(NotificationCompat.CATEGORY_PROGRESS)
            .setContentIntent(pi);
        boolean shown = false;
        try {
            NotificationManagerCompat.from(c).notify(NID, b.build());
            shown = true;
        } catch (SecurityException e) { /* permesso notifiche negato: il JS lo sa da "enabled"/"shown" */ }
        res.put("shown", shown);
        call.resolve(res);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        endAt = 0;
        NotificationManagerCompat.from(getContext()).cancel(NID);
        call.resolve();
    }

    /** Millisecondi che mancano alla fine del recupero (0 se non c'e' un recupero attivo). */
    @PluginMethod
    public void getRemaining(PluginCall call) {
        JSObject res = new JSObject();
        res.put("remaining", Math.max(0, endAt - System.currentTimeMillis()));
        call.resolve(res);
    }

    /** Crea un canale notifiche heads-up (importanza alta) senza suono, per i promemoria. */
    @PluginMethod
    public void ensureChannel(PluginCall call) {
        String id = call.getString("id", "default_silent");
        ensureChannel(id, call.getString("name", id), call.getString("description", ""), NotificationManager.IMPORTANCE_HIGH, true);
        call.resolve();
    }
}
