#!/usr/bin/env node
// Restores CyAssure's managed "Cy360 events" tab in the Node-RED flow file on
// every CySOAR start. /data is a volume, so a new image's baked flows.json
// never reaches an existing install: without this the Cy360 webhook receiver
// would only exist on a brand-new CySOAR.
//
// Only nodes whose id is in the shipped file are replaced; anything a user
// added (on that tab or elsewhere) is kept. Never fails the start: on any
// error it logs and leaves the flow file alone.
'use strict';
const fs = require('fs');
const path = require('path');

function main(shippedPath, flowPath) {
  const shipped = JSON.parse(fs.readFileSync(shippedPath, 'utf8'));
  let current = [];
  if (fs.existsSync(flowPath)) {
    const raw = fs.readFileSync(flowPath, 'utf8').trim();
    current = raw ? JSON.parse(raw) : [];
  }
  if (!Array.isArray(current) || !Array.isArray(shipped)) {
    throw new Error('flow file is not a JSON array');
  }
  const ids = new Set(shipped.map(n => n.id));
  const kept = current.filter(n => !ids.has(n.id));
  const merged = kept.concat(shipped);
  if (JSON.stringify(merged) === JSON.stringify(current)) {
    console.log('cysoar: Cy360 events flow is current');
    return;
  }
  const tmp = path.join(path.dirname(flowPath), '.flows.json.cy360-tmp');
  fs.writeFileSync(tmp, JSON.stringify(merged, null, 2));
  fs.renameSync(tmp, flowPath);
  console.log('cysoar: Cy360 events flow installed in ' + flowPath);
}

try {
  main(process.argv[2], process.argv[3]);
} catch (err) {
  console.error('cysoar: could not install the Cy360 events flow: ' + err.message);
}
