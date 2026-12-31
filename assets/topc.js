/* スマホで見ている人が、このページをパソコンに送るためのボタン。プラグインはパソコンで使うので、スマホからはそのまま試せない。 */
(function () {
  'use strict';
  try {
    if (!window.matchMedia || !window.matchMedia('(hover:none) and (pointer:coarse) and (max-width:820px)').matches) return;
    var d = document, ja = (d.documentElement.lang || '').indexOf('ja') === 0;
    var label = ja ? 'このページをパソコンに送る' : 'Send this page to your computer';
    var copied = ja ? 'リンクをコピーしました' : 'Link copied';
    var url = window.location.origin + window.location.pathname + '?utm_source=phone&utm_medium=share&utm_campaign=to_pc';
    var bars = d.querySelectorAll('.cta');
    if (!bars.length) return;
    var css = d.createElement('style');
    css.textContent = '@media(min-width:761px){.cta{flex-wrap:wrap}.cta>:first-child{flex:1 1 0}}.cta .topc{flex:0 0 100%;min-height:44px;margin:0;padding:8px 12px;border:1px solid currentColor;border-radius:0;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:700;line-height:1.5;text-align:center;-webkit-appearance:none;appearance:none}';
    d.head.appendChild(css);
    function send(btn) {
      var how = navigator.share ? 'share' : (navigator.clipboard ? 'copy' : 'mail');
      if (typeof window.gtag === 'function') window.gtag('event', 'share_to_pc', { method: how, page_lang: d.documentElement.lang || '' });
      if (how === 'share') navigator.share({ title: d.title, url: url }).catch(function () { /* 閉じただけのとき */ });
      else if (how === 'copy') navigator.clipboard.writeText(url).then(function () { btn.textContent = copied; });
      else window.location.href = 'mailto:?subject=' + encodeURIComponent(d.title) + '&body=' + encodeURIComponent(url);
    }
    [bars[0], bars[bars.length - 1]].forEach(function (bar, i, all) {
      if (i && bar === all[0]) return;
      var b = d.createElement('button');
      b.type = 'button'; b.className = 'topc'; b.textContent = label;
      b.addEventListener('click', function () { send(b); });
      bar.appendChild(b);
    });
  } catch (err) { /* ページの表示を止めない */ }
})();
