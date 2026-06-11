# CySOAR - Date April 13, 2026

CyCentra custom Node-RED SOAR platform.

**Registry:** `ghcr.io/cycentra/cysoar`

## Quick start
```bash
docker pull ghcr.io/cycentra/cysoar:latest
docker run -d -p 1880:1880 ghcr.io/cycentra/cysoar:latest
```
Open http://localhost:1880 — login: `admin` / `cycentra2024`

## Publish a new version

### Option A — Manual from Mac
```bash
export GITHUB_TOKEN=ghp_xxxxxxxxxxxx
export GITHUB_USER=your-github-username
./build-and-push.sh v0.2
```

### Option B — GitHub Actions (automated)
```bash
git tag v0.2
git push origin v0.2
```
The workflow builds multi-arch (amd64 + arm64) and pushes to GHCR automatically.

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
├── build-and-push.sh    ← manual publish script
└── docker-compose.yml   ← local testing only
```

## Change admin password
```bash
# Generate new hash
docker run --rm ghcr.io/cycentra/cysoar:latest \
  node -e "console.log(require('bcryptjs').hashSync('newpassword', 8))"
# Paste hash into data/settings.js → adminAuth.users[0].password
# Rebuild and push
```
