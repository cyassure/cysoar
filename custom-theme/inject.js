/**
 * inject.js — CyCentra editor injections
 * Adds "← CyCentra360" home link to the sidebar
 */
(function () {
  'use strict';

  const HOME_URL   = 'https://cy360.cycentra.com';
  const HOME_LABEL = '← CyCentra360 Home';

  function addHomeLink() {
    if (document.getElementById('cycentra-home-link')) return;

    // Try multiple possible sidebar containers
    const target =
      document.getElementById('red-ui-sidebar-tabs-content') ||
      document.getElementById('red-ui-sidebar') ||
      document.querySelector('.red-ui-sidebar');

    if (!target) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'cycentra-home-link';
    wrapper.innerHTML =
      '<a href="' + HOME_URL + '" target="_blank" rel="noopener noreferrer" id="cycentra-home-anchor">' +
        '<span class="cycentra-home-icon">⌂</span>' +
        '<span>' + HOME_LABEL + '</span>' +
      '</a>';

    target.insertBefore(wrapper, target.firstChild);
    console.log('[CyCentra] Home link injected');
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
