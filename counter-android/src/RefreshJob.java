package com.meaningfulplushies.counter;
import android.app.job.*;
import android.content.*;

public final class RefreshJob extends JobService {
    private static final int ID=3101;
    static void cancel(Context c){c.getSystemService(JobScheduler.class).cancel(ID);}
    static void schedule(Context c){
        JobScheduler manager=c.getSystemService(JobScheduler.class);
        if(!Store.signedIn(c)||CounterWidget.ids(c).length==0){cancel(c);return;}
        if(manager.getPendingJob(ID)==null){
            manager.schedule(new JobInfo.Builder(ID,new ComponentName(c,RefreshJob.class))
                .setPersisted(true).setPeriodic(15*60*1000L)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
        }
    }
    @Override public boolean onStartJob(JobParameters job) {
        Store.serial.execute(()->{
            try{Store.sync(this,null,null);CounterWidget.draw(this,false);}
            finally{jobFinished(job,false);if(!Store.signedIn(this))cancel(this);}
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters job){return false;}
}
