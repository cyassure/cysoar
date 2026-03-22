# ─────────────────────────────────────────────────────────────────────────────
# CyCentra Node-RED v3
# Uses a build-time patch script to find and replace ALL logo references
# ─────────────────────────────────────────────────────────────────────────────
FROM nodered/node-red:4.0.9

USER root

# ── Install theme ─────────────────────────────────────────────────────────────
RUN npm install --prefix /usr/src/node-red \
    @node-red-contrib-themes/theme-collection \
    && npm cache clean --force

# ── Stage logo files for patching ─────────────────────────────────────────────
RUN mkdir -p /patches
COPY custom-theme/logo.png        /patches/logo.png
COPY custom-theme/logo-login.png  /patches/logo-login.png
COPY custom-theme/favicon.png     /patches/favicon.png

# ── Run patch script ──────────────────────────────────────────────────────────
COPY patches/patch.sh /patches/patch.sh
RUN chmod +x /patches/patch.sh && /patches/patch.sh

# ── Copy settings, flows, theme assets ───────────────────────────────────────
COPY data/settings.js     /data/settings.js
COPY data/flows.json      /data/flows.json
COPY data/flows_cred.json /data/flows_cred.json
COPY custom-theme/        /data/custom-theme/

RUN chown -R node-red:node-red /data

USER node-red

EXPOSE 1880

CMD ["node-red", "--userDir", "/data", "--settings", "/data/settings.js"]
