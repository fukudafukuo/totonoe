/* GA4 click tracking for BOOTH / Gumroad links (delegated, no personal data), and the visit source on Gumroad links. */
(function () {
  'use strict';
  function eventFor(href) {
    if (href.indexOf('booth.pm') !== -1) {
      if (href.indexOf('items/9143928') !== -1) return 'click_booth_resolve_buy';
      if (href.indexOf('items/9143931') !== -1) return 'click_booth_resolve_trial';
      if (href.indexOf('items/8663073') !== -1) return 'click_booth_buy';
      if (href.indexOf('items/8892910') !== -1) return 'click_booth_trial';
      if (href.indexOf('items/9047647') !== -1) return 'click_booth_win';
      if (href.indexOf('items/9548158') !== -1) return 'click_booth_portrait_trial';
      if (href.indexOf('items/9548168') !== -1) return 'click_booth_portrait_buy';
      if (href.indexOf('items/9579944') !== -1) return 'click_booth_faceshape_trial';
      if (href.indexOf('items/{{BOOTH_SET_ID}}') !== -1) return 'click_booth_faceshape_set';
      if (href.indexOf('items/9579947') !== -1) return 'click_booth_faceshape_buy';
      if (href.indexOf('totonoe-plugin.booth.pm') === -1) return 'click_booth_other';
      return 'click_booth_shop';
    }
    if (href.indexOf('gumroad.com') !== -1) {
      if (href.indexOf('gumroad.com/l/totonoe-skin-retouch-trial') !== -1) return 'click_gumroad_trial';
      if (href.indexOf('gumroad.com/l/totonoe-skin-retouch-resolve-trial') !== -1) return 'click_gumroad_resolve_trial';
      if (href.indexOf('gumroad.com/l/totonoe-skin-retouch-resolve') !== -1) return 'click_gumroad_resolve_buy';
      if (href.indexOf('gumroad.com/l/totonoe-skin-retouch') !== -1) return 'click_gumroad_buy';
      if (href.indexOf('gumroad.com/l/totonoe-portrait-trial') !== -1) return 'click_gumroad_portrait_trial';
      if (href.indexOf('gumroad.com/l/totonoe-portrait') !== -1) return 'click_gumroad_portrait_buy';
      if (href.indexOf('gumroad.com/l/totonoe-face-shape-trial') !== -1) return 'click_gumroad_faceshape_trial';
      if (href.indexOf('gumroad.com/l/totonoe-face-shape-bundle') !== -1) return 'click_gumroad_faceshape_set';
      if (href.indexOf('gumroad.com/l/totonoe-face-shape') !== -1) return 'click_gumroad_faceshape_buy';
      return 'click_gumroad';
    }
    return null;
  }
  /* Where this visit came from (a site name only, e.g. chatgpt / google) and the first page seen.
     Kept for this tab only (sessionStorage) and passed to Gumroad as utm_content / utm_term. */
  var KEY = 'totonoe_from';
  function clean(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function nameFor(host) {
    host = String(host || '').toLowerCase().replace(/^www\./, '');
    var map = [
      [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, 'chatgpt'], [/(^|\.)gemini\.google\.com$/, 'gemini'],
      [/(^|\.)perplexity\.ai$/, 'perplexity'], [/(^|\.)claude\.ai$/, 'claude'], [/(^|\.)copilot\.microsoft\.com$/, 'copilot'],
      [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
      [/(^|\.)yahoo\.[a-z.]+$/, 'yahoo'], [/(^|\.)yandex\.[a-z.]+$/, 'yandex'], [/(^|\.)naver\.com$/, 'naver'], [/(^|\.)baidu\.com$/, 'baidu'],
      [/(^|\.)youtube\.com$|^youtu\.be$/, 'youtube'], [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, 'x'],
      [/(^|\.)reddit\.com$/, 'reddit'], [/(^|\.)note\.com$/, 'note'], [/(^|\.)substack\.com$/, 'substack'],
      [/(^|\.)gumroad\.com$/, 'gumroad'], [/(^|\.)booth\.pm$/, 'booth'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)facebook\.com$/, 'facebook'],
      [/(^|\.)deepseek\.com$/, 'deepseek'], [/(^|\.)doubao\.com$/, 'doubao'], [/(^|\.)kimi\.com$|(^|\.)kimi\.moonshot\.cn$/, 'kimi'],
      [/(^|\.)yuanbao\.tencent\.com$/, 'yuanbao'], [/(^|\.)tongyi\.aliyun\.com$|(^|\.)qianwen\.com$/, 'qwen'],
      [/(^|\.)bilibili\.com$/, 'bilibili'], [/(^|\.)zhihu\.com$/, 'zhihu'], [/(^|\.)xiaohongshu\.com$/, 'xiaohongshu']
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(host)) return map[i][1];
    return clean(host);
  }
  function firstTouch() {
    var saved = null;
    try { saved = JSON.parse(window.sessionStorage.getItem(KEY)); } catch (err) { /* storage blocked */ }
    if (saved && saved.s) return saved;
    var src = '', ref = '', q = new URLSearchParams(window.location.search).get('utm_source');
    if (q) { src = q.indexOf('.') !== -1 ? nameFor(q) : clean(q); }
    if (!src && document.referrer) {
      try { ref = new URL(document.referrer).hostname; } catch (err) { ref = ''; }
      if (ref && ref === window.location.hostname) src = 'unknown';
      else if (ref) src = nameFor(ref);
    }
    var path = clean(window.location.pathname.replace(/index\.html$/, '').replace(/\/+/g, '-')) || 'top';
    var touch = { s: src || 'direct', p: path };
    try { window.sessionStorage.setItem(KEY, JSON.stringify(touch)); } catch (err) { /* storage blocked */ }
    return touch;
  }
  function mark(a, touch) {
    var u = new URL(a.href);
    if (!/(^|\.)gumroad\.com$/.test(u.hostname) || !u.searchParams.get('utm_source')) return;
    u.searchParams.set('utm_content', touch.s);
    u.searchParams.set('utm_term', touch.p);
    a.href = u.toString();
  }
  try {
    var touch = firstTouch();
    var links = document.querySelectorAll('a[href*="gumroad.com"]');
    for (var i = 0; i < links.length; i++) mark(links[i], touch);
  } catch (err) { /* never break the page */ }

  document.addEventListener('click', function (e) {
    try {
      if (typeof window.gtag !== 'function') return;
      var t = e.target;
      var a = t && t.closest ? t.closest('a[href]') : null;
      if (!a) return;
      var href = a.href || a.getAttribute('href') || '';
      var name = eventFor(href);
      if (!name) return;
      var sec = a.closest('section, header, footer');
      var loc = sec ? (sec.id || sec.tagName.toLowerCase()) : a.tagName.toLowerCase();
      window.gtag('event', name, {
        link_url: href,
        link_location: loc,
        page_lang: document.documentElement.lang || '',
        transport_type: 'beacon'
      });
    } catch (err) { /* never break navigation */ }
  }, true);
})();
