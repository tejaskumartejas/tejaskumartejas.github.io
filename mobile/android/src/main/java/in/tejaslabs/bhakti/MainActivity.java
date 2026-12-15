package in.tejaslabs.bhakti;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.content.Intent;
import android.speech.RecognizerIntent;
import android.view.WindowInsets;
import android.webkit.*;
import android.graphics.Color;
import org.json.JSONObject;
import java.util.ArrayList;

public final class MainActivity extends Activity {
 private WebView web;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  web=new WebView(this);
  web.setBackgroundColor(Color.rgb(255,249,239));
  getWindow().getDecorView().setSystemUiVisibility(0x2000|0x10);
  if(Build.VERSION.SDK_INT>=30){
   getWindow().setDecorFitsSystemWindows(false);
   web.setOnApplyWindowInsetsListener((v,w)->{
    android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(i.left,i.top,i.right,i.bottom);
    return WindowInsets.CONSUMED;
   });
  }
  setContentView(web);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setBlockNetworkLoads(true);
  s.setMediaPlaybackRequiresUserGesture(false);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
    return !request.getUrl().toString().startsWith("file:///android_asset/index.html");
   }
  });
  web.addJavascriptInterface(new Search(),"BhaktiAndroid");
  web.loadUrl("file:///android_asset/index.html");
 }
 public final class Search {
  @JavascriptInterface public void listen(){
   runOnUiThread(()->{
    Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"hi-IN");
    intent.putExtra(RecognizerIntent.EXTRA_PROMPT,"पाठ का नाम बोलिए");
    try{startActivityForResult(intent,9);}catch(RuntimeException e){result("");}
   });
  }
 }
 private void result(String value){web.evaluateJavascript("window.bhaktiResult("+JSONObject.quote(value)+")",null);}
 @Override protected void onActivityResult(int request,int code,Intent data){
  super.onActivityResult(request,code,data);
  if(request!=9)return;
  ArrayList<String> values=code==RESULT_OK&&data!=null?data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS):null;
  result(values==null||values.isEmpty()?"":values.get(0));
 }
 @Override public void onBackPressed(){
  if(web.canGoBack())web.goBack();else super.onBackPressed();
 }
 @Override protected void onStop(){web.evaluateJavascript("window.bhaktiPause?.()",null);super.onStop();}
 @Override protected void onDestroy(){web.removeJavascriptInterface("BhaktiAndroid");web.destroy();super.onDestroy();}
}
