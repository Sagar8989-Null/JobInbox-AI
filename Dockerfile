FROM node:22-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    N8N_USER_FOLDER=/data/n8n \
    OLLAMA_MODELS=/data/ollama \
    DATABASE_PATH=/data/placements.db \
    PORT=3000 \
    MODEL_ID=qwen2.5:1.5b \
    OLLAMA_URL=http://127.0.0.1:11434/api/chat \
    AI_ENABLED=true

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl python3 make g++ supervisor \
    && rm -rf /var/lib/apt/lists/* \
    && curl -fsSL https://ollama.com/install.sh | sh \
    && npm install --global n8n

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

COPY docker/supervisord.conf /etc/supervisor/conf.d/placement.conf
RUN mkdir -p /data/n8n /data/ollama /var/log/supervisor

EXPOSE 3000 5173 5678 11434
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health && curl -fsS http://127.0.0.1:5678/healthz || exit 1

CMD ["/usr/bin/supervisord", "-n", "-c", "/etc/supervisor/supervisord.conf"]
