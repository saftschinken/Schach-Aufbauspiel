# Schach-Aufbauspiel – eigenes Image, unabhängig von anderen Apps auf dem Server
FROM node:22-alpine

ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/app/data

WORKDIR /app

# Abhängigkeiten zuerst (besseres Layer-Caching). Aktuell gibt es noch keine,
# npm install läuft trotzdem, damit spätere Pakete automatisch mitkommen.
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY server ./server
COPY public ./public

# Datenordner für Spielstände; gehört dem unprivilegierten Nutzer "node"
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "server/index.js"]
