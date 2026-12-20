'use strict';
// CySOAR's settings: the user's own /data/settings.js (kept on the data
// volume, so an image update never replaces it) plus the Cy360 signature
// check in front of every http-in node. The image starts Node-RED with this
// file (--settings) so existing installs get the check too.
const base = require(process.env.CYSOAR_USER_SETTINGS || '/data/settings.js');
const { middleware } = require('./cy360-verify.js');

const own = base.httpNodeMiddleware;
base.httpNodeMiddleware = [middleware].concat(Array.isArray(own) ? own : (typeof own === 'function' ? [own] : []));
module.exports = base;
