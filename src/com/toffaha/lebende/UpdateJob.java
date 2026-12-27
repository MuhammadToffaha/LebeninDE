package com.toffaha.lebende;
import android.app.job.*;
import android.content.*;

/** Once a day, never while the app is open. */
public class UpdateJob extends JobService {
  static void schedule(Context c) {
    JobScheduler j = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
    for (JobInfo i : j.getAllPendingJobs()) if (i.getId() == 7) return;
    j.schedule(new JobInfo.Builder(7, new ComponentName(c, UpdateJob.class)).setPeriodic(86400000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED).build());
  }
  @Override public boolean onStartJob(final JobParameters p) {
    new Thread() { @Override public void run() {
      try { if (Updater.check(UpdateJob.this) && !MainActivity.foreground && Updater.allowed(UpdateJob.this)) Updater.install(UpdateJob.this); }
      catch (Exception e) { /* next day */ }
      jobFinished(p, false);
    } }.start();
    return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return false; }
}
