#!/bin/bash
# «Накрываем!» на Mac: двойной щелчок по этому файлу запускает сервер в окне Терминала.
# Закройте окно или нажмите Ctrl+C, чтобы остановить. Для работы в фоне и автозапуска:
#   deploy/macos/install-autostart.sh
cd "$(dirname "$0")/../.." || exit 1

# Node из Homebrew или официального установщика может не попасть в PATH окна Терминала
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Не найден Node.js. Установите его с https://nodejs.org (LTS) или командой: brew install node"
  read -r -p "Нажмите Enter, чтобы закрыть окно…" _
  exit 1
fi

PORT="${PORT:-8787}"
export PORT
echo "Накрываем! запускается: http://localhost:$PORT"
echo "Остановить: Ctrl+C или закрыть это окно."
echo
( sleep 1.5; open "http://localhost:$PORT" ) &
exec node server.js
