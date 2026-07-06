# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Sub-path deploy (fire-monitoring): VITE_BASE=/Feedboard/ → vite.config base,
# усі asset-URL отримують префікс. Дефолт '/' — root-serving без змін.
ARG VITE_BASE=/
ENV VITE_BASE=${VITE_BASE}
RUN npm run build

# Production stage - serve static files with Caddy
FROM caddy:2-alpine
COPY --from=build /app/dist /srv
COPY Caddyfile.docker /etc/caddy/Caddyfile
EXPOSE 80 443
