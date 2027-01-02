package com.ans999s.shaadicard;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private static final int REQUEST_FILE_CHOOSER = 4101;
    private static final int REQUEST_CREATE_FILE = 4102;
    private static final String APP_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final String PUBLIC_APP_URL = "https://ans999s.github.io/shaadi-card-flipbook/";

    private FrameLayout root;
    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private byte[] pendingSaveBytes;
    private String pendingSaveName;
    private String pendingSaveMime;
    private final ArrayList<WebView> printViews = new ArrayList<>();
    private WebViewAssetLoader assetLoader;

    private final class NativeBridge {
        @JavascriptInterface
        public String publicAppUrl() {
            return PUBLIC_APP_URL;
        }

        @JavascriptInterface
        public void saveFile(String name, String mimeType, String base64) {
            runOnUiThread(() -> beginSaveFile(name, mimeType, base64));
        }

        @JavascriptInterface
        public void shareFile(String name, String mimeType, String base64) {
            runOnUiThread(() -> beginShareFile(name, mimeType, base64));
        }

        @JavascriptInterface
        public void shareText(String value) {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_SEND);
                intent.setType("text/plain");
                intent.putExtra(Intent.EXTRA_TEXT, value == null ? "" : value);
                startActivity(Intent.createChooser(intent, "Share invitation"));
            });
        }

        @JavascriptInterface
        public void copyText(String value) {
            runOnUiThread(() -> {
                ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (clipboard != null) {
                    clipboard.setPrimaryClip(ClipData.newPlainText("Shaadi Card", value == null ? "" : value));
                    toast("Copied to clipboard.");
                }
            });
        }

        @JavascriptInterface
        public void printHtml(String base64Html) {
            runOnUiThread(() -> beginPrint(base64Html));
        }
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    private void enterImmersiveMode() {
        Window window = getWindow();
        View decor = window.getDecorView();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                );
            }
        } else {
            decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            );
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        enterImmersiveMode();

        assetLoader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();

        root = new FrameLayout(this);
        webView = new WebView(this);
        configureWebView(webView, true);
        root.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));
        setContentView(root);

        // Always load the synchronized studio entry point rather than restoring an old flipbook URL.
        webView.loadUrl(APP_URL);
    }

    private void configureWebView(WebView view, boolean addBridge) {
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        view.setBackgroundColor(Color.rgb(255, 250, 241));

        if (addBridge) {
            view.addJavascriptInterface(new NativeBridge(), "ShaadiCardNative");
            view.setWebChromeClient(new WebChromeClient() {
                @Override
                public boolean onShowFileChooser(
                    WebView target,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams params
                ) {
                    if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                    filePathCallback = callback;
                    try {
                        Intent intent = params.createIntent();
                        if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                            intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                        }
                        startActivityForResult(intent, REQUEST_FILE_CHOOSER);
                        return true;
                    } catch (Exception error) {
                        filePathCallback = null;
                        callback.onReceiveValue(null);
                        toast("Could not open the photo or backup picker.");
                        return true;
                    }
                }
            });
        }

        view.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(
                WebView target,
                WebResourceRequest request
            ) {
                return interceptLocalAsset(request.getUrl());
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView target, String url) {
                return interceptLocalAsset(Uri.parse(url));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView target, WebResourceRequest request) {
                return openExternalIfNeeded(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView target, String url) {
                return openExternalIfNeeded(Uri.parse(url));
            }
        });
    }

    private WebResourceResponse interceptLocalAsset(Uri uri) {
        String path = uri.getPath();
        // Android's MIME database does not reliably label .mjs on every supported
        // WebView version. ES modules require a JavaScript MIME type.
        if (path != null && path.startsWith("/assets/") && path.endsWith(".mjs")) {
            String assetPath = path.substring("/assets/".length());
            try {
                return new WebResourceResponse(
                    "text/javascript",
                    "UTF-8",
                    getAssets().open(assetPath)
                );
            } catch (Exception error) {
                return new WebResourceResponse(
                    "text/plain",
                    "UTF-8",
                    new java.io.ByteArrayInputStream(new byte[0])
                );
            }
        }
        return assetLoader.shouldInterceptRequest(uri);
    }

    private boolean openExternalIfNeeded(Uri uri) {
        String url = uri.toString();
        if (url.startsWith("https://appassets.androidplatform.net/assets/")) return false;

        if ("https".equalsIgnoreCase(uri.getScheme())
            || "mailto".equalsIgnoreCase(uri.getScheme())
            || "tel".equalsIgnoreCase(uri.getScheme())) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception error) {
                toast("No app is available to open this link.");
            }
        }
        return true;
    }

    private String safeFileName(String name) {
        String cleaned = name == null ? "Shaadi-Card" : name.replaceAll("[^A-Za-z0-9._-]", "-");
        if (cleaned.isEmpty()) cleaned = "Shaadi-Card";
        return cleaned.length() > 90 ? cleaned.substring(0, 90) : cleaned;
    }

    private byte[] decodeBase64(String value) {
        if (value == null || value.length() > 18_000_000) {
            throw new IllegalArgumentException("File is too large.");
        }
        byte[] bytes = Base64.decode(value, Base64.DEFAULT);
        if (bytes.length > 12 * 1024 * 1024) {
            throw new IllegalArgumentException("File is too large.");
        }
        return bytes;
    }

    private void beginSaveFile(String name, String mimeType, String base64) {
        try {
            pendingSaveBytes = decodeBase64(base64);
            pendingSaveName = safeFileName(name);
            pendingSaveMime = mimeType == null || mimeType.trim().isEmpty()
                ? "application/octet-stream" : mimeType;

            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType(pendingSaveMime);
            intent.putExtra(Intent.EXTRA_TITLE, pendingSaveName);
            startActivityForResult(intent, REQUEST_CREATE_FILE);
        } catch (Exception error) {
            pendingSaveBytes = null;
            toast("Could not prepare the file for saving.");
        }
    }

    private void beginShareFile(String name, String mimeType, String base64) {
        try {
            byte[] bytes = decodeBase64(base64);
            File directory = new File(getCacheDir(), "shared");
            if (!directory.exists() && !directory.mkdirs()) {
                throw new IllegalStateException("Could not create the share folder.");
            }

            File file = new File(directory, safeFileName(name));
            try (FileOutputStream output = new FileOutputStream(file)) {
                output.write(bytes);
                output.flush();
            }

            Uri contentUri = FileProvider.getUriForFile(
                this,
                BuildConfig.APPLICATION_ID + ".fileprovider",
                file
            );
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(mimeType == null || mimeType.isEmpty() ? "application/octet-stream" : mimeType);
            send.putExtra(Intent.EXTRA_STREAM, contentUri);
            send.setClipData(ClipData.newUri(getContentResolver(), "Shaadi Card", contentUri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(send, "Share wedding invitation"));
        } catch (Exception error) {
            toast("Could not prepare this file for sharing.");
        }
    }

    private void beginPrint(String base64Html) {
        try {
            byte[] htmlBytes = decodeBase64(base64Html);
            String html = new String(htmlBytes, StandardCharsets.UTF_8);

            WebView printWebView = new WebView(this);
            configureWebView(printWebView, false);
            printWebView.getSettings().setJavaScriptEnabled(true);
            printWebView.setVisibility(View.INVISIBLE);
            root.addView(printWebView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            ));
            printViews.add(printWebView);

            printWebView.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView view, String url) {
                    PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (manager == null) {
                        toast("Printing is not available on this device.");
                        return;
                    }
                    PrintDocumentAdapter adapter = printWebView.createPrintDocumentAdapter("Shaadi Card");
                    PrintAttributes attributes = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                        .build();
                    manager.print("Shaadi Card", adapter, attributes);
                }
            });

            printWebView.loadDataWithBaseURL(
                "https://appassets.androidplatform.net/assets/",
                html,
                "text/html",
                "UTF-8",
                null
            );
        } catch (Exception error) {
            toast("Could not prepare the print preview.");
        }
    }

    @Override public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == REQUEST_FILE_CHOOSER) {
            if (filePathCallback != null) {
                Uri[] result = resultCode == RESULT_OK && data != null
                    ? WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                    : null;
                filePathCallback.onReceiveValue(result);
                filePathCallback = null;
            }
            return;
        }

        if (requestCode == REQUEST_CREATE_FILE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingSaveBytes != null) {
                try (OutputStream output = getContentResolver().openOutputStream(data.getData())) {
                    if (output == null) throw new IllegalStateException("Could not open the selected location.");
                    output.write(pendingSaveBytes);
                    output.flush();
                    toast("File saved.");
                } catch (Exception error) {
                    toast("Could not save the file.");
                }
            }
            pendingSaveBytes = null;
            pendingSaveName = null;
            pendingSaveMime = null;
        }
    }

    @Override public void onResume() {
        super.onResume();
        enterImmersiveMode();
        if (webView != null) webView.onResume();
    }

    @Override public void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterImmersiveMode();
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        if (webView != null) webView.saveState(out);
        super.onSaveInstanceState(out);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (filePathCallback != null) {
            filePathCallback.onReceiveValue(null);
            filePathCallback = null;
        }
        for (WebView view : printViews) {
            view.stopLoading();
            view.destroy();
        }
        printViews.clear();
        if (webView != null) {
            webView.stopLoading();
            webView.loadUrl("about:blank");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
