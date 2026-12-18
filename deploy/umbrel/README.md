# Umbrel community app store

Эта папка — готовый [магазин приложений Umbrel](https://github.com/getumbrel/umbrel-community-app-store).
umbrelOS читает магазин только из **корня** git-репозитория, поэтому её содержимое нужно положить в корень
отдельного репозитория (например, `makdinoven/umbrel-apps`):

```
umbrel-app-store.yml
makdinoven-new-year-table/
  umbrel-app.yml
  docker-compose.yml
  data/app/.gitkeep
```

Дальше в umbrelOS: App Store → меню «…» → Community App Stores → вставьте URL репозитория → Add.

This folder is a ready-made Umbrel community app store. umbrelOS reads a store only from the **root** of a git
repository, so copy its contents to the root of a dedicated repository, then add that repository's URL in
umbrelOS → App Store → Community App Stores.

При выпуске новой версии обновите `version` в `umbrel-app.yml` и тег образа в `docker-compose.yml`
(лучше вместе с digest: `ghcr.io/makdinoven/new-year-table:1.3.0@sha256:…`).
