/* TỪNG MỤC HIỆN LẦN LƯỢT KHI CUỘN TỚI (30/12). CSS: css/hien-muc.css
   Không đụng ba chỗ món đi xuyên trang đáp xuống (.di-o, .di-sp, .lb-khung). Mục đang thấy sẵn thì để yên. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !document.querySelector('.hero')) return;
  /* [khung để canh, các phần con ('' = chính nó), kiểu, thứ tự bắt đầu] */
  var NHOM = [
    /* phần tử có viền mảnh thì chỉ hiện rõ dần: trồi lên xong Safari iPhone vẽ thiếu nét viền trên */
    ['.bst .khung>a.nut', '', 'ro'], ['#noi-bat .them', '', 'ro'],
    ['.vb-chu', 'h2,.vb-phu,.vb-het,.vb-ds>li', innerWidth <= 900 ? 'len ro' : 'len'],
    
    ['.tk-buoc', 'li', 'len', 1],
    ['.ccm-chu', '.nut', 'len', 2],
    ['.fb-chu', 'h2,p'],
    ['#chay', '.hang:nth-child(odd)', 'trai'], ['#chay', '.hang:nth-child(even)', 'phai'],
    ['#san-pham .loc', '', 'ro', 1], ['#san-pham .them', '', 'ro'],
    ['.hd .khung>[data-hien]', 'details']
  ], THE = '#luoi .sp', xong = NHOM.map(function () { return false; });
  var daThe = new WeakSet(), hen = 0, H = innerHeight;

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); (x.target._hm || []).forEach(vao); x.target._hm = null; });
  }, {threshold: .15, rootMargin: '0px 0px -5% 0px'});
  /* khách vuốt mạnh (hơn 2,2px mỗi mili giây): bỏ chờ lượt, hiện nhanh để không thấy khoảng trống */
  var y0 = scrollY, t0 = performance.now(), toc = 0;
  addEventListener('scroll', function () { var t = performance.now(), y = scrollY; if (t - t0 > 12) { toc = Math.abs(y - y0) / Math.min(t - t0, 200); y0 = y; t0 = t; } }, {passive: true});
  function vao(n) {
    var k = +n.style.getPropertyValue('--hm-k') || 0;
    if (toc > 2.2 && performance.now() - t0 < 150) { k = 0; n.classList.add('hm-nhanh'); }
    n.classList.add('hm-vao');
    setTimeout(function () { n.removeAttribute('data-hm'); n.classList.remove('hm-vao', 'hm-nhanh'); n.style.removeProperty('--hm-k'); }, 1350 + k * 90);
  }
  function dau(goc, n, kieu, k) { n.setAttribute('data-hm', kieu || 'len'); n.style.setProperty('--hm-k', Math.min(k, 10)); if (kieu === 'mo') { cheo.push(n); if (cheo.length === 1) addEventListener('scroll', nghe, {passive: true}); nghe(); return; }
    (goc._hm = goc._hm || []).push(n); io.observe(goc); }
  /* ô đang bị che kín thì IntersectionObserver coi như không thấy, nên tự canh theo vị trí; hết ô chờ là thôi nghe cuộn */
  var cheo = [], raf = 0;
  function nghe() { if (!raf) raf = requestAnimationFrame(function () {
    raf = 0; cheo = cheo.filter(function (n) { var r = n.getBoundingClientRect(); if (r.top > innerHeight - Math.min(r.height * .2, innerHeight * .2) || r.bottom < 0) return true; vao(n); return false; });
    if (!cheo.length) removeEventListener('scroll', nghe);
  }); }
  function duoi(n) { return n.getBoundingClientRect().top > H * .9; }

  function quet() {
    hen = 0; H = innerHeight;
    NHOM.forEach(function (g, i) {
      if (xong[i]) return; var goc = document.querySelector(g[0]); if (!goc || !goc.offsetHeight) return;
      var con = g[1] ? goc.querySelectorAll(g[1]) : [goc]; if (!con.length) return;
      xong[i] = true; if (!duoi(goc)) return;
      if (g[1] && goc.hasAttribute('data-hien')) goc.removeAttribute('data-hien');   /* phần con tự hiện thì khung ngoài thôi trồi, khỏi hai hiệu ứng chồng nhau */
      [].forEach.call(con, function (n, j) { dau(goc, n, (g[2] || 'len').split(' ')[n.tagName === 'LI' && / ro/.test(g[2]) ? 1 : 0], (g[3] || 0) + j); });
    });
    [].forEach.call(document.querySelectorAll(THE), function (n) {
      if (daThe.has(n)) return; daThe.add(n); if (!n.offsetWidth || !duoi(n)) return;
      dau(n, n, 'len', Math.round((n.offsetLeft - n.parentNode.firstElementChild.offsetLeft) / Math.max(1, n.offsetWidth)));
    });
  }
  function goi() { if (!hen) hen = setTimeout(quet, 60); }
  quet();
  var mo = new MutationObserver(function (ds) { for (var i = 0; i < ds.length; i++) if (ds[i].type === 'attributes' || ds[i].addedNodes.length) return goi(); });
  ['#noiBat', '#lookbook', '#vong-ban', '#nhan', '#cam-nhan', '#luoi', '#tiktok', '#tcTtLuoi', '#chay', '#cau-chuyen', '#tuThietKe'].forEach(function (s) {
    var n = document.querySelector(s); if (n) mo.observe(n, {childList: true, subtree: s !== '#cam-nhan', attributes: true, attributeFilter: ['hidden']});
  });
  addEventListener('load', goi);
})();

