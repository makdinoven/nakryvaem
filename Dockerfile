# syntax=docker/dockerfile:1
FROM node:22-alpine

LABEL org.opencontainers.image.title="nakryvaem" \
      org.opencontainers.image.description="Голосование гостей за меню праздничного стола" \
      org.opencontainers.image.source="https://github.com/makdinoven/nakryvaem" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787 DATA_DIR=/data CONFIG_DIR=/app/config
WORKDIR /app
COPY package.json server.js ./
COPY public ./public
COPY config ./config

RUN mkdir -p /data && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" >/dev/null || exit 1
CMD ["node", "server.js"]
