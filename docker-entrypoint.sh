#!/bin/sh
# Запуск в Docker. Если контейнер стартовал от root, сервер работает от PUID:PGID
# (по умолчанию 1000:1000, на Unraid обычно 99:100), а папка /data получает этого владельца,
# чтобы в неё можно было писать, даже если её создал хост (Unraid, CasaOS, NAS).
set -e
if [ "$(id -u)" = 0 ]; then
  PUID="${PUID:-1000}"
  PGID="${PGID:-1000}"
  mkdir -p "${DATA_DIR:-/data}"
  if [ "$(stat -c %u:%g "${DATA_DIR:-/data}")" != "$PUID:$PGID" ]; then
    chown -R "$PUID:$PGID" "${DATA_DIR:-/data}"
  fi
  exec su-exec "$PUID:$PGID" "$@"
fi
exec "$@"
