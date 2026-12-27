package com.toffaha.lebende;
import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import java.io.*;
import java.net.*;
import org.json.*;

/** Silent self-update from GitHub Releases, own repo lebeninDE, tags vN, asset *.apk. */
final class Updater {
  static final String RELEASES = "https://api.github.com/repos/MuhammadToffaha/lebeninDE/releases?per_page=100", PREFIX = "v";
  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("update", Context.MODE_PRIVATE); }
  static int code(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (Exception e) { return 0; } }
  static String name(Context c) { return "1.0." + code(c); }
  /** version name of a known newer release, or "" */
  static String pending(Context c) { int n = prefs(c).getInt("code", 0); return n > code(c) ? "1.0." + n : ""; }

  static HttpURLConnection open(String u) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
    c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setRequestProperty("User-Agent", "LebenInDE-Android");
    return c;
  }

  static boolean check(Context c) throws Exception {
    HttpURLConnection h = open(RELEASES);
    try {
      if (h.getResponseCode() != 200) return false;
      ByteArrayOutputStream o = new ByteArrayOutputStream(); copy(h.getInputStream(), o);
      JSONArray a = new JSONArray(o.toString("UTF-8"));
      int best = 0; String url = null;
      for (int i = 0; i < a.length(); i++) {
        JSONObject r = a.getJSONObject(i); String t = r.optString("tag_name");
        if (!t.startsWith(PREFIX) || r.optBoolean("draft")) continue;
        int n; try { n = Integer.parseInt(t.substring(PREFIX.length())); } catch (NumberFormatException e) { continue; }
        JSONArray s = r.optJSONArray("assets");
        for (int k = 0; s != null && k < s.length(); k++)
          if (s.getJSONObject(k).optString("name").endsWith(".apk") && n > best) { best = n; url = s.getJSONObject(k).optString("browser_download_url"); }
      }
      if (url == null || best <= code(c)) return false;
      prefs(c).edit().putInt("code", best).putString("url", url).apply();
      return true;
    } finally { h.disconnect(); }
  }

  static boolean allowed(Context c) {
    try { return (Boolean) c.getPackageManager().getClass().getMethod("canRequestPackageInstalls").invoke(c.getPackageManager()); }
    catch (Exception e) { return false; }
  }

  static void install(Context c) throws Exception {
    File f = new File(c.getCacheDir(), "update.apk");
    HttpURLConnection h = open(prefs(c).getString("url", ""));
    try {
      if (h.getResponseCode() != 200) throw new IOException("HTTP " + h.getResponseCode());
      OutputStream o = new FileOutputStream(f); try { copy(h.getInputStream(), o); } finally { o.close(); }
    } finally { h.disconnect(); }
    PackageInstaller pi = c.getPackageManager().getPackageInstaller();
    PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
    p.setAppPackageName(c.getPackageName());
    if (Build.VERSION.SDK_INT >= 31) p.getClass().getMethod("setRequireUserAction", int.class).invoke(p, 2); // USER_ACTION_NOT_REQUIRED
    int id = pi.createSession(p);
    PackageInstaller.Session s = pi.openSession(id);
    try {
      OutputStream o = s.openWrite("app", 0, f.length()); InputStream i = new FileInputStream(f);
      try { copy(i, o); s.fsync(o); } finally { o.close(); i.close(); }
      int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? 1 << 25 : 0); // FLAG_MUTABLE
      s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, InstallReceiver.class), fl).getIntentSender());
    } finally { s.close(); }
  }

  static void copy(InputStream i, OutputStream o) throws IOException { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); }

  static void manual(final MainActivity a) {
    if (!allowed(a)) { a.startActivity(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + a.getPackageName()))); return; }
    new Thread() { @Override public void run() { try { install(a); } catch (Exception e) { a.js("App.ttsErr('فشل تحميل التحديث. تأكد من الإنترنت.')"); } } }.start();
  }
}
