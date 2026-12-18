# Автозапуск «Накрываем!» при входе в Windows (без окна консоли).
# Запуск: powershell -ExecutionPolicy Bypass -File deploy\windows\install-autostart.ps1
# Удаление: powershell -ExecutionPolicy Bypass -File deploy\windows\install-autostart.ps1 -Remove
param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$startup = [Environment]::GetFolderPath('Startup')
$vbs = Join-Path $startup 'new-year-table-server.vbs'
if ($Remove) {
  if (Test-Path $vbs) { Remove-Item $vbs; Write-Host "Автозапуск удалён: $vbs" } else { Write-Host 'Автозапуск не был настроен' }
  return
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Не найден Node.js. Установите его: https://nodejs.org (версия 18 или новее)' }
$cmd = (Resolve-Path (Join-Path $PSScriptRoot 'run-server.cmd')).Path
"CreateObject(""Wscript.Shell"").Run """"""$cmd"""""", 0, False" | Set-Content -Encoding ASCII $vbs
Start-Process wscript.exe -ArgumentList "`"$vbs`""
Write-Host "Готово: сервер запущен и будет стартовать при входе в Windows."
Write-Host "Откройте http://localhost:8787"
