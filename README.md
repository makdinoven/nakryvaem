# Накрываем! 🎄

**Голосование гостей за меню праздничного стола.** Отправляете друзьям ссылку, каждый выбирает салаты, горячее, закуски и десерт, а нарисованный стол на главной заполняется блюдами-лидерами в реальном времени.

Без регистрации и без зависимостей: один файл сервера на Node.js и одна страница. Интерфейс на русском и английском. Запускается на Windows, Mac, Linux, Raspberry Pi, Unraid, CasaOS, Umbrel или в Docker за пару минут.

[English version](README.en.md)

<p align="center">
  <img src="docs/screenshots/mobile-table.png" width="250" alt="Стол на телефоне">
  <img src="docs/screenshots/mobile-category.png" width="250" alt="Категория на телефоне">
  <img src="docs/screenshots/mobile-variants.png" width="250" alt="Выбор варианта блюда">
</p>
<p align="center">
  <img src="docs/screenshots/desktop-table.png" width="760" alt="Стол на компьютере">
</p>

## Возможности

- **Живой стол.** Лидеры каждой категории сразу появляются на нарисованном столе, рядом с каждым блюдом виден счётчик голосов.
- **Категории со своими лимитами.** Например, на стол встанут 3 салата, а выбрать можно до 4. Плюс один экстра-голос в любую категорию.
- **Варианты блюд:** «Оливье с курицей / с говядиной / с сёмгой», у каждого варианта может быть своё фото.
- **Гости предлагают свои блюда,** и за них тоже можно голосовать.
- **Прозрачность.** Видно, кто за что голосовал, и есть итоговая таблица по категориям.
- **Удобно с телефона.** Сетка в две колонки, нижняя панель «назад / все категории / дальше», окна-шторки со свайпом вниз, тёмная тема.
- **Меню в одном файле** [`config/menu.js`](config/menu.js): чтобы заменить блюда, фото, даты и тексты, код трогать не нужно.
- **Ничего лишнего.** Голоса хранятся в JSON-файле или SQLite, сервер работает без npm-пакетов, есть админ-API для экспорта и сброса.
- **Русский и английский интерфейс,** английское меню-пример в комплекте (`MENU=en`).

В комплекте готовое новогоднее меню: 9 категорий, 173 блюда и 163 варианта, больше 250 фотографий.

## Быстрый старт

### Linux-сервер одной командой

```bash
curl -fsSL https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/linux/install.sh | sudo bash -s -- --domain stol.example.com
```

