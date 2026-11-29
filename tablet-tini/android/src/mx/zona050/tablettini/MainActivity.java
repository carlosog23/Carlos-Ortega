package mx.zona050.tablettini;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.InputStreamReader;
import java.util.HashSet;
import java.util.List;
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

    /** Manda un mensaje a la página (en el hilo de la pantalla). */
    private void aPagina(final String funcion, final String json) {
        runOnUiThread(new Runnable() {
            public void run() {
                web.evaluateJavascript("window." + funcion + "&&window." + funcion + "(" + json + ")", null);
            }
        });
    }

    /** Ejecuta comandos como superusuario (la tablet trae SuperSU). Devuelve la salida. */
    private String comoRoot(String comandos, String avisar) {
        StringBuilder sb = new StringBuilder();
        try {
            Process p = Runtime.getRuntime().exec("su");
            DataOutputStream o = new DataOutputStream(p.getOutputStream());
            o.write((comandos + "\nexit\n").getBytes("UTF-8"));
            o.flush();
            BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()));
            String l;
            while ((l = r.readLine()) != null) {
                sb.append(l).append('\n');
                if (avisar != null) aPagina(avisar, JSONObject.quote(l));
            }
            p.waitFor();
        } catch (Exception e) {
            sb.append("ERROR ").append(e.getMessage());
        }
        return sb.toString();
    }

    /** Funciones que la app puede usar desde el modo maestro. */
    private class Puente {
        /** Lista de apps que se pueden abrir: [{p, n, sys, upd}]. */
        @JavascriptInterface
        public String apps() {
            JSONArray a = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                Intent i = new Intent(Intent.ACTION_MAIN);
                i.addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> L = pm.queryIntentActivities(i, 0);
                HashSet<String> vistos = new HashSet<String>();
                for (ResolveInfo r : L) {
                    String p = r.activityInfo.packageName;
                    if (!vistos.add(p)) continue;
                    ApplicationInfo ai = r.activityInfo.applicationInfo;
                    JSONObject o = new JSONObject();
                    o.put("p", p);
                    o.put("n", String.valueOf(r.loadLabel(pm)));
                    o.put("sys", (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0);
                    o.put("upd", (ai.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0);
                    a.put(o);
                }
            } catch (Exception e) {
                // lista vacía
            }
            return a.toString();
        }

        /** Datos de una app aunque no tenga ícono (servicios de Google): {sys, upd, on} o "". */
        @JavascriptInterface
        public String info(String p) {
            try {
                ApplicationInfo ai = getPackageManager().getApplicationInfo(p, 0);
                JSONObject o = new JSONObject();
                o.put("sys", (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0);
                o.put("upd", (ai.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0);
                o.put("on", ai.enabled);
                return o.toString();
            } catch (Exception e) {
                return "";
            }
        }

        /** Ícono de una app como imagen (data:image/png;base64,...). */
        @JavascriptInterface
        public String icono(String p) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(p);
                Bitmap b;
                if (d instanceof BitmapDrawable) {
                    b = Bitmap.createScaledBitmap(((BitmapDrawable) d).getBitmap(), 96, 96, true);
                } else {
                    b = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
                    Canvas c = new Canvas(b);
                    d.setBounds(0, 0, 96, 96);
                    d.draw(c);
                }
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.PNG, 100, out);
                return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) {
                return "";
            }
        }

        /** Abre otra app (por ejemplo, un libro de la SEP o la cámara). */
        @JavascriptInterface
        public boolean abrir(String p) {
            try {
                Intent i = getPackageManager().getLaunchIntentForPackage(p);
                if (i == null) return false;
                startActivity(i);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Revisa si hay superusuario; responde en window.ttRoot(true/false). */
        @JavascriptInterface
        public void revisarRoot() {
            new Thread(new Runnable() {
                public void run() {
                    aPagina("ttRoot", comoRoot("id", null).indexOf("uid=0") >= 0 ? "true" : "false");
                }
            }).start();
        }

        /**
         * Limpia la tablet. plan = [{p, a}] con a: "u" desinstalar, "d" desactivar,
         * "r" quitar actualizaciones y desactivar. certs = copiar certificados nuevos.
         * Avisa cada línea en window.ttLimpia(texto) y al final window.ttLimpiaFin(resumen).
         */
        @JavascriptInterface
        public void limpiar(final String plan, final boolean certs) {
            new Thread(new Runnable() {
                public void run() {
                    StringBuilder c = new StringBuilder();
                    int agregados = 0;
                    SharedPreferences pr = getSharedPreferences("tt", MODE_PRIVATE);
                    HashSet<String> desact = new HashSet<String>(pr.getStringSet("desactivadas", new HashSet<String>()));
                    try {
                        JSONArray a = new JSONArray(plan);
                        for (int i = 0; i < a.length(); i++) {
                            JSONObject o = a.getJSONObject(i);
                            String p = o.getString("p").replaceAll("[^A-Za-z0-9._]", "");
                            String ac = o.getString("a");
                            c.append("echo '» ").append(p).append("'\n");
                            if ("u".equals(ac)) c.append("pm uninstall ").append(p).append('\n');
                            else {
                                if ("r".equals(ac)) c.append("pm uninstall ").append(p).append('\n');
                                c.append("pm disable ").append(p).append('\n');
                                desact.add(p);
                            }
                        }
                    } catch (Exception e) {
                        aPagina("ttLimpia", JSONObject.quote("Error en la lista: " + e.getMessage()));
                    }
                    if (certs) {
                        try {
                            File dir = new File(getFilesDir(), "cacerts");
                            dir.mkdirs();
                            String[] L = getAssets().list("cacerts");
                            StringBuilder cc = new StringBuilder();
                            for (String n : L) {
                                if (new File("/system/etc/security/cacerts/" + n).exists()) continue;
                                File f = new File(dir, n);
                                FileOutputStream fo = new FileOutputStream(f);
                                InputStream in = getAssets().open("cacerts/" + n);
                                byte[] b = new byte[8192];
                                int k;
                                while ((k = in.read(b)) > 0) fo.write(b, 0, k);
                                in.close();
                                fo.close();
                                cc.append("cat ").append(f.getPath()).append(" > /system/etc/security/cacerts/").append(n).append('\n');
                                cc.append("chmod 644 /system/etc/security/cacerts/").append(n).append('\n');
                                agregados++;
                            }
                            if (agregados > 0) {
                                c.append("echo '» certificados de seguridad: ").append(agregados).append(" nuevos'\n");
                                c.append("mount -o remount,rw /system\n").append(cc).append("mount -o remount,ro /system\n");
                            }
                        } catch (Exception e) {
                            aPagina("ttLimpia", JSONObject.quote("No se pudieron preparar los certificados: " + e.getMessage()));
                        }
                    }
                    comoRoot(c.toString(), "ttLimpia");
                    pr.edit().putStringSet("desactivadas", desact).commit();
                    aPagina("ttLimpiaFin", String.valueOf(agregados));
                }
            }).start();
        }

        /** Vuelve a activar todo lo que se desactivó. */
        @JavascriptInterface
        public void restaurar() {
            new Thread(new Runnable() {
                public void run() {
                    SharedPreferences pr = getSharedPreferences("tt", MODE_PRIVATE);
                    StringBuilder c = new StringBuilder();
                    for (String p : pr.getStringSet("desactivadas", new HashSet<String>())) {
                        c.append("echo '» ").append(p).append("'\npm enable ").append(p).append('\n');
                    }
                    comoRoot(c.toString(), "ttLimpia");
                    pr.edit().remove("desactivadas").commit();
                    aPagina("ttLimpiaFin", "-1");
                }
            }).start();
        }

        /** Busca un APK de Tablet-Tini en la memoria: {ruta, version, actual} o "". */
        @JavascriptInterface
        public String buscarApk() {
            String[] raices = {
                    Environment.getExternalStorageDirectory().getPath(),
                    "/mnt/extsd", "/storage/extsd", "/storage/sdcard1", "/mnt/sdcard2",
                    "/mnt/external_sd", "/storage/external_SD", "/mnt/usbhost1", "/storage/usbdisk"
            };
            String[] sub = {"", "/Download", "/Tablet-Tini", "/Descargas"};
            File mejor = null;
            int mejorVc = -1;
            String mejorVn = "";
            PackageManager pm = getPackageManager();
            for (String r : raices) {
                for (String sd : sub) {
                    File[] L = new File(r + sd).listFiles();
                    if (L == null) continue;
                    for (File f : L) {
                        String n = f.getName().toLowerCase();
                        if (!n.endsWith(".apk") || n.indexOf("tablet") < 0) continue;
                        try {
                            android.content.pm.PackageInfo pi = pm.getPackageArchiveInfo(f.getPath(), 0);
                            if (pi == null || !getPackageName().equals(pi.packageName)) continue;
                            if (pi.versionCode > mejorVc) {
                                mejor = f;
                                mejorVc = pi.versionCode;
                                mejorVn = pi.versionName;
                            }
                        } catch (Exception e) {
                            // archivo dañado: se ignora
                        }
                    }
                }
            }
            if (mejor == null) return "";
            try {
                android.content.pm.PackageInfo yo = pm.getPackageInfo(getPackageName(), 0);
                JSONObject o = new JSONObject();
                o.put("ruta", mejor.getPath());
                o.put("version", mejorVn);
                o.put("vc", mejorVc);
                o.put("actual", yo.versionName);
                o.put("vcActual", yo.versionCode);
                return o.toString();
            } catch (Exception e) {
                return "";
            }
        }

        /** Abre el instalador de Android con el APK indicado. */
        @JavascriptInterface
        public boolean instalarApk(String ruta) {
            try {
                File f = new File(ruta);
                if (!f.exists()) return false;
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(Uri.fromFile(f), "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Reinicia la tablet (con superusuario). */
        @JavascriptInterface
        public void reiniciar() {
            new Thread(new Runnable() {
                public void run() {
                    comoRoot("reboot", null);
                }
            }).start();
        }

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
