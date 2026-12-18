#!/usr/bin/env bash
# «Накрываем!» — установка на Linux одной командой (Debian/Ubuntu, Fedora/RHEL, Arch, openSUSE и др. с systemd).
#
#   curl -fsSL https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/linux/install.sh | sudo bash
#   curl -fsSL …/install.sh | sudo bash -s -- --domain stol.example.com     # + HTTPS через Caddy
#
# Параметры:
#   --domain DOMAIN      поставить Caddy и открыть сайт по https://DOMAIN (A-запись домена → этот сервер)
#   --email EMAIL        почта для Let's Encrypt (необязательно)
#   --lan                без домена: открыть порт в локальной сети (HOST=0.0.0.0)
#   --port PORT          порт приложения (по умолчанию 8787)
#   --storage json|sqlite  где хранить голоса (sqlite требует Node.js 22.5+, ставится автоматически)
#   --lang en            английский интерфейс и меню-пример
#   --admin-token TOKEN  свой токен админ-API (по умолчанию генерируется)
#   --version REF        тег или ветка (по умолчанию последний релиз)
#   --source DIR         ставить из локальной папки, а не скачивать с GitHub
#   --bundled-node       всегда ставить свой Node.js в /opt/new-year-table/node
#   --uninstall          удалить службу и программу (голоса и настройки остаются)
#   --purge              вместе с --uninstall: удалить и голоса, и настройки
#
# Повторный запуск обновляет программу; голоса (/var/lib/new-year-table) и настройки (/etc/new-year-table) сохраняются.
# Параметры, переданные явно при повторном запуске, перезаписывают прежние.

set -euo pipefail

main() {
  REPO="makdinoven/new-year-table"
  PREFIX="/opt/new-year-table"
  DATA="/var/lib/new-year-table"
  ETC="/etc/new-year-table"
  ENVF="$ETC/new-year-table.env"
  UNIT="/etc/systemd/system/new-year-table.service"
  SVC_USER="new-year-table"
  NODE_LINE="22"   # LTS-ветка для встроенного Node.js

  DOMAIN="" EMAIL="" LAN="" PORT="" STORAGE="" LANG_UI="" ADMIN="" REF="" SOURCE="" BUNDLED=0 ACTION=install PURGE=0
  while [ $# -gt 0 ]; do
    case "$1" in
      --domain) DOMAIN="${2:?}"; shift ;;
      --email) EMAIL="${2:?}"; shift ;;
      --lan) LAN=1 ;;
      --port) PORT="${2:?}"; shift ;;
      --storage) STORAGE="${2:?}"; shift ;;
      --lang) LANG_UI="${2:?}"; shift ;;
      --admin-token) ADMIN="${2:?}"; shift ;;
      --version) REF="${2:?}"; shift ;;
      --source) SOURCE="$(cd "${2:?}" && pwd)"; shift ;;
      --bundled-node) BUNDLED=1 ;;
      --uninstall) ACTION=uninstall ;;
      --purge) PURGE=1 ;;
      -h|--help) usage; exit 0 ;;
      *) die "неизвестный параметр: $1 (см. --help)" ;;
    esac
    shift
  done

  [ "$(id -u)" = 0 ] || die "нужны права root: запустите через sudo"
  command -v systemctl >/dev/null && [ -d /run/systemd/system ] || die "нужен systemd. Без него используйте Docker: https://github.com/$REPO#docker"
  case "$STORAGE" in ""|json|sqlite) ;; *) die "--storage: json или sqlite" ;; esac
  case "$PORT" in ""|*[!0-9]*) [ -z "$PORT" ] || die "--port: число" ;; esac

  if [ "$ACTION" = uninstall ]; then uninstall; return; fi

  detect_pm
  need curl curl
  need tar tar

  step "Пользователь и папки"
  id "$SVC_USER" >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell "$(command -v nologin || echo /bin/false)" "$SVC_USER"
  mkdir -p "$PREFIX" "$DATA" "$ETC"
  chown "$SVC_USER": "$DATA"

  load_env
  [ -n "$PORT" ] || PORT="${CUR_PORT:-8787}"
  [ -n "$STORAGE" ] || STORAGE="${CUR_STORAGE:-json}"

  install_app
  install_node
  write_env
  write_unit

  step "Запуск службы"
  systemctl daemon-reload
  systemctl enable new-year-table >/dev/null 2>&1
  systemctl restart new-year-table
  wait_health "http://127.0.0.1:$PORT/api/health" || { journalctl -u new-year-table -n 30 --no-pager >&2 || true; die "сервер не отвечает"; }

  if [ -n "$DOMAIN" ]; then install_caddy; fi
  open_firewall
  summary
}

