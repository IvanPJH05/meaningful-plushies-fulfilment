package com.meaningfulplushies.counter;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import javax.net.ssl.HttpsURLConnection;

final class Store {
    static final ExecutorService serial = Executors.newSingleThreadExecutor();
    private static final String ROOT = "https://meaningful-plushies-fulfilment.vercel.app";
    private static final String ALIAS = "mp_counter_admin_v1";
    static final ZoneId MY = ZoneId.of("Asia/Kuala_Lumpur");
    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("mp_counter", Context.MODE_PRIVATE);
    }
    static boolean signedIn(Context c) { return prefs(c).contains("session"); }
    static void clear(Context c) { prefs(c).edit().clear().commit(); }
    private static SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(ALIAS)) return (SecretKey)ks.getKey(ALIAS, null);
        KeyGenerator kg = KeyGenerator.getInstance("AES", "AndroidKeyStore");
        kg.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return kg.generateKey();
    }
    private static String encrypted(String token) throws Exception {
        Cipher aes = Cipher.getInstance("AES/GCM/NoPadding");
        aes.init(Cipher.ENCRYPT_MODE, key());
        return Base64.encodeToString(aes.getIV(),Base64.NO_WRAP) + "." +
            Base64.encodeToString(aes.doFinal(token.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);
    }
    private static String decrypt(String value) throws Exception {
        int i = value.indexOf('.');
        Cipher aes = Cipher.getInstance("AES/GCM/NoPadding");
        aes.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(value.substring(0,i),Base64.NO_WRAP)));
        return new String(aes.doFinal(Base64.decode(value.substring(i+1),Base64.NO_WRAP)),StandardCharsets.UTF_8);
    }
    static final class Denied extends IOException {}
    private static JSONObject post(String path, String session, JSONObject body) throws Exception {
        HttpsURLConnection h = (HttpsURLConnection)new URL(ROOT + path).openConnection();
        try {
            h.setInstanceFollowRedirects(false);
            h.setRequestMethod("POST");
            h.setUseCaches(false);
            h.setConnectTimeout(3300);
            h.setReadTimeout(5000);
            h.setRequestProperty("Accept","application/json");
            if (session != null) h.setRequestProperty("x-dashboard-session",session);
            if (body != null) {
                h.setRequestProperty("Content-Type","application/json; charset=UTF-8");
                h.setDoOutput(true);
                byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);
                h.setFixedLengthStreamingMode(bytes.length);
                try(OutputStream out=h.getOutputStream()) { out.write(bytes); }
            }
            int status=h.getResponseCode();
            if(status==401 || status==403) throw new Denied();
            if(status!=200) throw new IOException();
            try(InputStream in=h.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()) {
                byte[] buf=new byte[2048];
                for(int n;(n=in.read(buf))!=-1;) {
                    if(out.size()+n>16384) throw new IOException();
                    out.write(buf,0,n);
                }
                return new JSONObject(out.toString("UTF-8"));
            }
        } finally { h.disconnect(); }
    }

    static JSONObject push(Context c,JSONObject body) throws Exception {
        return post("/api/counter-push",decrypt(prefs(c).getString("session","")),body);
    }
    static final class Data {
        final int total,today,month;
        final ZonedDateTime time;
        final long goal;
        Data(String json) throws Exception {this(json,2000);}
        Data(String json,long previousGoal) throws Exception {
            JSONObject o=new JSONObject(json);
            total=o.getInt("total"); today=o.getInt("today"); month=o.getInt("month");
            if(total<0 || today<0 || month<today || total<month) throw new IOException();
            goal=nextGoal(total,previousGoal);
            time=OffsetDateTime.parse(o.getString("checked")).atZoneSameInstant(MY);
        }
        String checked() {return time.format(DateTimeFormatter.ofPattern("d MMM · HH:mm",Locale.UK))+" MYT";}
        String todayLabel() {return isToday()?fmt(today)+" today":time.format(DateTimeFormatter.ofPattern("d MMM",Locale.UK))+" · "+fmt(today);}
        boolean isToday() {return time.toLocalDate().equals(LocalDate.now(MY));}
        String monthLabel(){return fmt(month)+" in "+time.format(DateTimeFormatter.ofPattern("MMM",Locale.UK));}
        String goalLabel(){return "Goal "+fmt(goal);}
        double progress(){return total/(double)goal;}
        String describe(boolean show){
            return fmt(total)+" plushies sold. "+todayLabel()+". "+monthLabel()+". "+
                (show?goalLabel()+". "+fmt(goal-total)+" to go. ":"")+"Checked "+checked();
        }
    }
    // A milestone stays reached for this signed-in session even if a refund
    // takes the live total back below the boundary. Use long for the next goal.
    static long nextGoal(int total,long previous){
        long goal=2000L;
        while(goal<=Integer.MAX_VALUE && (goal<=total || goal<previous))goal*=2;
        return goal;
    }
    static boolean showGoal(Context c){
        return c.getSharedPreferences("display",Context.MODE_PRIVATE).getBoolean("showGoal",true);
    }
    static void showGoal(Context c,boolean enabled) {
        c.getSharedPreferences("display",Context.MODE_PRIVATE).edit().putBoolean("showGoal",enabled).apply();
    }
    static String fmt(long n) {return String.format(Locale.US,"%,d",n);}
    static Data data(Context c) {
        try{return signedIn(c)?new Data(prefs(c).getString("snapshot",""),prefs(c).getLong("goal",2000L)):null;}
        catch(Exception e){return null;}
    }
    static boolean offline(Context c){return prefs(c).getBoolean("offline",false);}

    // Called only on the serial executor. Store the admin token after the server has
    // accepted it, never the password or the response from the sign-in endpoint.
    static String sync(Context c, String user, String password) {
        try{
            String token;
            if(user!=null){
                JSONObject account=post("/api/mobile/login", null, new JSONObject().put("username",user).put("password",password));
                if(!"admin".equals(account.optString("role"))) throw new Denied();
                token=account.getString("token");
            } else {
                if(!signedIn(c)) return "Sign in to refresh.";
                try {token=decrypt(prefs(c).getString("session",""));}
                catch(Exception e){clear(c);return "Please sign in again.";}
            }
            String response=post("/counter",token,null).toString();
            Data fresh=new Data(response,prefs(c).getLong("goal",2000L));
            SharedPreferences.Editor editor=prefs(c).edit();
            if(user!=null) editor.putString("session",encrypted(token));
            if(!editor.putLong("goal",fresh.goal).putString("snapshot",response).putBoolean("offline",false).commit()) throw new IOException();
            return "";
        }catch(Denied e){
            clear(c);
            return user!=null?"Check your admin username and password.":"Session expired. Sign in again.";
        }catch(Exception e){
            if(signedIn(c)) prefs(c).edit().putBoolean("offline",true).apply();
            return "Couldn’t refresh. Check your connection and try again.";
        }
    }
}
