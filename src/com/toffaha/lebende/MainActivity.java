package com.toffaha.lebende;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.util.Locale;

/** Leben in DE: UI in assets/www, this class = native bridge "Leben" (German voice, bars, updates). */
public class MainActivity extends Activity {
  static volatile boolean foreground;
  static volatile MainActivity me;
  private WebView web;
  private TextToSpeech tts;
  private volatile int state = 0; // 0 loading, 1 ready, 2 no engine, 3 no German voice
  private String[] waiting;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    me = this;
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setTextZoom(100);
    web.setBackgroundColor(Color.TRANSPARENT);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "Leben");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("file:///android_asset/"); }
    });
    setContentView(web);
    initTts();
    web.loadUrl("file:///android_asset/www/index.html");
    UpdateJob.schedule(this);
  }

  private void initTts() {
    state = 0;
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      @Override public void onInit(final int st) {
        runOnUiThread(new Runnable() { @Override public void run() { ready(st); } });
      }
    });
  }

  private void ready(int st) {
    if (tts == null) return;
    if (st != TextToSpeech.SUCCESS) state = 2;
    else {
      state = tts.setLanguage(Locale.GERMANY) >= TextToSpeech.LANG_AVAILABLE ? 1 : 3;
      tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override public void onStart(String id) { }
        @Override public void onDone(String id) { js("App.ttsDone('" + id + "')"); }
        @Override public void onError(String id) { js("App.ttsErr('تعذر تشغيل الصوت. جرّب مرة ثانية.')"); }
      });
    }
    if (waiting != null) { String[] w = waiting; waiting = null; say(w[0], Float.parseFloat(w[1]), w[2]); }
  }

  private void say(String text, float rate, String id) {
    if (state == 0) { waiting = new String[]{text, "" + rate, id}; return; }
    if (state != 1) { js("App.ttsErr('الصوت الألماني غير مثبت. افتح الإعدادات ثم «تثبيت الصوت الألماني».')"); return; }
    tts.setSpeechRate(rate);
    if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) js("App.ttsErr('تعذر تشغيل الصوت. جرّب مرة ثانية.')");
  }

  void js(final String code) {
    runOnUiThread(new Runnable() { @Override public void run() { if (web != null) web.evaluateJavascript(code, null); } });
  }

  @Override protected void onResume() {
    super.onResume(); foreground = true;
    if (state >= 2) { if (tts != null) tts.shutdown(); initTts(); } // voice may have just been installed
  }
  @Override protected void onPause() { super.onPause(); foreground = false; js("App.pause()"); }
  @Override protected void onDestroy() {
    if (tts != null) { tts.shutdown(); tts = null; }
    if (web != null) { web.destroy(); web = null; }
    if (me == this) me = null;
    super.onDestroy();
  }
  @Override public void onBackPressed() {
    web.evaluateJavascript("App.back()", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
    });
  }

  class Bridge {
    @JavascriptInterface public void speak(final String t, final float rate, final String id) {
      runOnUiThread(new Runnable() { @Override public void run() { say(t, rate, id); } });
    }
    @JavascriptInterface public void stop() {
      runOnUiThread(new Runnable() { @Override public void run() { waiting = null; if (tts != null && state == 1) tts.stop(); } });
    }
    @JavascriptInterface public void installVoice() {
      runOnUiThread(new Runnable() { @Override public void run() {
        try { startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)); }
        catch (Exception e) {
          try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); }
          catch (Exception e2) { js("App.ttsErr('افتح إعدادات الهاتف ثم تحويل النص إلى كلام.')"); }
        }
      } });
    }
    @JavascriptInterface public void keepOn(final boolean on) {
      runOnUiThread(new Runnable() { @Override public void run() {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      } });
    }
    @JavascriptInterface public void bars(final boolean dark) {
      runOnUiThread(new Runnable() { @Override public void run() {
        getWindow().getDecorView().setBackgroundColor(Color.parseColor(dark ? "#131416" : "#f4f4f1"));
        getWindow().setStatusBarColor(Color.parseColor(dark ? "#131416" : "#f4f4f1"));
        getWindow().setNavigationBarColor(Color.parseColor(dark ? "#1e2023" : "#ffffff"));
        getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10);
      } });
    }
    @JavascriptInterface public String version() { return Updater.name(MainActivity.this); }
    @JavascriptInterface public String update() { return Updater.pending(MainActivity.this); }
    @JavascriptInterface public void installUpdate() { Updater.manual(MainActivity.this); }
  }
}
