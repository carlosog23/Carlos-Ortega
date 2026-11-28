package mx.zona050.tablettini;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.content.SharedPreferences;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;

/**
 * Tablet-Tini · Zona Escolar 050.
 * Muestra la app (index.html) a pantalla completa, sin internet.
 * Si en la memoria o en la microSD existe la carpeta "Tablet-Tini" con un
 * index.html, carga ese archivo; así se puede actualizar el contenido
 * sin reinstalar la app.
 *
 * Actualización automática: cuando hay internet, la página descarga la versión
 * más nueva de la página de la zona y la guarda aquí (archivo "actual.html").
 * Se carga con la misma dirección interna que la original, para que el avance de
 * los alumnos no se pierda. Si la versión nueva no arranca en 20 segundos, se
 * borra y vuelve la que trae la app. Al instalar un APK nuevo, también se borra.
 */
public class MainActivity extends Activity {

    private static final String ASSET = "file:///android_asset/index.html";
    private WebView web;
    private String origen = "asset";
    private volatile boolean listo = false;
    private final Handler handler = new Handler();
    private final Runnable vigilante = new Runnable() {
        public void run() {
            if (!listo && "act".equals(origen)) {
                archivoActual().delete();
                origen = "asset";
                web.loadUrl(ASSET);
            }
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setDatabasePath(getDir("datos", MODE_PRIVATE).getPath());
        s.setAllowFileAccess(true);
        // El ajedrez en línea consulta el servidor de la escuela o de la zona desde la página local.
        if (android.os.Build.VERSION.SDK_INT >= 16) s.setAllowUniversalAccessFromFileURLs(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                // Los niños no salen a internet desde la app.
                return !url.startsWith("file:");
            }
        });
        web.addJavascriptInterface(new Puente(), "Android");
        setContentView(web);

        revisaVersionApk();
        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            cargar();
        }
        pantallaCompleta();
    }

    private File archivoActual() {
        return new File(getFilesDir(), "actual.html");
    }

    /** Al instalar un APK nuevo se borra la actualización guardada (el APK ya trae lo más nuevo). */
    private void revisaVersionApk() {
        try {
            int vc = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            SharedPreferences p = getSharedPreferences("tt", MODE_PRIVATE);
            if (p.getInt("vc", -1) != vc) {
                archivoActual().delete();
                p.edit().putInt("vc", vc).commit();
            }
        } catch (Exception e) {
            // sin cambios
        }
    }

    private void cargar() {
        handler.removeCallbacks(vigilante);
        listo = false;
        String sd = paginaInicial();
        if (!sd.equals(ASSET)) {
            origen = "sd";
            web.loadUrl(sd);
            return;
        }
        String t = leer(archivoActual());
        if (t != null) {
            origen = "act";
            web.loadDataWithBaseURL(ASSET, t, "text/html", "utf-8", null);
            handler.postDelayed(vigilante, 20000);
            return;
        }
        origen = "asset";
        web.loadUrl(ASSET);
    }

    private static String leer(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) out.write(b, 0, n);
        in.close();
        return out.toString("UTF-8");
    }

    private static String leer(File f) {
        try {
            return f.exists() ? leer(new FileInputStream(f)) : null;
        } catch (Exception e) {
            return null;
        }
    }

    private String paginaInicial() {
        String[] carpetas = {
                Environment.getExternalStorageDirectory().getPath(),
                "/mnt/extsd", "/storage/extsd", "/storage/sdcard1",
                "/mnt/sdcard2", "/mnt/external_sd", "/storage/external_SD"
        };
        for (String c : carpetas) {
            File f = new File(c + "/Tablet-Tini/index.html");
            if (f.exists() && f.canRead()) {
                return "file://" + f.getPath();
            }
        }
        return "file:///android_asset/index.html";
    }

    private void pantallaCompleta() {
        if (Build.VERSION.SDK_INT >= 19) {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) pantallaCompleta();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        // El botón Atrás de la tablet funciona dentro de la app y nunca la cierra.
        web.loadUrl("javascript:window.ttAtras&&window.ttAtras()");
    }

    /** Funciones que la app puede usar desde el modo maestro. */
    private class Puente {
        /** La página avisa que arrancó bien. */
        @JavascriptInterface
        public void listo() {
            listo = true;
        }

        /** De dónde viene la página: asset (la del APK), act (actualizada) o sd (de la memoria). */
        @JavascriptInterface
        public String origen() {
            return origen;
        }

        /** El texto de la página que se está usando, para compararla con la de internet. */
        @JavascriptInterface
        public String textoActual() {
            try {
                if ("act".equals(origen)) return leer(archivoActual());
                if ("sd".equals(origen)) return leer(new File(Uri.parse(paginaInicial()).getPath()));
                return leer(getAssets().open("index.html"));
            } catch (Exception e) {
                return "";
            }
        }

        /** Guarda la versión nueva; se usa la próxima vez que se cargue la página. */
        @JavascriptInterface
        public boolean guardarPagina(String html) {
            if (html == null || html.length() < 50000 || html.indexOf("</html>") < 0) return false;
            try {
                File tmp = new File(getFilesDir(), "nueva.tmp");
                FileOutputStream o = new FileOutputStream(tmp);
                o.write(html.getBytes("UTF-8"));
                o.close();
                return tmp.renameTo(archivoActual());
            } catch (Exception e) {
                return false;
            }
        }

        /** Vuelve a cargar la página (para estrenar la versión nueva). */
        @JavascriptInterface
        public void recargar() {
            runOnUiThread(new Runnable() {
                public void run() {
                    cargar();
                }
            });
        }

        @JavascriptInterface
        public void ajustes() {
            abrir(new Intent(Settings.ACTION_SETTINGS));
        }

        @JavascriptInterface
        public void navegador() {
            abrir(new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com.mx")));
        }

        @JavascriptInterface
        public void quitarInicio() {
            abrir(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.fromParts("package", getPackageName(), null)));
        }

        @JavascriptInterface
        public String version() {
            try {
                return "v" + getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "v1";
            }
        }

        private void abrir(Intent i) {
            try {
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception e) {
                // Si la tablet no tiene esa pantalla, no pasa nada.
            }
        }
    }
}
