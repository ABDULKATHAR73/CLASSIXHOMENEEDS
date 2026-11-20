# Optional: Docker / Railway / Fly.io / Cloud Run.  No build step, no npm install.
FROM node:20-alpine
WORKDIR /app
COPY . .
ENV NODE_ENV=production DATA_DIR=/var/data TRUST_PROXY=1 FORCE_HTTPS=1
VOLUME /var/data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:${PORT:-3000}/healthz || exit 1
CMD ["node", "server.js"]
