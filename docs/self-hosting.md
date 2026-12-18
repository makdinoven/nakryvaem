# Самостоятельный хостинг

«Накрываем!» — это один процесс Node.js, который отдаёт страницу и хранит голоса в `votes.json`. Ему нужны примерно 30 МБ памяти и Node.js 18+ (или Docker).

- [Docker](#docker)
- [Docker Compose](#docker-compose)
- [Node.js напрямую](#nodejs-напрямую)
- [Windows](#windows)
- [macOS](#macos)
- [Linux: systemd](#linux-systemd)
- [Обратный прокси: Caddy или nginx](#обратный-прокси-caddy-или-nginx)
- [Cloudflare Tunnel](#cloudflare-tunnel)
- [Render](#render)
- [Локальная сеть](#локальная-сеть)
- [Резервные копии и обновление](#резервные-копии-и-обновление)

## Docker

Готовый образ публикуется в GitHub Container Registry для `linux/amd64` и `linux/arm64` (подходит для Raspberry Pi 4/5):

```bash
docker run -d --name nakryvaem --restart unless-stopped \
  -p 8787:8787 \
  -v nakryvaem-data:/data \
  -e ADMIN_TOKEN=придумайте-длинный-токен \
  ghcr.io/makdinoven/nakryvaem:latest
```

- Голоса хранятся в томе `nakryvaem-data` (`/data/votes.json` внутри контейнера).
- Чтобы подключить своё меню, смонтируйте папку с `menu.js` и `img/`: `-v ./my-config:/app/config:ro`. Подробнее в [menu.md](menu.md).
- Чтобы собрать образ самому, выполните `docker build -t nakryvaem .`.

## Docker Compose

В репозитории есть [`compose.yaml`](../compose.yaml):

```bash
cp .env.example .env     # по желанию: порт, ADMIN_TOKEN и т. д.
docker compose up -d
docker compose logs -f
```

Чтобы использовать своё меню, раскомментируйте строку с `./my-config` в `compose.yaml`.

## Node.js напрямую

```bash
git clone https://github.com/makdinoven/nakryvaem
cd nakryvaem
npm start                          # http://127.0.0.1:8787
PORT=3000 HOST=0.0.0.0 npm start   # другой порт, доступ из сети
```

Устанавливать зависимости через `npm install` не нужно, их нет.

## Windows

1. Установите Node.js LTS с https://nodejs.org.
2. Скачайте репозиторий (Code → Download ZIP) и распакуйте его, например, в `C:\nakryvaem`.
3. Дважды щёлкните `deploy\windows\run-server.cmd`. Сервер запустится и будет перезапускаться при сбоях, лог пишется в `data\server.log`.
4. Автозапуск при входе в Windows (без окна консоли):

   ```powershell
   powershell -ExecutionPolicy Bypass -File deploy\windows\install-autostart.ps1
   # убрать автозапуск:
   powershell -ExecutionPolicy Bypass -File deploy\windows\install-autostart.ps1 -Remove
   ```

Чтобы гости зашли из интернета, проще всего поставить [Cloudflare Tunnel](#cloudflare-tunnel): белый IP и проброс портов на роутере не понадобятся.

## macOS

Подходит любой Mac на Apple Silicon или Intel с macOS 12 и новее.

1. Установите Node.js LTS с https://nodejs.org или через Homebrew: `brew install node`.
2. Скачайте проект и положите его **в домашнюю папку**, а не в «Загрузки» или «Документы»:

   ```bash
   git clone https://github.com/makdinoven/nakryvaem ~/nakryvaem
   ```

   Без git: Code → Download ZIP, распакуйте и перенесите папку в `~/nakryvaem`.

### Запуск двойным щелчком

Откройте в Finder `deploy/macos/run-server.command`. Запустится Терминал, а сайт откроется в браузере. Пока окно открыто, сервер работает.

> При первом запуске macOS может написать, что не может проверить разработчика. Щёлкните по файлу правой кнопкой → «Открыть» → «Открыть». Если файл скачан в ZIP и не запускается, снимите карантин и права выполнения командой
> `xattr -dr com.apple.quarantine ~/nakryvaem && chmod +x ~/nakryvaem/deploy/macos/*.command ~/nakryvaem/deploy/macos/*.sh`.

### Фоновая служба с автозапуском

```bash
~/nakryvaem/deploy/macos/install-autostart.sh
```

Скрипт создаёт службу launchd (`~/Library/LaunchAgents/com.nakryvaem.server.plist`). Она запускается при входе в систему и перезапускается при сбое. Лог пишется в `data/server.log`.

| Параметр | Что делает |
|---|---|
| `--lan` | открывает доступ гостям из той же Wi-Fi сети; скрипт покажет ссылку вида `http://192.168.1.10:8787` |
| `--keep-awake` | не даёт Mac засыпать, пока работает сервер (через `caffeinate`) |
| `--port 3000` | меняет порт |
| `--admin-token <токен>` | включает админ-API |
| `--trust-proxy` | нужен, если сайт открыт через Cloudflare Tunnel или прокси |
| `--status` | показывает, запущена ли служба |
| `--remove` | останавливает и удаляет службу; голоса остаются |

Чтобы поменять параметры, просто запустите скрипт ещё раз с новыми.

Особенности macOS:

- **Папка проекта.** Фоновые службы не имеют доступа к «Рабочему столу», «Документам», «Загрузкам» и iCloud Drive, поэтому скрипт откажется ставиться оттуда.
- **Сон.** Пока Mac спит, сайт недоступен. `--keep-awake` защищает от сна по бездействию. Ноутбук с закрытой крышкой на батарее всё равно уснёт, поэтому для праздничного вечера держите его на зарядке. Вместо флага можно включить в «Системных настройках» → «Аккумулятор» → «Параметры» пункт «Предотвращать автоматический переход в режим сна…».
- **Брандмауэр.** С `--lan` macOS может спросить, разрешить ли node входящие подключения. Нажмите «Разрешить».
- **Менеджеры версий Node.** Если node установлен через nvm, fnm или Volta, служба запомнит путь к конкретной версии. После её удаления просто запустите скрипт ещё раз.

### Доступ из интернета

Проще всего через Cloudflare Tunnel:

```bash
brew install cloudflared
```

Дальше действуйте по [инструкции ниже](#cloudflare-tunnel). Чтобы туннель запускался сам, выполните `sudo cloudflared service install`, а сервер установите с параметром `--trust-proxy`.

Можно и через Docker Desktop: образ собран для Apple Silicon и Intel, команды такие же, как в разделе [Docker](#docker).

## Linux: systemd

```bash
sudo useradd --system --home /opt/nakryvaem --shell /usr/sbin/nologin nakryvaem
sudo git clone https://github.com/makdinoven/nakryvaem /opt/nakryvaem
sudo mkdir -p /var/lib/nakryvaem && sudo chown nakryvaem: /var/lib/nakryvaem
sudo cp /opt/nakryvaem/deploy/systemd/nakryvaem.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now nakryvaem
journalctl -u nakryvaem -f
```

Юнит [`nakryvaem.service`](../deploy/systemd/nakryvaem.service) запускает сервер в песочнице с правом записи только в `/var/lib/nakryvaem`. `ADMIN_TOKEN` задаётся в нём же или через `sudo systemctl edit nakryvaem`.

## Обратный прокси: Caddy или nginx

Сервер слушает `127.0.0.1:8787`, а прокси отдаёт его по HTTPS на вашем домене. Если сервер стоит за прокси, задайте `TRUST_PROXY=true`, чтобы лимит запросов считался по настоящим IP гостей.

**Caddy** сам получает сертификат. Конфиг лежит в [`deploy/caddy/Caddyfile`](../deploy/caddy/Caddyfile):

```
stol.example.com {
	reverse_proxy 127.0.0.1:8787
}
```

**nginx:** конфиг [`deploy/nginx/nakryvaem.conf`](../deploy/nginx/nakryvaem.conf), сертификат получается через `sudo certbot --nginx -d stol.example.com`.

## Cloudflare Tunnel

Сайт с вашего ПК или Raspberry Pi станет доступен по HTTPS на домене, подключённом к Cloudflare. Белый IP и открытые порты не нужны.

```bash
cloudflared tunnel login
cloudflared tunnel create nakryvaem
cloudflared tunnel route dns nakryvaem stol.example.com
```

Положите [`deploy/cloudflared/config.example.yml`](../deploy/cloudflared/config.example.yml) в `~/.cloudflared/config.yml`, подставьте id туннеля и домен, затем выполните:

```bash
cloudflared tunnel run nakryvaem      # проверить
cloudflared service install           # запускать как службу
```

Без своего домена можно получить временный адрес вида `*.trycloudflare.com` командой `cloudflared tunnel --url http://localhost:8787`. Адрес меняется при каждом запуске.

Не забудьте `TRUST_PROXY=true`.

## Render

В корне лежит [`render.yaml`](../render.yaml). На Render выберите New → Blueprint и укажите свой форк репозитория. Сервис соберётся из Dockerfile, получит диск для голосов и случайный `ADMIN_TOKEN` (посмотреть его можно в Environment).

> Бесплатные инстансы Render не дают постоянного диска: без него голоса пропадут при перезапуске. Для этого и нужен тариф с диском.

Подойдёт и любая другая платформа, которая запускает Docker-образ и даёт постоянный том, смонтированный в `/data` (Fly.io, Railway, Coolify, CapRover, Unraid, Synology Container Manager). Порт контейнера `8787`, проверка здоровья `GET /api/health`.

## Локальная сеть

Если все гости в одном Wi-Fi:

```bash
HOST=0.0.0.0 npm start
```

Узнайте IP компьютера (`ipconfig` в Windows, `ipconfig getifaddr en0` на Mac, `ip a` в Linux) и разошлите ссылку вида `http://192.168.1.10:8787`. В Windows при первом запуске брандмауэр спросит разрешение для Node.js: разрешите доступ в частных сетях.

## Резервные копии и обновление

- Все голоса хранятся в одном файле `votes.json` (`DATA_DIR`). Чтобы сделать бэкап, просто скопируйте его.
- Сервер держит голоса в памяти и перезаписывает файл при каждом голосе. **Правьте `votes.json` вручную только при остановленном сервере.**
- `POST /api/admin/reset` перед очисткой сохраняет копию `votes.backup-<время>.json`.
- Обновление:
  - **git:** `git pull`, затем перезапуск сервера;
  - **Docker:** `docker compose pull && docker compose up -d`.

  Голоса и ваше меню в смонтированной папке при обновлении сохраняются.
