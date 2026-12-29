package com.meaningfulplushies.counter;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.*;
import android.widget.RemoteViews;

public final class CounterWidget extends AppWidgetProvider {
    private static final String RELOAD="com.meaningfulplushies.counter.RELOAD";
    static ComponentName component(Context c) {return new ComponentName(c,CounterWidget.class);}
    static int[] ids(Context c){return AppWidgetManager.getInstance(c).getAppWidgetIds(component(c));}
    static int validId(Context c,int requested){
        if(requested>0)for(int id:ids(c))if(id==requested)return id;
        return 0;
    }
    static int[] size(Context c,int id){
        if(id<=0)return new int[]{352,164};
        Bundle a=AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
        boolean land=c.getResources().getConfiguration().orientation==2;
        int w=a.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH:AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int h=a.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT:AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        return new int[]{w>0?Math.max(70,w):300,h>0?Math.max(48,h):142};
    }
    static RemoteViews views(Context c,int id,int w,int h,Store.Data d,boolean offline,boolean busy,Style s){
        int flags=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;
        Intent intent=new Intent(c,CounterActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent open=PendingIntent.getActivity(c,id,intent,flags);
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
        v.setImageViewBitmap(R.id.board,Face.render(c,w,h,d,offline,busy,s));
        v.setContentDescription(R.id.board,s.describe(d,offline,busy));
        v.setOnClickPendingIntent(R.id.board,open);
        boolean refresh=d!=null&&Face.shortcut(w,h,s);
        v.setViewVisibility(R.id.reload,refresh?android.view.View.VISIBLE:android.view.View.GONE);
        if(refresh)v.setOnClickPendingIntent(R.id.reload,PendingIntent.getBroadcast(c,1,
            new Intent(c,CounterWidget.class).setAction(RELOAD),flags));
        return v;
    }
    static synchronized void draw(Context c, boolean busy){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        Store.Data d=Store.data(c);
        for(int id:ids(c)){
            int[] sz=size(c,id);
            m.updateAppWidget(id,views(c,id,sz[0],sz[1],d,Store.offline(c),busy,Style.load(c,id)));
        }
    }
    @Override public void onDeleted(Context c,int[] ids){for(int id:ids)Style.forget(c,id);}
    @Override public void onRestored(Context c,int[] oldIds,int[] newIds){
        for(int i=0;i<Math.min(oldIds.length,newIds.length);i++){
            if(oldIds[i]!=newIds[i]&&Style.individual(c,oldIds[i])){
                Style.load(c,oldIds[i]).save(c,newIds[i],false);Style.forget(c,oldIds[i]);
            }
        }
        draw(c,false);
    }
    @Override public void onReceive(Context context,Intent intent) {
        String action=intent.getAction();
        if(RELOAD.equals(action)||Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)||AppWidgetManager.ACTION_APPWIDGET_UPDATE.equals(action)){
            Context c=context.getApplicationContext();
            RefreshJob.schedule(c);
            boolean refresh=Store.signedIn(c);
            draw(c,refresh);
            if(refresh){
                final PendingResult result=goAsync();
                Store.serial.execute(()->{
                    try{Store.sync(c,null,null);draw(c,false);RefreshJob.schedule(c);Live.enroll(c);}
                    finally{result.finish();}
                });
            }
        } else super.onReceive(context,intent);
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle options){draw(c,false);}
    @Override public void onDisabled(Context c){RefreshJob.cancel(c);}
}
