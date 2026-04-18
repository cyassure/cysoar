/**
 * CyCentra Node-RED Settings — IAP (Identity-Aware Proxy) mode
 * Authentication is handled upstream by oauth2-proxy + nginx auth_request.
 * No adminAuth needed here — only authenticated users reach this container.
 * Managed by CyCentra. Do not edit manually.
 */
'use strict';

module.exports = {

  uiPort: 1880,

  // Serve admin UI under /cysoar/ so nginx sub-path proxy works correctly
  httpAdminRoot: '/cysoar',

  flowFile:         '/data/flows.json',
  credentialSecret: process.env.SESSION_SECRET || 'cycentra-secret-change-me',

  // ── Static assets served at / ──────────────────────────────────────────────
  httpStatic: '/data/custom-theme',

  // ── Editor ─────────────────────────────────────────────────────────────────
  editorTheme: {

    // NOTE: no theme key — we use CSS overrides instead to avoid theme-collection issues

    page: {
      title:   'CyCentra',
      favicon: '/data/custom-theme/favicon.png',
      css:     '/data/custom-theme/custom.css',
      scripts: '/data/custom-theme/inject.js',
    },

    header: {
      title: 'CyCentra',
      image: '/data/custom-theme/logo.png',
    },

    login: {
      image: '/data/custom-theme/logo-login.png',
    },

    menu: {
      'menu-item-help': {
        label: 'Documentation',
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
