/* =====================================================================
   MỤC CHARM (trang chủ) — 24/12 anh duyệt: hình 3D lớn nằm giữa hai chữ, nền đổi màu theo món, charm nhỏ trôi quanh, chấm tròn để đổi món.
   · Tên, giá, còn hàng lấy từ kho lúc mở trang; charm hết hàng tự ẩn.
   · Thêm món: có img/charm-noi/<mã>.webp (nền trong) rồi thêm một dòng. chu = đúng hai chữ; nen = màu giữa, màu chính, màu mép; bay = ba charm nhỏ trôi quanh.
   ===================================================================== */
(function charmNoi() {
  var muc = $('#charmNoi'); if (!muc) return;
  var DS = [
    {ma: '25786', chu: ['Hồ', 'lô'], r: -9, nen: ['#5fae86', '#2f7a5a', '#1c5440'], bay: ['23139', '24205', '23790']},
    {ma: '25375', chu: ['Cánh', 'bướm'], r: -6, nen: ['#e29058', '#c0602c', '#833a17'], bay: ['23950', '23941', '16481']},
    {ma: '23867', chu: ['Bông', 'hoa'], r: 8, nen: ['#9c86b8', '#6a5488', '#43335c'], bay: ['24156', '23851', '23786']},
    {ma: 'B0529', chu: ['Bập', 'bênh'], r: 0, nen: ['#76a9c4', '#3f7894', '#234e66'], bay: ['23943', '23999', '26489']},
    {ma: '23956', chu: ['Cá', 'vàng'], r: -8, nen: ['#cc6d63', '#a23f3a', '#6b2423'], bay: ['24114', '24211', '24209']},
    {ma: '23139', chu: ['Túi', 'tiền'], r: 7, nen: ['#d9b162', '#b0842c', '#755416'], bay: ['23998', '20245', '25811']}
  ];
  /* sáu chỗ trôi: máy tính [trái %, trên %, cỡ vw, nhoè px, nghiêng] · điện thoại */
  var CHO = [[14, 23, 8.4, 1, -18], [70, 15, 7.2, 0, 14], [27, 73, 5, 0, 20], [91, 66, 14, 7, -20], [3, 67, 15, 8, 24], [33, 11, 4.6, 2, -12]];
  var CHO_D = [[11, 36, 17, 1, -18], [89, 34, 15, 0, 14], [13, 62, 14, 0, 20], [97, 58, 28, 5, -20]];
  var G = 'img/charm-noi/', nen = $('.chn-nen', muc), chu = $('.chn-chu', muc), bay = $('.chn-bay', muc), hinhO = $('.chn-hinh', muc), tt = $('.chn-tt', muc), them = $('.chn-them', muc), chon = $('.chn-chon', muc);
  var L = [], i = 0, luot = 0, thay = false, hen = 0, tuChay = !GIAM, EM = 'cubic-bezier(.16,1,.3,1)', NAY = 'cubic-bezier(.22,1.25,.36,1)';
  function chay(el, k, dai, tuy) { if (GIAM || !el || !el.animate) return null; return el.animate(k, Object.assign({duration: dai, easing: EM, fill: 'backwards'}, tuy || {})); }
  function doc() { return innerWidth <= 900; }
  function nap(k) {
    if (k.xong) return k.xong;
    var a = k.im = new Image(); a.alt = k.x.ten; a.draggable = false; a.decoding = 'async'; a.style.setProperty('--r', k.r + 'deg'); a.src = G + k.ma + '.webp';
    k.bay.forEach(function (m) { new Image().src = G + m + '-n.webp'; });
    return k.xong = a.decode ? a.decode().catch(function () {}) : Promise.resolve();
  }
  function doChu() {   // cỡ chữ: hai chữ vừa khít hai bên hình (máy tính) hoặc vừa bề ngang (điện thoại)
    var o = chu.children; if (o.length < 2) return;
    chu.style.fontSize = '100px'; var a = o[0].firstChild.offsetWidth, b = o[1].firstChild.offsetWidth, W = chu.clientWidth, H = muc.clientHeight;
    if (doc()) { chu.style.fontSize = Math.min(W * .97 / (a + b + 22) * 100, H * .165) + 'px'; return; }
    var khe = Math.min(H * .6, innerWidth * .42) * .56; chu.style.setProperty('--khe', khe + 'px');
    chu.style.fontSize = Math.min((W - khe) / 2 / Math.max(a, b) * 100, H * .42) + 'px';
  }
  function ve(k, dau) {
    var t = k.x.ten.replace(/\s*(bạc\s*)?925( mạ)?\s*$/i, '').replace(/\s*vàng \d+K\s*$/i, '').replace(/\s*\d+K\s*$/i, '').replace(/\s+(bạc|\d+[.,]\d+)$/i, ''), v = (k.x.ten.match(/\d\dK/i) || [''])[0];
    var cl = v ? 'Vàng ' + v.toUpperCase() : /925|bạc/i.test(k.x.ten) ? 'Bạc 925' : '';
    chu.innerHTML = '<span><span>' + k.chu[0] + '</span></span><span><span>' + k.chu[1] + '</span></span>'; doChu();
    tt.innerHTML = '<b><span>' + e(t) + '</span></b><i><span>' + gia(k.x.gia) + (cl ? ' · ' + cl : '') + '</span></i>'; tt.href = hinhO.href = linkSp(k.x);
    bay.innerHTML = (doc() ? CHO_D : CHO).map(function (c, n) {
      return '<span style="--x:' + c[0] + '%;--y:' + c[1] + '%;--w:' + c[2] + 'vw"><img alt="" src="' + G + k.bay[n % 3] + '-n.webp" style="--m:' + c[3] + 'px;--r:' + c[4] + 'deg;--t:' + (6 + n * 1.3) + 's;animation-delay:-' + n * 2 + 's"></span>'; }).join('');
    [].forEach.call(chon.children, function (b, n) { b.classList.toggle('on', n === L.indexOf(k)); b.setAttribute('aria-pressed', n === L.indexOf(k)); });
    [].forEach.call(chu.children, function (s, n) { chay(s.firstChild, [{transform: 'translateY(105%)'}, {transform: 'none'}], 1000, {delay: 60 + n * 90}); });
    [].forEach.call(tt.children, function (s, n) { chay(s.firstChild, [{transform: 'translateY(110%)'}, {transform: 'none'}], 800, {delay: 180 + n * 70}); });
    [].forEach.call(bay.children, function (s, n) { chay(s, [{opacity: 0, scale: '.4', translate: (CHO[n][0] < 50 ? -60 : 60) + 'px 30px'}, {opacity: 1, scale: '1', translate: '0 0'}], 1100, {delay: 120 + n * 60}); });
    var m = document.createElement('i'); m.style.cssText = '--a:' + k.nen[0] + ';--b:' + k.nen[1] + ';--c:' + k.nen[2]; nen.appendChild(m);
    if (dau) return;
    chay(m, [{clipPath: 'circle(0% at 50% 48%)'}, {clipPath: 'circle(75% at 50% 48%)'}], 1000, {easing: 'cubic-bezier(.5,0,.2,1)'});
  }
  function hien(k, h) { hinhO.appendChild(k.im); chay(k.im, [{opacity: 0, transform: 'translateX(' + h * 34 + '%) scale(.55) rotate(' + h * 38 + 'deg)'}, {opacity: 1, offset: .35}, {opacity: 1, transform: 'none'}], 1150, {easing: NAY}); }
  function sang(n, tay) {
    n = (n + L.length) % L.length; if (tay) tuChay = false; if (n === i || L.length < 2) return;
    var l = ++luot, cu = L[i], k = L[n], h = n > i || (i === L.length - 1 && n === 0) ? 1 : -1; clearTimeout(hen);
    nap(k).then(function () {
      if (l !== luot) return; i = n; ve(k); hien(k, h);
      var a = cu.im !== k.im && chay(cu.im, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(' + -h * 30 + '%) scale(.6) rotate(' + -h * 30 + 'deg)'}], 460, {easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards'});
      function don() { if (a) a.cancel(); [].slice.call(hinhO.children).forEach(function (x) { if (x !== L[i].im) x.remove(); }); }
      if (a) a.onfinish = don; else don();
      setTimeout(function () { if (l !== luot) return; while (nen.children.length > 1) nen.removeChild(nen.firstChild); henChay(); nap(L[(i + h + L.length) % L.length]); }, 1060);
    });
  }
  function henChay() { clearTimeout(hen); if (tuChay && thay && !document.hidden) hen = setTimeout(function () { sang(i + 1); }, 6000); }

  /* "Thêm vào chuỗi của bạn": mở xưởng phối với charm này; khách đang phối dở thì gắn thêm vào đúng chuỗi đó */
  them.addEventListener('click', function () {
    var h = ''; try { h = localStorage.getItem('nt-thiet-ke') || ''; } catch (er) {}
    var q = new URLSearchParams(h), id = encodeURIComponent(khoa(L[i].x)), c = q.get('d') && /(?:^|&)c=([^&]*)/.exec(h), ds_ = c && c[1] ? c[1].split(',') : [];
    var ban = ds_.map(function (s) { return +((s.split('@0.')[1] || '-9').split('~')[0]); });
    var j = [0, 9, 4, 13, 2, 11, 6, 15].filter(function (n) { return ban.indexOf(n) < 0; })[0] || 0;
    var moi = id + '@0.' + j;
    them.href = 'thiet-ke.html#' + (q.get('d') ? h.replace(/&c=[^&]*/, '') + '&c=' + ds_.concat(moi).join(',') : 'd=' + encodeURIComponent(them.dataset.day || '') + '&t=15&v=1&c=' + moi);
  }, true);

  var g = null;
  muc.addEventListener('pointerdown', function (ev) { if (!ev.button && !ev.target.closest('button,.chn-them')) g = {x: ev.clientX, y: ev.clientY, id: ev.pointerId}; });
  addEventListener('pointerup', function (ev) {
    if (!g || g.id !== ev.pointerId) return; var dx = ev.clientX - g.x, dy = ev.clientY - g.y; g = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.2) { vuot = Date.now(); sang(i + (dx < 0 ? 1 : -1), true); }
  });
  addEventListener('pointercancel', function () { g = null; });
  var vuot = 0; muc.addEventListener('click', function (ev) { if (Date.now() - vuot < 400) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  muc.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
  chon.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) sang([].indexOf.call(chon.children, b), true); });

  /* máy tính: charm nhỏ xê dịch theo chuột, món gần (nhoè) đi xa hơn */
  if (!GIAM && matchMedia('(hover:hover) and (pointer:fine)').matches) (function () {
    var T = [0, 0], C = [0, 0], raf = 0;
    function b() {
      C[0] += (T[0] - C[0]) * .08; C[1] += (T[1] - C[1]) * .08;
      [].forEach.call(bay.children, function (s, n) { var m = [16, -12, 22, 46, 52, -8][n]; s.style.transform = 'translate3d(' + (C[0] * m).toFixed(1) + 'px,' + (C[1] * m).toFixed(1) + 'px,0)'; });
      hinhO.style.transform = 'translate3d(' + (-C[0] * 12).toFixed(1) + 'px,' + (-C[1] * 12).toFixed(1) + 'px,0)';
      raf = thay && (Math.abs(T[0] - C[0]) + Math.abs(T[1] - C[1]) > .002) ? requestAnimationFrame(b) : 0;
    }
    muc.addEventListener('pointermove', function (ev) { T = [ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1]; if (!raf) raf = requestAnimationFrame(b); });
  })();

  taiDuLieu.then(function () {
    DS.forEach(function (k) { var x = ds.filter(function (y) { return String(y.ma) === k.ma; })[0]; if (x && (!x.tt || x.tt === 'Còn hàng')) { k.x = x; L.push(k); } });
    if (!L.length) return;
    chon.innerHTML = L.map(function (k) { return '<button type="button" aria-label="' + k.chu.join(' ') + '" style="--b:' + k.nen[1] + '"><img alt="" loading="lazy" src="' + G + k.ma + '-n.webp"></button>'; }).join(''); if (L.length < 2) chon.hidden = true;
    muc.hidden = false;
    var gan = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; gan.disconnect();
      nap(L[0]); ve(L[0], true); hinhO.appendChild(L[0].im); if (document.fonts) document.fonts.ready.then(doChu);
      fetch('data/thiet-ke.json').then(function (r) { return r.json(); }).then(function (d) { if (d.day && d.day[0]) them.dataset.day = d.day[0].ma; }).catch(function () {});
      var w = innerWidth; addEventListener('resize', function () { if (doc() !== (w <= 900)) ve(L[i], true); w = innerWidth; doChu(); });
      var dau = true;
      new IntersectionObserver(function (es) {
        thay = es[es.length - 1].isIntersecting; muc.classList.toggle('thay', thay); document.documentElement.classList.toggle('chn-ne', thay);
        if (thay && dau) { dau = false; L[0].xong.then(function () { hien(L[0], 1); if (L[1]) nap(L[1]); }); }
        henChay();
      }, {threshold: .4}).observe(muc);
    }, {rootMargin: '900px 0px'});
    gan.observe(muc); document.addEventListener('visibilitychange', henChay);
  });
})();