usage() { sed -n '2,24p' "$0" 2>/dev/null | sed 's/^# \{0,1\}//' || echo "См. https://github.com/makdinoven/new-year-table/blob/main/docs/self-hosting.md"; }
say() { printf '%s\n' "$*"; }
step() { printf '\n\033[1;32m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33mВнимание:\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31mОшибка:\033[0m %s\n' "$*" >&2; exit 1; }

detect_pm() {
  PM=""
  for p in apt-get dnf yum pacman zypper apk; do command -v "$p" >/dev/null && { PM="$p"; break; }; done
}
pkg_install() {
  case "$PM" in
    apt-get) DEBIAN_FRONTEND=noninteractive apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$@" >/dev/null ;;
    dnf|yum) "$PM" install -y -q "$@" ;;
    pacman) pacman -Sy --noconfirm --needed "$@" >/dev/null ;;
    zypper) zypper --non-interactive install "$@" >/dev/null ;;
    *) return 1 ;;
  esac
}
need() { command -v "$1" >/dev/null || { step "Ставлю $2"; pkg_install "$2" || die "установите $2 вручную"; }; }

# прежние настройки из /etc/new-year-table/new-year-table.env
load_env() {
  CUR_PORT="" CUR_STORAGE="" CUR_TOKEN="" CUR_HOST="" CUR_MENU="" CUR_TRUST=""
  [ -f "$ENVF" ] || return 0
  CUR_PORT="$(sed -n 's/^PORT=//p' "$ENVF" | tail -n1)"
  CUR_STORAGE="$(sed -n 's/^STORAGE=//p' "$ENVF" | tail -n1)"
  CUR_TOKEN="$(sed -n 's/^ADMIN_TOKEN=//p' "$ENVF" | tail -n1)"
  CUR_HOST="$(sed -n 's/^HOST=//p' "$ENVF" | tail -n1)"
  CUR_MENU="$(sed -n 's/^MENU=//p' "$ENVF" | tail -n1)"
  CUR_TRUST="$(sed -n 's/^TRUST_PROXY=//p' "$ENVF" | tail -n1)"
}

install_app() {
  local tmp; tmp="$(mktemp -d)"
  if [ -n "$SOURCE" ]; then
    step "Копирую программу из $SOURCE"
    mkdir -p "$tmp/src"
    tar -C "$SOURCE" --exclude=./.git --exclude=./data --exclude=./node_modules -cf - . | tar -C "$tmp/src" -xf -
  else
    if [ -z "$REF" ]; then
      REF="$(curl -fsSL "https://api.github.com/repos/$REPO/releases/latest" 2>/dev/null | sed -n 's/.*"tag_name": *"\([^"]*\)".*/\1/p' | head -n1)"
      [ -n "$REF" ] || REF="main"
    fi
    step "Скачиваю «Накрываем!» ($REF)"
    curl -fsSL "https://codeload.github.com/$REPO/tar.gz/$REF" -o "$tmp/app.tgz" || die "не удалось скачать $REF"
    mkdir -p "$tmp/src" && tar -C "$tmp/src" --strip-components=1 -xzf "$tmp/app.tgz"
  fi
  [ -f "$tmp/src/server.js" ] || die "в архиве нет server.js"
  rm -rf "$PREFIX/app.old"
  [ -d "$PREFIX/app" ] && mv "$PREFIX/app" "$PREFIX/app.old"
  mv "$tmp/src" "$PREFIX/app"
  chown -R root: "$PREFIX/app" && chmod -R a+rX "$PREFIX/app"
  rm -rf "$tmp"
  APP_VERSION="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$PREFIX/app/package.json" | head -n1)"
}

node_ok() { # $1 = путь к node; минимальная версия зависит от хранилища
  local v; v="$("$1" -p 'process.versions.node' 2>/dev/null)" || return 1
  local maj="${v%%.*}" rest="${v#*.}"; local min="${rest%%.*}"
  if [ "$STORAGE" = sqlite ]; then [ "$maj" -gt 22 ] || { [ "$maj" = 22 ] && [ "$min" -ge 5 ]; }; else [ "$maj" -ge 18 ]; fi
}

