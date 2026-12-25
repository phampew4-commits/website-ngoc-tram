/* =====================================================================
   MỤC NHẪN (trang chủ) — 24/12 anh duyệt: ảnh cận tràn nền đen, nhiều chiếc đổi lần lượt, không có hàng chọn theo giá hay kiểu dáng.
   · Tên, giá, còn hàng lấy từ kho lúc mở trang: chiếc bán rồi tự ẩn.
   · Thêm chiếc: cắt ảnh vào img/nhan/ (<mã>-1600.webp, <mã>-900.webp vuông, nền tối; <mã>-tay.webp dọc 3:4) rồi thêm một dòng dưới đây.
     x, y = tâm mặt nhẫn trên ảnh vuông (0…1); to = phóng ảnh cho mặt nhẫn các chiếc to ngang nhau.
   ===================================================================== */
(function nhan() {
  var muc = $('#nhan'); if (!muc) return;
  var NHAN = [
    {ma: 'SP026921', x: .57, y: .42, to: 1.12}, {ma: 'CT10UXL2', x: .61, y: .47, to: 1.12}, {ma: 'SP024455', x: .5, y: .53, to: 1.1},
    {ma: 'SP023207', x: .54, y: .5, to: 1.18}, {ma: 'CT10UWET', x: .55, y: .43, to: 1.12}, {ma: 'CT10UXWC', x: .58, y: .42, to: 1.05},
    {ma: 'CT10UZ5O', x: .48, y: .44, to: 1.18}, {ma: 'SP023240', x: .52, y: .48, to: 1.2}, {ma: 'SP023191', x: .52, y: .42, to: 1.05}, {ma: 'CT10UX2V', x: .53, y: .5, to: 1.2}
  ];
  var G = 'img/nhan/', EM = 'cubic-bezier(.16,1,.3,1)', NGHI = 3200, NGHI_BAM = 7000;   /* 25/12 anh xin tự cuộn: mỗi chiếc đứng chừng 4 giây rưỡi (tính cả lúc chuyển); khách vừa tự bấm / kéo thì đợi lâu hơn rồi chạy tiếp */
  var san = $('.nh-anh', muc), mon = $('.nh-mon', muc), xem = $('.nh-xem', muc), tay = $('.nh-tay div', muc), dem = $('.nh-dem', muc);
  var L = [], i = 0, luot = 0, tuChay = !GIAM, bam = false, re = false, thay = false, hen = 0;
  function so2(n) { return (n < 10 ? '0' : '') + n; }
  function chay(el, k, dai, tuy) {
    if (GIAM || !el || !el.animate) return Promise.resolve();
    var a = el.animate(k, Object.assign({duration: dai, easing: EM, fill: 'backwards'}, tuy || {})); return a.finished.catch(function () {});
  }
  function dat(k) {   // đặt ảnh sao cho mặt nhẫn rơi đúng chỗ, dù màn hình ngang hay dọc
    if (!k || !k.im) return;
    var w = muc.clientWidth, h = muc.clientHeight, doc = w <= 900, c = (doc ? Math.max(w * 1.3, h * .72) : Math.max(h * 1.12, w * .7)) * k.to;
    k.im.style.width = k.im.style.height = c + 'px'; k.im.style.left = w * (doc ? .54 : .69) - c * k.x + 'px'; k.im.style.top = h * (doc ? .43 : .49) - c * k.y + 'px';
  }
  function nap(k) {
    if (k.xong) return k.xong;
    var a = k.im = new Image(), b = k.tay = new Image(); a.alt = b.alt = ''; a.decoding = b.decoding = 'async'; a.draggable = b.draggable = false;
    a.sizes = '(max-width:900px) 130vw, 80vw'; a.srcset = G + k.ma + '-900.webp 900w, ' + G + k.ma + '-1600.webp 1600w'; a.src = G + k.ma + '-900.webp'; b.src = G + k.ma + '-tay.webp';
    return k.xong = Promise.all([a, b].map(function (m) { return m.decode ? m.decode().catch(function () {}) : 0; }));
  }
  function chu(dong) {
    var k = L[i], t = k.x_.ten.replace(/ovoan/gi, 'ovan'), v = (t.match(/vàng \d+K/i) || (k.x_.mo_ta || '').match(/vàng \d+K/i) || [''])[0];
    t = t.replace(/\s*vàng \d+K\s*$/i, ''); v = v && v.charAt(0).toUpperCase() + v.slice(1);
    mon.innerHTML = '<b><span>' + e(t) + '</span></b>' + '<i><span>' + gia(k.x_.gia) + '</span></i>' + (v ? '<small><span>' + e(v) + '</span></small>' : '');
    xem.href = linkSp(k.x_); dem.innerHTML = '<b>' + so2(i + 1) + '</b> / ' + so2(L.length);
    if (dong) [].forEach.call(mon.children, function (o, n) { chay(o.firstChild, [{transform: 'translateY(110%)'}, {transform: 'none'}], 900, {delay: n * 70}); });
  }
  function sang(huong) {
    if (L.length < 2) return;
    var l = ++luot, cu = L[i], sau = (i + huong + L.length) % L.length, k = L[sau]; clearTimeout(hen);
    [].forEach.call(mon.children, function (o, n) { chay(o.firstChild, [{transform: 'none'}, {transform: 'translateY(-110%)'}], 320, {delay: n * 30, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards'}); });
    Promise.all([nap(k), new Promise(function (r) { setTimeout(r, GIAM ? 0 : 300); })]).then(function () {
      if (l !== luot) return;
      i = sau;
      /* 24/12 anh báo nền đen trơ: ảnh rời đi còn giữ độ mờ 0, vòng sau quay lại đúng chiếc đó là mất hình → huỷ lượt rời đi cũ (giữ sẵn ở k.di; ảnh đã gỡ khỏi trang thì getAnimations không thấy) */
      if (k.di) { k.di.cancel(); k.di = null; }
      dat(k); k.im.style.transform = ''; san.appendChild(k.im); chu(true);
      chay(k.im, [{opacity: 0, transform: 'translateX(' + huong * 9 + '%) scale(1.06)'}, {opacity: 1, transform: 'none'}], 1100);
      if (!GIAM && cu.im.animate) cu.di = cu.im.animate([{opacity: 1, transform: cu.im.style.transform || 'none'}, {opacity: 0, transform: 'translateX(' + -huong * 9 + '%)'}], {duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'});
      tay.appendChild(k.tay); chay(k.tay, [{clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.18)'}, {clipPath: 'inset(0 0 0 0)', transform: 'none'}], 1000);
      setTimeout(function () { [san, tay].forEach(function (o) { while (o.children.length > 1) o.removeChild(o.firstChild); }); if (l === luot) henChay(); }, GIAM ? 0 : 1120);
      nap(L[(i + huong + L.length) % L.length]);
    });
  }
  function henChay() { clearTimeout(hen); if (tuChay && thay && !re && !document.hidden) hen = setTimeout(function () { bam = false; sang(1); }, bam ? NGHI_BAM : NGHI); }
  function tuBam(h) { bam = true; sang(h); }
  /* đang rê chuột / đứng phím ở nút Xem chiếc này thì đứng yên, kẻo bấm nhầm sang chiếc khác */
  (function (o) {
    o.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') { re = true; clearTimeout(hen); } });
    o.addEventListener('pointerleave', function () { if (re) { re = false; henChay(); } });
    o.addEventListener('focusin', function (ev) { if (ev.target.matches(':focus-visible')) { re = true; clearTimeout(hen); } });
    o.addEventListener('focusout', function () { if (re) { re = false; henChay(); } });
  })($('.nh-nut', muc));
  $('.nh-lui', muc).onclick = function () { tuBam(-1); }; $('.nh-toi', muc).onclick = function () { tuBam(1); };
  $('.nh-doi', muc).addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') tuBam(-1); else if (ev.key === 'ArrowRight') tuBam(1); });
  var g = null;
  muc.addEventListener('pointerdown', function (ev) { if (ev.button || ev.target.closest('a,button')) return; g = {x: ev.clientX, y: ev.clientY, id: ev.pointerId, keo: false, dx: 0}; });
  muc.addEventListener('pointermove', function (ev) {
    if (!g || ev.pointerId !== g.id) return; g.dx = ev.clientX - g.x;
    if (!g.keo && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(ev.clientY - g.y)) { g.keo = true; clearTimeout(hen); try { muc.setPointerCapture(g.id); } catch (er) {} }
    if (g.keo && L[i].im) L[i].im.style.transform = 'translateX(' + g.dx * .3 + 'px)';
  });
  function tha(ev) {
    if (!g || ev.pointerId !== g.id) return; var h = g; g = null; if (!h.keo) return;
    if (ev.type === 'pointerup' && Math.abs(h.dx) > 46) { tuBam(h.dx < 0 ? 1 : -1); return; }
    var m = L[i].im; chay(m, [{transform: m.style.transform}, {transform: 'none'}], 600); m.style.transform = ''; henChay();
  }
  muc.addEventListener('pointerup', tha); muc.addEventListener('pointercancel', tha);

  taiDuLieu.then(function () {
    NHAN.forEach(function (k) { var x = ds.filter(function (y) { return String(y.ma) === k.ma; })[0]; if (x && (!x.tt || x.tt === 'Còn hàng')) { k.x_ = x; L.push(k); } });
    if (!L.length) return;
    muc.hidden = false; muc.classList.toggle('nh-mot', L.length < 2); chu(false);
    var gan = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; gan.disconnect();
      nap(L[0]); dat(L[0]); san.appendChild(L[0].im); tay.appendChild(L[0].tay);
      var d = function () { dat(L[i]); }; if (window.ResizeObserver) new ResizeObserver(d).observe(muc); else addEventListener('resize', d);
      var dau = true;
      new IntersectionObserver(function (es) {
        thay = es[es.length - 1].isIntersecting;
        if (thay && dau) { dau = false; L[0].xong.then(function () { chay(san, [{opacity: 0, transform: 'scale(1.08)'}, {opacity: 1, transform: 'none'}], 1500); chu(true); if (L[1]) nap(L[1]); }); }
        henChay();
      }, {threshold: .5}).observe(muc);
    }, {rootMargin: '900px 0px'});
    gan.observe(muc); document.addEventListener('visibilitychange', henChay);
  });
})();
