# CySOAR — CLAUDE.md

## What This Repo Is

CySOAR is the **Security Orchestration, Automation & Response** component of the CyAssure product suite. It is a fully white-labeled, Dockerized distribution of **Node-RED** (`nodered/node-red:4.0.9`) branded as "CyAssure". It provides a visual flow-based automation engine for SOAR use cases, served at port 1880.

In production it sits behind **nginx + oauth2-proxy (cy-proxy)** — authentication is enforced at the proxy layer; Node-RED itself runs with no `adminAuth`. The Docker image is published to `ghcr.io/cyassure/cysoar` via GitHub Actions.

**Role in the broader suite:** CySOAR is one of several CyAssure tools (alongside CyMind, Cy360, CyAdmin). It is accessed through the CyAssure360 portal at `cysoc.<domain>`.

---

## Tech Stack

- **Base image:** `nodered/node-red:4.0.9` (Node.js runtime)
- **Language:** JavaScript (Node-RED flows + config), Bash (scripts)
- **Container runtime:** Docker + Docker Compose (Compose v2 plugin)
- **Registry:** GitHub Container Registry — `ghcr.io/cyassure/cysoar`
- **CI/CD:** GitHub Actions (`publish.yml`) — multi-arch build (amd64 + arm64)
- **Auth (production):** nginx `auth_request` + oauth2-proxy; no auth inside Node-RED
- **npm packages added at build time:**
  - `@node-red-contrib-themes/theme-collection` (installed but unused at runtime — CSS overrides used instead)
  - `passport` + `passport-openidconnect` (available for future direct OIDC if needed)

---

## Directory Structure

```
CySOAR/
├── .github/
│   ├── workflows/publish.yml        # CI: builds + pushes Docker image on version tags
│   └── ISSUE_TEMPLATE/              # GitHub issue templates (bug, feature)
├── custom-theme/
│   ├── custom.css                   # Full Node-RED white-label via CSS variables
│   ├── inject.js                    # Injects "← CyAssure360 Home" link into sidebar
│   ├── logo.png                     # Header logo (150×40 px)
│   ├── logo-login.png               # Login page logo (200×200 px)
│   └── favicon.png                  # Browser tab icon (32×32 px)
├── data/
│   ├── settings.js                  # Node-RED runtime config (port, paths, theme, context)
│   ├── flows.json                   # Starter flows baked into the image
│   └── flows_cred.json              # Encrypted flow credentials (currently empty: {})
├── docker/
│   ├── Dockerfile                   # Image definition — extends node-red:4.0.9
│   └── patch.sh                     # Patches Node-RED editor HTML/assets at build time
├── docs/
│   ├── README.md                    # Quick-start and publish instructions
│   ├── RELEASE_NOTES.md             # Changelog (prepended by git-push.sh)
│   └── SSO-Notes.md                 # SSO architecture + nginx config reference
├── cysoar-setup.sh                  # Production install/update/upgrade wizard (run as root)
├── docker-compose.yml               # Local dev/test only — not used in production
├── docker-maintenance.sh            # Docker housekeeping (cron every 15 days)
├── git-push.sh                      # Release automation: bumps version, tags, pushes
└── .gitignore                       # Ignores .env*, node_modules/, .DS_Store, git-push.sh
```

---

## Key Files

