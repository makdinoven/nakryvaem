# syntax=docker/dockerfile:1
FROM node:25-alpine

LABEL org.opencontainers.image.title="new-year-table" \
      org.opencontainers.image.description="Голосование гостей за меню праздничного стола" \
      org.opencontainers.image.source="https://github.com/makdinoven/new-year-table" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787 DATA_DIR=/data CONFIG_DIR=/app/config PUID=1000 PGID=1000
RUN apk add --no-cache su-exec
WORKDIR /app
COPY package.json server.js ./
COPY public ./public
COPY config ./config
COPY --chmod=755 docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN mkdir -p /data && chown node:node /data
# Стартует от root только ради chown /data, затем сразу переключается на PUID:PGID (см. docker-entrypoint.sh).
# Можно запускать и сразу без root: docker run --user 1000:1000 …
VOLUME ["/data"]
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" >/dev/null || exit 1
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
