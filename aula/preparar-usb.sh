#!/usr/bin/env bash
# =====================================================================
#  Compu-Tini · Zona Escolar 050 · Preparar la USB para instalar SIN INTERNET
#
#  Se corre UNA vez, en una computadora con Linux Mint de 64 bits y CON internet
#  (de preferencia el mismo Linux Mint que se va a instalar en las escuelas).
#  Guarda en la USB todo lo necesario: programas, pantalla del alumno, juegos, Retos,
#  Wikipedia y enciclopedia sin internet (Kiwix) y Kolibri (Khan Academy y cuentos).
#
#  Uso (con la USB conectada; se recomienda de 64 GB y con formato exFAT):
#     wget carlosog23.github.io/Carlos-Ortega/aula/preparar-usb.sh
#     sudo bash preparar-usb.sh
#  Se puede volver a correr: solo baja lo que falte o lo que cambió.
#  Nota: esta computadora queda con Kolibri instalado (se usa para guardar sus contenidos en la USB).
# =====================================================================
set -uo pipefail
BASE="https://carlosog23.github.io/Carlos-Ortega/aula"
T=/dev/tty
az() { printf '\033[1;34m%s\033[0m\n' "$*"; }
ve() { printf '\033[1;32m%s\033[0m\n' "$*"; }
am() { printf '\033[1;33m%s\033[0m\n' "$*"; }
ro() { printf '\033[1;31m%s\033[0m\n' "$*"; }
paso() { echo; printf '\033[1;34m▶ %s\033[0m\n' "$*"; }

[ "$(id -u)" -eq 0 ] || { ro "Escríbelo con sudo:  sudo bash preparar-usb.sh"; exit 1; }
grep -qi linuxmint /etc/os-release || { ro "Esto se corre en una computadora con Linux Mint."; exit 1; }
[ "$(dpkg --print-architecture)" = amd64 ] || { ro "Esta computadora no es de 64 bits."; exit 1; }
wget -q --spider -T 10 -t 2 http://deb.debian.org/ || { ro "No hay internet. Conecta el cable de red y vuelve a intentarlo."; exit 1; }
. /etc/os-release

clear 2>/dev/null
az "=========================================================="
az "   Compu-Tini · Preparar la USB para instalar sin internet"
az "=========================================================="