install_node() {
  NODE=""
  if [ "$BUNDLED" = 0 ]; then
    local sys; sys="$(command -v node || true)"
    if [ -n "$sys" ] && node_ok "$sys"; then NODE="$sys"; step "Node.js: системный $("$NODE" -v)"; return; fi
  fi
  if [ -x "$PREFIX/node/bin/node" ] && node_ok "$PREFIX/node/bin/node"; then
    NODE="$PREFIX/node/bin/node"; step "Node.js: $("$NODE" -v) из $PREFIX/node"; return
  fi
  local arch
  case "$(uname -m)" in
    x86_64|amd64) arch=x64 ;;
    aarch64|arm64) arch=arm64 ;;
    armv7l|armv7*) arch=armv7l ;;
    *) die "Node.js для архитектуры $(uname -m) не поставляется; установите Node.js 18+ вручную" ;;
  esac
  step "Ставлю Node.js $NODE_LINE ($arch) в $PREFIX/node"
  local base="https://nodejs.org/dist/latest-v$NODE_LINE.x" tmp file
  tmp="$(mktemp -d)"
  curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
  file="$(grep -o "node-v[0-9.]*-linux-$arch\.tar\.gz" "$tmp/SHASUMS256.txt" | head -n1)"
  [ -n "$file" ] || die "не нашёл сборку Node.js для linux-$arch"
  curl -fsSL "$base/$file" -o "$tmp/$file"
  (cd "$tmp" && grep " $file\$" SHASUMS256.txt | sha256sum -c - >/dev/null) || die "контрольная сумма Node.js не совпала"
  rm -rf "$PREFIX/node" && mkdir -p "$PREFIX/node"
  tar -C "$PREFIX/node" --strip-components=1 -xzf "$tmp/$file"
  rm -rf "$tmp"
  NODE="$PREFIX/node/bin/node"
  node_ok "$NODE" || die "установленный Node.js не запускается"
}

write_env() {
  step "Настройки: $ENVF"
  local host token menu
  if [ -n "$DOMAIN" ]; then host=127.0.0.1; elif [ -n "$LAN" ]; then host=0.0.0.0; else host="${CUR_HOST:-127.0.0.1}"; fi
  token="${ADMIN:-${CUR_TOKEN:-}}"
  [ -n "$token" ] || token="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  ADMIN_TOKEN_OUT="$token"
  case "$LANG_UI" in
    "") menu="${CUR_MENU:-ru}" ;;
    ru|en) menu="$LANG_UI" ;;
    *) die "--lang: ru или en" ;;
  esac
  HOST_OUT="$host"
  umask 027
  cat > "$ENVF" <<EOF
# «Накрываем!» — настройки. После правки: sudo systemctl restart new-year-table
HOST=$host
PORT=$PORT
DATA_DIR=$DATA
STORAGE=$STORAGE
ADMIN_TOKEN=$token
TRUST_PROXY=$([ -n "$DOMAIN" ] && echo true || echo "${CUR_TRUST:-false}")
# язык меню и интерфейса: ru или en
MENU=$menu
# Своё меню и фото, которые не затрутся при обновлении: скопируйте
#   sudo cp -r $PREFIX/app/config $ETC/config
# и раскомментируйте строку ниже (MENU при этом оставьте ru)
$([ -f "$ETC/config/menu.js" ] && echo "CONFIG_DIR=$ETC/config" || echo "# CONFIG_DIR=$ETC/config")
EOF
  umask 022
  chown root:"$SVC_USER" "$ENVF"
}

write_unit() {
  cat > "$UNIT" <<EOF
[Unit]
Description=New Year Table — голосование за праздничное меню
Documentation=https://github.com/$REPO
After=network.target

[Service]
Type=simple
User=$SVC_USER
WorkingDirectory=$PREFIX/app
EnvironmentFile=$ENVF
ExecStart=$NODE $PREFIX/app/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
EOF
}

wait_health() {
  for _ in $(seq 1 30); do curl -fs "$1" >/dev/null 2>&1 && return 0; sleep 1; done
  return 1
}

