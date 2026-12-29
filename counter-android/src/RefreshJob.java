package com.meaningfulplushies.counter;
import android.app.job.*;
import android.content.*;

public final class RefreshJob extends JobService {
    private static final int ID=3101;
    static void cancel(Context c){
        JobScheduler m=c.getSystemService(JobScheduler.class);
        m.cancel(ID); m.cancel(ID+1);
    }
    static void soon(Context c) {
        if(!Store.signedIn(c)) return;
        JobScheduler m=c.getSystemService(JobScheduler.class);
        if(m.getPendingJob(ID+1)==null)
            m.schedule(new JobInfo.Builder(ID+1,new ComponentName(c,RefreshJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setMinimumLatency(0).build());
    }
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
            try{Store.sync(this,null,null);CounterWidget.draw(this,false);Live.enroll(this);}
            finally{jobFinished(job,false);if(!Store.signedIn(this))cancel(this);}
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters job){return false;}
}
