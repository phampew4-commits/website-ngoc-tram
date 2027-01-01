/* Trang Trầm hương 30/12: giữ nguyên thiết kế, nâng hiệu ứng lúc mục hiện ra + tương tác. CSS: css/tram-nang.css
   Chạy sau tram-huong.js, tram-dong.js. Mỗi mục một màn riêng nhưng cùng một nhịp: đi theo tay cuộn, cuộn ngược thì lùi lại.
   - Dòng trầm: đèn phòng sáng dần (tram-huong.js), mô hình tự bày ra (tram-3d.js), chữ trượt ra từ phía món, câu mô tả sáng dần từng chữ
   - Sản phẩm: chia bài từ giữa ra · Xem tận mắt: khung phim dựng dậy · Câu trích, kết trang: cảnh 3D trải kín
   - Chạm dòng đặc điểm: máy ảnh ghé sát đúng chỗ trên mô hình · dải chữ lượn sóng: js/chu-song.js */
(function () {
  var html = document.documentElement;
  var GIAM = /[?&]chup=1/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coIO = 'IntersectionObserver' in window, DONG = !GIAM && coIO;
  var RONG = matchMedia('(min-width:901px)');
  function trong(g, s) { return [].slice.call((g || document).querySelectorAll(s)); }
  function kep(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function em(x) { return x * x * (3 - 2 * x); }
  function ra(x) { return 1 - Math.pow(1 - x, 3); }
  if (DONG) html.classList.add('nang');

  /* ================= MỘT VÒNG VẼ CHUNG =================
     Mỗi món: moc(vh) → [cuộn bắt đầu, cuộn xong] tính từ vị trí thật trên trang (offsetTop, không dính transform), dat(v) ghi thẳng kiểu.
     Giá trị đuổi theo tay cuộn cho êm; đứng yên thì vòng tự nghỉ. */
  var mon = [], raf = 0, truoc = 0;
  function cao(el) { var y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; }
  function them(el, moc, dat) { mon.push({el: el, moc: moc, dat: dat, v: -1, d: 0, a: 0, b: 1}); }
  function doLai() { var vh = innerHeight, het = html.scrollHeight - vh; mon.forEach(function (o) { var m = o.moc(cao(o.el), o.el.offsetHeight, vh); o.b = Math.min(m[1], het - 2); o.a = Math.min(m[0], o.b - 40); }); goi(); }
  function lap(now) {
    raf = 0; var dt = Math.min(.05, (now - (truoc || now - 16)) / 1000), y = scrollY, con = false, k = 1 - Math.exp(-dt * 11);
    truoc = now;
    for (var i = 0; i < mon.length; i++) {
      var o = mon[i], dich = kep((y - o.a) / (o.b - o.a));
      if (o.v < 0) o.d = dich; else if (Math.abs(dich - o.d) < .0015) o.d = dich; else { o.d += (dich - o.d) * k; con = true; }
      if (o.d !== o.v) { o.v = o.d; o.dat(o.d); }
    }
    if (con) raf = requestAnimationFrame(lap); else truoc = 0;
  }
  function goi() { if (!raf) raf = requestAnimationFrame(lap); }

  /* chữ sáng dần từng chữ */
  function tachTu(p) {
    var ds = [];
    (function di(nut) {
      [].slice.call(nut.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'tn-tu'; s.textContent = w; f.appendChild(s); ds.push({el: s, q: -1});
          });
          nut.replaceChild(f, c);
        } else if (c.nodeType === 1) di(c);
      });
    })(p);
    them(p, function (y, h, vh) { return [y - vh * .98, y + h - vh * .8]; }, function (v) {
      var n = ds.length;
      ds.forEach(function (t, i) { var q = Math.round(kep((v * (n + 5) - i) / 5) * 20) / 20; if (q !== t.q) { t.q = q; t.el.style.opacity = .16 + .84 * q; } });
    });
  }

  function dungCuon() {
    /* chữ của từng dòng trượt ra từ phía khung vòm */
    trong(document, '.th-gt').forEach(function (gt) {
      var chu = gt.querySelector('.th-gt-chu'), giua = gt.classList.contains('giua'), phai = gt.classList.contains('phai');
      chu.setAttribute('data-tru', '');
      them(gt, function (y, h, vh) {
        if (RONG.matches && !giua) return [y - vh * .84, y - vh * .44];
        var t = y + (giua || !RONG.matches ? chu.offsetTop - gt.offsetTop : 0); if (chu.offsetParent !== gt.offsetParent) t = cao(chu);
        return [t - vh * .96, t - vh * .64];
      }, function (v) {
        if (v >= 1) { chu.style.transform = chu.style.clipPath = ''; return; }
        var e = ra(v);
        if (RONG.matches && !giua) {
          var x = (1 - e) * 62;   /* % bề ngang cột chữ */
          chu.style.transform = 'translate3d(' + (phai ? x : -x).toFixed(2) + '%,0,0)';
          chu.style.clipPath = phai ? 'inset(-10% ' + x.toFixed(2) + '% -10% -10%)' : 'inset(-10% -10% -10% ' + x.toFixed(2) + '%)';
        } else {
          chu.style.transform = 'translate3d(0,' + ((1 - e) * 54).toFixed(1) + 'px,0)';
          chu.style.clipPath = 'inset(-4% -4% ' + ((1 - e) * 70).toFixed(1) + '% -4%)';
        }
      });
      trong(chu, '.th-gt-mo').forEach(tachTu);
    });
    trong(document, '.th-ke p').forEach(tachTu);
    /* khung phim dựng dậy */
    var phim = document.querySelector('.th-x-khung');
    if (phim) them(phim, function (y, h, vh) { return [y - vh * .98, Math.min(y - vh * .3, y + h - vh * 1.02)]; }, function (v) {
      var e = em(v), k = 1 - e;
      phim.style.transform = k < .001 ? '' : 'translate3d(0,' + (k * 70).toFixed(1) + 'px,0) rotateX(' + (k * 34).toFixed(2) + 'deg) scale(' + (1 - k * .2).toFixed(4) + ')';
    });
    /* câu trích + kết trang: đèn phòng sáng dần, cảnh lùi nhẹ về đúng chỗ (cùng một kiểu với các cảnh bàn trà) */
    trong(document, '.canh-rong').forEach(function (s) { them(s, function (y, h, vh) { return [y - vh * .96, y - vh * .4]; }, function (v) { s.style.setProperty('--mo', em(v).toFixed(3)); }); });
    /* dấu tích từng lưu ý */
    var ioD = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('tn-dau'); ioD.unobserve(x.target); } }); }, {rootMargin: '0px 0px -16% 0px'});
    trong(document, '.th-dung-ds li').forEach(function (li) { ioD.observe(li); });
  }

  /* vạch vàng trên thanh chọn dòng */
  var nenNav = document.querySelector('.th-dieu-nen'), vach = null;
  if (nenNav) {
    vach = document.createElement('i'); nenNav.appendChild(vach);
    var dsDong = trong(document, '.th-dong[data-loai]'), vCu = -1;
    var veVach = function () {
      var m = scrollY + innerHeight * .4, v = 0;
      dsDong.forEach(function (s) { var t = s._y, h = s._h; if (m >= t && m < t + h) v = (m - t) / h; });
      v = Math.round(v * 250) / 250; if (v !== vCu) { vCu = v; vach.style.transform = 'scaleX(' + v + ')'; }
      /* kính của thanh sáng hay tối theo cảnh đang nằm ngay dưới nó */
      var y = navT.getBoundingClientRect().top + scrollY + 25, d = false; dsNen.forEach(function (s) { if (y >= s._y + s._lo && y < s._y + s._lo + s._h) d = s._d; });
      if (d !== demCu) { demCu = d; navT.classList.toggle('dem', d); }
    };
    dsDong.forEach(function (s) { var n = document.createElement('i'); n.className = 'th-neo'; n.setAttribute('aria-hidden', 'true'); s.appendChild(n); s._neo = n; });
    document.querySelector('.th-dieu').addEventListener('click', function (ev) {
      var a = ev.target.closest('a'), s = a && document.getElementById(a.hash.slice(1)); if (!s || !s._neo || !window.cuonToi) return;
      ev.preventDefault(); ev.stopPropagation(); history.replaceState(history.state, '', a.hash); cuonToi(s._neo);
    });
    var navT = document.querySelector('.th-dieu'), dsNen = trong(document, '.th-cac-dong > section, .th-cac-dong > .th-chay'), demCu = false;
    dsNen.forEach(function (s) { s._d = s.classList.contains('toi') || s.classList.contains('th-trich'); });
    var doDong = function () { dsDong.concat(dsNen).forEach(function (s) { s._y = cao(s); s._h = s.offsetHeight; }); var tan = innerWidth * .15 > 230 ? 230 : Math.max(130, innerWidth * .15); dsNen.forEach(function (s, i) { s._lo = i ? tan * .45 : 0; }); veVach(); };
  }

  /* ================= SẢN PHẨM: CHIA BÀI TỪ GIỮA RA ================= */
  function chiaBai(ds) {
    var ray = ds.querySelector('.tdc-ray'), ke = ds.querySelector('.tdc-ke'); if (!ray || !ke || !ke.animate) return;
    ds.classList.add('chia');
    var ioC = new IntersectionObserver(function (es) {
      if (!es.some(function (x) { return x.isIntersecting; })) return;
      ioC.disconnect();
      var W = ray.clientWidth, r0 = ray.getBoundingClientRect(), the = [].filter.call(ke.children, function (c) { var r = c.getBoundingClientRect(); return r.left < r0.right && r.right > r0.left; });
      var hep = W < 640, giua = r0.left + (hep ? the[0].offsetWidth / 2 : W / 2), n = the.length;
      the.forEach(function (c, i) {
        var r = c.getBoundingClientRect(), dx = giua - (r.left + r.width / 2), xo = (i - (n - 1) / 2) * 3.2;
        c.animate([
          {opacity: 0, translate: dx.toFixed(1) + 'px 70px', rotate: '0deg', scale: .8, easing: 'cubic-bezier(.2,.7,.3,1)'},
          {opacity: 1, translate: dx.toFixed(1) + 'px 0px', rotate: xo + 'deg', scale: .88, offset: .36, easing: 'cubic-bezier(.45,.05,.2,1)'},
          {opacity: 1, translate: '0px 0px', rotate: '0deg', scale: 1}
        ], {duration: 1350, delay: (hep ? i : Math.abs(i - (n - 1) / 2)) * 90, fill: 'backwards'});
        c.style.zIndex = n - i; setTimeout(function () { c.style.zIndex = ''; }, 1700);
      });
      ds.classList.add('dang-chia'); setTimeout(function () { ds.classList.remove('dang-chia'); }, 1700);   /* nền thẻ tối vốn trong suốt: lúc xếp chồng phải đặc để chữ không đè nhau */
      ds.classList.remove('chia');
    }, {threshold: .22});
    ioC.observe(ray);
  }

  /* ================= CHẠM DÒNG ĐẶC ĐIỂM: MÁY ẢNH GHÉ SÁT ĐÚNG CHỖ TRÊN MÔ HÌNH ================= */
  function nhanNut(id, i) {
    trong(document.getElementById(id), '.tn-nut').forEach(function (b) { var on = +b.dataset.i === i; b.setAttribute('aria-pressed', on); b.querySelector('em').textContent = on ? 'Lùi ra' : 'Nhìn sát'; });
  }
  function ganNhin(id) {
    var sec = document.getElementById(id), t3 = window.__tram3d; if (!sec || !t3) return;
    trong(sec, '.th-dd li').forEach(function (li) {
      if (li.querySelector('.tn-nut')) return;
      var chu = li.textContent.trim(), i = t3.tim(id, chu); if (i < 0) return;
      li.classList.add('tn-nhin'); li.textContent = '';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tn-nut'; b.dataset.i = i; b.setAttribute('aria-pressed', 'false');
      var s = document.createElement('span'), e2 = document.createElement('em'); s.textContent = chu; e2.textContent = 'Nhìn sát'; e2.setAttribute('aria-hidden', 'true');
      b.appendChild(s); b.appendChild(e2); li.appendChild(b);
      b.addEventListener('click', function () {
        var dang = b.getAttribute('aria-pressed') === 'true', f = sec.querySelector('.th-gt-anh'), r = f.getBoundingClientRect();
        var thay = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 60)) / r.height;
        if (!dang && (RONG.matches ? thay < .62 : r.bottom > innerHeight + 30)) f.scrollIntoView({block: RONG.matches ? 'center' : 'end', behavior: GIAM ? 'auto' : 'smooth'});   /* điện thoại: món nằm ở nửa dưới cảnh */
        sec.querySelector('.canh').classList.toggle('sat', !dang);
        var lan = 0; (function thu() { if (t3.nhin(id, dang ? -1 : i)) nhanNut(id, dang ? -1 : i); else if (lan++ < 12) setTimeout(thu, 150); })();
      });
    });
  }
  document.addEventListener('tram3d-co', function (ev) { var id = ev.detail; setTimeout(function () { ganNhin(id); }, 0); });
  document.addEventListener('tram3d-nhin', function (ev) { nhanNut(ev.detail.id, ev.detail.i); document.querySelector('#' + ev.detail.id + ' .canh').classList.toggle('sat', ev.detail.i >= 0); });

  /* ================= KHỞI ĐỘNG (chờ tram-huong.js điền chữ + thẻ, tram-dong.js dựng băng trượt) ================= */
  function batDau() {
    trong(document, '.th-dd').forEach(function (ul) { [].forEach.call(ul.children, function (li, k) { li.style.setProperty('--k', k); }); });
    if (DONG) { dungCuon(); trong(document, '.th-dong .tdc').forEach(chiaBai); }
    var hen = 0, lam = function () { doLai(); if (vach) doDong(); };
    lam();
    addEventListener('scroll', function () { if (mon.length) goi(); if (vach) veVach(); }, {passive: true});
    if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(hen); hen = setTimeout(lam, 120); }).observe(document.body);
    var ngang = innerWidth; addEventListener('resize', function () { if (innerWidth === ngang) return; ngang = innerWidth; clearTimeout(hen); mon.forEach(function (o) { o.v = -1; }); lam(); hen = setTimeout(lam, 160); });   /* đổi bề ngang: đặt lại hết theo bố cục mới */
    addEventListener('load', lam);
  }
  if (typeof taiTramDot !== 'undefined') taiTramDot.then(batDau, batDau); else batDau();
})();