install_caddy() {
  if ! command -v caddy >/dev/null; then
    step "Ставлю Caddy"
    case "$PM" in
      apt-get)
        pkg_install debian-keyring debian-archive-keyring apt-transport-https gnupg
        curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
        curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt -o /etc/apt/sources.list.d/caddy-stable.list
        chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
        pkg_install caddy ;;
      dnf)
        pkg_install caddy 2>/dev/null || { dnf install -y -q 'dnf-command(copr)' && dnf copr enable -y @caddy/caddy && pkg_install caddy; } ;;
      pacman|zypper) pkg_install caddy ;;
      *) die "не знаю, как поставить Caddy через «$PM». Поставьте его сами (https://caddyserver.com/docs/install) и запустите скрипт снова" ;;
    esac
  fi
  step "Caddy: https://$DOMAIN → 127.0.0.1:$PORT"
  mkdir -p /etc/caddy
  [ -f /etc/caddy/Caddyfile ] || printf '# Caddyfile\n' > /etc/caddy/Caddyfile
  {
    echo "# «Накрываем!» — создано deploy/linux/install.sh"
    [ -n "$EMAIL" ] && printf '{\n\temail %s\n}\n' "$EMAIL"
    printf '%s {\n\tencode zstd gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$PORT"
  } > /etc/caddy/new-year-table.caddy
  grep -q '^import new-year-table.caddy' /etc/caddy/Caddyfile || printf '\nimport new-year-table.caddy\n' >> /etc/caddy/Caddyfile
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 || {
    caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >&2 || true
    die "конфиг Caddy не прошёл проверку (/etc/caddy/Caddyfile)"; }
  systemctl enable caddy >/dev/null 2>&1 || true
  systemctl reload caddy 2>/dev/null || systemctl restart caddy
}

open_firewall() {
  local ports=()
  if [ -n "$DOMAIN" ]; then ports=(80 443); elif [ "$HOST_OUT" = 0.0.0.0 ]; then ports=("$PORT"); else return 0; fi
  if command -v ufw >/dev/null && ufw status 2>/dev/null | grep -q '^Status: active'; then
    for p in "${ports[@]}"; do ufw allow "$p/tcp" >/dev/null; done; step "ufw: открыты порты ${ports[*]}"
  elif command -v firewall-cmd >/dev/null && firewall-cmd --state >/dev/null 2>&1; then
    for p in "${ports[@]}"; do firewall-cmd --quiet --permanent --add-port="$p/tcp"; done
    firewall-cmd --quiet --reload; step "firewalld: открыты порты ${ports[*]}"
  fi
}

summary() {
  local url ip
  if [ -n "$DOMAIN" ]; then url="https://$DOMAIN"
  elif [ "$HOST_OUT" = 0.0.0.0 ]; then ip="$(hostname -I 2>/dev/null | awk '{print $1}')"; url="http://${ip:-<IP-сервера>}:$PORT"
  else url="http://127.0.0.1:$PORT (только с этого сервера; для доступа: --domain или --lan)"; fi
  cat <<EOF

$(printf '\033[1;32m')Готово!$(printf '\033[0m') «Накрываем!» ${APP_VERSION:+$APP_VERSION }работает.

  Адрес:        $url
  Админ-токен:  $ADMIN_TOKEN_OUT
  Голоса:       $DATA ($STORAGE)
  Настройки:    $ENVF
  Node.js:      $("$NODE" -v) ($NODE)

  Логи:         journalctl -u new-year-table -f
  Перезапуск:   sudo systemctl restart new-year-table
  Обновить:     запустите эту же команду установки ещё раз
  Удалить:      curl -fsSL https://raw.githubusercontent.com/$REPO/main/deploy/linux/install.sh | sudo bash -s -- --uninstall
EOF
}

uninstall() {
  step "Удаляю «Накрываем!»"
  systemctl disable --now new-year-table >/dev/null 2>&1 || true
  rm -f "$UNIT"; systemctl daemon-reload
  rm -rf "$PREFIX"
  if [ -f /etc/caddy/new-year-table.caddy ]; then
    rm -f /etc/caddy/new-year-table.caddy
    sed -i '/^import new-year-table.caddy$/d' /etc/caddy/Caddyfile 2>/dev/null || true
    systemctl reload caddy >/dev/null 2>&1 || true
    say "Сайт убран из Caddy (сам Caddy остался)."
  fi
  if [ "$PURGE" = 1 ]; then
    rm -rf "$DATA" "$ETC"; userdel "$SVC_USER" >/dev/null 2>&1 || true
    say "Удалены и голоса, и настройки."
  else
    say "Голоса остались в $DATA, настройки — в $ETC (удалить всё: --uninstall --purge)."
  fi
}

main "$@"
