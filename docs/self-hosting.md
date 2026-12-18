# Самостоятельный хостинг

«Накрываем!» — это один процесс Node.js, который отдаёт страницу и хранит голоса в `votes.json`. Ему нужны примерно 30 МБ памяти и Node.js 18+ (или Docker).

- [Linux одной командой](#linux-одной-командой)
- [Docker](#docker)
- [Docker Compose](#docker-compose)
- [Node.js напрямую](#nodejs-напрямую)
- [Windows](#windows)
- [macOS](#macos)
- [Linux: systemd вручную](#linux-systemd-вручную)
- [Unraid](#unraid)
- [CasaOS и ZimaOS](#casaos-и-zimaos)
- [Umbrel](#umbrel)
- [Обратный прокси: Caddy или nginx](#обратный-прокси-caddy-или-nginx)
- [Cloudflare Tunnel](#cloudflare-tunnel)
- [Render](#render)
- [Локальная сеть](#локальная-сеть)
- [Хранилище: JSON или SQLite](#хранилище-json-или-sqlite)
- [Язык интерфейса](#язык-интерфейса)
- [Резервные копии и обновление](#резервные-копии-и-обновление)

## Linux одной командой

Подходит для Debian, Ubuntu, Raspberry Pi OS, Fedora, RHEL/Rocky/Alma, Arch и openSUSE, то есть любого дистрибутива с systemd.

```bash
# сайт по https://ваш-домен (A-запись домена должна смотреть на этот сервер)
curl -fsSL https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/linux/install.sh | sudo bash -s -- --domain stol.example.com

# или только для домашней сети, без домена
curl -fsSL https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/linux/install.sh | sudo bash -s -- --lan
```

Скрипт [`deploy/linux/install.sh`](../deploy/linux/install.sh) делает следующее:

1. Скачивает последний релиз в `/opt/new-year-table/app`.
2. Если подходящего Node.js в системе нет, ставит официальную сборку Node.js 22 LTS в `/opt/new-year-table/node` и проверяет контрольную сумму. Системный Node при этом не трогается.
3. Создаёт пользователя `new-year-table` и службу systemd в песочнице. Голоса хранятся в `/var/lib/new-year-table`, настройки в `/etc/new-year-table/new-year-table.env`. Админ-токен генерируется автоматически.
4. С `--domain` ставит Caddy из официального репозитория и получает HTTPS-сертификат. Если Caddy уже стоит и обслуживает другие сайты, они не пострадают: сайт добавляется отдельным файлом `/etc/caddy/new-year-table.caddy`.
5. Открывает нужные порты в ufw или firewalld, если они включены.

| Параметр | Что делает |
|---|---|
| `--domain DOMAIN` | HTTPS через Caddy |
| `--email EMAIL` | почта для Let's Encrypt |
| `--lan` | доступ из локальной сети, `http://IP:8787` |
| `--port PORT` | порт приложения |
| `--storage sqlite` | хранить голоса в SQLite ([подробнее](#хранилище-json-или-sqlite)) |
| `--lang en` | английский интерфейс и меню |
| `--admin-token TOKEN` | свой админ-токен |
| `--version v1.2.0` | конкретный релиз или ветка |
| `--uninstall` | удалить программу; голоса и настройки останутся |
| `--uninstall --purge` | удалить всё |

Чтобы **обновиться**, запустите ту же команду ещё раз. Голоса, токен и прежние параметры сохранятся, а новые параметры перезапишут старые.

После установки скрипт выводит адрес и админ-токен. Логи смотрите командой `journalctl -u new-year-table -f`.

## Docker

Готовый образ публикуется в GitHub Container Registry для `linux/amd64` и `linux/arm64` (подходит для Raspberry Pi 4/5):

```bash
docker run -d --name new-year-table --restart unless-stopped \
  -p 8787:8787 \
  -v new-year-table-data:/data \
  -e ADMIN_TOKEN=придумайте-длинный-токен \
  ghcr.io/makdinoven/new-year-table:latest
```

- Голоса хранятся в томе `new-year-table-data` (`/data/votes.json` внутри контейнера).
- Чтобы подключить своё меню, смонтируйте папку с `menu.js` и `img/`: `-v ./my-config:/app/config:ro`. Подробнее в [menu.md](menu.md).
- Язык: `-e MENU=en` включает английский интерфейс и меню, хранилище: `-e STORAGE=sqlite`.
- **Права на папку.** Контейнер стартует от root только для того, чтобы отдать `/data` пользователю `PUID:PGID` (по умолчанию `1000:1000`), и сразу переключается на него. Поэтому можно монтировать папку хоста, созданную от root: `-v /srv/new-year-table:/data`. На Unraid принято `-e PUID=99 -e PGID=100`. Если root вообще не нужен, запускайте с `--user 1000:1000` и томом, в который этот пользователь может писать.
- Чтобы собрать образ самому, выполните `docker build -t new-year-table .`.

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
git clone https://github.com/makdinoven/new-year-table
cd new-year-table
npm start                          # http://127.0.0.1:8787
PORT=3000 HOST=0.0.0.0 npm start   # другой порт, доступ из сети
```

Устанавливать зависимости через `npm install` не нужно, их нет.

## Windows

1. Установите Node.js LTS с https://nodejs.org.
2. Скачайте репозиторий (Code → Download ZIP) и распакуйте его, например, в `C:\new-year-table`.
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
   git clone https://github.com/makdinoven/new-year-table ~/new-year-table
   ```

   Без git: Code → Download ZIP, распакуйте и перенесите папку в `~/new-year-table`.

### Запуск двойным щелчком

Откройте в Finder `deploy/macos/run-server.command`. Запустится Терминал, а сайт откроется в браузере. Пока окно открыто, сервер работает.

> При первом запуске macOS может написать, что не может проверить разработчика. Щёлкните по файлу правой кнопкой → «Открыть» → «Открыть». Если файл скачан в ZIP и не запускается, снимите карантин и права выполнения командой
> `xattr -dr com.apple.quarantine ~/new-year-table && chmod +x ~/new-year-table/deploy/macos/*.command ~/new-year-table/deploy/macos/*.sh`.

### Фоновая служба с автозапуском

```bash
~/new-year-table/deploy/macos/install-autostart.sh
```

Скрипт создаёт службу launchd (`~/Library/LaunchAgents/com.new-year-table.server.plist`). Она запускается при входе в систему и перезапускается при сбое. Лог пишется в `data/server.log`.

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

## Linux: systemd вручную

Если не хотите запускать установщик, всё можно сделать руками:

```bash
sudo useradd --system --home /opt/new-year-table --shell /usr/sbin/nologin new-year-table
sudo git clone https://github.com/makdinoven/new-year-table /opt/new-year-table
sudo mkdir -p /var/lib/new-year-table && sudo chown new-year-table: /var/lib/new-year-table
sudo cp /opt/new-year-table/deploy/systemd/new-year-table.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now new-year-table
journalctl -u new-year-table -f
```

Юнит [`new-year-table.service`](../deploy/systemd/new-year-table.service) запускает сервер в песочнице с правом записи только в `/var/lib/new-year-table`. `ADMIN_TOKEN` задаётся в нём же или через `sudo systemctl edit new-year-table`.

## Unraid

Шаблон: [`deploy/unraid/new-year-table.xml`](../deploy/unraid/new-year-table.xml). Выполните в терминале Unraid (значок `>_` вверху справа):

```bash
wget -O /boot/config/plugins/dockerMan/templates-user/my-new-year-table.xml \
  https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/unraid/new-year-table.xml
```

Затем откройте Docker → Add Container → Template → **new-year-table**, проверьте порт и папку (`/mnt/user/appdata/new-year-table`) и нажмите Apply.

В шаблоне можно выбрать язык (`ru`/`en`), хранилище (`json`/`sqlite`), задать админ-токен и, в расширенных настройках, папку со своим меню. `PUID`/`PGID` по умолчанию `99`/`100`, как принято на Unraid.

## CasaOS и ZimaOS

Файл: [`deploy/casaos/docker-compose.yml`](../deploy/casaos/docker-compose.yml).

1. Откройте CasaOS → значок **+** в разделе приложений → **Custom Install**.
2. Нажмите **Import** справа вверху и вставьте содержимое файла (или загрузите сам файл).
3. Нажмите **Install**. Приложение появится на главном экране с иконкой, голоса хранятся в `/DATA/AppData/new-year-table/data`.

Язык, админ-токен и хранилище меняются в настройках приложения: «⋯» → Settings → переменные `MENU`, `ADMIN_TOKEN`, `STORAGE`.

## Umbrel

[umbrelOS](https://umbrel.com) — операционная система для домашнего сервера (готовые устройства Umbrel Home или свой мини-ПК и Raspberry Pi) с магазином приложений, которые ставятся одной кнопкой. Сторонние приложения подключаются через **Community App Store**.

Готовый магазин лежит в [`deploy/umbrel/`](../deploy/umbrel/). umbrelOS читает магазин только из корня отдельного git-репозитория, поэтому его содержимое нужно опубликовать отдельно (см. [README в этой папке](../deploy/umbrel/README.md)). После этого: App Store → «⋯» → Community App Stores → вставьте URL репозитория → Add → установите **New Year Table**.

Особенности версии для Umbrel:

- Приложение открыто без входа в Umbrel, иначе гости не смогли бы голосовать. Наружу его можно выпустить через Cloudflare Tunnel или Tailscale Funnel.
- Пароль приложения, который показывает umbrelOS, одновременно служит админ-токеном.

## Обратный прокси: Caddy или nginx

Сервер слушает `127.0.0.1:8787`, а прокси отдаёт его по HTTPS на вашем домене. Если сервер стоит за прокси, задайте `TRUST_PROXY=true`, чтобы лимит запросов считался по настоящим IP гостей.

**Caddy** сам получает сертификат. Конфиг лежит в [`deploy/caddy/Caddyfile`](../deploy/caddy/Caddyfile):

```
stol.example.com {
	reverse_proxy 127.0.0.1:8787
}
```

**nginx:** конфиг [`deploy/nginx/new-year-table.conf`](../deploy/nginx/new-year-table.conf), сертификат получается через `sudo certbot --nginx -d stol.example.com`.

## Cloudflare Tunnel

Сайт с вашего ПК или Raspberry Pi станет доступен по HTTPS на домене, подключённом к Cloudflare. Белый IP и открытые порты не нужны.

```bash
cloudflared tunnel login
cloudflared tunnel create new-year-table
cloudflared tunnel route dns new-year-table stol.example.com
```

Положите [`deploy/cloudflared/config.example.yml`](../deploy/cloudflared/config.example.yml) в `~/.cloudflared/config.yml`, подставьте id туннеля и домен, затем выполните:

```bash
cloudflared tunnel run new-year-table      # проверить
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

## Хранилище: JSON или SQLite

По умолчанию голоса лежат в одном файле `votes.json`: его легко прочитать, скопировать и поправить руками. Этого хватает для голосования на десятки и сотни гостей.

`STORAGE=sqlite` хранит голоса в базе `votes.db` (встроенный в Node.js модуль `node:sqlite`, нужен **Node.js 22.5+**; в Docker-образе он уже есть). Каждый голос записывается отдельной строкой, а не перезаписью всего файла, поэтому этот режим лучше для больших голосований и медленных дисков (SD-карта Raspberry Pi).

- **Переезд автоматический.** Если база пустая, а рядом лежит `votes.json`, голоса переносятся при первом запуске, а старый файл переименовывается в `votes.json.migrated`.
- **Обратно в JSON:** скачайте голоса через `GET /api/admin/export`, сохраните их как `votes.json` и запустите сервер без `STORAGE=sqlite`.

## Язык интерфейса

Интерфейс есть на русском и английском. Язык задаётся полем `lang` в меню (`config/menu.js`), так что интерфейс и блюда всегда на одном языке.

- `MENU=en` (переменная окружения): английский интерфейс и встроенное английское меню [`config/examples/menu.en.js`](../config/examples/menu.en.js).
- Своё меню на английском: укажите в нём `lang: 'en'`. Как добавить другой язык, описано в [menu.md](menu.md#язык-интерфейса).

## Резервные копии и обновление

- Голоса хранятся в `DATA_DIR`: файл `votes.json` или `votes.db` с SQLite. Для бэкапа скопируйте файл или скачайте голоса через `GET /api/admin/export`.
- Сервер держит голоса в памяти. **Правьте `votes.json` вручную только при остановленном сервере.**
- `POST /api/admin/reset` перед очисткой сохраняет копию `votes.backup-<время>.json`.
- Обновление:
  - **установщик Linux:** запустите команду установки ещё раз;
  - **git:** `git pull`, затем перезапуск сервера;
  - **Docker:** `docker compose pull && docker compose up -d`.

  Голоса и ваше меню в смонтированной папке при обновлении сохраняются.
