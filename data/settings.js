/**
 * CyCentra Node-RED Settings
 * Password: cycentra2024
 */
module.exports = {

  uiPort: 1880,

  // ── Auth ───────────────────────────────────────────────────────────────────
  // Use bcryptjs to generate a password hash for the admin user:
  // node -e "console.log(require('bcryptjs').hashSync('yournewpassword', 8))"

  adminAuth: {
    type: 'credentials',
    users: [{
      username:    'admin@cycentra.com', // default admin user
      password:    '$2b$08$CuU98CKlSpbEa5wZGXQgne7aHOkztseZ28VdsDAyB080wMJT5voOa', // hash for default password 'cycentra2024'
      permissions: '*',
    }],
  },

  flowFile:         '/data/flows.json',
  credentialSecret: 'cycentra-secret-change-me',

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
