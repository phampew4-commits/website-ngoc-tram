/* =====================================================================
   CUỘN KHỚP KHUNG (trang chủ) — 24/12 anh dặn: kéo chuột tới mục nào cao trọn màn hình thì dừng đúng khung mục đó, không trượt lố sang mục khác.
   · Tự đo: mục cao xấp xỉ màn hình (97–104%) mới khớp; mục dài hay ngắn hơn vẫn cuộn tự do.
   · Không dùng scroll-snap của CSS: đã thử, lăn nhẹ một nấc chuột là bị kéo về chỗ cũ, không ra khỏi mục được.
   · Chuột / bàn di: sắp chạm tới mép mục thì trang tự trượt nốt vào khung. Điện thoại: thả tay gần khung thì chỉnh nhẹ cho khớp.
   ===================================================================== */
(function cuonKhop() {
  var DAI = window.DI ? 1000 : 620   /* trang chủ có món đi xuyên trang (js/di-xuyen.js): trượt chậm hơn cho kịp nhìn */, GAN = .6, KE = 1.15;   /* thời gian trượt; khoảng bắt (số lần chiều cao màn hình) khi đang cuộn, và khi đang đứng khớp khung */
  var NHIP = 650, gLuc = -1e4, gDon = 0, gBuoc = 0;   /* nhịp đổi dòng trong mục giữ lại (ms); mục nào muốn nhanh hơn thì đặt --nhip trong css (Charm 380) */
  var MEP = 300, day = 0, lucMoi = -1e4, nho = false, lucTruot = -1e4;   /* 25/12 anh báo kéo mãi mới sang mục khác: MEP = đứng ở dòng đầu / cuối bao lâu; day = đáy của cú vuốt trước (đà đã tắt tới đâu); nho = cú vuốt mới tới lúc trang đang đứng nhịp, để dành chứ không nuốt */
  var chot = -1e4, ghim = [];   /* mục giữ lại khi cuộn (data-khop="ghim"): [đầu, cuối]; bên trong cuộn tự do, chỉ khớp ở hai đầu */
  var moc = [], dang = false, xong = -1e4, dinh = 0, cuoi = 0, lucCuoi = 0, don = 0, nghe = false, raf = 0, cham = false, troi = 0;
  function cao() { return innerHeight; }
  function do_() {
    var h = document.documentElement.clientHeight || cao();
    moc = [].filter.call(document.querySelectorAll('main section'), function (s) { var c = s.offsetHeight / h; return (c >= .97 && c <= 1.04) || s.getAttribute('data-khop') === 'khung'; })   /* 'khung': mục cao hơn màn một chút trên điện thoại vẫn khớp ở đầu mục (Nhẫn) */
      .map(function (s) { return Math.round(s.getBoundingClientRect().top + scrollY); });
    ghim = [].map.call(document.querySelectorAll('[data-khop="ghim"]'), function (s) { var t = Math.round(s.getBoundingClientRect().top + scrollY); return [t, t + s.offsetHeight - h, +getComputedStyle(s).getPropertyValue('--n') || 8, +getComputedStyle(s).getPropertyValue('--nhip') || NHIP]; }).filter(function (g) { return g[1] - g[0] > 40; });
    ghim.forEach(function (g) { moc.push(g[0], g[1]); });
    canh();
  }
  function trongGhim(huong) { var y = scrollY; return ghim.some(function (g) { return huong > 0 ? y >= g[0] - 3 && y < g[1] - 3 : huong < 0 ? y > g[0] + 3 && y <= g[1] + 3 : y > g[0] + 3 && y < g[1] - 3; }); }
  function oDay(y) { return ghim.filter(function (o) { return y >= o[0] - 3 && y <= o[1] + 3; })[0]; }
  function nhip() { var g = oDay(scrollY); return g ? g[3] : NHIP; }
  function nac(huong) {   // chỗ của dòng kế trong mục giữ lại; dòng cuối nằm đúng cuối mục: cú sau là sang mục khác, không có cú nào "vuốt mà không đổi gì"
    var y = scrollY, g = oDay(y), b = (g[1] - g[0]) / Math.max(1, g[2] - 1);
    return Math.max(g[0], Math.min(g[1], Math.round(g[0] + b * (Math.round((y - g[0]) / b) + huong))));
  }
  function quaGhim() { var y = scrollY, h = cao(); return ghim.some(function (g) { return y >= g[1] - 3 && y < g[1] + h; }); }   // vừa hết phần giữ lại: một cú là sang mục sau
  function ke(huong) {   // mốc gần nhất theo hướng đang cuộn
    var y = scrollY, r = null;
    moc.forEach(function (t) { if (huong > 0 ? t > y + 3 : t < y - 3) { if (r === null || Math.abs(t - y) < Math.abs(r - y)) r = t; } });
    return r;
  }
  function khop() { return moc.some(function (t) { return Math.abs(t - scrollY) <= 3; }); }
  function truot(den, dai) {
    cancelAnimationFrame(raf); lucTruot = performance.now(); nho = false;
    if (GIAM) { scrollTo({top: den, behavior: 'instant'}); dang = false; return; }
    var tu = scrollY, t0 = 0; dang = true;
    raf = requestAnimationFrame(function b(t) {
      t0 = t0 || t; var p = Math.min(1, (t - t0) / dai), k = window.DI ? 1 - Math.pow(1 - Math.pow(p, 1.6), 3) : 1 - Math.pow(1 - p, 4);   // vào nhanh, đáp êm
      scrollTo({top: tu + (den - tu) * k, behavior: 'instant'});
      if (p < 1) raf = requestAnimationFrame(b); else { dang = false; xong = performance.now(); }
    });
  }
  function trongKhungCuon(el, dy) {   // đang rê trên bảng có thanh cuộn riêng thì để yên
    for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true;
    }
    return /hidden|clip/.test(getComputedStyle(document.body).overflowY);
  }
  function lan(ev) {
    if (ev.ctrlKey || ev.defaultPrevented || Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || !ev.deltaY) return;
    var nay = ev.timeStamp, dy = ev.deltaY * (ev.deltaMode === 1 ? 32 : ev.deltaMode === 2 ? cao() : 1), lon = Math.abs(dy), cach = nay - lucCuoi;
    /* cú vuốt mới: nghỉ tay một lúc, hoặc đà cú trước đã tắt dần mà lực lại tăng lên. Đà bàn di chỉ nhỏ dần nên không bị tính nhầm */
    if (day && lon < day) day = lon; else if (!day && lon < dinh * .6) day = lon;
    var moi = cach > 160 || (day && lon > day * 1.8 + 14 && nay - lucMoi > 200);
    if (moi) { day = 0; lucMoi = nay; }
    clearTimeout(hen); hen = setTimeout(function () { chinh(.05); }, 220);   /* lệch vài chục px thì về lại khung */
    dinh = moi ? lon : Math.max(dinh, lon); cuoi = lon; lucCuoi = nay;
    if (dang || nay - chot < MEP) { ev.preventDefault(); if (moi && (!dang || nay - lucTruot > 280)) nho = true; return; }   /* đang trượt, hoặc vừa tới đầu / cuối mục giữ lại */
    if (nho) { moi = true; nho = false; }
    if (moi) xong = -1e4;
    /* đà còn lại của cú vuốt bàn di (nhỏ dần) thì nuốt hết; bánh xe chuột (đều nhau) chỉ nuốt một nhịp ngắn */
    if (!moi && nay - xong < (lon < dinh * .85 ? 1600 : 420)) { ev.preventDefault(); return; }
    if (trongKhungCuon(ev.target, dy)) return;
    if (trongGhim(dy)) {   /* trong mục giữ lại (24/12 anh dặn lướt chậm lại): một cú vuốt / một nấc bánh xe = đúng một dòng, mỗi dòng đứng ít nhất NHIP; đà bàn di nhỏ dần thì bỏ, còn kéo đều tay thì đi tiếp */
      ev.preventDefault(); troi = 0;
      if (moi || dy * gDon < 0) { gDon = 0; gBuoc = 0; }
      gDon += dy;
      if (nay - gLuc < nhip() || (gBuoc ? lon < dinh * .6 || Math.abs(gDon) < 140 : Math.abs(gDon) < 12)) return;
      var y = scrollY, m = nac(dy > 0 ? 1 : -1), g = oDay(y);
      gLuc = nay; gDon = 0; gBuoc++;
      scrollTo({top: m, behavior: 'instant'}); if (m === g[0] || m === g[1]) { xong = chot = nay; } return;
    }
    var h = cao(), dung = khop() || (dy > 0 && quaGhim()), t = ke(dy > 0 ? 1 : -1);
    if (t === null) return;
    var xa = Math.abs(t - scrollY);
    /* trình duyệt trượt êm nên scrollY trễ hơn cú lăn: cộng phần đang trôi dở, không thì vọt qua mục trước khi kịp bắt */
    troi = cach < 200 ? troi * .72 + lon : lon;
    if (xa > h * (dung ? KE : GAN) + troi) return;
    troi = 0;
    ev.preventDefault();
    if (cach > 260) don = 0;
    don += dy;
    if (Math.abs(don) < 12) return;   // chạm khẽ bàn di thì chưa tính
    don = 0; truot(t, Math.min(DAI + 160, DAI * (.55 + .5 * xa / h)));
  }
  function canh() {   // chỉ chặn lăn chuột khi ở gần mục trọn màn; chỗ khác trình duyệt tự cuộn, không thêm việc
    var y = scrollY, h = cao(), can = moc.some(function (t) { return Math.abs(t - y) < h * 1.5; });
    if (can === nghe) return; nghe = can;
    if (can) addEventListener('wheel', lan, {passive: false}); else removeEventListener('wheel', lan, {passive: false});
  }

  /* điện thoại, trong mục giữ lại: một cú vuốt = một dòng (kéo mãi không thả thì mỗi NHIP thêm một dòng); ở dòng đầu / cuối thì trang cuộn như thường */
  [].forEach.call(document.querySelectorAll('[data-khop="ghim"]'), function (s) {
    var y0 = 0, x0 = 0, giu = 0, so = 0;   /* giu: 0 chưa rõ · 1 mình giữ · 2 để trình duyệt cuộn */
    s.addEventListener('touchstart', function (ev) { var t = ev.touches[0]; y0 = t.clientY; x0 = t.clientX; giu = ev.touches.length > 1 || GIAM ? 2 : 0; so = 0; }, {passive: true});
    s.addEventListener('touchmove', function (ev) {
      if (giu === 2) return; var t = ev.touches[0], d = y0 - t.clientY;
      if (!giu) { if (!d && t.clientX === x0) return; if (Math.abs(t.clientX - x0) > Math.abs(d) || !ev.cancelable || !trongGhim(d)) { giu = 2; return; } giu = 1; }
      if (ev.cancelable) ev.preventDefault();
      var nay = ev.timeStamp; if (Math.abs(d) < (so ? 110 : 22) || (so && nay - gLuc < nhip()) || !trongGhim(d)) return;
      gLuc = nay; so++; y0 = t.clientY; scrollTo({top: nac(d > 0 ? 1 : -1), behavior: 'instant'});
    }, {passive: false});
  });

  /* điện thoại: thả tay, trang trôi hết đà mà còn lệch ít thì chỉnh vào khung */
  var hen = 0, tay = false;
  function chinh(gan) {
    if (tay || dang || trongKhungCuon(null, 1) || trongGhim(0)) return; cham = false;
    var y = scrollY, h = cao(), t = null;
    moc.forEach(function (m) { if (t === null || Math.abs(m - y) < Math.abs(t - y)) t = m; });
    if (t !== null && Math.abs(t - y) > 2 && Math.abs(t - y) < h * (gan || .2)) truot(t, 420);
  }
  addEventListener('touchstart', function () { tay = true; cham = true; if (dang) { cancelAnimationFrame(raf); dang = false; } }, {passive: true});
  function nhac() { tay = false; clearTimeout(hen); hen = setTimeout(function () { chinh(.2); }, 160); }
  addEventListener('touchend', nhac, {passive: true}); addEventListener('touchcancel', nhac, {passive: true});
  addEventListener('scroll', function () { canh(); if (cham && !dang) { clearTimeout(hen); hen = setTimeout(function () { chinh(.2); }, 160); } }, {passive: true});
  addEventListener('keydown', function () { if (dang) { cancelAnimationFrame(raf); dang = false; } });

  var doHen = 0; function doLai() { clearTimeout(doHen); doHen = setTimeout(do_, 120); }
  if (window.ResizeObserver) new ResizeObserver(doLai).observe(document.querySelector('main') || document.body);
  addEventListener('resize', doLai); addEventListener('load', doLai); do_();
})();
