/* MỤC CHARM trang chủ — 26/12 anh chọn kiểu A "khay charm": một ô lớn + 8 ô nhỏ, ảnh chụp thật để nguyên.
   Cứ 3 giây một chiếc nhỏ bay lên ô lớn, chiếc đang lớn bay về đúng chỗ trống; khách chạm chiếc nào thì chiếc đó lên, chạm lần nữa mở trang món. Chỉ dùng transform. */
(function charmKhay() {
  var muc = document.querySelector('#charm.kh'); if (!muc) return;
  /* mã, tên ngắn, ảnh dùng, [tâm x, tâm y, rộng, cao của charm trong ảnh, tỉ lệ ảnh]. Chiếc nào bán rồi hoặc đã đổi ảnh thì bỏ qua, lấy chiếc kế */
  var MA = [
    ['26418', 'Hồ lô băng', '1Lvo7qU15KdRCJfuDcbuK0XwfIFYo7idL', [0.485, 0.508, 0.502, 0.622, 1.0]],
    ['25375', 'Bướm phỉ thuý', '1FUq5xY95HKLHLOURt4fZo9Ji9_XukfPR', [0.498, 0.565, 0.551, 0.493, 1.0]],
    ['25811', 'Hoa ngọc trai', '1s_HDJlGnVDKWIHCm1Mq9yDf_xPa30b_d', [0.494, 0.58, 0.431, 0.307, 0.75]],
    ['23776', 'Cỏ bốn lá', '1QfZphpVv6Z8l8i_io7pt78_7Kj6nBO8C', [0.495, 0.523, 0.462, 0.37, 0.75]],
    ['25798', 'Nho phỉ thuý', '18eHcAJprAVQwT0buo48tK31Zvcmy0IFy', [0.553, 0.6, 0.725, 0.36, 0.75]],
    ['7714', 'Trái tim vàng', '1K_YKUzf5feCCGoAsgkZqCPQk22Wmms0O', [0.503, 0.492, 0.318, 0.222, 0.75]],
    ['23772', 'Di lặc phỉ thuý', '1hVTq8CR5thdbm5_c-Aelftr6Bu929Lv_', [0.528, 0.561, 0.522, 0.321, 0.75]],
    ['25793', 'Bướm trắng', '1t__PWvTVemx57w1fTmCivRHKBizokhAs', [0.549, 0.566, 0.511, 0.297, 0.75]],
    ['25785', 'Hạt đậu băng', '1nC7NkL1O-OGk29ei3HqhcqexwDQCht82', [0.534, 0.486, 0.365, 0.39, 0.75]],
    ['23790', 'Mặt tròn phỉ thuý', '1cV2Q7ltNKCNe2VUyZZr7G-PmMdQDC4n2', [0.495, 0.585, 0.509, 0.511, 1.0]],   /* từ đây là dự bị */
    ['25843', 'Nơ vàng', '17LngKNfDceaFJoiBlsRL5FVf2jLT-WX7', [0.52, 0.58, 0.367, 0.236, 0.75]],
    ['25814', 'Hồ lô vàng', '1U4tlmPjMZ7Z1gzdxqs5avSlFMFzCgvwQ', [0.489, 0.558, 0.331, 0.469, 0.75]],
    ['23139', 'Túi tiền ngọc bích', '1bJT19KEH8_p5n7n0KCim5ZPhjLhkQ6hz', [0.493, 0.453, 0.36, 0.406, 1.0]],
    ['25820', 'Cua lam băng', '1Zavcft-yxJZomguMVlGVi0PJgwARxpbj', [0.524, 0.513, 0.494, 0.329, 0.75]],
    ['23786', 'Hoa phỉ thuý', '1Y9BNespSBpG5hyCCexUaSv5IUB-l1pcR', [0.547, 0.528, 0.398, 0.382, 1.0]],
    ['25768', 'Hồ lô treo', '1WgBMTRvM1eYIntLVvPnxAe5lH0lTjFn_', [0.508, 0.542, 0.661, 0.337, 0.75]],
    ['19807', 'Mặt nạ vàng', '1_abq3Zel7M1XRU2KTHfJkU-YuoEkL2L_', [0.495, 0.479, 0.315, 0.324, 0.75]],
    ['25800', 'Hạt đậu lam băng', '12yANBALYy-TQXCIJ6zVhPwPvRGJNAMzf', [0.485, 0.481, 0.685, 0.387, 0.75]],
    ['21754', 'Ngựa kim tiền', '1vNrJmb72nUW1EoRvHwYAF017Dc6B6kS-', [0.514, 0.532, 0.346, 0.264, 0.75]],
    ['23774', 'Cỏ đính phỉ thuý', '1nrg8Ah_c35PRV_1jBWOzXCvGNueipHTj', [0.493, 0.542, 0.32, 0.239, 0.75]],
    ['25784', 'Hồ lô xuyên', '1lzOUjFrJSUrb6I9a7YjoDn6B2_DhSTwY', [0.553, 0.564, 0.402, 0.357, 0.75]],
    ['16407', 'Hoa mai bích', '1qhwCeUQJ-ZW_LMBCzKXxsLc-bkZdqGrH', [0.568, 0.626, 0.693, 0.341, 0.75]],
    ['25781', 'Giọt lệ phỉ thuý', '10Pqh8Oe8HiouN7e96dNLW2gl0Zutjrft', [0.52, 0.55, 0.76, 0.5, 0.75]]
  ];
  var SO = 9, HE = 5, LUOT = [6, 1, 7, 4, 2, 8, 5, 3, 0], kho = conHang('charm'), D = [];
  MA.forEach(function (m) {
    var x = D.length < SO && kho.filter(function (y) { return String(y.ma) === m[0]; })[0];
    if (x && (x.anh || []).indexOf(m[2]) >= 0) D.push({x: x, ten: m[1], anh: m[2], k: m[3]});
  });
  if (D.length < SO) { muc.hidden = true; return; }
  var khay = muc.querySelector('.kh-khay'), mon = muc.querySelector('.kh-mon'), xem = muc.querySelector('.kh-xem');
  var dang = 0, lop = 2, luot = 0, tu = true, thay = false, hen = 0, cho = D.map(function (_, i) { return i; });   /* cho[i] = chiếc i đang ở ô nào (0 = ô lớn) */
  var DOC = matchMedia('(max-width:900px) and (orientation:portrait)'), het = muc.querySelector('.kh-het');
  khay.innerHTML = D.map(function (m, i) {
    return '<button type="button" data-i="' + i + '" aria-label="' + e(m.ten) + '"><img src="' + anh(m.anh, innerWidth > 900 ? 1200 : 900) + '" alt="" referrerpolicy="no-referrer" draggable="false" loading="lazy" decoding="async"></button>';
  }).join('');
  var o = [].slice.call(khay.children);
  function canh(img, k, tw, th) {   /* đặt ảnh sao cho charm nằm trọn giữa ô */
    var S = Math.max(tw, th * k[4], Math.min(.68 * tw / k[2], .68 * th * k[4] / k[3])), H = S / k[4];
    img.style.width = S + 'px'; img.style.height = H + 'px';
    img.style.left = Math.min(0, Math.max(tw - S, tw / 2 - k[0] * S)) + 'px'; img.style.top = Math.min(0, Math.max(th - H, th / 2 - k[1] * H)) + 'px';
  }
  function dat() {
    var W = khay.clientWidth, H = khay.clientHeight; if (!W || !H) return;
    var doc = DOC.matches, C = doc ? 3 : 4, R = doc ? 4 : 3, w = (W - HE * (C - 1)) / C, h = (H - HE * (R - 1)) / R, LW = w * 2 + HE, LH = h * 2 + HE, ong = [[0, 0]];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (r > 1 || c > 1) ong.push([c, r]);
    o.forEach(function (b, i) {
      var p = ong[cho[i]], kt = LW + 'x' + LH;
      if (b.kt !== kt) { b.kt = kt; b.style.width = LW + 'px'; b.style.height = LH + 'px'; canh(b.firstChild, D[i].k, LW, LH); }
      b.classList.toggle('on', !cho[i]);
      b.style.transform = 'translate(' + p[0] * (w + HE) + 'px,' + p[1] * (h + HE) + 'px) scale(' + (cho[i] ? w / LW + ',' + h / LH : '1,1') + ')';
    });
  }
  function chu(cd) {
    var m = D[dang]; xem.href = linkSp(m.x); mon.innerHTML = '<b>' + e(m.ten) + '</b><span>' + gia(m.x.gia) + '</span>';
    if (cd && !GIAM) mon.animate([{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.16,1,.3,1)'});
  }
  function chon(i) {
    if (i === dang) return;
    cho[dang] = cho[i]; cho[i] = 0; o[dang].style.zIndex = ++lop; o[i].style.zIndex = ++lop; dang = i; dat(); chu(true);
  }
  function lai() { het.textContent = DOC.matches ? 'Tất cả charm' : 'Xem tất cả ' + kho.length + ' charm'; khay.classList.remove('chay'); dat(); void khay.offsetWidth; khay.classList.add('chay'); }
  lai(); chu(); new ResizeObserver(lai).observe(khay);
  khay.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var i = +b.dataset.i;
    tu = false; clearTimeout(hen); hen = setTimeout(function () { tu = true; }, 8000);
    if (i === dang) location.href = linkSp(D[i].x); else chon(i);
  });
  new IntersectionObserver(function (es) { thay = es[es.length - 1].isIntersecting; }, {threshold: .3}).observe(muc);
  if (!GIAM) setInterval(function () { if (tu && thay && !document.hidden) { var i = LUOT[luot++ % SO]; if (i === dang) i = LUOT[luot++ % SO]; chon(i); } }, 3000);
})();
