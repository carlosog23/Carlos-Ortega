# Tequio: renueva el permiso con el que GitHub publica el servidor (Windows). Se usa una sola vez.
# No instala nada: baja Node (oficial, verificado) a una carpeta temporal y la borra al final. La llave nunca se muestra ni se envia.
& {
  $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $tmp = Join-Path $env:TEMP 'tequio-permiso'; $key = Join-Path $env:USERPROFILE '.clasprc.json'
  try {
    Write-Host ''; Write-Host '== 1 de 3. Preparando (1 o 2 minutos) ==' -ForegroundColor Cyan
    if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
    New-Item -ItemType Directory $tmp | Out-Null
    $base = 'https://nodejs.org/dist/latest-v22.x/'
    $sums = Join-Path $tmp 'sums.txt'; Invoke-WebRequest ($base + 'SHASUMS256.txt') -OutFile $sums -UseBasicParsing
    $line = Get-Content $sums | Where-Object { $_ -match 'win-x64\.zip$' } | Select-Object -First 1
    $hash, $zipName = $line -split '\s+'
    $zip = Join-Path $tmp $zipName; Invoke-WebRequest ($base + $zipName) -OutFile $zip -UseBasicParsing
    if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $hash) { throw 'La descarga no coincide con la oficial.' }
    Expand-Archive $zip $tmp -Force
    $node = Join-Path $tmp ($zipName -replace '\.zip$', '')
    $env:Path = $node + ';' + $env:Path
    if (Test-Path $key) { Remove-Item $key -Force }
    Write-Host '== 2 de 3. Se abrira Google: elija su cuenta personal (la nueva duena de Tequio) y toque Permitir ==' -ForegroundColor Cyan
    & (Join-Path $node 'npx.cmd') -y '@google/clasp@2.4.2' login
    if (-not (Test-Path $key)) { throw 'No se genero la llave.' }
    Set-Clipboard -Value (Get-Content $key -Raw).Trim()
    Write-Host '== 3 de 3. LISTO: la llave quedo COPIADA ==' -ForegroundColor Green
    Write-Host 'En GitHub: lapiz de CLASPRC_JSON, pegue con Ctrl+V y toque Update secret.'
    Start-Process 'https://github.com/carlosog23/Carlos-Ortega/settings/secrets/actions'
    Read-Host 'Cuando ya la haya guardado en GitHub, presione Enter aqui para borrarla de esta computadora' | Out-Null
    Set-Clipboard -Value ' '
    Write-Host 'Terminado. Ya puede cerrar esta ventana.' -ForegroundColor Green
  } catch { Write-Host ('No se pudo: ' + $_.Exception.Message) -ForegroundColor Red; Write-Host 'Mande una captura de esta ventana (no muestra la llave).' }
  finally { if (Test-Path $key) { Remove-Item $key -Force -ErrorAction SilentlyContinue }; if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue } }
}
