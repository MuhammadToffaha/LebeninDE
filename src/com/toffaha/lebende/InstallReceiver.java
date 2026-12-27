package com.toffaha.lebende;
import android.content.*;
import android.content.pm.PackageInstaller;

public class InstallReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    if (i.getIntExtra(PackageInstaller.EXTRA_STATUS, 1) != PackageInstaller.STATUS_PENDING_USER_ACTION) return;
    Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
    if (ask != null && MainActivity.foreground) c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); // only after the user tapped "update"
  }
}
