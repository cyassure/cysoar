# CySOAR - Date April 13, 2026

CyCentra custom Node-RED SOAR platform.

**Registry:** `ghcr.io/cycentra/cysoar`

## Quick start
```bash
docker pull ghcr.io/cycentra/cysoar:latest
docker run -d -p 1880:1880 ghcr.io/cycentra/cysoar:latest
```
Open http://localhost:1880

> **Note:** In production, CySOAR runs behind nginx + oauth2-proxy. There is no `adminAuth` configured in Node-RED itself — authentication is enforced at the proxy layer. The local dev container has no login prompt.

## Publish a new version

### Option A — Tag and let CI build (standard)
```bash
./git-push.sh       # bumps patch, commits RELEASE_NOTES, tags, pushes
./git-push.sh minor # bumps minor version
```
GitHub Actions builds multi-arch (amd64 + arm64) and pushes to GHCR automatically.

### Option B — GitHub Actions tag only
```bash
git tag v0.2
git push origin v0.2
```

## Project layout
```
CySOAR/
├── docker/
│   ├── Dockerfile       ← image definition
│   └── patch.sh         ← patches Node-RED editor source at build time
├── data/
│   ├── settings.js      ← Node-RED config (auth, theme, static paths)
│   ├── flows.json       ← starter flows
│   └── flows_cred.json
├── custom-theme/
│   ├── custom.css       ← brand colors + layout
│   ├── inject.js        ← CyCentra360 sidebar link
│   ├── logo.png         ← header logo        (150×40px)
│   ├── logo-login.png   ← login page logo    (200×200px)
│   └── favicon.png      ← browser tab icon   (32×32px square)
├── .github/workflows/
│   └── publish.yml      ← auto-publish on git tag
├── cysoar-setup.sh      ← production install/update/upgrade wizard
├── git-push.sh          ← release automation (gitignored)
└── docker-compose.yml   ← local testing only
```
