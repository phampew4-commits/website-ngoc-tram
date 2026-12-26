/* =====================================================================
   MỤC CHARM (trang chủ) — 24/12 anh duyệt kiểu B: nền tối, từng chiếc hiện lên thật lớn, ẢNH CHỤP GỐC làm mờ viền bằng CSS (anh dặn: không tách nền); một cú vuốt là một chiếc.
   · Tên, giá, còn hàng lấy từ kho lúc mở trang: chiếc bán rồi tự nhường chỗ cho chiếc dự bị phía dưới.
   · Thêm chiếc: cắt vuông quanh charm bằng thiet-ke-trang-chu/ban-5-charm-tram/khungthat.py ra img/charm-that/ (<mã>-1400, -760 .webp) rồi thêm một dòng vào C.
   · Giữ lại khi cuộn: data-khop="ghim" (js/cuon-khop.js).
   ===================================================================== */
(function charmTan() {
  var muc = $('#charm'); if (!muc) return;
  var SO = 4, C = [   /* 26/12 anh dặn rút gọn còn 4 chiếc */
    {ma: '26418', ten: 'Hồ lô băng'}, {ma: '25793', ten: 'Bướm trắng'}, {ma: '25798', ten: 'Nho phỉ thuý'}, {ma: '23776', ten: 'Cỏ bốn lá'},
    /* dự bị */ {ma: '25811', ten: 'Hoa ngọc trai'}, {ma: '25375', ten: 'Bướm phỉ thuý'}, {ma: '23786', ten: 'Hoa phỉ thuý'}, {ma: '25789', ten: 'Hồ lô treo ngọc trai'}, {ma: '25800', ten: 'Hạt đậu lam băng'}, {ma: '23788', ten: 'Hoa phỉ thuý lục'}, {ma: '26267', ten: 'Hoa mai lam ngọc'}, {ma: '23984', ten: 'Cá ngựa lam ngọc'}
  ];
  var kho = conHang('charm'), L = [];
  C.forEach(function (c) { var x = kho.filter(function (y) { return y.ma === c.ma; })[0]; if (x && L.length < SO) L.push({c: c, x: x}); });
  if (L.length < 3) return;
  muc.hidden = false; muc.style.setProperty('--n', L.length);
  var san = $('.chm-san', muc), mon = $('.chm-mon', muc), xem = $('.chm-xem', muc), dang = -1, theo = false, hen = 0;
  var O = L.map(function (m) { var o = document.createElement('div'); o.className = 'chm-o'; san.appendChild(o); return o; });
  function nap(i) {
    var o = O[i]; if (!o || o.firstChild) return; var a = new Image(); a.alt = ''; a.decoding = 'async';
    a.src = 'img/charm-that/' + L[i].c.ma + (innerWidth > 900 || devicePixelRatio > 2.2 ? '-1400' : '-760') + '.webp'; o.appendChild(a);
  }
  function chu() { var m = L[dang]; mon.innerHTML = '<b>' + e(m.c.ten) + '</b><p>' + gia(m.x.gia) + '</p>'; xem.href = linkSp(m.x); xem.setAttribute('aria-label', 'Xem charm ' + m.c.ten); }
  function doi(i) {
    if (i === dang) return; var dau = dang < 0, h = i > dang ? 1 : -1; dang = i;
    O.forEach(function (o, k) { var d = Math.max(-2, Math.min(2, k - i)); o.dataset.d = d; o.style.setProperty('--d', d); });
    clearTimeout(hen); mon.style.setProperty('--h', h);
    if (dau || GIAM) { chu(); return; }
    mon.classList.add('an'); hen = setTimeout(function () { chu(); mon.classList.remove('an'); if (mon.animate) mon.animate([{opacity: 0, transform: 'translateY(' + 26 * h + 'px)'}, {opacity: 1, transform: 'none'}], {duration: 360, easing: 'cubic-bezier(.16,1,.3,1)'}); }, 100);
  }
  function tinh() {
    theo = false; var r = muc.getBoundingClientRect(), d = r.height - innerHeight;
    if (d > 40) doi(Math.max(0, Math.min(L.length - 1, Math.floor((-r.top + 6) / (d / L.length)))));
  }
  function nghe() { if (!theo) { theo = true; requestAnimationFrame(tinh); } }
  doi(0);
  new IntersectionObserver(function (es) {
    if (es[es.length - 1].isIntersecting) { L.forEach(function (m, i) { nap(i); }); tinh(); addEventListener('scroll', nghe, {passive: true}); } else removeEventListener('scroll', nghe);
  }, {rootMargin: '700px 0px'}).observe(muc);
})();
