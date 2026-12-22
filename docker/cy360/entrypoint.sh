#!/bin/bash
# CySOAR start: restore the managed Cy360 events flow, then start Node-RED
# through the base image's own entrypoint.
# An empty data folder (a new host-folder install, 2026-12-22) gets the image's
# defaults; anything already there (your own settings or flows) is kept.
for f in settings.js flows.json flows_cred.json custom-theme; do
  [ -e "/data/$f" ] || cp -R "/usr/src/cysoar/defaults/$f" "/data/$f"
done
/usr/local/bin/node /usr/src/cysoar/merge-flows.js /usr/src/cysoar/cy360-flows.json /data/flows.json
exec /usr/src/node-red/entrypoint.sh "$@"
