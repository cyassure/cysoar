# ─────────────────────────────────────────────────────────────────────────────
# CySOAR — CyAssure Custom Node-RED
# ghcr.io/cyassure/cysoar
# ─────────────────────────────────────────────────────────────────────────────
FROM nodered/node-red:4.0.9

ARG BUILD_DATE
ARG BUILD_VERSION
ARG BUILD_REF

LABEL org.opencontainers.image.title="CySOAR"
LABEL org.opencontainers.image.description="CyAssure custom Node-RED SOAR platform"
LABEL org.opencontainers.image.vendor="CyAssure"
LABEL org.opencontainers.image.version="${BUILD_VERSION}"
LABEL org.opencontainers.image.created="${BUILD_DATE}"
LABEL org.opencontainers.image.revision="${BUILD_REF}"
LABEL org.opencontainers.image.source="https://github.com/cyassure/CySOAR"

USER root

# ── Install theme + OIDC packages ────────────────────────────────────────────
RUN npm install --prefix /usr/src/node-red \
    @node-red-contrib-themes/theme-collection \
    passport \
    passport-openidconnect \
    && npm cache clean --force

# ── Stage brand assets for patching ──────────────────────────────────────────
RUN mkdir -p /patches
COPY custom-theme/logo.png        /patches/logo.png
COPY custom-theme/logo-login.png  /patches/logo-login.png
COPY custom-theme/favicon.png     /patches/favicon.png

# ── Patch editor source files ─────────────────────────────────────────────────
COPY docker/patch.sh /patches/patch.sh
RUN chmod +x /patches/patch.sh && /patches/patch.sh

# ── Bake in config, flows and theme assets ────────────────────────────────────
COPY data/settings.js     /data/settings.js
COPY data/flows.json      /data/flows.json
COPY data/flows_cred.json /data/flows_cred.json
COPY custom-theme/        /data/custom-theme/

RUN chown -R node-red:node-red /data

# Same defaults kept outside /data: a named volume is filled from the image's
# /data on first use, but Cy360 now mounts a host folder there
# (/opt/cyassure/modules/cysoar/data, so its backups include your flows), which
# starts empty. entrypoint.sh copies whatever is missing from here.
RUN mkdir -p /usr/src/cysoar/defaults \
    && cp -a /data/settings.js /data/flows.json /data/flows_cred.json /data/custom-theme \
             /usr/src/cysoar/defaults/ \
    && chmod -R a+rX /usr/src/cysoar/defaults

# ── Cy360 webhook receiver (merged into /data/flows.json on every start) ─────
COPY docker/cy360/cy360-flows.json /usr/src/cysoar/cy360-flows.json
COPY docker/cy360/merge-flows.js   /usr/src/cysoar/merge-flows.js
COPY docker/cy360/entrypoint.sh    /usr/src/cysoar/entrypoint.sh
# Signature check on the Cy360 paths (CY360_WEBHOOK_SECRET from the Cy360
# install), loaded through an image-owned settings file that wraps the
# user's own /data/settings.js.
COPY docker/cy360/cy360-verify.js  /usr/src/cysoar/cy360-verify.js
COPY docker/cy360/settings.js      /usr/src/cysoar/settings.js
RUN chmod 755 /usr/src/cysoar/entrypoint.sh /usr/src/cysoar/merge-flows.js \
    && chmod 644 /usr/src/cysoar/cy360-verify.js /usr/src/cysoar/settings.js

USER node-red

EXPOSE 1880

ENTRYPOINT ["/usr/src/cysoar/entrypoint.sh"]
CMD ["node-red", "--userDir", "/data", "--settings", "/usr/src/cysoar/settings.js"]
