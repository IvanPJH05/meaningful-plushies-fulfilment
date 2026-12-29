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
    static void draw(Context c, boolean busy){
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        Store.Data d=Store.data(c);
        int flags=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,CounterActivity.class),flags);
        PendingIntent refresh=PendingIntent.getBroadcast(c,1,new Intent(c,CounterWidget.class).setAction(RELOAD),flags);
        for(int id:ids(c)){
            Bundle options=m.getAppWidgetOptions(id);
            boolean land=c.getResources().getConfiguration().orientation==2;
            int width=options.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH:AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,300);
            int height=options.getInt(land?AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT:AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,142);
            width=Math.max(170,width);height=Math.max(84,height);
            RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
            v.setImageViewBitmap(R.id.board,Face.render(c,width,height,d,Store.offline(c),busy));
            v.setContentDescription(R.id.board,d==null?"Sign in to MP Counter Live":Store.fmt(d.total)+" plushies sold. "+d.todayLabel()+". "+d.monthLabel()+". Last checked "+d.checked());
            v.setOnClickPendingIntent(R.id.board,open);
            v.setOnClickPendingIntent(R.id.reload,d==null?open:refresh);
            m.updateAppWidget(id,v);
        }
    }
    @Override public void onReceive(Context context,Intent intent) {
        String action=intent.getAction();
        if(RELOAD.equals(action)||AppWidgetManager.ACTION_APPWIDGET_UPDATE.equals(action)){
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
