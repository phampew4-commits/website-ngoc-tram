/* BANNER CHUYỂN ĐOẠN (27/12): ảnh hai chị Trang thu nhẹ về khung khi cuộn qua. Chỉ dùng transform. */
(function khamPha() {
  var muc = document.querySelector('#kham-pha'); if (!muc) return;
  var im = muc.querySelector('.kp-anh img'), gan = false, raf = 0;
  function ve() {   // ảnh lớn dần về khung khi cuộn qua, không cắt mép
    raf = 0; var r = muc.getBoundingClientRect(), H = innerHeight, t = Math.max(0, Math.min(1, (H - r.top) / (H + r.height)));
    im.style.transform = 'scale(' + (1.09 - .09 * t).toFixed(4) + ')';
    document.documentElement.classList.toggle('kp-ne', r.top < H * .5 && r.bottom > H * .5);
    if (r.top < H * .62) muc.classList.remove('kp-cho');
  }
  function nghe() { if (gan && !raf) raf = requestAnimationFrame(ve); }
  if (!GIAM) { muc.classList.add('kp-cho'); addEventListener('scroll', nghe, {passive: true}); addEventListener('resize', nghe); }
  new IntersectionObserver(function (es) { gan = es[es.length - 1].isIntersecting; if (gan && !GIAM) nghe(); }, {rootMargin: '500px 0px'}).observe(muc);
})();
