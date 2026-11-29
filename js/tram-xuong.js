/* Trang Trầm đốt — section video máy ép nụ trầm (#xem-may). CSS: them-that.css (gộp vào css/tram-huong.css)
   - Video chỉ tải khi cuộn gần tới (preload none + data-src), tự phát (tắt tiếng) khi ≥35% nằm trong màn hình, ra khỏi thì dừng.
   - 3 mốc công đoạn: bấm để tua tới đó; mốc đang chạy sáng lên + vạch tiến độ riêng; nhãn trên video đổi theo.
   - Khách bấm dừng thì không tự phát lại khi cuộn qua. Giảm chuyển động → không tự phát, bấm nút mới chạy. */
(function () {
  var s = document.getElementById('xem-may'); if (!s) return;
  var v = s.querySelector('.th-x-vid'), khung = s.querySelector('.th-x-khung'), nhan = s.querySelector('.th-x-nhan'),
    phat = s.querySelector('.th-x-phat'), tieng = s.querySelector('.th-x-tieng'), tien = s.querySelector('.th-x-tien i'),
    moc = [].slice.call(s.querySelectorAll('.th-x-moc')).map(function (b) { return { b: b, tu: +b.dataset.t, den: +b.dataset.den, ten: b.querySelector('b').textContent }; });
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches, tuDung = GIAM, trong = false, dang = -1, raf = 0;

  function nap() { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } }
  function chay() { nap(); var p = v.play(); if (p && p.catch) p.catch(function () { khung.classList.add('dung'); }); }
  function capNhat() {
    var t = v.currentTime, d = v.duration || 14.3;
    tien.style.setProperty('--p', (t / d).toFixed(4));
    var i = 0; moc.forEach(function (m, k) { if (t >= m.tu - .05) i = k; });
    moc.forEach(function (m, k) { m.b.style.setProperty('--p', k < i ? 1 : k > i ? 0 : Math.min(1, (t - m.tu) / (m.den - m.tu)).toFixed(3)); });
    if (i !== dang) {
      dang = i; moc.forEach(function (m, k) { m.b.classList.toggle('dang', k === i); });
      nhan.classList.add('doi'); setTimeout(function () { nhan.textContent = moc[i].ten; nhan.classList.remove('doi'); }, 200);
    }
  }
  function vong() { capNhat(); raf = v.paused ? 0 : requestAnimationFrame(vong); }
  v.addEventListener('play', function () { khung.classList.remove('dung'); phat.setAttribute('aria-label', 'Tạm dừng'); if (!raf) raf = requestAnimationFrame(vong); });
  v.addEventListener('pause', function () { khung.classList.add('dung'); phat.setAttribute('aria-label', 'Phát video'); });
  v.addEventListener('seeked', capNhat);
  if (GIAM) khung.classList.add('dung');

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) nap(); }); }, { rootMargin: '600px 0px' }).observe(khung);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        trong = e.isIntersecting;
        if (trong && !tuDung) chay(); else if (!trong && !v.paused) v.pause();
      });
    }, { threshold: .35 }).observe(khung);
  } else nap();
  document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else if (trong && !tuDung) chay(); });

  phat.addEventListener('click', function () { if (v.paused) { tuDung = false; chay(); } else { tuDung = true; v.pause(); } });
  tieng.addEventListener('click', function () {
    v.muted = !v.muted; tieng.setAttribute('aria-pressed', !v.muted); tieng.setAttribute('aria-label', v.muted ? 'Bật tiếng' : 'Tắt tiếng');
    if (v.paused) { tuDung = false; chay(); }
  });
  moc.forEach(function (m) {
    m.b.addEventListener('click', function () {
      nap(); tuDung = false;
      var den = function () { v.currentTime = m.tu + .01; chay(); capNhat(); };
      if (v.readyState >= 1) den(); else v.addEventListener('loadedmetadata', den, { once: true });
    });
  });
  capNhat();
})();
