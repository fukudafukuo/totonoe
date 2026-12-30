/* 日本語のページを、日本語が入っていない設定のブラウザで開いた人に、読める言語のページへのリンクを出す。
   行き先は、そのページの <link rel="alternate" hreflang="..."> から選ぶ。自動では移動させない。
   閉じた人には、同じブラウザではもう出さない。 */
(function () {
  'use strict';
  var d = document, KEY = 'totonoe_lang_hint';
  var T = {
    'en': ['This page is in Japanese.', 'View in English', 'Close'],
    'zh-hans': ['本页面为日语。', '查看简体中文版', '关闭'],
    'zh-hant': ['本頁面為日文。', '查看繁體中文版', '關閉'],
    'de': ['Diese Seite ist auf Japanisch.', 'Auf Deutsch ansehen', 'Schließen'],
    'es': ['Esta página está en japonés.', 'Ver en español', 'Cerrar'],
    'pt-br': ['Esta página está em japonês.', 'Ver em português', 'Fechar']
  };
  function send(name, url, lang) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, { link_url: url, link_location: 'lang_hint', hint_lang: lang, page_lang: 'ja', transport_type: 'beacon' });
    } catch (err) { /* never break the page */ }
  }
  function run() {
    try { if (window.localStorage.getItem(KEY) === 'off') return; } catch (err) { /* storage blocked */ }
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    var to = {}, L = d.querySelectorAll('link[rel="alternate"][hreflang]'), lang = '', i;
    for (i = 0; i < L.length; i++) to[L[i].getAttribute('hreflang').toLowerCase()] = L[i].getAttribute('href');
    for (i = 0; i < langs.length; i++) {
      var l = String(langs[i]).toLowerCase();
      if (/^ja\b/.test(l)) return;
      if (lang) continue;
      if (/^zh/.test(l)) l = /hant|-tw|-hk|-mo/.test(l) ? 'zh-hant' : 'zh-hans';
      else if (/^pt/.test(l)) l = 'pt-br';
      else l = l.split('-')[0];
      if (to[l] && T[l]) lang = l;
    }
    if (!lang) lang = 'en';
    if (!to[lang]) return;

    var css = d.createElement('style');
    css.textContent =
      '.lh{position:fixed;z-index:60;left:10px;right:10px;bottom:20px;width:fit-content;margin:0 auto;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:8px 4px 8px 16px;background:#fff;color:#0e0c1d;border-radius:2px;box-shadow:0 0 0 1px rgba(14,12,29,.12),0 10px 34px rgba(0,0,0,.5);font:600 15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"PingFang SC","PingFang TC","Microsoft YaHei",sans-serif;letter-spacing:0}' +
      '.lh span{white-space:nowrap}' +
      '.lh a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;background:#7050e8;color:#fff;font-weight:700;text-decoration:none;border-radius:2px;white-space:nowrap}.lh a:hover{background:#5f3fd8;color:#fff}' +
      '.lh button{flex:none;width:44px;height:44px;padding:0;border:0;background:none;color:#4b4570;font:400 24px/1 system-ui,sans-serif;cursor:pointer}.lh button:hover{color:#0e0c1d}' +
      '.lh a:focus-visible,.lh button:focus-visible{outline:3px solid #7050e8;outline-offset:2px}' +
      '@media(max-width:430px){.lh{gap:10px;padding-left:12px;font-size:14px}.lh span{white-space:normal}.lh a{padding:0 12px}}' +
      '@media print{.lh{display:none}}';
    d.head.appendChild(css);

    var box = d.createElement('div'), s = d.createElement('span'), a = d.createElement('a'), x = d.createElement('button');
    box.className = 'lh'; box.lang = lang; box.setAttribute('role', 'region'); box.setAttribute('aria-label', T[lang][1]); box.setAttribute('data-nosnippet', '');
    s.textContent = T[lang][0];
    a.href = to[lang]; a.hreflang = lang; a.textContent = T[lang][1];
    x.type = 'button'; x.setAttribute('aria-label', T[lang][2]); x.textContent = '×';
    box.appendChild(s); box.appendChild(a); box.appendChild(x);
    function place() {
      var bar = d.querySelector('.botbar');
      box.style.bottom = (bar && bar.offsetHeight ? bar.offsetHeight + 10 : 20) + 'px';
    }
    a.addEventListener('click', function () { send('click_lang_hint', a.href, lang); });
    x.addEventListener('click', function () {
      try { window.localStorage.setItem(KEY, 'off'); } catch (err) { /* storage blocked */ }
      window.removeEventListener('resize', place);
      box.parentNode.removeChild(box);
    });
    d.body.appendChild(box);
    place(); window.addEventListener('resize', place);
    send('view_lang_hint', a.href, lang);
  }
  try { run(); } catch (err) { /* never break the page */ }
})();
