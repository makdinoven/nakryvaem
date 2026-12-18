# New Year Table 🎄

**Let your guests vote on the party menu.** Send friends a link; everyone picks salads, mains, starters and dessert, and the illustrated table on the home page fills up with the leading dishes in real time.

No sign-up and no dependencies: one Node.js server file and one page. Runs on Windows, macOS, Linux, a Raspberry Pi, Unraid, CasaOS, Umbrel or in Docker in a couple of minutes.

> The interface is available in English and Russian. The default menu is a Russian New Year's Eve table; an English example menu is included: run with `MENU=en`. More UI languages are welcome, see [docs/menu.md](docs/menu.md#язык-интерфейса).

[Русская версия](README.md)

<p align="center">
  <img src="docs/screenshots/en-mobile-table.png" width="250" alt="Table on a phone">
  <img src="docs/screenshots/en-mobile-category.png" width="250" alt="Category on a phone">
  <img src="docs/screenshots/en-mobile-details.png" width="250" alt="Dish details and who picked it">
</p>

## Features

- **Live table:** each category's leaders appear on an illustrated table, with vote counts.
- **Per-category limits:** for example, 3 salads make it to the table and each guest may pick up to 4. There's also one extra vote to spend in any category.
- **Dish variants** (Olivier with chicken / beef / salmon), each with its own optional photo.
- **Guest suggestions:** guests can add their own dishes, and others can vote for them.
- **Who voted for what** is visible, plus a results board per category.
- **Mobile-first:** two-column grid, bottom bar with back / all categories / next, bottom sheets with swipe-to-close, dark mode.
- **Menu in one file** ([`config/menu.js`](config/menu.js)): dishes, photos, date and texts, no code changes needed.
- **Tiny footprint:** votes live in a JSON file or SQLite, the server has no npm deps, and an admin API handles export and reset.

## Quick start

```bash
# Linux server, one command (systemd + Caddy with HTTPS); use --lan instead of --domain for a home network
curl -fsSL https://raw.githubusercontent.com/makdinoven/new-year-table/main/deploy/linux/install.sh | sudo bash -s -- --domain party.example.com --lang en

# Docker (English UI and menu)
docker run -d --name new-year-table --restart unless-stopped \
  -p 8787:8787 -v new-year-table-data:/data -e MENU=en ghcr.io/makdinoven/new-year-table:latest

# or Docker Compose
git clone https://github.com/makdinoven/new-year-table && cd new-year-table && docker compose up -d

# or plain Node.js 18+
git clone https://github.com/makdinoven/new-year-table && cd new-year-table && npm start
```

Open http://localhost:8787. Run `npm run demo` to fill the table with 12 fictional guests.

On **Windows**, install Node.js and double-click `deploy\windows\run-server.cmd`. To start it on login, run `deploy\windows\install-autostart.ps1`.

On **macOS**, put the project in your home folder (not Downloads/Documents/Desktop: background services can't read those), then double-click `deploy/macos/run-server.command`, or install a launchd service that starts on login:

```bash
git clone https://github.com/makdinoven/new-year-table ~/new-year-table
~/new-year-table/deploy/macos/install-autostart.sh --lan --keep-awake   # --status, --remove, --port, --admin-token
```

## Exposing it to guests

| Method | Best for |
|---|---|
| Cloudflare Tunnel | home PC without a public IP; free, HTTPS included |
| Caddy / nginx | a VPS with your own domain |
| launchd (macOS) | a Mac that stays on: `deploy/macos/install-autostart.sh` |
| systemd | Linux servers, Raspberry Pi |
| Render blueprint | one-click cloud (needs a paid plan with a disk) |
| Unraid / CasaOS / Umbrel | home servers with an app store: templates in [`deploy/unraid`](deploy/unraid), [`deploy/casaos`](deploy/casaos), [`deploy/umbrel`](deploy/umbrel) |
| LAN | everyone on the same Wi-Fi: `HOST=0.0.0.0 npm start` |

Step-by-step instructions (in Russian, with copy-paste commands): [docs/self-hosting.md](docs/self-hosting.md). Config examples are in [`deploy/`](deploy).

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8787` | port |
| `HOST` | `127.0.0.1` (`0.0.0.0` in Docker) | bind address |
| `DATA_DIR` | `./data` (`/data` in Docker) | where `votes.json` is stored |
| `CONFIG_DIR` | `./config` | where `menu.js` and `img/` are looked up |
| `MENU` | `ru` | `en` = English UI and the bundled English menu |
| `MENU_FILE` | — | explicit path to the menu file |
| `STORAGE` | `json` | `sqlite` = store votes in SQLite (Node.js 22.5+) |
| `PUID` / `PGID` | `1000` | Docker only: owner of `/data` (`99`/`100` on Unraid) |
| `ADMIN_TOKEN` | — | enables the admin API |
| `TRUST_PROXY` | `false` | take the client IP from `X-Forwarded-For` / `CF-Connecting-IP` |
| `RATE_LIMIT` | `120` | max vote requests per minute per IP |

Admin API (`Authorization: Bearer $ADMIN_TOKEN`): `GET /api/admin/export`, `POST /api/admin/remove {"id": "..."}`, `POST /api/admin/reset` (keeps a backup).

Menu format: [docs/menu.md](docs/menu.md).

## Privacy

There are no accounts: a guest enters only a name, and their id is kept in `localStorage`. **Names and votes are visible to everyone who has the link**, by design. Anyone can technically vote under someone else's name, so don't use this for votes where that matters. Data never leaves your server, except for font requests to Google Fonts.

## License

[MIT](LICENSE). The dish photos and table illustrations were generated with OpenAI image models and are released under the same license. Fonts are loaded from Google Fonts (SIL OFL 1.1). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