/* MỖI MỤC MỘT MÀN DIỄN RIÊNG, chạy theo tay cuộn (30/12, anh chê bản trồi chữ đều nhau). q = mục đã vào màn được bao nhiêu phần (0 vừa ló, 1 trọn khung).
   Chỉ ghi thẳng translate / scale / rotate / clip-path / opacity lên đúng phần tử; tới đích là gỡ sạch. Chừa .di-o, .di-sp, .lb-khung cho món đi xuyên trang. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.querySelector('.hero')) return;
  var W, H, doc; function co() { W = document.documentElement.clientWidth; H = innerHeight; doc = W <= 900 && H > W; } co();
  function $$(m, s) { return [].slice.call(m.querySelectorAll(s)); }
  function kep(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function em(p) { return p * p * (3 - 2 * p); }                 /* êm hai đầu */
  function doan(q, a, b) { return em(kep((q - a) / (b - a))); }  /* phần đường đi từ a tới b */
  function dat(n, p, o) {   /* p = 1 là xong: trả phần tử về y như cũ */
    if (p >= 1) { if (n._d) { n._d.forEach(function (k) { n.style[k] = ''; }); n.style.transition = n.style.willChange = ''; n._d = 0; } return; }
    if (!n._d) { n._d = Object.keys(o);   /* chỉ gỡ đúng thứ mình đã đặt: 30/12 gỡ cả transform của js khác nên ảnh Khám phá thụt 4,5%, thấy giật */
      if (n.hasAttribute('data-hien')) n.removeAttribute('data-hien'); n.style.transition = 'none'; n.style.willChange = Object.keys(o).filter(function (k) { return k !== 'transformOrigin'; }).map(function (k) { return k === 'clipPath' ? 'clip-path' : k; }).join(','); }
    for (var k in o) n.style[k] = o[k];
  }
  function px(x) { return x.toFixed(1) + 'px'; }
  function tron(m, p, tu) { return 'inset(' + tu.map(function (x) { return (x * (1 - p)).toFixed(2) + '%'; }).join(' ') + ' round ' + px(m * (1 - p)) + ')'; }

  var MAN = {
    /* tên các loại hàng lùa vào từ hai bên, đan vào nhau */
    'bo-suu-tap': function (m, q) { bayLen(m, q); $$(m, '.ds-bst>li').forEach(function (n, i) { var p = doan(q, .2 + i * .04, .66 + i * .04); dat(n, p, doc ? {translate: px((i % 2 ? 1 : -1) * (1 - p) * W * .85) + ' 0'} : {translate: px((i % 2 ? 1 : -1) * (1 - p) * W * .24) + ' 0', opacity: kep(p * 2.4 - 1.2).toFixed(3)}); }); },
    /* thẻ đang nằm trên quầy, dựng đứng dậy lần lượt */
    'noi-bat': function (m, q) { $$(m, '#noiBat .sp:not(.di-sp)').forEach(function (n, i) { var p = doan(q, .36 + i * .1, .8 + i * .1); dat(n, p, {transform: 'perspective(900px) rotateX(' + (80 * (1 - p)).toFixed(2) + 'deg)', translate: '0 ' + px((1 - p) * H * .08), opacity: kep(p * 3).toFixed(3), transformOrigin: '50% 100%'}); }); },
    /* hai cụm chữ rất lớn khép lại, ôm lấy ảnh */
    'lookbook': function (m, q) { var p = doan(q, .1, .97); $$(m, '.lb-tu-t').forEach(function (n) { dat(n, p, {translate: px(-(1 - p) * W * .42) + ' 0', scale: (1 + 1.9 * (1 - p)).toFixed(4), transformOrigin: '100% 50%'}); }); $$(m, '.lb-tu-p').forEach(function (n) { dat(n, p, {translate: px((1 - p) * W * .42) + ' 0', scale: (1 + 1.9 * (1 - p)).toFixed(4), transformOrigin: '0 50%'}); }); },
    /* một khung ảnh nhỏ nở ra tới khi tràn màn */
    'kham-pha': function (m, q) { var p = doan(q, .4, 1); $$(m, '.kp-anh picture').forEach(function (n) { dat(n, p, {clipPath: tron(26, p, doc ? [16, 21, 24, 21] : [20, 9, 22, 58])}); }); $$(m, '.kp-anh img').forEach(function (n) { dat(n, p, {scale: (1 + .4 * (1 - p)).toFixed(4)}); }); },
    /* nhìn qua lòng một chiếc vòng, vòng mở rộng dần thành cả tấm ảnh */
    'vong-ban': function (m, q) { var p = doan(q, .38, 1), n = m.querySelector('.vb-hinh'); if (!n) return; var w = n.offsetWidth, h = n.offsetHeight, r0 = Math.min(w, h) * .2, r1 = Math.hypot(w * .54, h * .56) + 4; dat(n, p, {clipPath: 'circle(' + px(r0 + (r1 - r0) * p * p) + ' at 48% 50%)'}); $$(m, '.vb-anh').forEach(function (a) { dat(a, p, {scale: (1 + .3 * (1 - p)).toFixed(4)}); }); },
    /* cận cảnh viên ngọc tràn màn, máy lùi ra, ảnh thu về đúng ô, hai ô kia và chữ mở theo */
    'nhan': function (m, q) { mot(m, q, .8, nhanCho, nhanChay); },
    /* chuỗi ngọc hiện lên tại chỗ, từng hạt nối nhau quanh vòng */
    'tuThietKe': function (m, q) { var n = m.querySelector('.tk-vong3d'); if (n) mot(m, q, .7, function () { n.removeAttribute('data-hien'); n.classList.remove('hm-len'); n.classList.add('hm-cho'); if (n.hienLen) n.hienLen(false); }, function () { n.classList.remove('hm-cho'); n.classList.add('hm-len'); if (n.hienLen) n.hienLen(true); setTimeout(function () { n.classList.remove('hm-len'); }, 1000); }); },
    /* khối đá lùi về, câu chuyện sáng lên từng chữ theo nhịp đọc */
    'cau-chuyen': function (m, q) { var p = doan(q, .2, 1); $$(m, '.ccm-da').forEach(function (n) { dat(n, p, {scale: (1 + .35 * (1 - p)).toFixed(4), transformOrigin: doc ? '50% 0' : '100% 50%'}); }); var t = tu(m.querySelector('.ccm-chu>p')), k = kep((q - .55) / .43) * (t.length + 4); t.forEach(function (n, i) { var o = kep((k - i) / 4); dat(n, o, {opacity: (.14 + .86 * o).toFixed(3)}); }); },
    /* ba cột ảnh khách trượt ngược chiều nhau rồi vào hàng */
    'cam-nhan': function (m, q) { var p = doan(q, .15, 1); $$(m, '.fb-k').forEach(function (n, i) { dat(n, p, {translate: '0 ' + px((i % 2 ? -1 : 1) * (1 - p) * H * .75)}); }); },
    /* màn che kéo sang hai bên */
    'tiktok': function (m, q) { $$(m, '.tc-tt-h').forEach(function (n, i) { var p = doan(q, .34 + i * .1, .78 + i * .1); dat(n, p, {clipPath: 'inset(0 ' + (50 * (1 - p)).toFixed(2) + '% round 14px)'}); $$(n, 'video').forEach(function (v) { dat(v, p, {scale: (1 + .35 * (1 - p)).toFixed(4)}); }); }); }
  };
  /* năm ảnh hai bên chữ: bay từ dưới mép mục lên, quá đà nhẹ rồi lắng về, thân ảnh chao dần cho hết (lò xo tắt dần, tính sẵn nên chạy ngoài luồng chính). Chỉ máy tính. */
  function bayLen(m, q) {
    if (q > .02 && q < .12) q = 0;
    $$(m, '.bst-noi:not(.di-o)').forEach(function (a, i) {
      var s = a.firstChild, ro = a.offsetTop / Math.max(1, m.offsetHeight), nguong = Math.min(.9, .42 + ro * .72), d = i % 2 ? 1 : -1; if (!s || !s.animate) return;
      if (a._b === undefined && q >= nguong) a._b = 2;
      if (q <= .02 && a._b !== 0) { a._b = 0; if (a._ch) a._ch.cancel(); a._y = m.offsetHeight - a.offsetTop + 70; s.style.transform = 'translate(0,' + a._y + 'px)'; }
      if (a._b === undefined) { a._b = 0; a._y = m.offsetHeight - a.offsetTop + 70; s.style.transform = 'translate(0,' + a._y + 'px)'; }
      if (a._b === 0 && q >= nguong) {
        a._b = 1; var K = [], T = 2.5, w = 4.1 - i * .12, z = .7, wd = w * Math.sqrt(1 - z * z);
        for (var n = 0; n <= 150; n++) { var t = T * n / 150, het = Math.min(1, (1 - n / 150) / .2), g = Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)), l = Math.exp(-1.5 * t) * het; K.push({transform: 'translate(' + (d * 46 * Math.cos(2.9 * t) * l).toFixed(2) + 'px,' + (a._y * g * het).toFixed(2) + 'px) rotate(' + (d * 15 * Math.cos(3.3 * t) * l).toFixed(3) + 'deg)'}); }
        s.style.transform = ''; a._ch = s.animate(K, {duration: T * 1000, easing: 'linear'}); a._ch.onfinish = function () { a._ch = null; };
      }
    });
  }
  /* màn chạy theo thời gian: vào tới ngưỡng thì diễn trọn một lần; cuộn lên hẳn rồi xuống lại thì diễn lại */
  function mot(m, q, ng, cho, chay) {
    if (m._b === undefined) { if (q >= ng) { m._b = 2; return; } m._b = -1; }
    if (m._b === -1 || (q <= .02 && m._b !== 0)) { if (cho(m) === false) return; m._b = 0; }
    if (m._b === 0 && q >= ng) { m._b = 1; chay(m); }
  }
  function donNhan(m) { (m._an || []).forEach(function (a) { a.onfinish = null; a.cancel(); }); m._an = []; $$(m, '.hm-can').forEach(function (n) { n.remove(); }); }
  function nhanCho(m) {
    var a = m.querySelector('.nh-a'), g = a && a.querySelector('img'); if (!g || !m.animate) return false; donNhan(m);
    var d = document.createElement('div'), im = new Image(), ma = (g.getAttribute('src') || '').replace(/-700\.webp$/, ''); d.className = 'hm-can'; d.setAttribute('aria-hidden', 'true'); im.alt = ''; im.decoding = 'async'; im.style.objectPosition = getComputedStyle(g).objectPosition; d.style.visibility = 'hidden'; im.onload = function () { d.style.visibility = ''; }; d.appendChild(im); m.appendChild(d);
    var io = new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting) return; io.disconnect(); im.src = ma + '-700.webp'; var to = new Image(); to.src = ma + (doc ? '-1200' : '-2400') + '.webp'; to.decode().then(function () { im.src = to.src; }, function () {}); }, {rootMargin: '250% 0px'}); io.observe(m);
    m._can = nhanDo(m, a, d, im); function giu(n, k) { if (n) m._an.push(n.animate([k, k], {duration: 1, fill: 'both'})); }
    $$(m, '.nh-ten,.nh-chu>*').forEach(function (n) { giu(n, {opacity: 0}); });
  }
  function nhanDo(m, a, d, im) {   /* đặt ảnh trùng khít ô lớn, rồi tính độ phóng để viên ngọc nằm giữa và phủ kín cả mục */
    var B = m.getBoundingClientRect(), r = a.getBoundingClientRect(), x = r.left - B.left, y = r.top - B.top, w = r.width, h = r.height, k = Math.max(B.width / w, B.height / h) * 1.16, f = im.style.objectPosition.split(' ').map(parseFloat);
    im.style.cssText += ';left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
    function ke(R, v, l, o) { return Math.min(-o, Math.max(R - l * k - o, R / 2 - v / 100 * l * k - o)); }
    var so = [ke(B.width, f[0], w, x), ke(B.height, f[1], h, y), k]; im.style.transform = 'translate(' + so[0].toFixed(1) + 'px,' + so[1].toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    return {so: so, le: [y, B.width - x - w, B.height - y - h, x].map(function (v) { return Math.max(0, v); })};
  }
  function nhanChay(m) {
    var a = m.querySelector('.nh-a'), d = m.querySelector('.hm-can'), im = d && d.firstChild; if (!im) return; if (!im.complete || !im.naturalWidth) { m._b = 2; donNhan(m); return; }   /* ảnh chưa tải kịp thì khỏi diễn, hiện luôn ba ô */
    donAn(m); var c = nhanDo(m, a, d, im), lui = function (p) { return p < .42 ? .42 * Math.pow(p / .42, 3) : 1 - .58 * Math.pow((1 - p) / .58, 3); }, mo = 'cubic-bezier(.16,1,.3,1)';
    function ch(n, k, dai, tre, em_) { if (!n) return; var x = n.animate(k, {duration: dai, delay: tre, easing: em_, fill: 'both'}); m._an.push(x); return x; }
    /* khung cắt và ảnh phải đi cùng một nhịp nên tự vẽ từng khung; để trình duyệt chạy riêng hai bên thì lệch nhau, hở vệt nền ở mép */
    var t0 = 0, dem = m._dem = (m._dem || 0) + 1; requestAnimationFrame(function b(t) { if (m._dem !== dem || !d.isConnected) return; t0 = t0 || t; var p = kep((t - t0 - 120) / 1750), e = lui(p); im.style.transform = 'translate(' + (c.so[0] * (1 - e)).toFixed(2) + 'px,' + (c.so[1] * (1 - e)).toFixed(2) + 'px) scale(' + (c.so[2] + (1 - c.so[2]) * e).toFixed(5) + ')'; d.style.clipPath = 'inset(' + c.le.map(function (v) { return (v * e).toFixed(2) + 'px'; }).join(' ') + ')'; if (p < 1) requestAnimationFrame(b); });
    [['.nh-c', 'inset(0 0 100% 0)', 720], ['.nh-d', 'inset(0 0 0 100%)', 880]].forEach(function (o) { var n = m.querySelector(o[0]); if (!n) return; ch(n, [{clipPath: o[1]}, {clipPath: 'inset(0)'}], 1300, o[2], mo); ch(n.querySelector('img'), [{scale: '1.5'}, {scale: '1'}], 1700, o[2], mo); });
    $$(m, '.nh-chu>*').forEach(function (n, i) { ch(n, [{opacity: 0, translate: '0 44px'}, {opacity: 1, translate: '0 0'}], 1100, 1330 + i * 130, mo); });
    $$(m, '.nh-ten').forEach(function (n, i) { ch(n, [{opacity: 0, translate: '0 20px'}, {opacity: 1, translate: '0 0'}], 800, 1650 + i * 110, mo); });
    var h = ch(d, [{opacity: 1}, {opacity: 0}], 450, 1900, 'linear'); h.onfinish = function () { setTimeout(function () { if (m._b === 1) { m._b = 2; donNhan(m); } }, 500); };   /* trùng khít ảnh thật bên dưới rồi mới tan, không thấy chỗ nối */
  }
  function donAn(m) { (m._an || []).forEach(function (a) { a.cancel(); }); m._an = []; }
  function tu(p) {   /* tách đoạn văn thành từng chữ, một lần */
    if (!p) return []; if (p._tu && p.contains(p._tu[0])) return p._tu; var c = p.textContent.trim().split(/\s+/); p.textContent = ''; p._tu = c.map(function (x, i) { var s = document.createElement('span'); s.textContent = x; if (i) p.append(' '); p.append(s); return s; }); return p._tu;
  }
  var L = Object.keys(MAN).map(function (id) { var m = document.getElementById(id); return m && {m: m, f: MAN[id], q: null, ve: null}; }).filter(Boolean), raf = 0, truoc = 0;
  document.documentElement.classList.add('hm-dien');
  function ve(t) {
    raf = 0; var dt = Math.min(64, t - truoc) || 16, con = false; truoc = t;
    var top = L.map(function (x) { return x.m.offsetHeight ? x.m.getBoundingClientRect().top : null; });
    L.forEach(function (x, i) {
      if (top[i] === null) return; var d = Math.max(0, Math.min(1, (H - top[i]) / H));
      x.q = x.q === null || (top[i] < -2 * H && x.q < 1) ? d : x.q + (d - x.q) * (1 - Math.exp(-dt / 110)); if (Math.abs(d - x.q) < .0008) x.q = d;   /* đuổi theo tay cuộn cho êm, hằng số 110ms như mẫu */
      if (x.q !== d) con = true;
      if (x.q !== x.ve || x.moi) { x.ve = x.q; x.moi = 0; x.f(x.m, x.q); }
    });
    if (con) goi();
  }
  function goi() { if (!raf) raf = requestAnimationFrame(ve); }
  /* trang trôi dưới con trỏ đang đứng yên thì chưa phải là rê: đừng đổi cả bộ ảnh giữa lúc đang bay */
  var chuot = 0, nuot = false; addEventListener('mousemove', function (ev) { if (!ev.movementX && !ev.movementY) return; chuot = performance.now(); if (nuot) { nuot = false; ev.target.dispatchEvent(new MouseEvent('mouseover', {bubbles: true})); } }, {passive: true, capture: true});   /* chuột di thật rồi thì trả lại lượt rê đã bỏ qua */
  var ben = document.getElementById('bo-suu-tap'); if (ben) ben.addEventListener('mouseover', function (ev) { if (performance.now() - chuot > 400) { nuot = true; ev.stopPropagation(); } else nuot = false; }, true);
  addEventListener('scroll', function () { if (!raf) truoc = performance.now() - 16; goi(); }, {passive: true});
  addEventListener('resize', function () { co(); L.forEach(function (x) { x.moi = 1; }); goi(); });
  L.forEach(function (x) { new MutationObserver(function (ds) { if (ds.some(function (d) { return d.type === 'attributes' ? d.target === x.m : d.addedNodes.length; }) && x.q !== 1) { x.moi = 1; goi(); } }).observe(x.m, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']}); });
  goi();
})();
