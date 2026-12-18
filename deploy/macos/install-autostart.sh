#!/bin/bash
# «Накрываем!» на macOS: фоновая служба launchd, которая стартует при входе в систему
# и перезапускается при сбое.
#
#   deploy/macos/install-autostart.sh              установить и запустить
#   deploy/macos/install-autostart.sh --lan        открыть доступ из локальной сети (HOST=0.0.0.0)
#   deploy/macos/install-autostart.sh --keep-awake не давать Mac засыпать, пока работает сервер
#   deploy/macos/install-autostart.sh --port 3000  другой порт
#   deploy/macos/install-autostart.sh --admin-token <токен>   включить админ-API
#   deploy/macos/install-autostart.sh --status     состояние службы
#   deploy/macos/install-autostart.sh --remove     остановить и удалить
#
# Работает со штатным bash 3.2 из macOS.
set -euo pipefail

LABEL="com.new-year-table.server"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
DOMAIN="gui/$(id -u)"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"

HOST_ADDR="127.0.0.1"
PORT_NUM="8787"
KEEP_AWAKE=0
FORCE=0
ADMIN=""
TRUST="false"
ACTION="install"

while [ $# -gt 0 ]; do
  case "$1" in
    --lan) HOST_ADDR="0.0.0.0" ;;
    --keep-awake) KEEP_AWAKE=1 ;;
    --port) PORT_NUM="${2:?укажите порт}"; shift ;;
    --admin-token) ADMIN="${2:?укажите токен}"; shift ;;
    --trust-proxy) TRUST="true" ;;
    --force) FORCE=1 ;;
    --remove|--uninstall) ACTION="remove" ;;
    --status) ACTION="status" ;;
    -h|--help) sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Неизвестный параметр: $1 (см. --help)" >&2; exit 2 ;;
  esac
  shift
done

[ "$(uname -s)" = "Darwin" ] || { echo "Этот скрипт для macOS. Для Linux есть deploy/systemd." >&2; exit 1; }

unload() {
  launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || launchctl unload "$PLIST" 2>/dev/null || true
}

if [ "$ACTION" = "remove" ]; then
  unload
  rm -f "$PLIST"
  echo "Служба $LABEL остановлена и удалена. Голоса остались в $ROOT/data."
  exit 0
fi

if [ "$ACTION" = "status" ]; then
  if launchctl print "$DOMAIN/$LABEL" >/dev/null 2>&1; then
    # только поля верхнего уровня (одна табуляция в начале строки)
    launchctl print "$DOMAIN/$LABEL" | grep -E "^$(printf '\t')(state|pid|last exit code) =" || true
  else
    echo "Служба не установлена."
  fi
  exit 0
fi

# --- проверки перед установкой ---

# Фоновые службы macOS не могут читать «Рабочий стол», «Документы» и «Загрузки»
# без полного доступа к диску: сервер упадёт с «Operation not permitted».
case "$ROOT/" in
  "$HOME/Desktop/"*|"$HOME/Documents/"*|"$HOME/Downloads/"*|"$HOME/Library/Mobile Documents/"*)
    if [ "$FORCE" != 1 ]; then
      cat >&2 <<EOF
Папка проекта лежит в $ROOT.
macOS не пускает фоновые службы в «Рабочий стол», «Документы», «Загрузки» и iCloud Drive.
Перенесите папку, например:

  mv "$ROOT" ~/new-year-table && ~/new-year-table/deploy/macos/install-autostart.sh

(Если вы дали node полный доступ к диску, добавьте --force.)
EOF
      exit 1
    fi ;;
esac

NODE="$(PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" command -v node || true)"
if [ -z "$NODE" ]; then
  echo "Не найден Node.js. Установите его с https://nodejs.org (LTS) или командой: brew install node" >&2
  exit 1
fi
NODE_MAJOR="$("$NODE" -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Нужен Node.js 18 или новее, найден $("$NODE" -v) ($NODE)." >&2
  exit 1
fi
case "$NODE" in
  *"/.nvm/"*|*"/.fnm/"*|*"/.volta/"*|*"/.asdf/"*)
    echo "Внимание: node из менеджера версий ($NODE). Если удалите эту версию, служба перестанет запускаться — тогда просто запустите скрипт ещё раз." ;;
esac

mkdir -p "$ROOT/data" "$HOME/Library/LaunchAgents"

xml() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g'; }

if [ "$KEEP_AWAKE" = 1 ]; then
  # caffeinate -i не даёт системе засыпать, пока жив процесс node
  PROGRAM="    <string>/usr/bin/caffeinate</string>
    <string>-i</string>
    <string>$(xml "$NODE")</string>"
else
  PROGRAM="    <string>$(xml "$NODE")</string>"
fi

ADMIN_XML=""
[ -n "$ADMIN" ] && ADMIN_XML="
    <key>ADMIN_TOKEN</key><string>$(xml "$ADMIN")</string>"

unload
umask 077   # в plist может лежать ADMIN_TOKEN
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
$PROGRAM
    <string>$(xml "$ROOT/server.js")</string>
  </array>
  <key>WorkingDirectory</key><string>$(xml "$ROOT")</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOST</key><string>$HOST_ADDR</string>
    <key>PORT</key><string>$PORT_NUM</string>
    <key>TRUST_PROXY</key><string>$TRUST</string>$ADMIN_XML
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>5</integer>
  <key>StandardOutPath</key><string>$(xml "$ROOT/data/server.log")</string>
  <key>StandardErrorPath</key><string>$(xml "$ROOT/data/server.log")</string>
</dict>
</plist>
EOF
umask 022
plutil -lint "$PLIST" >/dev/null

# bootout завершается асинхронно, поэтому несколько попыток
loaded=0
for _ in 1 2 3 4 5; do
  if launchctl bootstrap "$DOMAIN" "$PLIST" 2>/dev/null || launchctl load -w "$PLIST" 2>/dev/null; then loaded=1; break; fi
  sleep 1
done
[ "$loaded" = 1 ] || { echo "launchctl не смог загрузить $PLIST" >&2; exit 1; }

# ждём, пока сервер ответит
ok=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fs "http://127.0.0.1:$PORT_NUM/api/health" >/dev/null 2>&1; then ok=1; break; fi
  sleep 1
done
if [ "$ok" != 1 ]; then
  echo "Служба установлена, но сервер не отвечает. Последние строки лога ($ROOT/data/server.log):" >&2
  tail -n 15 "$ROOT/data/server.log" >&2 2>/dev/null || true
  exit 1
fi

echo "Готово: «Накрываем!» работает и будет запускаться при входе в систему."
echo "  Открыть:  http://localhost:$PORT_NUM"
if [ "$HOST_ADDR" = "0.0.0.0" ]; then
  IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
  [ -n "$IP" ] && echo "  Для гостей в той же Wi-Fi сети:  http://$IP:$PORT_NUM"
  echo "  Если macOS спросит, разрешить ли node входящие подключения, нажмите «Разрешить»."
fi
echo "  Лог:      $ROOT/data/server.log"
echo "  Удалить:  $0 --remove"
[ "$KEEP_AWAKE" = 1 ] || echo "  Совет: пока Mac спит, сайт недоступен. Добавьте --keep-awake, чтобы он не засыпал."
