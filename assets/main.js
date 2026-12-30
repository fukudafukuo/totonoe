/* ============================================================
 * 価格・セール・Windows版の期間設定
 * 日付は日本時間(Asia/Tokyo)で判定する。from / to は両端を含む。
 * 比較価格(REGULAR_PRICE)は実際に販売している通常価格のみ。
 * 動作確認用に、URLへ ?date=2026-11-20 を付けるとその日付として表示する。
 * ============================================================ */
var REGULAR_PRICE = 9800;
var PERIODS = [
  { id: 'regular-beta',  from: '0000-01-01', to: '2026-11-15', price: 9800, sale: null,
    win: 'beta' },
  { id: 'regular-after', from: '2026-11-16', to: '9999-12-31', price: 9800, sale: null,
    win: 'official' }
];

(function () {
  'use strict';

  /* ---------- 日付と期間 ---------- */
  function todayJst() {
    try {
      var q = new URLSearchParams(location.search).get('date');
      if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
    } catch (e) {}
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit'
      }).format(new Date());
    } catch (e) {
      var d = new Date(Date.now() + 9 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    }
  }
  function currentPeriod(day) {
    for (var i = 0; i < PERIODS.length; i++) {
      if (day >= PERIODS[i].from && day <= PERIODS[i].to) return PERIODS[i];
    }
    return PERIODS[PERIODS.length - 1];
  }
  function yen(n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function applyPeriod() {
    var p = currentPeriod(todayJst());
    var onSale = p.price < REGULAR_PRICE;
    document.documentElement.setAttribute('data-period', p.id);

    // 価格表示
    var prices = document.querySelectorAll('.js-price');
    for (var i = 0; i < prices.length; i++) {
      var el = prices[i];
      if (onSale) {
        el.innerHTML =
          '<span class="sr-only">通常価格 </span><s class="price-was">' + yen(REGULAR_PRICE) + '</s>' +
          '<span class="sr-only">セール価格 </span><span class="price-now">' + yen(p.price) + '</span>' +
          '<span class="sale-tag">' + p.sale + '</span>';
      } else {
        el.innerHTML = '<span class="price-now">' + yen(REGULAR_PRICE) + '</span>';
      }
    }
    var untils = document.querySelectorAll('.js-until');
    for (var j = 0; j < untils.length; j++) {
      untils[j].textContent = onSale ? 'セールは' + p.until + 'まで（日本時間）' : '';
      untils[j].hidden = !onSale;
    }

    // Windows版の文言
    var betas = document.querySelectorAll('[data-win-beta]');
    var offs = document.querySelectorAll('[data-win-official]');
    for (var b = 0; b < betas.length; b++) betas[b].hidden = (p.win !== 'beta');
    for (var o = 0; o < offs.length; o++) offs[o].hidden = (p.win !== 'official');

    // バナー
    var banner = document.getElementById('banner');
    if (banner) {
      var html = '';
      if (onSale) {
        html = '<strong>' + p.sale + 'セール中</strong>　' + yen(REGULAR_PRICE) + ' から ' + yen(p.price) +
          '（' + p.until + 'まで）　<a href="#pricing">価格を見る</a>';
      } else if (p.win === 'beta') {
        html = 'Windows版の無料ベータを公開中です（2026年11月15日まで）　<a href="#windows">Windows版について</a>';
      }
      if (html) { banner.innerHTML = html; banner.hidden = false; } else { banner.hidden = true; }
    }
  }

  /* ---------- Before/After 比較スライダー ---------- */
  function initSlider(root) {
    var handle = root.querySelector('.cmp-handle');
    var pos = 50;
    // 写真は描き直さず、「Before」を切り抜く枠とつまみの位置だけを動かす（スマホで重くならないように）
    var img = root.querySelector('.img-before'), view = document.createElement('span'), wide = 0;
    view.className = 'cmp-view';
    img.parentNode.insertBefore(view, img);
    view.appendChild(img);
    root.classList.add('cmp-on');
    function draw() {
      var d = window.devicePixelRatio || 1, n = Math.round(wide * pos / 100 * d) / d;
      view.style.transform = 'translate3d(' + (n - wide) + 'px,0,0)';
      img.style.transform = 'translate3d(' + (wide - n) + 'px,0,0)';
      handle.style.transform = 'translate3d(' + n + 'px,0,0)';
    }
    function size() { wide = root.clientWidth; draw(); }
    if (window.ResizeObserver) new ResizeObserver(size).observe(root);
    else window.addEventListener('resize', size);
    function set(v, announce) {
      pos = Math.max(0, Math.min(100, v));
      draw();
      handle.setAttribute('aria-valuenow', String(Math.round(pos)));
      var lang = document.documentElement.lang || '';
      var p = Math.round(pos);
      handle.setAttribute('aria-valuetext', lang === 'en'
        ? 'Before on the left, After on the right. The divider is ' + p + '% from the left'
        : lang === 'zh-Hans' ? '左侧是 Before，右侧是 After。分界线在距左侧 ' + p + '% 的位置'
        : lang === 'zh-Hant' ? '左側是 Before，右側是 After。分界線在距左側 ' + p + '% 的位置'
        : lang === 'de' ? 'Links Before, rechts After. Die Trennlinie liegt ' + p + ' % vom linken Rand entfernt'
        : lang === 'es' ? 'Before a la izquierda, After a la derecha. El divisor está al ' + p + ' % desde la izquierda'
        : lang === 'pt-BR' ? 'Before à esquerda, After à direita. O divisor está a ' + p + '% da esquerda'
        : '左側がBefore、右側がAfter。境界は左から' + p + '%の位置');
    }
    function fromEvent(e) {
      var r = root.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    }
    var dragging = false, waiting = null;
    root.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button > 0) return;
      if (e.pointerType !== 'mouse') { // 縦のスクロールかもしれないので、横に動き始めるか指を離すまで待つ
        if (e.isPrimary) waiting = { id: e.pointerId, x: e.clientX, y: e.clientY };
        return;
      }
      dragging = true;
      try { root.setPointerCapture(e.pointerId); } catch (err) {}
      fromEvent(e);
    });
    root.addEventListener('pointermove', function (e) {
      if (waiting && e.pointerId === waiting.id) {
        var dx = Math.abs(e.clientX - waiting.x), dy = Math.abs(e.clientY - waiting.y);
        if (dx < 3 || dx < dy) return;
        waiting = null; dragging = true;
      }
      if (dragging) fromEvent(e);
    });
    function end() { dragging = false; waiting = null; }
    root.addEventListener('pointerup', function (e) { if (waiting && e.pointerId === waiting.id) fromEvent(e); end(); });
    root.addEventListener('pointercancel', end);
    root.addEventListener('lostpointercapture', end);
    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2, handled = true;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(pos - step);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(pos + step);
      else if (e.key === 'PageDown') set(pos - 10);
      else if (e.key === 'PageUp') set(pos + 10);
      else if (e.key === 'Home') set(0);
      else if (e.key === 'End') set(100);
      else handled = false;
      if (handled) e.preventDefault();
    });
    size();
    set(50);
  }

  /* ---------- 細部の比較タブ(JSなしでは全て縦に並ぶ) ---------- */
  // 節が近づいたら、その中の写真をまとめて読み込む。
  // 隠れているタブの写真や、切り抜いて見せる写真は、loading="lazy" だけだと見える瞬間まで読み込まれず、空白が見えるため
  function initNear() {
    var secs = document.querySelectorAll('main section');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var l = e.target.querySelectorAll('img[loading=lazy]');
        for (var j = 0; j < l.length; j++) l[j].loading = 'eager';
      });
    }, { rootMargin: '1000px 0px' });
    for (var i = 0; i < secs.length; i++) if (secs[i].querySelector('img[loading=lazy]')) io.observe(secs[i]);
  }

  function initTabs(root) {
    var figs = Array.prototype.slice.call(root.querySelectorAll('.fig'));
    if (figs.length < 2) return;
    root.classList.add('is-tabs');
    var nav = document.createElement('div');
    nav.className = 'tabs-nav';
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', '細部の比較');
    var btns = [];
    function select(i, focus) {
      figs.forEach(function (f, k) {
        f.hidden = (k !== i);
        btns[k].setAttribute('aria-selected', k === i ? 'true' : 'false');
        btns[k].tabIndex = (k === i) ? 0 : -1;
      });
      if (focus) btns[i].focus();
    }
    figs.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab-btn';
      b.setAttribute('role', 'tab');
      b.id = 'tab-' + i;
      b.setAttribute('aria-controls', f.id);
      b.textContent = f.getAttribute('data-tab-label');
      f.setAttribute('role', 'tabpanel');
      f.setAttribute('aria-labelledby', b.id);
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) {
        var n = figs.length, t = null;
        if (e.key === 'ArrowRight') t = (i + 1) % n;
        else if (e.key === 'ArrowLeft') t = (i - 1 + n) % n;
        else if (e.key === 'Home') t = 0;
        else if (e.key === 'End') t = n - 1;
        if (t !== null) { e.preventDefault(); select(t, true); }
      });
      nav.appendChild(b);
      btns.push(b);
    });
    root.insertBefore(nav, root.firstChild);
    select(0);
  }

  /* ---------- Vimeo / YouTube(クリックで読み込む軽量埋め込み) ---------- */
  function initVideo(a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (a.querySelector('iframe')) return;
      var yt = a.getAttribute('data-youtube');
      var f = document.createElement('iframe');
      if (yt) {
        f.src = 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0';
        f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      } else {
        f.src = 'https://player.vimeo.com/video/' + a.getAttribute('data-vimeo') + '?autoplay=1&dnt=1';
        f.allow = 'autoplay; fullscreen; picture-in-picture';
      }
      f.title = a.getAttribute('data-title') ||
        (/^(en|zh|de|es|pt)/.test(document.documentElement.lang) ? 'Totonoe Skin Retouch demo video' : 'Totonoe Skin Retouch デモ動画');
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      a.appendChild(f);
      f.focus();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyPeriod();
    var cmp = document.querySelectorAll('.cmp');
    for (var i = 0; i < cmp.length; i++) initSlider(cmp[i]);
    var tabs = document.querySelector('[data-tabs]');
    if (tabs) initTabs(tabs);
    initNear();
    var vids = document.querySelectorAll('[data-vimeo], [data-youtube]');
    for (var k = 0; k < vids.length; k++) initVideo(vids[k]);
  });
})();
