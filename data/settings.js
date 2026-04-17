/**
 * CyCentra Node-RED Settings — OIDC SSO Auth
 * Managed by CyCentra. Do not edit manually.
 */
'use strict';

// Allow self-signed / staging TLS certs for internal OIDC calls
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const OpenIDConnectStrategy = require('/usr/src/node-red/node_modules/passport-openidconnect');

const OIDC_ISSUER        = process.env.OIDC_ISSUER        || '';
const OIDC_CLIENT_ID     = process.env.OIDC_CLIENT_ID     || '';
const OIDC_CLIENT_SECRET = process.env.OIDC_CLIENT_SECRET || '';
const OIDC_REDIRECT_URI  = process.env.OIDC_REDIRECT_URI  || '';

module.exports = {

  uiPort: 1880,

  // Serve admin UI under /cysoar/ so nginx sub-path proxy works correctly
  httpAdminRoot: '/cysoar',

  // ── SSO Auth via CyCentra OIDC ─────────────────────────────────────────────
  adminAuth: {
    type: 'strategy',
    strategy: {
      name:       'openidconnect',
      label:      'Sign in with CyCentra SSO',
      icon:       'fa-lock',
      autoLogin:  true,
      strategy: OpenIDConnectStrategy,
      options: {
        issuer:           OIDC_ISSUER,
        authorizationURL: OIDC_ISSUER + '/authorize',
        tokenURL:         OIDC_ISSUER + '/token',
        userInfoURL:      OIDC_ISSUER + '/userinfo',
        clientID:         OIDC_CLIENT_ID,
        clientSecret:     OIDC_CLIENT_SECRET,
        callbackURL:      OIDC_REDIRECT_URI,
        scope:            ['email', 'profile'],
        // passport-openidconnect v0.1.x dispatches arity-4 as (iss, profile, context, done)
        verify: function(iss, profile, context, done) {
          const email =
            (profile && profile.emails && profile.emails[0] && profile.emails[0].value) ||
            (profile && profile._json && profile._json.email) ||
            (profile && profile.id) ||
            profile;
          return done(null, { username: String(email), permissions: '*' });
        },
      },
    },
    users: function(username) {
      return Promise.resolve({ username: username, permissions: '*' });
    },
  },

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
