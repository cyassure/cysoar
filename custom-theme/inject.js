/**
 * inject.js — CyAssure editor injections
 * Adds "← CyAssure360" home link to the sidebar
 *
 * NOTE: HOME_URL still points at the pre-rebrand domain (cy360.cycentra.com).
 * This is a live infra decision (what is Cy360's actual current portal domain
 * post-rebrand?), not something to guess here — flagged back to Deepak/g-cyra-mgr
 * for an explicit answer rather than silently picking a new domain. Update this
 * once that's confirmed.
 */
(function () {
  'use strict';

  const HOME_URL   = 'https://cy360.cycentra.com';
  const HOME_LABEL = '← CyAssure360 Home';

  function addHomeLink() {
    if (document.getElementById('cyassure-home-link')) return;

    // Try multiple possible sidebar containers
    const target =
      document.getElementById('red-ui-sidebar-tabs-content') ||
      document.getElementById('red-ui-sidebar') ||
      document.querySelector('.red-ui-sidebar');

    if (!target) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'cyassure-home-link';
    wrapper.innerHTML =
      '<a href="' + HOME_URL + '" target="_blank" rel="noopener noreferrer" id="cyassure-home-anchor">' +
        '<span class="cyassure-home-icon">⌂</span>' +
        '<span>' + HOME_LABEL + '</span>' +
      '</a>';

    target.insertBefore(wrapper, target.firstChild);
    console.log('[CyAssure] Home link injected');
  }

  // Poll until RED is available and editor is ready
  let attempts = 0;
  const interval = setInterval(function () {
    attempts++;
    if (attempts > 60) { clearInterval(interval); return; } // give up after 30s

    if (typeof RED !== 'undefined' && RED.menu) {
      clearInterval(interval);
      // Try immediately and again after a short delay for DOM to settle
      addHomeLink();
      setTimeout(addHomeLink, 500);
      setTimeout(addHomeLink, 2000);
    }
  }, 500);

})();
