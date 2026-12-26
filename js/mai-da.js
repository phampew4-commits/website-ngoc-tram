/* =====================================================================
   MỤC NGỌC BẤT TRÁC (trang chủ) — 25/12 anh duyệt bản A: nền là đá thô ngoài chợ, rê chuột / vuốt ngang tới đâu chiếc vòng lộ ra tới đó, dòng chữ vàng rõ dần theo.
   · Không ai chạm thì tự mài một vòng rồi phủ đá lại. Ảnh đá (26/12): tảng ngọc thô ở chợ có vẽ sẵn vòng tròn chỗ sẽ cắt vòng, lấy từ clip "sạp đá thô (7)" trên Drive. Chỉ chạy khi mục đang trên màn hình; khách tắt chuyển động hoặc ảnh lỗi thì đứng yên ở ảnh chiếc vòng (nền css).
   ===================================================================== */
(function maiDa() {
  var muc = $('#cau-chuyen'), o = muc && muc.querySelector('.ccm-da'); if (!o || GIAM) return;
  var cv = document.createElement('canvas'), x = cv.getContext('2d'), M = document.createElement('canvas'), m = M.getContext('2d', {willReadFrequently: true}), T = document.createElement('canvas'), tx = T.getContext('2d');
  var goi = muc.querySelector('.ccm-goi'), em = muc.querySelector('.tieu-de em'), tho = new Image(), xong = new Image();
  var W = 0, H = 0, K = .25, t = 0, tu = -9, px = 0, py = 0, bui = [], ro = 0, dich = 0, dem = 0, cu = -1, raf = 0, truoc = 0, thay = false, san = false, CK = 9, daCham = false;
  function co() {
    var d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(o.clientWidth * d), h = Math.round(o.clientHeight * d); if (w === W && h === H || !w) return;
    W = cv.width = T.width = w; H = cv.height = T.height = h; M.width = Math.ceil(w * K); M.height = Math.ceil(h * K);
  }
  function phu(c, i, fx, fy, z) { var s = Math.max(W / i.width, H / i.height) * z, w = i.width * s, h = i.height * s; c.drawImage(i, (W - w) * fx, (H - h) * fy, w, h); }
  function mai(a, b) {
    var R = Math.min(W, H) * .17 * K, g = m.createRadialGradient(a * K, b * K, 0, a * K, b * K, R);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = g; m.beginPath(); m.arc(a * K, b * K, R, 0, 7); m.fill();
  }
  function net(a, b) {
    var n = Math.max(1, Math.ceil(Math.hypot(a - px, b - py) / (W * .02))), i;
    for (i = 1; i <= n; i++) mai(px + (a - px) * i / n, py + (b - py) * i / n);
    for (i = 0; i < 3 && bui.length < 90; i++) bui.push({x: a + (Math.random() - .5) * W * .06, y: b, u: (Math.random() - .5) * W * .25, v: -H * (.05 + Math.random() * .15), l: 1, r: 1 + Math.random() * 2.2});
    px = a; py = b;
  }
  function buoc(dt) {
    t += dt; var tuDong = t - tu > 2.2, c = t % CK;
    if (tuDong && c >= 0 && c < 4.6) {   /* tự mài: đi vòng theo dáng chiếc vòng rồi lan ra */
      var k = c / 4.6, g = k * Math.PI * 6.2 - 2, R = .12 + .42 * k, a = W * (.52 + Math.cos(g) * R * 1.05), b = H * (.52 + Math.sin(g) * R * .95);
      if (c < dt * 1.5) { px = a; py = b; } net(a, b);
    }
    if (tuDong ? c > 7.5 : t - tu > 1.2) { m.globalCompositeOperation = 'destination-out'; m.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt * (tuDong ? 2.6 : .5)) + ')'; m.fillRect(0, 0, M.width, M.height); m.globalCompositeOperation = 'source-over'; }
    var z = 1 + .05 * Math.sin(t * .35);
    phu(x, tho, .3, .55, z); x.fillStyle = 'rgba(16,26,30,.16)'; x.fillRect(0, 0, W, H);
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W, H); tx.drawImage(M, 0, 0, W, H); tx.globalCompositeOperation = 'source-in'; phu(tx, xong, .62, .5, z * 1.02); x.drawImage(T, 0, 0);
    bui = bui.filter(function (h) { return (h.l -= dt * 1.1) > 0; }); x.fillStyle = '#fff6dc';
    bui.forEach(function (h) { h.v += H * .9 * dt; h.x += h.u * dt; h.y += h.v * dt; x.globalAlpha = h.l * .8; x.beginPath(); x.arc(h.x, h.y, h.r * W / 900, 0, 7); x.fill(); }); x.globalAlpha = 1;
    if (!(dem++ % 6)) { var d = m.getImageData(M.width >> 2, M.height * .3 | 0, M.width >> 1, M.height * .4 | 0).data, s = 0, n = 0, i; for (i = 3; i < d.length; i += 332) { s += d[i]; n++; } dich = Math.min(1, s / n / 200); }
    ro += (dich - ro) * Math.min(1, dt * 6); if (dich === 1 && ro > .985) ro = 1;
    goi.classList.toggle('an', daCham || ro > .45);   /* gợi ý chỉ hiện lúc còn là đá, khỏi đè lên vòng */
    if (em && Math.abs(ro - cu) > .004) { cu = ro; em.style.opacity = .18 + .82 * ro; em.style.filter = ro > .99 ? 'none' : 'blur(' + ((1 - ro) * 5).toFixed(2) + 'px)'; }
  }
  function khung(n) { raf = 0; if (!thay || document.hidden) return; buoc(Math.min(.05, Math.max(0, (n - truoc) / 1000))); truoc = n; raf = requestAnimationFrame(khung); }
  function chay() { if (san && thay && !raf) { co(); truoc = performance.now(); raf = requestAnimationFrame(khung); } }
  function tay(ev) {
    if (!san) return; var r = cv.getBoundingClientRect(), a = (ev.clientX - r.left) / r.width * W, b = (ev.clientY - r.top) / r.height * H;
    if (t - tu > .25 || ev.type === 'pointerdown') { px = a; py = b; } tu = t; daCham = true; net(a, b);
  }
  goi.textContent = matchMedia('(hover:hover)').matches ? 'Rê chuột lên đá để mài' : 'Vuốt ngang lên đá để mài';
  o.addEventListener('pointermove', tay); o.addEventListener('pointerdown', tay);
  addEventListener('resize', function () { if (san) co(); }); document.addEventListener('visibilitychange', chay);
  /* tới gần mục mới tải ảnh */
  var gan = new IntersectionObserver(function (es) {
    if (!es.some(function (q) { return q.isIntersecting; })) return; gan.disconnect();
    tho.src = 'img/cua-hang/da-tho.jpg'; xong.src = 'img/cua-hang/mai-ra-vong.jpg';
    Promise.all([tho.decode(), xong.decode()]).then(function () { san = true; co(); buoc(0); o.appendChild(cv); goi.hidden = false; chay(); }, function () {});
  }, {rootMargin: '1200px 0px'}); gan.observe(o);
  new IntersectionObserver(function (es) { var v = es[es.length - 1].intersectionRatio >= .6; if (v === thay) return; thay = v;
    if (v) { t = -.7; tu = -9; bui = []; m.clearRect(0, 0, M.width, M.height); }   /* mỗi lần tới mục: thấy đá thô trước rồi mới mài */
    chay(); }, {threshold: [0, .6]}).observe(o);
})();
