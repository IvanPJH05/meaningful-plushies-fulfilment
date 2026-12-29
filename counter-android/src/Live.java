package com.meaningfulplushies.counter;

import android.app.Application;
import android.content.Context;
import android.content.SharedPreferences;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.android.gms.tasks.Tasks;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

public final class Live extends Application {
    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("mp_counter",Context.MODE_PRIVATE);
    }
    @Override public void onCreate(){
        super.onCreate();
        if (Store.signedIn(this)) {
            try { initialize(this, new JSONObject(prefs(this).getString("client",""))); }
            catch(Exception ignored) { /* Cold configuration is fetched after sign-in. */ }
        }
    }
    private static synchronized void initialize(Context c,JSONObject o) throws Exception {
        if (!FirebaseApp.getApps(c).isEmpty()) return;
        FirebaseApp.initializeApp(c,new FirebaseOptions.Builder()
            .setApplicationId(o.getString("google_app_id"))
            .setApiKey(o.getString("google_api_key"))
            .setProjectId(o.getString("project_id"))
            .setGcmSenderId(o.getString("gcm_defaultSenderId")).build());
    }
    static String status(Context c) {
        Store.Data d=Store.data(c);
        return (prefs(c).getLong("enrolled",0)>0 ? "Live updates enabled" : "Waiting for live updates · automatic checks active")
            +(d==null?"":"\nLast checked "+d.checked());
    }
    // Called on Store.serial. A failure here must never discard a valid total.
    static void enroll(Context c) {
        if (!Store.signedIn(c)) return;
        SharedPreferences p=prefs(c);
        long now=System.currentTimeMillis();
        long age=now-p.getLong("enrolled",0);
        if (age>=0 && age<TimeUnit.HOURS.toMillis(12)) return;
        try {
            if (FirebaseApp.getApps(c).isEmpty() || !p.contains("client")) {
                JSONObject settings=Store.push(c,new JSONObject().put("action","config"));
                initialize(c,settings);
                p.edit().putString("client",settings.toString()).commit();
            }
            FirebaseMessaging fm=FirebaseMessaging.getInstance();
            fm.setAutoInitEnabled(true);
            String token=Tasks.await(fm.getToken(),6,TimeUnit.SECONDS);
            register(c,token);
        } catch(Exception ignored) {
            p.edit().remove("enrolled").apply();
        }
    }
    static void register(Context c,String token) {
        if(!Store.signedIn(c)) return;
        SharedPreferences p=prefs(c);
        try {
            String id=p.getString("install",null);
            if(id==null) {
                id=UUID.randomUUID().toString();
                p.edit().putString("install",id).commit();
            }
            JSONObject r=Store.push(c,new JSONObject().put("action","register")
                .put("installation",id).put("registration",token));
            if(r.getBoolean("ok"))p.edit().putLong("enrolled",System.currentTimeMillis()).commit();
        } catch(Exception e) {p.edit().remove("enrolled").apply();}
    }
    static void remove(Context c) {
        String id=prefs(c).getString("install",null);
        try {
            if (id!=null) Store.push(c,new JSONObject().put("action","remove").put("installation",id));
        } catch(Exception ignored) {}
        try {
            if(!FirebaseApp.getApps(c).isEmpty()) {
                FirebaseMessaging.getInstance().setAutoInitEnabled(false);
                FirebaseMessaging.getInstance().deleteToken();
            }
        } catch(Exception ignored) {}
    }
}