| File | Purpose |
|------|---------|
| `docker/Dockerfile` | Image build: installs npm packages, runs `patch.sh`, bakes in `data/` and `custom-theme/` |
| `data/settings.js` | Node-RED config — sets `uiPort: 1880`, `httpAdminRoot: '/cysoar'`, static asset path, editor theme, context storage |
| `data/flows.json` | Starter flows loaded at startup — one "CyAssure Flows" tab with a `/api/hello` endpoint and a 60-second heartbeat |
| `docker/patch.sh` | Build-time script: replaces Node-RED logos/favicon with CyAssure assets; replaces "Node-RED" text with "CyAssure" in all HTML/mustache templates |
| `custom-theme/custom.css` | CSS variable-based white-label (dark theme: `#1a1a2e` bg, `#2563eb` primary blue) |
| `custom-theme/inject.js` | Polls for `RED.menu` readiness, then injects a home-link `<div>` into the Node-RED sidebar pointing to `https://cy360.cycentra.com` (domain not yet updated post-rebrand — flagged, see inject.js's own comment) |
| `cysoar-setup.sh` | Full production lifecycle: installs Docker (Ubuntu/Debian), copies assets to `/opt/cysoar`, authenticates to GHCR, pulls image, starts container, health-checks port 1880 |
| `.github/workflows/publish.yml` | Triggers on `v*.*` or `v*.*.*` tags; builds multi-arch image; pushes versioned tag + `latest` to GHCR |
| `git-push.sh` | Local release tool: fetches latest GitHub tag, bumps version (patch/minor/major), writes RELEASE_NOTES.md, commits, tags, pushes, creates GitHub Release with installer assets attached |

---

## Development Commands

### Local build and test
```bash
# Build image locally
docker compose build

# Run locally (port 1880)
docker compose up -d

# View logs
docker compose logs -f cysoar

# Stop
docker compose down
```

### Production deploy (on server, run as root)
```bash
# Fresh install
sudo bash cysoar-setup.sh

# Pull latest image and rolling restart
sudo bash cysoar-setup.sh --update

# Pin a specific version
sudo bash cysoar-setup.sh --upgrade v1.1.0
```

### Release a new version (from dev machine)
```bash
# Patch bump (most common)
./git-push.sh

# Minor or major bump
./git-push.sh minor
./git-push.sh major
```
`git-push.sh` auto-updates `docs/RELEASE_NOTES.md`, commits, tags, pushes to `main`, and creates a GitHub Release. GitHub Actions then builds and pushes the Docker image.

### Docker maintenance (manual)
```bash
sudo bash docker-maintenance.sh
```

---

## Patterns and Conventions

- **No adminAuth in Node-RED.** Authentication is entirely handled upstream by nginx + oauth2-proxy. Do not add `adminAuth` to `settings.js` — it would conflict with the proxy gate.
- **White-labeling is two-layer:** (1) `patch.sh` replaces binary assets and rewrites HTML/mustache at build time; (2) `custom.css` overrides all runtime styles via CSS variables. The `@node-red-contrib-themes/theme-collection` package is installed but the `theme` key is intentionally omitted from `settings.js` to avoid conflicts.
- **`httpAdminRoot: '/cysoar'`** — the Node-RED editor is served at `/cysoar`, not `/`. The root `/` serves `custom-theme/` as static files. Nginx must proxy accordingly.
- **`SESSION_SECRET` env var** — `credentialSecret` in `settings.js` reads from `process.env.SESSION_SECRET`. In production this must be set; the fallback `'cyassure-secret-change-me'` is for local dev only.
- **Image versioning:** Tags use semantic versioning (`v1.0.20`). The `latest` tag always tracks the newest release. Both are pushed by the CI workflow simultaneously.
- **`flows_cred.json` is `{}`** — no encrypted credentials in the starter image. Real credentials are set inside the running container via the Node-RED UI and stored in the container's `/data` volume.
- **Context storage:** Two-tier — `memory` (default, fast) and `localfilesystem` (persistent). Reference the persistent store explicitly in flows when you need data to survive restarts.
- **`git-push.sh` is gitignored** — it contains a fallback GHCR PAT token. Never commit it.

---

## Gotchas

- **`cysoar-setup.sh` must run as root** — it installs Docker system packages and manages cron. It will reject non-root execution immediately.
- **`cysoar-setup.sh` self-updates** — on `--update`/`--upgrade` it downloads the latest `cysoar-setup.sh` from GitHub Releases and re-execs itself. A hardcoded fallback GHCR PAT is embedded in the script (line ~110); rotate this if it leaks.
- **`patch.sh` paths are version-dependent** — it uses `find` at build time to locate editor assets rather than hardcoding paths, specifically to handle Node-RED version upgrades. If a Node-RED base image upgrade breaks the patch, check that `find ... -name "editor-client"` still resolves correctly.
- **`docker-compose.yml` is for local dev only** — production uses `/opt/cysoar/docker-compose.yml` deployed by the setup script. The local compose file uses `build:` context; production pulls the pre-built GHCR image.
- **SSO logout URL** — CySOAR has no native logout. The sign-out endpoint is `https://cysoc.<domain>/oauth2/sign_out` (oauth2-proxy). The CyAssure360 portal handles this link.
- **Port 1880 is the only exposed port.** WebSocket upgrades are required for the Node-RED editor — nginx must pass `Upgrade` and `Connection: upgrade` headers.
- **Multi-arch builds only happen in CI.** Local `docker compose build` produces your host arch only. For production arm64 hosts, always use the GHCR image rather than a local build.
- **`flows_cred.json` must exist** — even as `{}`. If it is missing, Node-RED will error on startup because `settings.js` points `flowFile` at `/data/flows.json` and expects the credential file alongside it.
