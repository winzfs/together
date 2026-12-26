package kr.codeve.together;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.OutputStream;

public final class MainActivity extends Activity {
    private static final int CAMERA=10, PICK=11, SAVE=12;
    private WebView web;
    private PermissionRequest pendingVideo;
    private ValueCallback<Uri[]> choosing;
    private byte[] pendingImage;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                Insets pad=insets.getInsets(WindowInsets.Type.systemBars()
                        |WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(pad.left,pad.top,pad.right,pad.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web=new WebView(this);
        web.setBackgroundColor(0xfffffbf1);
        root.addView(web);
        setContentView(root);
        WebSettings options=web.getSettings();
        options.setJavaScriptEnabled(true);
        options.setDomStorageEnabled(true);
        options.setAllowFileAccess(false);
        options.setAllowContentAccess(false);
        options.setMediaPlaybackRequiresUserGesture(false);
        options.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new GameAssets(getAssets()));
        web.setWebChromeClient(new Studio());
        web.addJavascriptInterface(new Export(),"MoroAndroid");
        web.loadUrl(GameAssets.ROOT+"index.html");
    }

    private final class Studio extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest request) {
            String[] types=request.getResources();
            Uri origin=request.getOrigin();
            if (!"https".equals(origin.getScheme()) || !"appassets.androidplatform.net".equals(origin.getHost())
                || origin.getPort()!=-1 || types.length!=1 || !PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(types[0])
                || pendingVideo!=null) {
                request.deny();
                return;
            }
            if (checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED) {
                request.grant(types);
            } else {
                pendingVideo=request;
                requestPermissions(new String[]{Manifest.permission.CAMERA},CAMERA);
            }
        }
        @Override public void onPermissionRequestCanceled(PermissionRequest request) {
            if (pendingVideo==request) pendingVideo=null;
        }
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                   FileChooserParams params) {
            if (choosing!=null) choosing.onReceiveValue(null);
            choosing=callback;
            Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*")
                    .addCategory(Intent.CATEGORY_OPENABLE);
            try { startActivityForResult(pick,PICK); }
            catch (RuntimeException ex) { choosing=null; callback.onReceiveValue(null); }
            return true;
        }
    }

    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results) {
        super.onRequestPermissionsResult(code,names,results);
        if (code==CAMERA && pendingVideo!=null) {
            PermissionRequest request=pendingVideo;
            pendingVideo=null;
            if (results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED)
                request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else request.deny();
        }
    }

    private void report(String message) {
        Toast.makeText(this,message,Toast.LENGTH_SHORT).show();
    }

    private final class Export {
        @JavascriptInterface public void savePicture(String encoded) {
            if (encoded==null || encoded.length()>6000000) return;
            final byte[] bytes;
            try { bytes=Base64.decode(encoded,Base64.DEFAULT); }
            catch (IllegalArgumentException ex) { return; }
            if (bytes.length<4 || bytes[0]!=(byte)255 || bytes[1]!=(byte)216) return;
            runOnUiThread(()->{
                if (pendingImage!=null || isDestroyed() || isFinishing()) return;
                pendingImage=bytes;
                Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("image/jpeg")
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .putExtra(Intent.EXTRA_TITLE,"Moro-"+System.currentTimeMillis()+".jpg");
                try { startActivityForResult(save,SAVE); }
                catch (RuntimeException ex) { pendingImage=null; report("저장 창을 열 수 없어요."); }
            });
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        Uri file=result==RESULT_OK && data!=null ? data.getData() : null;
        if (file!=null && !"content".equals(file.getScheme())) file=null;
        if (code==PICK && choosing!=null) {
            choosing.onReceiveValue(file==null ? null : new Uri[]{file});
            choosing=null;
        } else if (code==SAVE && pendingImage!=null) {
            final byte[] bytes=pendingImage;
            pendingImage=null;
            if (file==null) { report("사진 저장을 취소했어요."); return; }
            final Uri destination=file;
            new Thread(()->{
                try {
                    try (OutputStream out=getContentResolver().openOutputStream(destination)) { out.write(bytes); }
                    runOnUiThread(()->report("사진을 저장했어요."));
                } catch (Exception ex) { runOnUiThread(()->report("사진을 저장하지 못했어요.")); }
            }).start();
        }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("Boolean(window.moroBack && window.moroBack())",handled->{
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        web.evaluateJavascript("window.dispatchEvent(new Event('moro-pause'))",null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.dispatchEvent(new Event('moro-resume'))",null);
    }
    @Override protected void onDestroy() {
        if (choosing!=null) choosing.onReceiveValue(null);
        if (pendingVideo!=null) pendingVideo.deny();
        pendingImage=null;
        web.removeJavascriptInterface("MoroAndroid");
        web.destroy();
        super.onDestroy();
    }
}
