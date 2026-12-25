/* =====================================================================
   MỤC FEEDBACK (trang chủ) — 25/12 anh chọn bản 6 (thiet-ke-trang-chu/ban-6/feedback-6.jpg): ba cột ảnh + lời khách trôi chậm, rê chuột / chạm giữ thì dừng để đọc.
   · Chỉ hiện khi app › Nội dung trang › Cảm nhận khách hàng có lời THẬT; chưa có thì cả mục ẩn.
   · Ảnh: ảnh khách gửi; không có thì lấy ảnh món khách chọn (theo mã). Ít lời thì tự bớt cột, để không thấy một lời hai lần cùng lúc.
   ===================================================================== */
(function feedback() {
  var muc = $('#cam-nhan'), L = (ND.camNhan || []).filter(function (x) { return x && x.noi; }); if (!muc || !L.length) return;
  var bc = $('.fb-cot', muc), rong = 0;
  function the(x) {
    var m = x.ma ? ds.filter(function (y) { return String(y.ma) === String(x.ma); })[0] : null;
    var a = x.anh ? 'img/cam-nhan/' + encodeURIComponent(x.anh) : m && m.anh && m.anh[0] ? anh(m.anh[0], 700) : '';
    return '<figure class="fb-the">' + (a ? '<img src="' + a + '" alt="' + e(x.anh ? 'Ảnh khách gửi' : m.ten) + '" decoding="async" referrerpolicy="no-referrer">' : '') +
      '<blockquote>' + e(x.noi) + '</blockquote><figcaption>' + e(x.ten || 'Khách của Ngọc Trầm') + (x.tu ? ' · ' + e(x.tu) : '') +
      (m ? '<a href="' + linkSp(m) + '" aria-label="Xem ' + e(m.ten) + '">Xem món</a>' : '') + '</figcaption></figure>';
  }
  function xep() {
    if (innerWidth === rong) return; rong = innerWidth;   /* thanh địa chỉ điện thoại co giãn chỉ đổi chiều cao: khỏi xếp lại */
    var n = Math.min(innerWidth > 900 ? 3 : 2, L.length), cot, cao = bc.clientHeight;
    for (; n > 0; n--) {
      bc.innerHTML = new Array(n + 1).join('<div class="fb-k"><div class="fb-chay"><div class="fb-l"></div></div></div>'); bc.style.setProperty('--cot', n); muc.classList.toggle('fb-it', n < 3);
      cot = $$('.fb-l', bc); L.forEach(function (x) { var c = [].slice.call(cot).sort(function (a, b) { return a.offsetHeight - b.offsetHeight; })[0]; c.insertAdjacentHTML('beforeend', the(x)); });
      if ([].every.call(cot, function (c) { return c.offsetHeight >= cao * 1.12; })) break;
    }
    muc.classList.toggle('fb-yen', !n || GIAM); if (!n || GIAM) return;   /* ít quá hoặc khách tắt chuyển động: đứng yên */
    [].forEach.call(cot, function (c, i) {
      var b = c.cloneNode(true); b.setAttribute('aria-hidden', 'true'); b.inert = true; c.after(b);
      c.parentNode.style.animationDuration = Math.round(c.offsetHeight / [24, 19, 28][i]) + 's'; if (i === 1) c.parentNode.style.animationDirection = 'reverse';
    });
  }
  taiDuLieu.then(function () {
    muc.hidden = false; xep(); addEventListener('resize', xep);
    new IntersectionObserver(function (es) { muc.classList.toggle('fb-thay', es[es.length - 1].isIntersecting); }).observe(bc);
    /* điện thoại: giữ tay để đọc, nhấc tay chạy tiếp */
    bc.addEventListener('touchstart', function () { bc.classList.add('giu'); }, {passive: true});
    ['touchend', 'touchcancel'].forEach(function (k) { bc.addEventListener(k, function () { bc.classList.remove('giu'); }, {passive: true}); });
  });
})();
