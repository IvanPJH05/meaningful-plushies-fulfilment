package com.meaningfulplushies.counter;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import java.util.Locale;
import org.json.JSONObject;

// Local visual preferences only. An unstyled widget inherits the phone's default.
final class Style {
    static final int TOTAL=0, TODAY=1, MONTH=2, LEFT=3;
    static final int GOAL=0, REMAINING=1, PERCENT=2, NONE=3;
    static final String[] METRICS={"Total sold","Today","This month","To goal"};
    static final String[] CAPTIONS={"Goal","To go","Percent","None"};
    static final String[] THEMES={"White","Mist","Denim","Night"};
    static final int[][] PALETTES={
        {0xffffffff,0xff294865,0xff526e83,0xff68869a},
        {0xffe5ebee,0xff294865,0xff39576f,0xff526e83},
        {0xff526e83,0xffffffff,0xfff5fafc,0xffe5ebee},
        {0xff294865,0xffffffff,0xffe5ebee,0xffb4ccda}
    };
    int[] colors=PALETTES[0].clone();
    int main=TOTAL, caption=GOAL, scale=100, opacity=100;
    boolean heading=false, today=true, month=true, bar=true, reload=true;
    static int clamp(int n,int min,int max) {return Math.max(min,Math.min(n,max));}
    static String hex(int color){return String.format(Locale.US,"#%06X",color&0xffffff);}
    void palette(int index){colors=PALETTES[index].clone();opacity=100;}
    void minimal(){heading=today=month=bar=reload=false;caption=NONE;}
    void choose(int metric){
        if(main!=metric)heading=metric!=TOTAL;
        main=metric;
    }
    long value(Store.Data d) {
        switch(main) {
            case TODAY:return d.today;
            case MONTH:return d.month;
            case LEFT:return d.goal-d.total;
            default:return d.total;
        }
    }
    String title(Store.Data d){
        if(main==TODAY&&!d.isToday())return d.time.format(java.time.format.DateTimeFormatter.ofPattern("d MMM",Locale.UK));
        if(main==MONTH)return d.time.format(java.time.format.DateTimeFormatter.ofPattern("MMMM",Locale.UK));
        return METRICS[main];
    }
    String goalText(Store.Data d){
        switch(caption) {
            case REMAINING:return Store.fmt(d.goal-d.total)+" to go";
            case PERCENT:return (int)Math.floor(d.progress()*100)+"%";
            case NONE:return "";
            default:return d.goalLabel();
        }
    }
    boolean hasGoal(){return bar||caption!=NONE;}
    String[] details(Store.Data d){
        java.util.ArrayList<String> lines=new java.util.ArrayList<>();
        if(heading)lines.add(title(d));
        if(today&&main!=TODAY)lines.add(d.todayLabel());
        if(month&&main!=MONTH)lines.add(d.monthLabel());
        return lines.toArray(new String[0]);
    }
    String describe(Store.Data d,boolean offline,boolean busy){
        if(d==null)return "Sign in to MP Counter Live";
        StringBuilder s=new StringBuilder(Store.fmt(value(d))).append(" ").append(title(d));
        if(today&&main!=TODAY)s.append(". ").append(d.todayLabel());
        if(month&&main!=MONTH)s.append(". ").append(d.monthLabel());
        if(bar&&caption!=PERCENT)s.append(". ").append((int)(d.progress()*100)).append("% of total sales goal");
        if(caption!=NONE)s.append(". ").append(goalText(d));
        if(offline||busy)s.append(busy?". Refreshing":". Offline, last checked "+d.checked());
        return s.toString();
    }
    String encode(){
        try{
            JSONObject o=new JSONObject();
            for(int i=0;i<4;i++)o.put("c"+i,colors[i]);
            return o.put("main",main).put("caption",caption).put("scale",scale).put("opacity",opacity)
                .put("heading",heading).put("today",today).put("month",month).put("bar",bar)
                .put("reload",reload).toString();
        }catch(Exception e){throw new IllegalStateException(e);}
    }
    static Style decode(String raw,boolean oldGoal){
        Style s=new Style();
        if(raw==null){if(!oldGoal){s.bar=false;s.caption=NONE;}return s;}
        try{
            JSONObject o=new JSONObject(raw);
            for(int i=0;i<4;i++)s.colors[i]=o.optInt("c"+i,s.colors[i])|0xff000000;
            s.main=clamp(o.optInt("main",TOTAL),0,3);
            s.caption=clamp(o.optInt("caption",GOAL),0,3);
            s.scale=clamp(o.optInt("scale",100),60,150);
            s.opacity=clamp(o.optInt("opacity",100),0,100);
            s.heading=o.optBoolean("heading",false);
            s.today=o.optBoolean("today",true);s.month=o.optBoolean("month",true);
            s.bar=o.optBoolean("bar",true);s.reload=o.optBoolean("reload",true);
        }catch(Exception ignored){return new Style();}
        return s;
    }
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("display",Context.MODE_PRIVATE);}
    static String key(int id){return id>0?"widget."+id:"default";}
    static boolean individual(Context c,int id){return id>0&&prefs(c).contains(key(id));}
    static Style load(Context c,int id){
        SharedPreferences p=prefs(c);
        String raw=p.getString(key(id),p.getString(key(0),null));
        return decode(raw,p.getBoolean("showGoal",true));
    }
    void save(Context c,int id,boolean all){
        SharedPreferences p=prefs(c);
        SharedPreferences.Editor e=p.edit();
        if(all)for(String k:p.getAll().keySet())if(k.startsWith("widget."))e.remove(k);
        e.putString(key(all?0:id),encode()).apply();
    }
    static void forget(Context c,int id){if(id>0)prefs(c).edit().remove(key(id)).apply();}
}
