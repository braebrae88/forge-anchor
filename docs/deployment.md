# FORGE Anchor — Deployment Guide

## Prerequisites

- Docker & Docker Compose installed
- Cloudflare account with `forgehealth.ai` domain
- `cloudflared` CLI installed and authenticated

## 1. Build & Run

```bash
# Clone and configure
cp .env.example .env
# Edit .env with your settings

# Build and start
docker compose up -d --build

# Verify
curl http://localhost:3460
```

## 2. Cloudflare Tunnel Setup

### Create the tunnel

```bash
cloudflared tunnel create forge-anchor
```

### Configure the tunnel

Edit `~/.cloudflared/config.yml`:

```yaml
tunnel: forge-anchor
credentials-file: /root/.cloudflared/<TUNNEL_ID>.json

ingress:
  - hostname: anchor.forgehealth.ai
    service: http://localhost:3460
  - service: http_status:404
```

### Add DNS route

```bash
cloudflared tunnel route dns forge-anchor anchor.forgehealth.ai
```

### Run the tunnel

```bash
cloudflared tunnel run forge-anchor
```

To run as a system service:

```bash
cloudflared service install
```

## 3. Verify

Visit **https://anchor.forgehealth.ai** — you should see the Anchor platform.

## Updating

```bash
docker compose down
git pull
docker compose up -d --build
```
