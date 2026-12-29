package com.meaningfulplushies.counter;

import android.content.Context;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.concurrent.TimeUnit;

public final class CounterMessaging extends FirebaseMessagingService {
    @Override public void onNewToken(String token) {
        Context c=getApplicationContext();
        if(!Store.signedIn(c)) return;
        try {
            Store.serial.submit(()-> Live.register(c,token)).get(7,TimeUnit.SECONDS);
        } catch(Exception ignored) { RefreshJob.soon(c); }
    }
    @Override public void onMessageReceived(RemoteMessage message) {
        if("refresh_counter".equals(message.getData().get("action"))) refresh();
    }
    @Override public void onDeletedMessages() {refresh();}
    private void refresh() {
        Context c=getApplicationContext();
        if(!Store.signedIn(c)) return;
        // Never increment locally. Out-of-order, collapsed and duplicate messages
        // all resolve to one authoritative, admin-checked snapshot.
        try {
            boolean ok=Store.serial.submit(()->{
                String error=Store.sync(c,null,null);
                CounterWidget.draw(c,false);
                return error.isEmpty();
            }).get(6,TimeUnit.SECONDS);
            if(!ok) RefreshJob.soon(c);
        } catch(Exception ignored) { RefreshJob.soon(c); }
    }
}
