"""Compara los libros de la CONALITEG con la huella con la que se hizo libros-indice.js (tamaño del archivo).
Solo pide los datos del archivo, no lo descarga. Al corregir el índice: poner la huella nueva y quitar la clave de «cambiados»."""
import json, pathlib, sys, time, urllib.request
F = pathlib.Path(__file__).with_name("libros-estado.json"); E = json.loads(F.read_text("utf-8"))
nuevos, fallas = {}, []
for c, h in E["huellas"].items():
    for n in range(3):
        try:
            q = urllib.request.Request(f"https://libros.conaliteg.gob.mx/pdf-reader/assets/primaria/{E['ciclo']}/{c}.pdf", method="HEAD", headers={"User-Agent": "Mozilla/5.0 (Tlamatini Aula; revision semanal)"})
            with urllib.request.urlopen(q, timeout=40) as r:
                t = int(r.headers.get("Content-Length") or 0); tipo = r.headers.get("Content-Type", "")
            if not t or "html" in tipo: raise ValueError("sin tamaño")
            if t != h: nuevos[c] = t
            break
        except Exception as e:
            if n == 2: fallas.append(f"{c}: {e}")
            time.sleep(3 * (n + 1))
    time.sleep(.5)
print(f"::notice title=Libros de texto::revisados {len(E['huellas']) - len(fallas)} de {len(E['huellas'])}, cambiaron {sorted(nuevos) or 'ninguno'}")
if fallas: print("::warning title=No se pudieron revisar::" + "; ".join(fallas)[:900])
por = [c for c in nuevos if c not in E["cambiados"]]
if por:
    E["cambiados"] = sorted(set(E["cambiados"]) | set(por)); F.write_text(json.dumps(E, ensure_ascii=False, indent=1) + "\n", "utf-8")
    pathlib.Path("/tmp/aviso.md").write_text("La CONALITEG cambió estos libros: **" + ", ".join(por) + "**.\n\nMtro. Carlos: pídale a Claude «actualiza el índice de los libros de texto». Mientras tanto, Tlamatini Aula avisa a los docentes que confirmen la página en esos libros.\n", "utf-8")
if len(fallas) > 15: sys.exit(1)
