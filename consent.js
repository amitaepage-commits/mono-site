// Cookie consent + Google Tag Manager (GTM-PJBH8MV3), with Google Consent Mode v2.
// Tag Manager itself loads only after Accept.
// Analytics and ad storage start denied. Accept switches them on; Decline keeps them off.
// The choice is remembered in this browser (localStorage "mono_consent").
(function () {
  var KEY = 'mono_consent', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied', analytics_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
    wait_for_update: 500
  });
  if (saved === 'granted') {
    gtag('consent', 'update', {
      ad_storage: 'granted', analytics_storage: 'granted',
      ad_user_data: 'granted', ad_personalization: 'granted'
    });
  }

  // Google Tag Manager: loads only after Accept (now, or on an earlier visit).
  // Before that, nothing from Google Tag Manager or Analytics loads at all.
  var gtmOn = false;
  function loadGtm() {
    if (gtmOn) return; gtmOn = true;
    (function (w, d, s, l, i) {
      w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      var f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
      j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-PJBH8MV3');
  }
  if (saved === 'granted') loadGtm();

  if (saved === 'granted' || saved === 'denied') return;

  function choose(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (v === 'granted') {
      gtag('consent', 'update', {
        ad_storage: 'granted', analytics_storage: 'granted',
        ad_user_data: 'granted', ad_personalization: 'granted'
      });
      loadGtm();
    }
    var b = document.getElementById('cookies');
    if (b) b.remove();
  }
  function show() {
    var b = document.createElement('div');
    b.id = 'cookies';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookies');
    b.innerHTML = '<p>We use cookies to see how people find Mono. <a href="privacy.html">Privacy</a></p>' +
      '<div><button type="button" class="pill" data-v="denied">Decline</button>' +
      '<button type="button" class="pill on" data-v="granted">Accept</button></div>';
    b.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (v) choose(v);
    });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
