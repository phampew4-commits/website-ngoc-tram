/* =====================================================================
   MỤC NHẪN (trang chủ) — 27/12/2026 anh duyệt "mảng ảnh kín màn": ba ô ảnh gốc, lần lượt đổi chiếc.
   · Tên, giá, còn hàng lấy từ kho lúc mở trang: chiếc bán rồi tự bỏ qua. Không tách nền, không ghép ảnh.
   · Thêm chiếc: ảnh vuông cỡ 700/1200/2400 vào img/nhan-that/<mã>-<số>-<cỡ>.webp rồi thêm một mục vào O dưới đây: [ảnh, tâm ảnh].
   ===================================================================== */
(function nhan() {
  var muc = $('#nhan'); if (!muc) return;
  /* $ và $$ của web tìm trên cả trang, không nhận phạm vi */
  function Q(s, c) { return c.querySelector(s); }
  function QQ(s, c) { return [].slice.call(c.querySelectorAll(s)); }
  var G = 'img/nhan-that/', gan = false, hen = 0, den = 0, giu = -1;
  var O = [
    {lop: 'a', cho: 'max(45vw, 100vh)', anh: [['CT10UXWC-1', '56% 40%'], ['CT10UXL2-1', '52% 48%'], ['CT10UWET-3', '52% 45%']]},   // ô lớn: nhẫn cầm trên tay
    {lop: 'c', cho: 'max(28vw, 50vh)', anh: [['CT10UX2V-2', '50% 46%'], ['SP023207-1', '52% 46%'], ['CT10UWET-1', '51% 46%']]},
    {lop: 'd', cho: '56vw', anh: [['SP024455-0', '50% 52%'], ['CT10UZ5O-2', '50% 45%'], ['SP026921-3', '50% 55%']]}
  ];
  function ma(a) { return a.split('-')[0]; }
  function mon(m) { return ds.filter(function (y) { return String(y.ma) === m && (!y.tt || y.tt === 'Còn hàng'); })[0]; }
  function dich(k) { return k.ten.replace(/ovoan/gi, 'ovan').replace(/\s*vàng \d+K\s*$/i, ''); }
  function ten(k) { return '<span class="nh-ten"><b>' + e(dich(k)) + '</b><i>' + gia(k.gia) + '</i></span>'; }
  function hinh(o, x, dau) {
    return '<img' + (dau ? ' class="nh-san" loading="lazy"' : '') + ' style="--p:' + x[1] + '" sizes="(max-aspect-ratio:1/1) 100vw, ' + o.cho + '" srcset="' + [700, 1200, 2400].map(function (c) { return G + x[0] + '-' + c + '.webp ' + c + 'w'; }).join(', ') + '" src="' + G + x[0] + '-700.webp" alt="" decoding="async" draggable="false">';
  }
  function gan_(o, k) { o.el.href = linkSp(k); o.el.setAttribute('aria-label', dich(k) + ', ' + gia(k.gia)); }

  function doi() {
    var o = O[[1, 0, 2][den++ % 3]], i = -1, n, t;
    if (O.indexOf(o) !== giu) for (n = 1; n < o.con.length; n++) {   // bỏ qua chiếc đang hiện ở ô khác
      t = (o.i + n) % o.con.length; if (!O.some(function (q) { return q !== o && ma(q.con[q.i][0]) === ma(o.con[t][0]); })) { i = t; break; }
    }
    if (i < 0) return henGio();
    var k = mon(ma(o.con[i][0])), d = document.createElement('div'); d.innerHTML = hinh(o, o.con[i]); var g = d.firstChild; o.i = i;
    g.decode().then(function () {
      var cu = Q('.nh-ten', o.el); o.el.insertBefore(g, cu); gan_(o, k);
      cu.animate([{opacity: 1}, {opacity: 0}], {duration: 350}).finished.then(function () { cu.outerHTML = ten(k); Q('.nh-ten', o.el).animate([{opacity: 0}, {opacity: 1}], {duration: 500}); });
      setTimeout(function () { var I = QQ('img', o.el); while (I.length > 1) I.shift().remove(); }, 1250); henGio();
    }, henGio);   // ảnh không tải được thì giữ nguyên chiếc đang hiện
  }
  function henGio() { clearTimeout(hen); if (gan && !GIAM && !document.hidden) hen = setTimeout(doi, 2300); }

  taiDuLieu.then(function () {
    var het = [], dung = {}; O.forEach(function (o) { het = het.concat(o.anh); });
    O.forEach(function (o) {
      o.con = o.anh.filter(function (x) { return mon(ma(x[0])); });
      if (!o.con.length) o.con = het.filter(function (x) { return mon(ma(x[0])); });   // ô hết hàng thì mượn chiếc của ô khác
      o.i = 0; o.con.some(function (x, n) { if (dung[ma(x[0])]) return false; o.i = n; return true; });
      if (o.con.length) dung[ma(o.con[o.i][0])] = 1;
    });
    if (O.some(function (o) { return !o.con.length; })) return;   // bán hết cả thì ẩn mục
    var h = O.map(function (o) { return '<a class="nh-o nh-' + o.lop + '">' + hinh(o, o.con[o.i], true) + ten(mon(ma(o.con[o.i][0]))) + '</a>'; });
    muc.innerHTML = h[0] + '<div class="nh-chu"><h2>Dáng ngọc <em>giữ phúc khí</em></h2><a class="nh-het" href="cua-hang.html?loai=nhan">Xem tất cả nhẫn</a></div>' + h[1] + h[2] + '<div class="nh-chan" aria-hidden="true"></div>';
    O.forEach(function (o, j) {
      o.el = Q('.nh-' + o.lop, muc); gan_(o, mon(ma(o.con[o.i][0])));
      o.el.onpointerenter = function (ev) { if (ev.pointerType === 'mouse') giu = j; }; o.el.onpointerleave = function () { giu = -1; };
    });
    /* lớp tan ở chân: cao dần theo đoạn đã cuộn quá đáy mục, đứng yên thì bằng 0 */
    var chan = Q('.nh-chan', muc), raf = 0, cu = -1;
    function ve() { raf = 0; var d = innerHeight - muc.getBoundingClientRect().bottom + Math.max(0, Math.min(60, muc.offsetHeight - innerHeight)), s = Math.max(0, Math.min(1, (d - 2) * 1.5 / (innerHeight * .26))); if (s !== cu) chan.style.transform = 'scaleY(' + (cu = s).toFixed(4) + ')'; }
    function cuon() { if (!raf) raf = requestAnimationFrame(ve); }
    new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) { addEventListener('scroll', cuon, {passive: true}); cuon(); } else removeEventListener('scroll', cuon); }).observe(muc); addEventListener('resize', cuon);
    /* còn cách ba màn hình là tải ảnh: bản nhẹ 700 làm nền hiện ngay, bản nét đè lên khi xong, khách không gặp ô trống */
    var som = new IntersectionObserver(function (es) {
      if (!es[es.length - 1].isIntersecting) return; som.disconnect();
      O.forEach(function (o) {
        var x = o.con[o.i], g = Q('img', o.el); if (g.complete && g.naturalWidth) return;
        o.el.style.background = '#cfc7ba url(' + G + x[0] + '-700.webp) ' + getComputedStyle(g).objectPosition + '/cover no-repeat'; g.loading = 'eager';
        g.addEventListener('load', function () { o.el.style.background = ''; }, {once: true});
      });
    }, {rootMargin: '300% 0px'}); som.observe(muc);
    muc.hidden = false; document.addEventListener('visibilitychange', henGio);
    new IntersectionObserver(function (es) { gan = es[es.length - 1].isIntersecting; document.documentElement.classList.toggle('nh-ne', gan); henGio(); }, {rootMargin: '-45% 0px -45% 0px'}).observe(muc);
  });
})();
