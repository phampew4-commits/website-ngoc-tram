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

  /* B: tường ảnh. Món nào hết hàng thì tự rời khỏi tường, món dự bị lên thay. số = [ảnh chính, ảnh khi rê chuột] */
  var MON = [['M22745', 0, 1, 1], ['26386', 2, 0, .75], ['24644', 1, 2, 1], ['16256', 1, 0, 1], ['25357', 2, 0, .75], ['24485', 1, 2, 1], ['24641', 0, 2, .75], ['21494', 0, 1, 1], ['M26127', 1, 0, 1], ['26108', 1, 0, 1], ['03674', 1, 0, 1], ['24484', 1, 2, 1]];
  var cots = [], tuong = q('#mmTuong');
  function tenMon(t) { t = t.replace(/^chuỗi\s+/i, '').replace(/\s*\(×\d+\)/, '').replace(/18k/i, '18K').replace(/(\d) ly/g, '$1\u00a0ly').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
  function xayTuong() {
    var co = MON.map(function (m) { var x = ds.filter(function (y) { return String(y.ma) === m[0]; })[0]; return x && x.tt !== 'Đã bán' && x.anh && x.anh.length > 2 ? [x, m] : null; }).filter(Boolean).slice(0, 8);
    if (!co.length) { q('#mMau').hidden = true; return; }
    var n = hep() ? 2 : 4, h = []; for (var i = 0; i < n; i++) h.push('');
    co.forEach(function (c, i) {
      var x = c[0], m = c[1], a = function (k) { return anh(x.anh[k], 900); };
      h[i % n] += '<a class="mm" href="' + linkSp(x) + '"><span class="mm-hinh" style="--tl:' + m[3] + '"><img src="' + a(m[1]) + '" alt="' + x.ten.replace(/"/g, '') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' + (matchMedia('(hover:hover)').matches ? '<img src="' + a(m[2]) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '') + '</span><strong>' + tenMon(x.ten) + '</strong><small>' + gia(x.gia) + '</small></a>';
    });
    tuong.innerHTML = h.map(function (k) { return '<div class="mm-cot">' + k + '</div>'; }).join(''); cots = qq('.mm-cot');
    qq('.mm').forEach(function (x) { io.observe(x); }); cuoi = n;
  }
  var cuoi = 0; taiDuLieu.then(function () { xayTuong(); xep(); });

  /* C: clip chỉ chạy khi đang thấy */
  var v = q('.mx-phim video'), C = q('.mx-ds'), lc = qq('li', C), chi = q('.mx-chi i'); v.muted = true;
  if (!IT) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { if (!v.getAttribute('src')) v.src = 'video/tk3-xau.mp4'; var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, {threshold: .1}).observe(v);

  /* D */
  qq('.mh>button').forEach(function (b) { b.onclick = function () { var o = b.parentNode, mo = !o.classList.contains('mo'); qq('.mh.mo').forEach(function (x) { x.classList.remove('mo'); x.firstChild.setAttribute('aria-expanded', false); }); o.classList.toggle('mo', mo); b.setAttribute('aria-expanded', mo); }; });

  /* về lại bàn phối đúng bước */
  qq('[data-ve-buoc]').forEach(function (b) { b.onclick = function () { document.querySelector('#ray [data-b="' + b.dataset.veBuoc + '"]').click(); }; });

  /* một vòng cuộn cho cả bốn mục: đọc vị trí trước, ghi sau */
  var cho = 0, TROI = [0, -70, 46, -110];
  function xep() {
    cho = 0; var H = innerHeight, rA = A.getBoundingClientRect(), rB = tuong.getBoundingClientRect(), rC = C.getBoundingClientRect();
    if (rA.top < H && rA.bottom > 0) { var p = Math.max(0, Math.min(.999, -rA.top / (rA.height - H))); chonA(Math.floor(p * 3)); }
    if (!IT && cots.length && rB.top < H && rB.bottom > 0) { var k = (rB.top + rB.height / 2 - H / 2) / H; cots.forEach(function (c, i) { c.style.transform = 'translate3d(0,' + (k * (hep() ? [0, -26][i] : TROI[i])).toFixed(1) + 'px,0)'; }); }
    if (rC.top < H && rC.bottom > 0) { var m = H * .62, rs = lc.map(function (l) { return l.getBoundingClientRect().top; }), rc = chi.parentNode.getBoundingClientRect(); chi.style.setProperty('--k', Math.max(0, Math.min(1, (m - rc.top) / rc.height)).toFixed(4)); lc.forEach(function (l, i) { l.classList.toggle('on', rs[i] < m); }); }
  }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(xep); }, {passive: true});
  addEventListener('resize', function () { roi(); if (cuoi && cuoi !== (hep() ? 2 : 4)) xayTuong(); xep(); });
  chonA(0); xep();
})();
