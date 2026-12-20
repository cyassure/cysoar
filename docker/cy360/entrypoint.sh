#!/bin/bash
# CySOAR start: restore the managed Cy360 events flow, then start Node-RED
# through the base image's own entrypoint.
/usr/local/bin/node /usr/src/cysoar/merge-flows.js /usr/src/cysoar/cy360-flows.json /data/flows.json
exec /usr/src/node-red/entrypoint.sh "$@"
