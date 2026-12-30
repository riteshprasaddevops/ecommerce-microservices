FROM node:22-alpine

WORKDIR /app

# Update Alpine security packages
RUN apk upgrade --no-cache

# Install production dependencies and remove npm from runtime
COPY package*.json ./

RUN npm ci --omit=dev \
    && rm -rf /usr/local/lib/node_modules/npm \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx

# Copy application source
COPY --chown=node:node src ./src

ENV NODE_ENV=production

USER node

EXPOSE 5002

CMD ["node", "src/server.js"]