/* 体验增强补丁：无封面书籍统一使用内置通用封面
   以独立文件分发，避免每次都要整包重发 app.js。加载顺序在 app.js 之后。 */
(function () {
  var SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" width="240" height="320">'
    + '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#46516d"/><stop offset=".55" stop-color="#2c3550"/><stop offset="1" stop-color="#1a2131"/></linearGradient>'
    + '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#e8d09b"/><stop offset="1" stop-color="#b3913f"/></linearGradient></defs>'
    + '<rect width="240" height="320" fill="url(#bg)"/>'
    + '<rect x="0" y="0" width="16" height="320" fill="#0f1420"/>'
    + '<rect x="16" y="0" width="1.5" height="320" fill="rgba(255,255,255,.18)"/>'
    + '<rect x="27" y="18" width="192" height="284" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="1"/>'
    + '<g stroke="url(#gold)" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round">'
    + '<path d="M120 120c-12-8-28-10-40-6v54c12-4 28-2 40 6"/>'
    + '<path d="M120 120c12-8 28-10 40-6v54c-12-4-28-2-40 6"/>'
    + '<path d="M120 120v54"/></g>'
    + '<g fill="rgba(255,255,255,.22)"><rect x="78" y="240" width="84" height="4" rx="2"/>'
    + '<rect x="90" y="254" width="60" height="4" rx="2"/></g></svg>';
  var GENERIC = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG);
  window.__genericCover = GENERIC;

  function usable(u) {
    u = String(u || '');
    if (!/^https?:\/\//i.test(u)) return false;
    if (/(?:placeholder|nopic|noimg|nocover|no-cover|default_?cover|blank|transparent)\./i.test(u)) return false;
    return /(?:image|images|cover|pic|bookimages|uploads|fmimg|\/img\/)/i.test(u) || /\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(u);
  }

  window.coverErr = function (el) {
    if (!el) return;
    el.onerror = null;
    el.src = GENERIC;
    el.classList.add('cover-generic');
  };

  /* 列表 / 书架 / 搜索结果的封面 */
  if (typeof coverHtml === 'function') {
    window.coverHtml = function (b) {
      var u = (b && b.cover) || '';
      var ok = usable(u);
      var src = ok ? u : GENERIC;
      return '<img src="' + esc(src) + '" alt="" loading="lazy"' + (ok ? '' : ' class="cover-generic"') + ' onerror="coverErr(this)">';
    };
  }

  /* 详情页大封面 */
  if (typeof renderDetail === 'function') {
    var origDetail = renderDetail;
    window.renderDetail = function (d, src, hint) {
      origDetail.apply(this, arguments);
      var dc = document.querySelector('#detailCover');
      if (!dc) return;
      dc.style.display = '';
      dc.onerror = function () { coverErr(dc); };
      var u = (d && d.cover) || '';
      if (!usable(u)) {
        dc.src = GENERIC;
        dc.classList.add('cover-generic');
      } else {
        dc.classList.remove('cover-generic');
      }
    };
  }

  /* 阅读历史缩略图 */
  if (typeof renderHistory === 'function') {
    var origHistory = renderHistory;
    window.renderHistory = function () {
      origHistory.apply(this, arguments);
      var list = document.querySelector('#historyList');
      if (!list) return;
      Array.prototype.forEach.call(list.querySelectorAll('.history-item'), function (it) {
        if (it.querySelector('img')) return;
        var img = document.createElement('img');
        img.src = GENERIC;
        img.className = 'cover-generic';
        img.alt = '';
        it.insertBefore(img, it.firstChild);
      });
    };
  }

  /* 翻页：弱化为轻微淡入 + 极小位移，不再整页滑动 */
  var st = document.createElement('style');
  st.textContent = '@keyframes pgIn{0%{opacity:.45;transform:translate3d(7px,0,0)}60%{opacity:.92}100%{opacity:1;transform:translate3d(0,0,0)}}'
    + '.reader-content.pg-in{animation:pgIn .18s ease-out both}'
    + '.page-turn{display:none!important}';
  document.head.appendChild(st);

  if (typeof showFlip === 'function') {
    window.showFlip = function (html, dir, onDone) {
      var el = document.getElementById('pageTurn');
      if (el) {
        el.classList.remove('turn-next', 'turn-prev');
        el.classList.add('hidden');
        el.innerHTML = '';
      }
      if (typeof onDone === 'function') { try { onDone(); } catch (e) { } }
      var c = document.getElementById('readerContent');
      if (c) {
        c.classList.remove('pg-in');
        void c.offsetWidth;
        c.classList.add('pg-in');
      }
      if (typeof state !== 'undefined' && state.reader) state.reader.turning = false;
    };
  }
})();
