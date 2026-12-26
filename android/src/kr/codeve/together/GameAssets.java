package kr.codeve.together;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

// A private origin for local modules, camera and DOM storage. No network fallback.
final class GameAssets extends WebViewClient {
    static final String ROOT = "https://appassets.androidplatform.net/";
    private final AssetManager assets;
    GameAssets(AssetManager assets) { this.assets = assets; }

    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        return !request.getUrl().toString().equals(ROOT + "index.html");
    }

    private static String mime(String path) {
        switch (path.substring(path.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "json": return "application/json";
            case "css": return "text/css";
            case "webmanifest": return "application/manifest+json";
            case "png": return "image/png";
            case "webp": return "image/webp";
            case "mp3": return "audio/mpeg";
            default: return null;
        }
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                new HashMap<String,String>(), new ByteArrayInputStream(new byte[0]));
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        if (!url.toString().startsWith(ROOT) || !"GET".equals(request.getMethod())) return missing();
        String path = url.getPath().substring(1);
        if (!path.matches("[A-Za-z0-9_./-]+") || path.contains("..") || mime(path)==null) return missing();
        Map<String,String> headers = new HashMap<>();
        headers.put("Cache-Control","no-store");
        headers.put("X-Content-Type-Options","nosniff");
        headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-src 'none'");
        try {
            InputStream input = assets.open(path);
            if (path.endsWith(".mp3")) {
                int length = input.available();
                headers.put("Accept-Ranges","bytes");
                String range = null;
                for (Map.Entry<String,String> item : request.getRequestHeaders().entrySet())
                    if ("Range".equalsIgnoreCase(item.getKey())) range = item.getValue();
                if (range != null && range.matches("bytes=[0-9]{1,8}-[0-9]{0,8}")) {
                    int dash=range.indexOf('-');
                    int start=Integer.parseInt(range.substring(6,dash));
                    int end=dash==range.length()-1 ? length-1 :
                            Math.min(length-1,Integer.parseInt(range.substring(dash+1)));
                    try (InputStream stream=input) {
                        if (start>end || stream.skip(start)!=start) return missing();
                        byte[] part = new byte[end-start+1];
                        new java.io.DataInputStream(stream).readFully(part);
                        headers.put("Content-Length",String.valueOf(part.length));
                        headers.put("Content-Range","bytes "+start+"-"+end+"/"+length);
                        return new WebResourceResponse(mime(path),null,206,"Partial Content",headers,
                                new ByteArrayInputStream(part));
                    }
                }
                headers.put("Content-Length",String.valueOf(length));
            }
            return new WebResourceResponse(mime(path),null,200,"OK",headers,input);
        } catch (IOException ex) { return missing(); }
    }
}
