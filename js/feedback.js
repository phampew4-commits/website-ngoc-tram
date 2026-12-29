/* =====================================================================
   MỤC FEEDBACK (trang chủ) — 25/12 anh chọn bản 6 (thiet-ke-trang-chu/ban-6/feedback-6.jpg): ba cột ảnh + lời khách trôi chậm, rê chuột / chạm giữ thì dừng để đọc.
   · Chỉ hiện khi app › Nội dung trang › Cảm nhận khách hàng có lời THẬT; chưa có thì cả mục ẩn.
   · Ảnh: ảnh khách gửi; không có thì lấy ảnh món khách chọn (theo mã). Ít lời thì tự bớt cột, để không thấy một lời hai lần cùng lúc.
   ===================================================================== */
(function feedback() {
  var muc = $('#cam-nhan'), L = (ND.camNhan || []).filter(function (x) { return x && x.noi; }); if (!muc || !L.length) return;
  /* 25/12: bình luận THẬT trên các video TikTok của tiệm, chép nguyên văn (không ghi tên người viết), mỗi câu dẫn về đúng video. Không tự thêm câu nào không có thật.
     Rải đều giữa các ảnh, thêm câu vào TT là tự chia lại. */
  var TT = [['Ui chúng mình cùng tên. Charm nhà bạn xinh quá 🥰', '7656261676538318101'], ['Chuỗi này xinh quá😭😭', '7585026633090731284'], ['Xinh quá. Tích tièn qua shop mới đc', '7693017312026316052'],
    ['mê charm nhà c quá kkk', '7680798495531486484'], ['Màu nền nho + điểm xanh nước hồ quá đẹp', '7664052386507394311'], ['Em này quá xinhh', '7674819823779450133'],
    ['Mê quá ạ🥰', '7585026633090731284'], ['trời ơi quá đẹp lun', '7680798495531486484'], ['Hàng đẹp quá', '7661168862825581842']];
  var so = L.length; TT.forEach(function (b, i) { L.splice(Math.round((i + 1) * so / (TT.length + 1)) + i, 0, {noi: '“' + b[0] + '”', tu: 'Bình luận trên TikTok', video: 'https://www.tiktok.com/@ngc.trm.store2025/video/' + b[1]}); });
  /* 25/12 anh gửi ảnh khách, lời do tiệm viết: mục KHÔNG có tên khách là lời bình của Ngọc Trầm → không ghi như lời khách nói.
     Cả danh sách đều là lời của tiệm thì đổi tiêu đề; có lời khách thật (có tên) thì tiêu đề cũ trở lại. */
  if (!L.some(function (x) { return x.ten; })) {
    muc.querySelector('h2').innerHTML = 'Ngọc Trầm<br><em>trên tay khách</em>'; muc.setAttribute('aria-label', 'Ngọc Trầm trên tay khách');
    muc.querySelector('p').textContent = 'Ảnh chụp tại quầy kèm đôi lời của tiệm, xen vài bình luận của người xem trên TikTok.';
  }
  var bc = muc.querySelector('.fb-cot'), rong = 0;
  function the(x, i) {
    var m = x.ma ? ds.filter(function (y) { return String(y.ma) === String(x.ma); })[0] : null;
    var a = x.anh ? 'img/cam-nhan/' + encodeURIComponent(x.anh) : m && m.anh && m.anh[0] ? anh(m.anh[0], 700) : '';
    return '<figure class="fb-the' + (x.video ? ' fb-tt' : '') + '" data-i="' + i + '" role="button" tabindex="0" aria-label="' + e(x.ten ? 'Xem lớn lời nhắn của ' + x.ten : (x.video ? 'Xem lớn bình luận: ' : 'Xem lớn ảnh: ') + x.noi) + '">' + (a ? '<img src="' + a + '" alt="' + e(x.anh ? (x.ten ? 'Ảnh khách gửi' : 'Ảnh chụp tại quầy Ngọc Trầm') : m.ten) + '" decoding="async" referrerpolicy="no-referrer">' : '') +
      (x.ten || x.video ? '<blockquote>' : '<blockquote role="none">') + e(x.noi) + '</blockquote><figcaption>' + e([x.ten, x.tu].filter(Boolean).join(' · ')) +
      (m ? '<a href="' + linkSp(m) + '" aria-label="Xem ' + e(m.ten) + '">Xem món</a>' : '') + (x.video ? '<a href="' + x.video + '" target="_blank" rel="noopener">Xem video</a>' : '') + '</figcaption></figure>';
  }
  function xep() {
    if (innerWidth === rong) return; rong = innerWidth; if (mo) dong(true);   /* thanh địa chỉ điện thoại co giãn chỉ đổi chiều cao: khỏi xếp lại */
    var n = Math.min(innerWidth > 1279 ? 3 : 2, L.length), cot, cao = bc.clientHeight;
    for (; n > 0; n--) {
      bc.innerHTML = new Array(n + 1).join('<div class="fb-k"><div class="fb-chay"><div class="fb-l"></div></div></div>'); bc.style.setProperty('--cot', n); muc.classList.toggle('fb-it', n < 3);
      cot = [].slice.call(bc.querySelectorAll('.fb-l')); L.forEach(function (x, i) { var c = [].slice.call(cot).sort(function (a, b) { return a.offsetHeight - b.offsetHeight; })[0]; c.insertAdjacentHTML('beforeend', the(x, i)); });
      if ([].every.call(cot, function (c) { return c.offsetHeight >= cao * 1.12; })) break;
    }
    muc.classList.toggle('fb-yen', !n || GIAM); if (!n || GIAM) return;   /* ít quá hoặc khách tắt chuyển động: đứng yên */
    [].forEach.call(cot, function (c, i) {
      var b = c.cloneNode(true); b.setAttribute('aria-hidden', 'true'); [].forEach.call(b.querySelectorAll('[tabindex],a'), function (o) { o.tabIndex = -1; }); c.after(b);
      c.parentNode.style.animationDuration = Math.round(c.offsetHeight / [24, 19, 28][i]) + 's'; if (i === 1) c.parentNode.style.animationDirection = 'reverse';
    });
  }
  /* ---------- 25/12 anh xin: bấm một thẻ thì thẻ đó bay to ra. Máy tính: đáp vào bên trái, chỗ tiêu đề; điện thoại: ra giữa mục. Bấm ngoài / Esc / nút đóng thì bay về đúng chỗ cũ, bấm thẻ khác thì hai thẻ đổi chỗ ---------- */
  var mo = null, EM = 'cubic-bezier(.3,1.12,.4,1)';
  function tu(p, c) {   /* khung nhỏ của thẻ gốc, tính theo thẻ lớn: thu đều hai chiều nên chữ và ảnh không méo, phần dư bên dưới cắt bằng clip-path */
    var a = c.getBoundingClientRect(), b = p.getBoundingClientRect(), k = a.width / b.width, du = Math.max(0, b.height - a.height / k);
    return {transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + k + ')', clipPath: 'inset(0 0 ' + du + 'px 0 round ' + 18 / k + 'px)'};
  }
  var DAY = {transform: 'none', clipPath: 'inset(0 0 0 0 round 24px)'};
  function dong(ngay) {
    if (!mo) return; var m = mo; mo = null; muc.classList.remove('fb-mo');
    function xong() { m.p.remove(); m.c.classList.remove('dang-bay'); }
    if (m.a) m.a.cancel(); m.p.style.pointerEvents = 'none'; m.p.style.zIndex = 4;
    if (ngay || GIAM || !m.p.animate || !m.c.isConnected) { xong(); return; }
    m.p.classList.add('ve'); m.p.animate([DAY, tu(m.p, m.c)], {duration: 520, easing: 'cubic-bezier(.4,0,.15,1)', fill: 'forwards'}).onfinish = xong;
  }
  function moRa(c) {
    if (mo && mo.c === c) return; dong(); var x = L[+c.dataset.i], p = document.createElement('div'), im = c.querySelector('img'), a = c.querySelector('figcaption a');
    p.className = 'fb-to' + (x.noi.length > 170 ? ' dai' : '') + (im ? '' : ' khong-anh'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', x.ten ? 'Lời nhắn của ' + x.ten : x.video ? 'Bình luận trên TikTok' : 'Ảnh chụp tại quầy Ngọc Trầm');
    p.innerHTML = (im ? '<div class="fb-anh"><img src="' + im.src + '" alt="' + e(im.alt) + '" referrerpolicy="no-referrer"></div>' : '') +
      '<div class="fb-loi"><blockquote' + (x.ten || x.video ? '' : ' role="none"') + '>' + e(x.noi) + '</blockquote>' + (x.ten || x.tu ? '<p>' + (x.ten ? '<b>' + e(x.ten) + '</b>' : '') + e(x.tu || '') + '</p>' : '') + (a ? '<a class="nut dac" href="' + a.getAttribute('href') + (x.video ? '" target="_blank" rel="noopener">Xem video trên TikTok' : '">Xem món này') + '</a>' : '') + '</div>' +
      '<button type="button" class="fb-dong" aria-label="Đóng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    /* dùng ngay ảnh nhỏ đã có, ảnh nét tải xong mới thay: không chớp, mạng lỗi vẫn còn ảnh */
    if (im && /=w700$/.test(im.src)) { var net = new Image(); net.referrerPolicy = 'no-referrer'; net.onload = function () { p.querySelector('.fb-anh img').src = net.src; }; net.src = im.src.replace(/=w700$/, '=w1200'); }
    muc.appendChild(p); muc.classList.add('fb-mo'); var m = mo = {p: p, c: c, a: null};
    if (!GIAM && p.animate) m.a = p.animate([tu(p, c), DAY], {duration: 760, easing: EM});
    c.classList.add('dang-bay'); p.querySelector('.fb-dong').focus({preventScroll: true});
  }
  /* mở bằng phím thì đóng xong trả con trỏ phím về thẻ (cột dừng để đọc); mở bằng chuột / chạm thì không, để cột trôi tiếp */
  var phim = false; function datPhim(b) { phim = b; bc.classList.toggle('phim', b); }
  addEventListener('keydown', function (ev) { if (ev.key === 'Tab' || ev.key === 'Enter' || ev.key === ' ') datPhim(true); }, true);
  addEventListener('pointerdown', function () { datPhim(false); }, true);
  muc.addEventListener('click', function (ev) {
    if (ev.target.closest('.fb-the a, .fb-to a')) return; var c = ev.target.closest('.fb-the');
    if (ev.target.closest('.fb-dong')) { var g = mo && mo.c; dong(); if (g && phim) g.focus({preventScroll: true}); } else if (c) moRa(c); else if (!ev.target.closest('.fb-to')) dong();
  });
  muc.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && mo) { var g = mo.c; dong(); if (phim) g.focus({preventScroll: true}); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('fb-the')) { ev.preventDefault(); moRa(ev.target); }
  });

  taiDuLieu.then(function () {
    muc.hidden = false; xep(); addEventListener('resize', xep);
    new IntersectionObserver(function (es) { var t = es[es.length - 1].isIntersecting; muc.classList.toggle('fb-thay', t); if (!t) dong(true); }).observe(bc);
    /* điện thoại: giữ tay để đọc, nhấc tay chạy tiếp */
    bc.addEventListener('touchstart', function () { bc.classList.add('giu'); }, {passive: true});
    ['touchend', 'touchcancel'].forEach(function (k) { bc.addEventListener(k, function () { bc.classList.remove('giu'); }, {passive: true}); });
  });
})();
