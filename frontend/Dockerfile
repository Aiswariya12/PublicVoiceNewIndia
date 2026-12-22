# Multi-stage Production Dockerfile for React + Vite Frontend (Railway & Docker Compose ready)
FROM node:22-alpine AS build
WORKDIR /app

ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN sed -i 's/\r$//' /docker-entrypoint.sh && chmod +x /docker-entrypoint.sh

ENV PORT=80
ENV BACKEND_URL=""

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-80}/" || exit 1'

ENTRYPOINT ["/docker-entrypoint.sh"]
