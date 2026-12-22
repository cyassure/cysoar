## v1.0.31 -- 2026-12-22

### Improvements

  - CySOAR can now keep its data in a folder on the server instead of a Docker volume, so CyAssure 360's backups include your flows. An empty folder gets CySOAR's default settings on first start; anything already there is kept.
  - Works with CyAssure 360's Update button (Marketplace → SOAR). Existing Docker-volume installs keep working unchanged.

---

## v1.0.30 -- 2026-12-20

### Security

  - CySOAR now checks that each event really comes from this server's CyAssure 360 (the X-Cy360-Signature header, with the key the Cy360 install gives CySOAR). Unsigned, wrongly signed or older than 5 minutes: refused with HTTP 401, so nothing else on the network can start your playbooks. Flows can read msg.cy360.verified.
  - Existing installs: in CyAssure 360, click Update on CySOAR (Marketplace → SOAR). Your own flows and settings are kept.

---

## v1.0.29 -- 2026-12-20

### Fixes

  - CySOAR now receives what CyAssure 360 sends it (incidents, response plans, playbook triggers, the webhook test) at POST /webhook/cy360. Before, every event got HTTP 404. The managed "Cy360 events" tab is restored on every start, also on existing installs.

---

## v1.0.28 -- 2026-08-08

### Improvements

  - Stability and performance improvements.

---

## v1.0.27 -- 2026-08-08

### Improvements

  - Stability and performance improvements.

---

## v1.0.26 -- 2026-08-07

### Improvements

  - Stability and performance improvements.

---

## v1.0.25 -- 2026-08-07

### Improvements

  - Stability and performance improvements.

---

## v1.0.24 -- 2026-07-17

### Improvements

  - Stability and performance improvements.

---

## v1.0.23 -- 2026-06-11

### Improvements

  - Stability and performance improvements.

---

## v1.0.22 -- 2026-05-30

### Improvements

  - Stability and performance improvements.

---

## v1.0.21 -- 2026-05-03

### Improvements

  - Stability and performance improvements.

---

## v1.0.20 -- 2026-04-27

### Improvements

  - Stability and performance improvements.

---

## v1.0.19 -- 2026-04-26

### Improvements

  - Stability and performance improvements.

---

## v1.0.18 -- 2026-04-26

### Improvements

  - Stability and performance improvements.

---

## v1.0.17 -- 2026-04-26

### Improvements

  - Stability and performance improvements.

---

## v1.0.16 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.15 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.14 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.13 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.12 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.11 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.11 -- 2026-04-24

### New Features

  - **cysoar-setup.sh** — Single-file install, update, and upgrade wizard.
    Installs Docker, copies compose and custom-theme assets to `/opt/cysoar`,
    pulls the CySOAR image from GHCR, and starts the container.
    Place alongside `docker-compose.yml` on the server and run:
    - Fresh install : `sudo bash cysoar-setup.sh`
    - Pull latest   : `sudo bash cysoar-setup.sh --update`
    - Pin a version : `sudo bash cysoar-setup.sh --upgrade v1.1.0`

---

## v1.0.10 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

## v1.0.9 -- 2026-04-24

### Improvements

  - Stability and performance improvements.

---

