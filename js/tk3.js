/* TỰ THIẾT KẾ – các mục thêm dưới bàn phối (26/12): ba cách gắn charm · chuỗi đã phối · từ bản phối tới cổ tay · hỏi trước khi chọn */
(function () {
  var goc = document.getElementById('themMuc'); if (!goc) return;
  var IT = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function q(s, o) { return (o || goc).querySelector(s); }
  function qq(s, o) { return [].slice.call((o || goc).querySelectorAll(s)); }
  function hep() { return innerWidth <= 900; }

  /* hiện khi tới */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('hien'); io.unobserve(e.target); } }); }, {rootMargin: '0px 0px -12% 0px'});
  qq('.m-mau header h2,.m-mau header p,.m-xau h2,.m-hoi h2,.mh').forEach(function (x) { x.classList.add('lo'); io.observe(x); });
  qq('.mh').forEach(function (x, i) { x.style.setProperty('--n', i); });
  io.observe(q('.mx-phim'));

  /* A: vệt sáng nghiêng theo dây, rọi từng vòng. Tâm + bề rộng tính trên ảnh 1500×1500 */
  var A = q('#mCach'), anhA = q('.mc-anh'), toi = q('.mc-toi'), lis = qq('.mc-ds li'), gs = qq('.mc-anh g'), dang = -1;
  var TAM = [[600, 378, 132], [622, 611, 150], [690, 1010, 330]];
  function roi() {
    var w = anhA.clientWidth, h = anhA.clientHeight, s = Math.max(w, h) / 1500, t = TAM[Math.max(0, dang)];
    toi.style.transform = 'translate3d(' + ((t[0] - 750) * s + w / 2) + 'px,' + ((t[1] - 750) * s + h / 2) + 'px,0) rotate(' + (dang === 2 ? -9 : -18.5) + 'deg) scale(' + w / 18 + ',' + t[2] * s / 58 + ')';
  }
  function chonA(i) { if (i === dang) return; dang = i; lis.forEach(function (l, k) { l.classList.toggle('on', k === i); l.firstChild.setAttribute('aria-expanded', k === i); }); gs.forEach(function (g, k) { g.classList.toggle('on', k === i); }); roi(); }
  lis.forEach(function (l, i) { l.firstChild.onclick = function () { var d = A.offsetHeight - innerHeight; scrollTo({top: A.getBoundingClientRect().top + scrollY + d * (i + .5) / 3, behavior: IT ? 'instant' : 'smooth'}); }; });

  /* B: tường ảnh chạy liên tục, cột lên cột xuống xen nhau. Món hết hàng tự rời tường, chuỗi phối sẵn khác còn hàng lên thay.
     số = [ảnh chính, ảnh khi rê chuột, tỷ lệ khung] */
  var MON = [['M22745', 0, 1, 1], ['26386', 2, 0, .75], ['24644', 1, 2, 1], ['16256', 1, 0, 1],
    ['25357', 2, 0, .75], ['24485', 1, 2, 1], ['23284-5', 1, 0, 1], ['21494', 0, 1, 1],
    ['26108', 1, 0, 1], ['SP025370-2', 3, 0, 1], ['24487', 1, 0, 1], ['M25450', 3, 0, .75],
    ['24641', 0, 1, .75], ['22899', 1, 0, 1], ['01305', 2, 0, 1], ['24484', 1, 2, 1],
    ['24970', 1, 2, 1], ['03674', 1, 0, 1], ['SP021921', 0, 1, 1], ['25345', 1, 0, 1],
    ['26127', 3, 0, 1], ['M24643-5', 1, 2, 1], ['22899-2', 0, 1, .75], ['21494-2', 0, 1, 1],
    ['M24643-3', 3, 0, 1], ['M26127', 1, 0, 1], ['23284-4', 0, 1, .75], ['24644-4', 0, 1, .75],
    ['26127-2', 3, 0, 1], ['24644-2', 0, 2, 1], ['25450-2', 1, 0, 1], ['M26127-2', 2, 0, 1]];
  var tuong = q('#mmTuong'), cuoi = 0, chay = [], ganB = false, thayB = false, RE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  function tenMon(t) { t = t.replace(/^chuỗi\s+/i, '').replace(/\s*\(×\d+\)/, '').replace(/18k/i, '18K').replace(/(\d) ly/g, '$1\u00a0ly').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
  function conHang(x) { return x && x.loai === 'chuoi' && x.tt !== 'Đã bán' && x.anh && x.anh.length > 2; }
  function chonMon() {
    var co = [], co2 = {};
    MON.forEach(function (m) { var x = ds.filter(function (y) { return String(y.ma) === m[0]; })[0]; if (conHang(x)) { co.push([x, m]); co2[x.ma] = 1; } });
    ds.some(function (x) { if (co.length >= MON.length) return true; if (!co2[x.ma] && conHang(x) && /mix/i.test(x.ten)) co.push([x, [x.ma, 0, 1, 1]]); });
    return IT ? co.slice(0, 8) : co;
  }
  function xayTuong() {
    var co = chonMon(), n = hep() ? 2 : 4; cuoi = n;
    chay.forEach(function (c) { c.a.cancel(); }); chay = [];
    if (co.length < 4) { q('#mMau').hidden = true; return; }
    if (!IT) co = co.slice(0, co.length - co.length % n);
    var rong = Math.min(900, Math.ceil(innerWidth / n * Math.min(2, devicePixelRatio || 1) / 100) * 100) + '-rw', h = []; for (var i = 0; i < n; i++) h.push('');
    co.forEach(function (c, i) {
      var x = c[0], m = c[1];
      h[i % n] += '<a class="mm" href="' + linkSp(x) + '"><span class="mm-hinh" style="--tl:' + m[3] + '"><img data-src="' + anh(x.anh[m[1]], rong) + '" alt="' + x.ten.replace(/"/g, '') + '" decoding="async" referrerpolicy="no-referrer">' + (RE ? '<img data-re="' + anh(x.anh[m[2]], rong) + '" alt="" decoding="async" referrerpolicy="no-referrer">' : '') + '</span><strong>' + tenMon(x.ten) + '</strong><small>' + gia(x.gia) + '</small></a>';
    });
    /* mỗi cột gồm hai nửa y hệt nhau, chạy đúng một nửa rồi lặp nên không thấy chỗ nối */
    tuong.innerHTML = h.map(function (k) { return '<div class="mm-cot"><div class="mm-day"><div class="mm-nua">' + k + '</div>' + (IT ? '' : '<div class="mm-nua" aria-hidden="true">' + k + '</div>') + '</div></div>'; }).join('');
    qq('.mm-nua[aria-hidden] a').forEach(function (a) { a.tabIndex = -1; });
    if (ganB) napAnh();
    if (IT || !tuong.animate) return;
    qq('.mm-cot').forEach(function (cot, i) {
      var day = cot.firstChild, xuong = i % 2, cao = day.offsetHeight / 2, k = ['translate3d(0,0,0)', 'translate3d(0,-50%,0)']; if (xuong) k.reverse();
      var a = day.animate({transform: k}, {duration: cao / (hep() ? 26 : [34, 27, 31, 24][i]) * 1000, iterations: Infinity}), o = {a: a, v: 1, d: 1, r: 0};
      if (!thayB) a.pause(); chay.push(o);
      /* rê vào cột nào cột đó chậm dần rồi dừng cho dễ xem, rời ra chạy tiếp */
      function toi(d) { o.d = d; if (!o.r) o.r = requestAnimationFrame(buoc); }
      function buoc() { o.v += (o.d - o.v) * .12; if (Math.abs(o.d - o.v) < .01) o.v = o.d; o.a.playbackRate = o.v; o.r = o.v === o.d ? 0 : requestAnimationFrame(buoc); }
      if (RE) { cot.addEventListener('pointerenter', function () { toi(0); }); cot.addEventListener('pointerleave', function () { toi(1); }); }
      cot.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) toi(0); }); cot.addEventListener('focusout', function () { toi(1); });
    });
  }
  function napAnh() { qq('img[data-src]', tuong).forEach(function (m) { m.src = m.dataset.src; m.removeAttribute('data-src'); }); }
  tuong.addEventListener('pointerover', function (e) { var a = e.target.closest('.mm'), m = a && a.querySelector('img[data-re]'); if (m) { m.onload = function () { m.classList.add('xong'); }; m.src = m.dataset.re; m.removeAttribute('data-re'); } });
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting && !ganB) { ganB = true; napAnh(); } }, {rootMargin: '1200px 0px'}).observe(tuong);
  new IntersectionObserver(function (es) { thayB = es[es.length - 1].isIntersecting; if (thayB) tuong.classList.add('hien'); chay.forEach(function (c) { if (thayB) c.a.play(); else c.a.pause(); }); }).observe(tuong);
  taiDuLieu.then(function () { xayTuong(); xep(); });

  /* C: clip chỉ chạy khi đang thấy */
  var v = q('.mx-phim video'), C = q('.mx-ds'), lc = qq('li', C), chi = q('.mx-chi i'); v.muted = true;
  if (!IT) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { if (!v.getAttribute('src')) v.src = 'video/tk3-xau.mp4'; var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, {threshold: .1}).observe(v);

  /* D */
  qq('.mh>button').forEach(function (b) { b.onclick = function () { var o = b.parentNode, mo = !o.classList.contains('mo'); qq('.mh.mo').forEach(function (x) { x.classList.remove('mo'); x.firstChild.setAttribute('aria-expanded', false); }); o.classList.toggle('mo', mo); b.setAttribute('aria-expanded', mo); }; });

  /* về lại bàn phối đúng bước */
  qq('[data-ve-buoc]').forEach(function (b) { b.onclick = function () { document.querySelector('#ray [data-b="' + b.dataset.veBuoc + '"]').click(); }; });

  /* một vòng cuộn cho cả bốn mục: đọc vị trí trước, ghi sau */
  var cho = 0;
  function xep() {
    cho = 0; var H = innerHeight, rA = A.getBoundingClientRect(), rC = C.getBoundingClientRect();
    if (rA.top < H && rA.bottom > 0) { var p = Math.max(0, Math.min(.999, -rA.top / (rA.height - H))); chonA(Math.floor(p * 3)); }
    if (rC.top < H && rC.bottom > 0) { var m = H * .62, rs = lc.map(function (l) { return l.getBoundingClientRect().top; }), rc = chi.parentNode.getBoundingClientRect(); chi.style.setProperty('--k', Math.max(0, Math.min(1, (m - rc.top) / rc.height)).toFixed(4)); lc.forEach(function (l, i) { l.classList.toggle('on', rs[i] < m); }); }
  }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(xep); }, {passive: true});
  addEventListener('resize', function () { roi(); if (cuoi && cuoi !== (hep() ? 2 : 4)) xayTuong(); xep(); });
  chonA(0); xep();
})();