# ---------- ¿cuál USB? ----------
mapfile -t USBS < <(findmnt -rn -o TARGET | grep -E '^/media/[^/]+/[^/]+$' | sed 's/\\x20/ /g')
if [ ${#USBS[@]} -eq 0 ]; then ro "No encuentro ninguna USB conectada. Conéctala, ábrela una vez y vuelve a intentarlo."; exit 1; fi
if [ ${#USBS[@]} -eq 1 ]; then USB="${USBS[0]}"
else
  echo "Encontré varias memorias:"; for i in "${!USBS[@]}"; do echo "  $((i+1))) ${USBS[$i]}"; done
  read -rp "¿Cuál uso? Escribe el número y Enter: " N <$T
  USB="${USBS[$((N-1))]:-}"; [ -n "$USB" ] || { ro "Opción no válida."; exit 1; }
fi
FS=$(findmnt -n -o FSTYPE --target "$USB")
LIBRE=$(df -BG --output=avail "$USB" | tail -1 | tr -dc 0-9)
echo "USB: $USB · formato $FS · ${LIBRE} GB libres"
if [ "$FS" = vfat ]; then
  ro "La USB tiene formato FAT32: no acepta archivos de más de 4 GB (la Wikipedia pesa más)."
  ro "Dale formato exFAT con la aplicación «Discos» y vuelve a correr esto."; exit 1
fi
[ "${LIBRE:-0}" -ge 30 ] || am "Hay poco espacio (${LIBRE} GB). Se recomiendan al menos 40 GB libres; si no cabe todo, se avisará."
read -rp "Se guardará Compu-Tini en esta USB (no se borra nada de lo que ya tiene). ¿Continuar? (s/n): " OK <$T
case "$OK" in s|S|si|SI|sí|Sí) ;; *) exit 0 ;; esac

CT="$USB/compu-tini"
mkdir -p "$CT/aula" "$CT/paquetes" "$CT/kiwix" "$CT/kolibri" "$CT/firefox"
LOG="$CT/preparar-usb.log"; exec > >(tee -a "$LOG") 2>&1
echo "===== $(date) · preparar-usb.sh · $PRETTY_NAME ====="
echo "$VERSION_CODENAME" > "$CT/version-mint.txt"

# ---------- 1. Compu-Tini (pantalla del alumno, juegos, Retos, ajedrez…) ----------
paso "1 de 5 · Compu-Tini (pantalla del alumno, juegos y Retos)"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
wget -q -O "$TMP/i.sh" "$BASE/i.sh?v=$(date +%s)" || { ro "No pude bajar la lista de archivos de Compu-Tini."; exit 1; }
mal=0
while read -r f; do
  mkdir -p "$CT/aula/$(dirname "$f")"
  wget -q --tries=3 -O "$CT/aula/$f" "$BASE/$f?v=$(date +%s)" || { am "  ! no se pudo bajar $f"; mal=1; }
done < <(grep -o "^bajar '[^']*'" "$TMP/i.sh" | sed "s/^bajar '//; s/'$//")
[ $mal = 0 ] && ve "Listo." || { ro "Faltaron archivos de Compu-Tini. Vuelve a correr esto."; exit 1; }
wget -q -O "$USB/instalar" "$BASE/instalar-usb?v=$(date +%s)" || { ro "No pude bajar el instalador de la USB."; exit 1; }

# ---------- 2. Programas (paquetes de Linux Mint) ----------
paso "2 de 5 · Programas (oficina, juegos, Firefox, Kolibri…). Puede tardar 30 a 60 minutos"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q >/dev/null
apt-get install -y -q apt-utils software-properties-common >/dev/null 2>&1
grep -rqs learningequality /etc/apt/sources.list.d/ || add-apt-repository -y ppa:learningequality/kolibri >/dev/null 2>&1
apt-get update -q >/dev/null
PROG=$(grep -v '^#' "$CT/aula/recursos/programas.txt" | tr '\n' ' ')
PROG="$PROG kolibri kiwix-tools software-properties-common"
# Solo los que existen en este Linux Mint
PROG=$(for p in $PROG; do apt-cache show "$p" >/dev/null 2>&1 && echo "$p"; done | tr '\n' ' ')
# Recomendados directos (los que apt instalaría con internet) y todas sus dependencias
REC=$(apt-cache depends $PROG 2>/dev/null | awk '$1=="Recommends:" && $2 !~ /^</ {print $2}' | sort -u | tr '\n' ' ')
LISTA=$(apt-cache depends --recurse --no-recommends --no-suggests --no-conflicts --no-breaks --no-replaces --no-enhances $PROG $REC 2>/dev/null \
  | grep -v '^ ' | grep -v '^<' | sort -u)
echo "  $(echo "$LISTA" | wc -l) paquetes en total"
DEB=/var/tmp/compu-tini-paquetes; mkdir -p "$DEB"; chown _apt "$DEB" 2>/dev/null || true
cd "$DEB" || exit 1
# Se baja de 40 en 40; si un grupo falla, uno por uno (algunos nombres son «virtuales» y no se bajan)
echo "$LISTA" | xargs -n 40 sh -c 'apt-get download -q "$@" >/dev/null 2>&1 || for p in "$@"; do apt-get download -q "$p" >/dev/null 2>&1; done' _
cd - >/dev/null
# Copia a la USB solo lo nuevo y quita versiones viejas
for f in "$DEB"/*.deb; do b=$(basename "$f"); [ -f "$CT/paquetes/$b" ] || cp "$f" "$CT/paquetes/" || { ro "No cupo en la USB."; exit 1; }; done
for f in "$CT/paquetes"/*.deb; do [ -f "$DEB/$(basename "$f")" ] || rm -f "$f"; done
( cd "$CT/paquetes" && apt-ftparchive packages . > Packages ) || { ro "No pude preparar la lista de programas."; exit 1; }
rm -rf "$DEB"
ve "Listo: $(ls "$CT/paquetes"/*.deb | wc -l) paquetes ($(du -sh "$CT/paquetes" | cut -f1))."

# ---------- 3. Extensiones de Firefox (sin publicidad y YouTube ligero) ----------
paso "3 de 5 · Extensiones de Firefox"
wget -q -O "$CT/firefox/ublock.xpi" https://addons.mozilla.org/firefox/downloads/latest/ublock-origin/latest.xpi && echo "  + uBlock Origin" || am "  ! no se pudo bajar uBlock Origin"
wget -q -O "$CT/firefox/h264ify.xpi" https://addons.mozilla.org/firefox/downloads/latest/h264ify/latest.xpi && echo "  + h264ify" || am "  ! no se pudo bajar h264ify"

# ---------- 4. Enciclopedia y Wikipedia sin internet (Kiwix) ----------
paso "4 de 5 · Wikipedia, enciclopedia para niños, diccionario y ciencias (Kiwix). Son varios GB"
[ -f "$CT/kiwix/kiwix-tools.tar.gz" ] || wget -q -O "$CT/kiwix/kiwix-tools.tar.gz" https://download.kiwix.org/release/kiwix-tools/kiwix-tools_linux-x86_64.tar.gz || am "  ! no se pudo bajar kiwix-serve (se usará el de los programas)"
zim() { # carpeta patrón descripción
  local f; f=$(wget -q -T 30 -t 2 -O - "https://download.kiwix.org/zim/$1/" | grep -o "$2_[0-9-]*\.zim" | sort -u | tail -1)
  [ -n "$f" ] || { am "  ! no encontré $3"; return; }
  [ -f "$CT/kiwix/$f" ] && { echo "  = $3 ya estaba"; return; }
  echo "  Bajando $3 ($f)…"
  if wget -q -c -T 60 -t 5 -O "$CT/kiwix/$f.parte" "https://download.kiwix.org/zim/$1/$f"; then
    mv "$CT/kiwix/$f.parte" "$CT/kiwix/$f"; echo "  + $3"
    for v in "$CT/kiwix/$2"_*.zim; do [ "$v" = "$CT/kiwix/$f" ] || rm -f "$v"; done
  else am "  ! se cortó la descarga de $3 (vuelve a correr esto y sigue donde se quedó)"; fi; }
zim vikidia vikidia_es_all "Vikidia, enciclopedia para niños"
zim phet phet_es_all "simulaciones de ciencias y matemáticas (PhET)"
zim wiktionary wiktionary_es_all_nopic "diccionario (Wikcionario)"
zim wikibooks wikibooks_es_all_nopic "libros de texto libres (Wikilibros)"
zim wikipedia wikipedia_es_all_mini "Wikipedia en español (resumida)"

# ---------- 5. Kolibri (Khan Academy, cuentos, matemáticas y ciencias) ----------
paso "5 de 5 · Kolibri: cuentos, matemáticas con juegos y ciencias"
dpkg -s kolibri >/dev/null 2>&1 || apt-get install -y -q kolibri >/dev/null 2>&1 || am "  ! no se pudo instalar Kolibri en esta computadora"
if dpkg -s kolibri >/dev/null 2>&1; then
  systemctl enable --now kolibri >/dev/null 2>&1; sleep 10
  install -m 755 "$CT/aula/recursos/aula-kolibri" /usr/local/bin/aula-kolibri
  echo "  Bajando los canales a esta computadora…"; /usr/local/bin/aula-kolibri | sed 's/^/  /'
  echo "  Guardándolos en la USB…"; rm -rf "$CT/kolibri"; /usr/local/bin/aula-kolibri --exportar "$CT/kolibri" | sed 's/^/  /'
fi

# ---------- instrucciones en la USB ----------
cat > "$USB/LEEME - Compu-Tini.txt" <<'EOF'
Compu-Tini · Zona Escolar 050 · Instalación SIN internet

1. Instala Linux Mint XFCE (64 bits) en la computadora.
2. Conecta esta USB y ábrela.
3. Clic derecho en un espacio vacío → «Abrir una terminal aquí».
4. Escribe:   sudo bash instalar
   (pide la clave de Linux; al escribirla no se ve nada, es normal)
5. Contesta las preguntas y espera a que diga «Listo» (20 a 40 minutos).
6. Reinicia la computadora.

No quites la USB mientras se instala.
EOF
sync
echo
ve "=============================================================="
ve "  USB lista ($(du -sh "$CT" | cut -f1)). Ya puedes instalar Compu-Tini sin internet."
ve "  En cada computadora: abre la USB → clic derecho → «Abrir una terminal aquí»"
ve "  y escribe:  sudo bash instalar"
ve "=============================================================="
