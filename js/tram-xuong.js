/* Trang Trầm đốt — section video cách làm trầm (#xem-may). CSS: them-that.css (gộp vào css/tram-huong.css)
   - 2 video (Nụ trầm / Trầm có tăm), nút chuyển ở trên danh sách mốc; mỗi video có danh sách mốc công đoạn riêng (<ol data-vid>).
   - Video chỉ tải khi cuộn gần tới (preload none + data-src), tự phát (tắt tiếng) khi ≥35% nằm trong màn hình, ra khỏi thì dừng.
   - Mốc công đoạn: bấm để tua tới đó; mốc đang chạy sáng lên + vạch tiến độ riêng; nhãn trên video đổi theo.
   - Khách bấm dừng thì không tự phát lại khi cuộn qua. Giảm chuyển động → không tự phát, bấm nút mới chạy. */
(function () {
  var s = document.getElementById('xem-may'); if (!s) return;
  var v = s.querySelector('.th-x-vid'), khung = s.querySelector('.th-x-khung'), nhan = s.querySelector('.th-x-nhan'),
    phat = s.querySelector('.th-x-phat'), tieng = s.querySelector('.th-x-tieng'), tien = s.querySelector('.th-x-tien i'),
    tabs = [].slice.call(s.querySelectorAll('.th-x-tab [data-vid]')), nen = s.querySelector('.th-x-tab-nen'),
    em = s.querySelector('.th-x-em'), mo = s.querySelector('.th-x-mo');
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches, tuDung = GIAM, trong = false, gan = false, dang = -1, raf = 0, moc = [];

  function docMoc(ten) {
    var ol = s.querySelector('.th-x-moc-ds[data-vid="' + ten + '"]');
    moc = [].slice.call(ol.querySelectorAll('.th-x-moc')).map(function (b) { return { b: b, tu: +b.dataset.t, den: +b.dataset.den, ten: b.querySelector('b').textContent }; });
    return ol;
  }
  function nap() { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } }
  function chay() { nap(); var p = v.play(); if (p && p.catch) p.catch(function () { khung.classList.add('dung'); }); }
  function doiNhan(t) { nhan.classList.add('doi'); setTimeout(function () { nhan.textContent = t; nhan.classList.remove('doi'); }, 200); }
  function capNhat() {
    var t = v.currentTime, d = v.duration || moc[moc.length - 1].den;
    tien.style.setProperty('--p', Math.min(1, t / d).toFixed(4));
    var i = 0; moc.forEach(function (m, k) { if (t >= m.tu - .05) i = k; });
    moc.forEach(function (m, k) { m.b.style.setProperty('--p', k < i ? 1 : k > i ? 0 : Math.max(0, Math.min(1, (t - m.tu) / (m.den - m.tu))).toFixed(3)); });
    if (i !== dang) { dang = i; moc.forEach(function (m, k) { m.b.classList.toggle('dang', k === i); }); doiNhan(moc[i].ten); }
  }
  function vong() { capNhat(); raf = v.paused ? 0 : requestAnimationFrame(vong); }
  v.addEventListener('play', function () { khung.classList.remove('dung'); phat.setAttribute('aria-label', 'Tạm dừng'); if (!raf) raf = requestAnimationFrame(vong); });
  v.addEventListener('pause', function () { khung.classList.add('dung'); phat.setAttribute('aria-label', 'Phát video'); });
  v.addEventListener('seeked', capNhat);
  if (GIAM) khung.classList.add('dung');

  /* ---------- chuyển video ---------- */
  function datNen() {
    var b = tabs.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0]; if (!b || !nen) return;
    nen.style.width = b.offsetWidth + 'px'; nen.style.translate = b.offsetLeft + 'px 0';
  }
  function chon(b) {
    if (b.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
    datNen();
    s.querySelectorAll('.th-x-moc-ds').forEach(function (ol) { ol.hidden = ol.dataset.vid !== b.dataset.vid; });
    var ol = docMoc(b.dataset.vid);
    [].forEach.call(ol.children, function (li, k) { li.style.setProperty('--i', k); });
    ol.classList.remove('vao'); void ol.offsetWidth; ol.classList.add('vao');
    em.style.transition = 'opacity .25s'; em.style.opacity = 0;
    setTimeout(function () { em.textContent = b.dataset.em; mo.textContent = b.dataset.mo; em.style.opacity = 1; }, 250);
    khung.classList.add('doi'); dang = -1;
    setTimeout(function () {
      var dangChay = !v.paused || !tuDung;
      v.pause(); v.poster = b.dataset.poster; v.dataset.src = b.dataset.src;
      if (gan || v.getAttribute('src')) { v.src = b.dataset.src; v.load(); } else v.removeAttribute('src');
      khung.classList.remove('doi'); capNhat();
      if (dangChay && trong) { tuDung = false; chay(); }
    }, 300);
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { chon(b); }); });
  addEventListener('resize', datNen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(datNen);
  datNen();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { gan = true; nap(); } }); }, { rootMargin: '600px 0px' }).observe(khung);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        trong = e.isIntersecting;
        if (trong && !tuDung) chay(); else if (!trong && !v.paused) v.pause();
      });
    }, { threshold: .35 }).observe(khung);
  } else { gan = true; nap(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else if (trong && !tuDung) chay(); });

  phat.addEventListener('click', function () { if (v.paused) { tuDung = false; chay(); } else { tuDung = true; v.pause(); } });
  tieng.addEventListener('click', function () {
    v.muted = !v.muted; tieng.setAttribute('aria-pressed', !v.muted); tieng.setAttribute('aria-label', v.muted ? 'Bật tiếng' : 'Tắt tiếng');
    if (v.paused) { tuDung = false; chay(); }
  });
  s.addEventListener('click', function (ev) {
    var b = ev.target.closest('.th-x-moc'); if (!b) return;
    var m = moc.filter(function (x) { return x.b === b; })[0]; if (!m) return;
    nap(); tuDung = false;
    var den = function () { v.currentTime = m.tu + .01; chay(); capNhat(); };
    if (v.readyState >= 1) den(); else v.addEventListener('loadedmetadata', den, { once: true });
  });
  docMoc('nu'); capNhat();
})();
