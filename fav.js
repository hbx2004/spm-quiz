/* 收藏功能（所有页面共用）：给每道题加 ☆/★，数据存在 localStorage */
(function () {
  var KEY = 'spm-fav-v1';
  var SEC = document.body.getAttribute('data-fav') || '';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function fullId(raw) { return SEC ? SEC + ':' + raw : raw; }

  function ensureStyle() {
    if (document.getElementById('favcss')) return;
    var s = document.createElement('style');
    s.id = 'favcss';
    s.textContent =
      '.favstar{border:0;background:none;cursor:pointer;font-size:17px;line-height:1;' +
      'color:#c3d0dd;padding:0 5px;flex:0 0 auto;transition:.15s;font-family:inherit}' +
      '.favstar:hover{color:#e8a33d;transform:scale(1.15)}' +
      '.favstar.on{color:#e8a33d}' +
      '.q{position:relative}' +
      '.q>.favstar{position:absolute;top:8px;right:10px}' +
      'details summary .favstar{margin-top:0}' +
      '.favbar{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;' +
      'color:#7b8b9c;text-decoration:none;padding:2px 9px;border-radius:12px}' +
      '.favbar:hover{background:rgba(255,255,255,.14);color:#fff}';
    document.head.appendChild(s);
  }

  function paint(btn, id) {
    var on = !!load()[id];
    btn.classList.toggle('on', on);
    btn.textContent = on ? '★' : '☆';
    btn.title = on ? '取消收藏' : '收藏这题';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function toggle(id) {
    var o = load();
    if (o[id]) delete o[id]; else o[id] = 1;
    save(o);
    Array.prototype.forEach.call(document.querySelectorAll('.favstar'), function (b) {
      if (b.getAttribute('data-fid') === id) paint(b, id);
    });
    document.dispatchEvent(new CustomEvent('favchange', { detail: { id: id } }));
  }

  function decorate(root) {
    var els = (root || document).querySelectorAll('.q[data-id]:not([data-favdone]), details[data-id]:not([data-favdone])');
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute('data-favdone', '1');
      var id = fullId(el.getAttribute('data-id'));
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'favstar';
      b.setAttribute('data-fid', id);
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        toggle(id);
      });
      paint(b, id);
      var sum = el.querySelector('summary');
      if (sum) {
        var chev = sum.querySelector('.chev');
        if (chev) sum.insertBefore(b, chev); else sum.appendChild(b);
      } else {
        el.appendChild(b);
      }
    });
  }

  function init() {
    ensureStyle();
    decorate();
    var mo = new MutationObserver(function () {
      clearTimeout(mo._t);
      mo._t = setTimeout(function () { decorate(); }, 60);
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SPMFav = {
    all: load,
    count: function () { return Object.keys(load()).length; },
    fullId: fullId
  };
})();
