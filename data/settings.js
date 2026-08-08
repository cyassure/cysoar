/**
 * CyAssure Node-RED Settings — IAP (Identity-Aware Proxy) mode
 * Authentication is handled upstream by oauth2-proxy + nginx auth_request.
 * No adminAuth needed here — only authenticated users reach this container.
 * Managed by CyAssure. Do not edit manually.
 */
'use strict';

module.exports = {

  uiPort: 1880,

  // Serve admin UI under /cysoar/ so nginx sub-path proxy works correctly
  httpAdminRoot: '/cysoar',

  flowFile:         '/data/flows.json',
  credentialSecret: process.env.SESSION_SECRET || 'cyassure-secret-change-me',

  // ── Static assets served at / ──────────────────────────────────────────────
  httpStatic: '/data/custom-theme',

  // ── Editor ─────────────────────────────────────────────────────────────────
  editorTheme: {

    // NOTE: no theme key — we use CSS overrides instead to avoid theme-collection issues

    page: {
      title:   'CyAssure',
      favicon: '/data/custom-theme/favicon.png',
      css:     '/data/custom-theme/custom.css',
      scripts: '/data/custom-theme/inject.js',
    },

    header: {
      title: 'CyAssure',
      image: '/data/custom-theme/logo.png',
    },

    login: {
      image: '/data/custom-theme/logo-login.png',
    },

    menu: {
      'menu-item-help': {
        label: 'Documentation',
        // NOTE: still the pre-rebrand domain — flagged, see inject.js's comment
        // for the same open question (what is the correct post-rebrand domain?).
        url:   'https://cycentra.com',
      },
    },

    // Re-enable full deploy button dropdown
    // (removing deployButton override restores the default dropdown)
  },

  contextStorage: {
    default:    { module: 'memory' },
    persistent: { module: 'localfilesystem' },
  },

  logging: {
    console: { level: 'info', metric: false, audit: false },
  },

  debugMaxLength: 1000,
};
