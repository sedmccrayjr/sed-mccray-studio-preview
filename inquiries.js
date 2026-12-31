// Cookie-free traffic counts and opt-in Google Analytics. This does not receive inquiry form data.
(() => {
  const id = 'G-HG8THGHY84';
  const key = 'sms-analytics-choice-v1';
  const attributionKey = 'sms-analytics-source-v1';
  const origin = 'https://www.sedmccraystudio.com';
  const pages = {
    '/': 'Studio home',
    '/home/': 'Wedding pricing',
    '/corporate-conferences/': 'Corporate events',
    '/events-portraits/': 'Event and portrait pricing',
    '/portfolio/': 'Portfolio',
    '/portfolio/weddings/': 'Weddings',
    '/portfolio/engagements/': 'Engagements',
    '/portfolio/headshots-portraits/': 'Headshots and portraits',
    '/portfolio/events/': 'Events and families',
    '/privacy.html': 'Privacy policy',
    '/thank-you.html': 'Thank you',
    '/404.html': 'Page not found'
  };
  const path = location.pathname.replace(/index\.html$/, '');
  const safePath = Object.hasOwn(pages, path) ? path : '/404.html';
  const page = {page_location: origin + safePath, page_title: pages[safePath], page_referrer: ''};
  // Recognize only common traffic sources; never pass raw search or campaign values.
  const sourceMap = {
    'google.com': 'google', 'www.google.com': 'google',
    'bing.com': 'bing', 'www.bing.com': 'bing',
    'facebook.com': 'facebook', 'www.facebook.com': 'facebook', 'm.facebook.com': 'facebook', 'l.facebook.com': 'facebook',
    'instagram.com': 'instagram', 'www.instagram.com': 'instagram', 'l.instagram.com': 'instagram',
    'pinterest.com': 'pinterest', 'www.pinterest.com': 'pinterest',
    'linkedin.com': 'linkedin', 'www.linkedin.com': 'linkedin', 'lnkd.in': 'linkedin',
    'chatgpt.com': 'chatgpt', 'www.chatgpt.com': 'chatgpt', 'perplexity.ai': 'perplexity', 'www.perplexity.ai': 'perplexity'
  };
  const sourceHosts = Object.keys(sourceMap);
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  function readChoice() {
    if (privacySignal) return 'no';
    try {
      const value = localStorage.getItem(key);
      return value === 'yes' || value === 'no' ? value : null;
    } catch (_) { return null; }
  }
  let choice = readChoice();
  // Only measure known public pages. Respect saved refusals and browser signals.
  let beaconStarted = false;
  function startCloudflare() {
    if (beaconStarted || choice === 'no' || location.origin !== origin ||
        safePath === '/404.html' || safePath === '/thank-you.html' ||
        /[?#]/.test(document.referrer)) return;
    beaconStarted = true;
    const beacon = document.createElement('script');
    beacon.type = 'module';
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.referrerPolicy = 'no-referrer';
    beacon.setAttribute('data-cf-beacon', JSON.stringify({
      token: '853bcaf91a4d4482830e630e27449f91', spa: false
    }));
    document.head.append(beacon);
  }
  let started = false;
  let script;
  const consent = {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  };
  // A dedicated queue avoids transmitting existing third-party dataLayer messages.
  function tag() { window.smsAnalyticsLayer.push(arguments); }
  function start() {
    if (choice !== 'yes' || started || !Object.hasOwn(pages, safePath)) return;
    startCloudflare();
    started = true;
    window['ga-disable-' + id] = false;
    window.smsAnalyticsLayer = [];
    tag('consent', 'default', consent);
    tag('consent', 'update', {...consent, analytics_storage: 'granted'});
    tag('js', new Date());
    const params = new URLSearchParams(location.search);
    let referrerHost = '';
    try { referrerHost = new URL(document.referrer).hostname; } catch (_) {}
    const utmSource = (params.get('utm_source') || '').toLowerCase();
    const allowedSources = [...new Set(Object.values(sourceMap)), 'newsletter'];
    let source = allowedSources.includes(utmSource) ? utmSource
      : sourceHosts.includes(referrerHost) ? sourceMap[referrerHost] : '(direct)';
    const medium = (params.get('utm_medium') || '').toLowerCase();
    const allowedMediums = ['organic', 'social', 'paid_social', 'cpc', 'email', 'referral'];
    let trafficMedium = allowedMediums.includes(medium) && source !== '(direct)' ? medium
      : ['google', 'bing'].includes(source) ? 'organic'
      : ['facebook', 'instagram', 'pinterest', 'linkedin'].includes(source) ? 'social'
      : source === '(direct)' ? '(none)' : 'referral';
    // Keep only the vetted categories during this tab's session, so internal navigation
    // does not turn a known source into direct traffic. Do not store attribution before consent.
    try {
      if (['sedmccraystudio.com', 'www.sedmccraystudio.com', location.hostname].includes(referrerHost) && !allowedSources.includes(utmSource)) {
        const saved = JSON.parse(sessionStorage.getItem(attributionKey));
        if (saved && (allowedSources.includes(saved.source) || saved.source === '(direct)')
            && (allowedMediums.includes(saved.medium) || saved.medium === '(none)')) {
          source = saved.source;
          trafficMedium = saved.medium;
        }
      }
      sessionStorage.setItem(attributionKey, JSON.stringify({source, medium: trafficMedium}));
    } catch (_) {}
    const safeConfig = {
      ...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      restricted_data_processing: true, url_passthrough: false, ads_data_redaction: true,
      campaign_source: source, campaign_medium: trafficMedium,
      campaign_name: '(not set)', campaign_id: '(not set)', campaign_term: '(not set)', campaign_content: '(not set)',
      cookie_flags: 'SameSite=Lax;Secure', cookie_expires: 2592000, cookie_update: false
    };
    tag('set', safeConfig);
    tag('config', id, safeConfig);
    tag('event', 'page_view', {...page, send_to: id});
    script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id + '&l=smsAnalyticsLayer';
    document.head.append(script);
  }
  function clearCookies() {
    const domains = ['', location.hostname, '.sedmccraystudio.com', 'sedmccraystudio.com'];
    const names = document.cookie.split(';').map(c => c.split('=')[0].trim())
      .filter(n => n === '_ga' || n === '_gid' || /^_ga_[A-Za-z0-9]+$/.test(n));
    for (const name of names) for (const domain of domains) {
      document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
    }
  }
  function stop() {
    window['ga-disable-' + id] = true;
    if (started) {
      script?.remove();
      window.smsAnalyticsLayer.length = 0;
      // The disable flag prevents the loaded Google library from sending more events.
      // Start fresh on the next navigation; do not send a withdrawal ping.
    }
    clearCookies();
    try { sessionStorage.removeItem(attributionKey); } catch (_) {}
  }
  document.addEventListener('click', e => {
    if (choice !== 'yes' || !started || !window.smsAnalyticsLayer) return;
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    const channel = link.hash === '#contact' && link.origin === location.origin ? 'form'
      : link.hostname === 'my.sedmccraystudio.com' ? 'studio'
      : link.protocol === 'mailto:' ? 'email' : link.protocol === 'tel:' ? 'phone' : null;
    if (channel) tag('event', 'inquiry_click', {
      ...page, send_to: id, channel,
      placement: link.closest('header') ? 'header' : link.closest('.copy') ? 'intro'
        : link.closest('#about') ? 'about' : 'contact'
    });
  }, true);

  const panel = document.createElement('section');
  panel.className = 'sms-analytics-panel';
  panel.setAttribute('aria-label', 'Website analytics choices');
  panel.innerHTML = '<h2 id="sms-analytics-heading">Your privacy choices</h2><p>Cloudflare measures visits without cookies. Allow analytics to also enable Google Analytics cookies and contact link tracking. Decline to turn off Google Analytics and skip Cloudflare on future page loads. <a href="/privacy.html">Privacy policy</a>.</p><div class="sms-analytics-actions"><button type="button" data-choice="no">Decline analytics</button><button type="button" data-choice="yes">Allow analytics</button></div>';
  panel.setAttribute('aria-labelledby', 'sms-analytics-heading');
  if (privacySignal) {
    panel.querySelector('p').textContent = 'Analytics is off because your browser sent a privacy signal.';
    const close = panel.querySelector('[data-choice="no"]');
    close.textContent = 'Close';
    close.removeAttribute('data-choice');
    panel.querySelector('[data-choice="yes"]').remove();
    close.addEventListener('click', () => {
      render(false);
      settings.focus({preventScroll:true});
    });
  }
  panel.hidden = true;
  document.body.append(panel);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'sms-analytics-settings';
  settings.textContent = 'Privacy settings';
  settings.setAttribute('aria-expanded', String(!panel.hidden));
  settings.setAttribute('aria-controls', 'sms-analytics-panel');
  panel.id = 'sms-analytics-panel';
  const privacyLink = [...document.querySelectorAll('a[href]')].reverse().find(a => a.pathname === '/privacy.html' && !panel.contains(a));
  if (privacyLink) privacyLink.after(settings);
  else {
    const area = document.createElement('div');
    area.className = 'sms-analytics-footer';
    area.append(settings);
    document.body.append(area);
  }
  function render(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }
  settings.addEventListener('click', () => {
    render(panel.hidden);
    if (!panel.hidden) panel.querySelector('button').focus();
  });
  panel.addEventListener('click', e => {
    const selected = e.target.closest('button[data-choice]')?.dataset.choice;
    if (privacySignal || !selected) return;
    const previouslyStarted = started;
    choice = selected;
    try { localStorage.setItem(key, choice); } catch (_) {}
    if (choice === 'yes') {
      // A previously loaded tag is never restarted in the same document.
      if (previouslyStarted && window['ga-disable-' + id]) { location.reload(); return; }
      start();
    } else stop();
    render(false);
    // Preserve the current scroll and focus the next privacy control only if visible.
    if (settings.getBoundingClientRect().top < innerHeight && settings.getBoundingClientRect().bottom > 0) settings.focus({preventScroll:true});
  });
  function syncChoice() {
    choice = readChoice();
    if (choice !== 'yes') {
      stop();
      if (choice === null) startCloudflare();
    }
    else if (!started) start();
    else if (window['ga-disable-' + id]) location.reload();
    render(false);
  }
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) syncChoice(); });
  window.addEventListener('pageshow', event => { if (event.persisted) syncChoice(); });
  if (choice === 'yes') start();
  else if (choice === 'no') stop();
  else startCloudflare();
})();