Скрипт поставит службу systemd, при необходимости свой Node.js, а с `--domain` ещё и Caddy с HTTPS-сертификатом. Без домена используйте `--lan`. Обновление — та же команда. Все параметры описаны в [docs/self-hosting.md](docs/self-hosting.md#linux-одной-командой).

### Docker

```bash
docker run -d --name new-year-table --restart unless-stopped \
  -p 8787:8787 -v new-year-table-data:/data \
  ghcr.io/makdinoven/new-year-table:latest
```

Откройте http://localhost:8787. Вариант через Docker Compose:

```bash
git clone https://github.com/makdinoven/new-year-table && cd new-year-table
docker compose up -d
```

### Node.js

Нужен Node.js 18 или новее.

```bash
git clone https://github.com/makdinoven/new-year-table && cd new-year-table
npm start
```

### Windows: просто дважды щёлкнуть

Установите [Node.js](https://nodejs.org), скачайте репозиторий (Code → Download ZIP) и запустите `deploy\windows\run-server.cmd`. Чтобы сервер стартовал вместе с Windows:

```powershell
powershell -ExecutionPolicy Bypass -File deploy\windows\install-autostart.ps1
```

### macOS

Установите [Node.js](https://nodejs.org) (или `brew install node`), положите проект в домашнюю папку и дважды щёлкните `deploy/macos/run-server.command`. Фоновая служба с автозапуском (launchd):

```bash
git clone https://github.com/makdinoven/new-year-table ~/new-year-table
~/new-year-table/deploy/macos/install-autostart.sh --lan --keep-awake
```

Подробнее, в том числе про сон, брандмауэр и Gatekeeper: [docs/self-hosting.md#macos](docs/self-hosting.md#macos).

**Посмотреть на заполненный стол:** `npm run demo` запишет голоса 12 вымышленных гостей (только если голосов ещё нет).

## Как дать доступ гостям

По умолчанию сервер слушает только `127.0.0.1`. Есть несколько способов открыть его гостям:

| Способ | Когда подходит | Инструкция |
|---|---|---|
| Cloudflare Tunnel | домашний ПК без белого IP, бесплатно, HTTPS из коробки | [docs/self-hosting.md#cloudflare-tunnel](docs/self-hosting.md#cloudflare-tunnel) |
| Caddy / nginx | VPS со своим доменом | [docs/self-hosting.md#обратный-прокси-caddy-или-nginx](docs/self-hosting.md#обратный-прокси-caddy-или-nginx) |
| systemd | Linux-сервер, Raspberry Pi | [docs/self-hosting.md#linux-systemd](docs/self-hosting.md#linux-systemd) |
| Render | облако в один клик (платный тариф с диском) | [docs/self-hosting.md#render](docs/self-hosting.md#render) |
| Unraid / CasaOS / Umbrel | домашний сервер с магазином приложений | готовые шаблоны в [`deploy/`](deploy): [Unraid](docs/self-hosting.md#unraid), [CasaOS](docs/self-hosting.md#casaos-и-zimaos), [Umbrel](docs/self-hosting.md#umbrel) |
| macOS (launchd) | Mac, который остаётся включённым | [docs/self-hosting.md#macos](docs/self-hosting.md#macos) |
| Локальная сеть | все гости в одном Wi-Fi | `HOST=0.0.0.0 npm start`, затем ссылка `http://<IP-компьютера>:8787` (на Mac: `install-autostart.sh --lan`) |

Все варианты подробно описаны в **[docs/self-hosting.md](docs/self-hosting.md)**.

## Своё меню

Блюда, категории, фото, дата и тексты лежат в [`config/menu.js`](config/menu.js). Формат простой, по строке на блюдо:

```js
{id:'salaty', name:'Салаты', places:3, c:'#f6d38a', blurb:'Выберите до 4, на стол встанут 3.', rows:`
0|Оливье|
+С колбасой|Картофель, морковь, горошек, колбаса, майонез
+С курицей|Куриное филе, картофель, горошек, майонез
|Греческий салат|Томаты, огурец, фета, маслины
`},
```

Свои фотографии кладите в `config/img/`. Всё о формате читайте в **[docs/menu.md](docs/menu.md)**.

## Настройки

| Переменная | По умолчанию | Что делает |
|---|---|---|
| `PORT` | `8787` | порт |
| `HOST` | `127.0.0.1` (в Docker `0.0.0.0`) | на каком адресе слушать |
| `DATA_DIR` | `./data` (в Docker `/data`) | где хранить `votes.json` |
| `CONFIG_DIR` | `./config` | где искать `menu.js` и `img/` |
| `MENU` | `ru` | `en` — английский интерфейс и встроенное английское меню |
| `MENU_FILE` | — | путь к меню, если оно лежит не в `CONFIG_DIR` |
| `STORAGE` | `json` | `sqlite` — голоса в SQLite (Node.js 22.5+) |
| `PUID` / `PGID` | `1000` | только Docker: владелец папки `/data` (на Unraid `99`/`100`) |
| `ADMIN_TOKEN` | — | включает админ-API (см. ниже) |
| `TRUST_PROXY` | `false` | брать IP гостя из `X-Forwarded-For` / `CF-Connecting-IP` (за прокси) |
| `RATE_LIMIT` | `120` | сколько голосов в минуту принимать с одного IP |

## Админ-API

Работает, только если задан `ADMIN_TOKEN`:

```bash
T=ваш-токен
curl -H "Authorization: Bearer $T" https://stol.example.com/api/admin/export -o votes.json   # скачать все голоса
curl -X POST -H "Authorization: Bearer $T" -d '{"id":"<id гостя>"}' https://stol.example.com/api/admin/remove  # удалить голос
curl -X POST -H "Authorization: Bearer $T" https://stol.example.com/api/admin/reset          # начать заново (с бэкапом)
```

Id гостей видны в `votes.json`.

## Приватность и безопасность

- Регистрации нет. Гость вводит только имя, а его id хранится в `localStorage` браузера.
- **Имена и голоса видят все, у кого есть ссылка.** Это сделано специально: такое голосование для своих.
- Голосовать от чужого имени технически возможно, ведь паролей нет. Не используйте этот проект для голосований, где это важно.
- Голоса хранятся только на вашем сервере, в `data/votes.json`. Внешних сервисов нет, кроме шрифтов Google Fonts.

Об уязвимостях пишите по инструкции из [SECURITY.md](SECURITY.md).

## Разработка

```bash
npm run dev     # сервер с перезапуском при изменениях
npm test        # тесты (node:test, без зависимостей)
```

Весь интерфейс находится в `public/index.html` (HTML, CSS и JS без сборки), сервер в `server.js`. Как предложить изменения, описано в [CONTRIBUTING.md](CONTRIBUTING.md).

## Лицензия

[MIT](LICENSE): код и изображения можно свободно использовать, менять и распространять, в том числе в коммерческих проектах, сохранив уведомление об авторских правах.

Фотографии блюд и иллюстрации стола сгенерированы нейросетью (OpenAI) и распространяются на тех же условиях. Шрифты Unbounded и Manrope подключаются с Google Fonts по лицензии SIL Open Font License, подробнее в [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
