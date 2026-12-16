/* =========================================================
   MÀU HỢP THEO NGÀY SINH (16/12/2026 anh dặn: khách nhập ngày tháng năm sinh, web hiện khách hợp màu gì)
   - Gắn vào <form data-hop-mau> + khối kết quả <div data-hop-mau-kq>; CSS: css/hop-mau.css
   - Ngày sinh dương lịch → năm âm lịch (sinh trước mồng 1 Tết thì tính năm trước) → can chi → mệnh nạp âm → màu.
   - Mọi thứ tính ngay trên máy khách, không gửi đi đâu. Chỉ khi khách đã đăng nhập và tự bấm "Lưu ngày sinh"
     mới ghi khach/{uid}.ngaySinh = "YYYY-MM-DD" (app dùng ô này để gửi thư chúc sinh nhật, trừ khi khách bỏ tích chucSn ở trang Tài khoản).
   - window.hopMau.tinh(ngay, thang, nam) trả {loi} hoặc {namAm, canChi, napAm, menh, truocTet, tet:[ngay,thang]}.
   ========================================================= */
(function () {
  /* Mồng 1 Tết (dương lịch, giờ Việt Nam) các năm 1930–2040, mỗi năm 3 chữ số: tháng + ngày. Tính bằng thuật toán
     lịch âm Hồ Ngọc Đức, đã đối chiếu 22 năm (1980–2027, gồm 1985 là năm Tết Việt Nam lệch Trung Quốc một tháng). */
  var NAM_DAU = 1930,
      TET = '130217206126214203124211131219208127215205125213202122210129217206127214203124212131218208128215205125213201121209129216206127215203123211131218207128216205125213202121209129217206127215204123210131219207128216205124212201122209129217207126214203123210131219208128216205125212201122210129217206126213202123211131219208128215204124212';
  var NAM_CUOI = NAM_DAU + TET.length / 3 - 1;
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  /* 30 nạp âm, mỗi tên cho 2 năm liền nhau, bắt đầu từ Giáp Tý – Ất Sửu; chữ cuối là mệnh */
  var NAP = ['Hải Trung Kim', 'Lư Trung Hoả', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hoả', 'Giản Hạ Thuỷ', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc',
             'Tuyền Trung Thuỷ', 'Ốc Thượng Thổ', 'Tích Lịch Hoả', 'Tùng Bách Mộc', 'Trường Lưu Thuỷ', 'Sa Trung Kim', 'Sơn Hạ Hoả', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạch Kim',
             'Phú Đăng Hoả', 'Thiên Hà Thuỷ', 'Đại Trạch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc', 'Đại Khê Thuỷ', 'Sa Trung Thổ', 'Thiên Thượng Hoả', 'Thạch Lựu Mộc', 'Đại Hải Thuỷ'];

  /* màu: [tên, màu nhạt, màu đậm (viên tròn tô chuyển sắc), gợi ý ở Ngọc Trầm nếu có] */
  var MAU = {
    trang: ['Trắng', '#ffffff', '#e4ded2'], xam: ['Xám bạc', '#e3e5e6', '#9a9fa4'], kim: ['Ánh kim', '#f0dca6', '#b08a3c', 'charm vàng'],
    vang: ['Vàng', '#f3d98a', '#c79a2e', 'charm vàng'], nau: ['Nâu đất', '#b98a5e', '#6b4226', 'trầm hương'],
    xanhLa: ['Xanh lá', '#9fd3a0', '#2f7a47', 'phỉ thuý xanh'], den: ['Đen', '#5a6166', '#16191b'], xanhDuong: ['Xanh dương', '#8fb6de', '#274f86'],
    do: ['Đỏ', '#e0705f', '#9c2a21'], hong: ['Hồng', '#f6c9cf', '#d98494'], cam: ['Cam', '#f3b27a', '#cf6a24'], tim: ['Tím', '#cdb9e6', '#7a5aa6']
  };
  var CUA = {Kim: ['trang', 'xam', 'kim'], 'Mộc': ['xanhLa'], 'Thuỷ': ['den', 'xanhDuong'], 'Hoả': ['do', 'hong', 'cam', 'tim'], 'Thổ': ['vang', 'nau']};
  var SINH_RA = {Kim: 'Thổ', 'Mộc': 'Thuỷ', 'Thuỷ': 'Kim', 'Hoả': 'Mộc', 'Thổ': 'Hoả'};   /* mệnh nào sinh ra mệnh này: Thổ sinh Kim… */

  function tetCua(nam) { var i = (nam - NAM_DAU) * 3; return [+TET.substr(i + 1, 2), +TET.charAt(i)]; }   /* [ngày, tháng] */
  function canChi(nam) { return CAN[((nam + 6) % 10 + 10) % 10] + ' ' + CHI[((nam + 8) % 12 + 12) % 12]; }
  function napAm(nam) { return NAP[Math.floor((((nam - 4) % 60) + 60) % 60 / 2)]; }

  function tinh(ngay, thang, nam) {
    ngay = +ngay; thang = +thang; nam = +nam;
    if (!ngay || !thang || !nam) return {loi: 'Bạn chọn đủ ngày, tháng và năm sinh nhé.'};
    var d = new Date(nam, thang - 1, ngay);
    if (d.getFullYear() !== nam || d.getMonth() !== thang - 1 || d.getDate() !== ngay) return {loi: 'Tháng ' + thang + '/' + nam + ' không có ngày ' + ngay + '. Bạn xem lại giúp nhé.'};
    if (nam < NAM_DAU || nam > NAM_CUOI) return {loi: 'Ngọc Trầm tính được năm sinh từ ' + NAM_DAU + ' tới ' + NAM_CUOI + '.'};
    if (d > new Date()) return {loi: 'Ngày này chưa tới. Bạn xem lại năm sinh giúp nhé.'};
    var t = tetCua(nam), truoc = thang < t[1] || (thang === t[1] && ngay < t[0]);
    var namAm = truoc ? nam - 1 : nam, na = napAm(namAm);
    return {ngay: ngay, thang: thang, nam: nam, namAm: namAm, canChi: canChi(namAm), napAm: na, menh: na.split(' ').pop(), truocTet: truoc, tet: t};
  }
  window.hopMau = {tinh: tinh, tetCua: tetCua, canChi: canChi, napAm: napAm, MAU: MAU, CUA: CUA, SINH_RA: SINH_RA};

  var form = document.querySelector('form[data-hop-mau]'), kq = document.querySelector('[data-hop-mau-kq]');
  if (!form || !kq) return;
  function e(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function iso(r) { return r.nam + '-' + hai(r.thang) + '-' + hai(r.ngay); }

  /* ba ô chọn: ngày, tháng, năm (năm mới nhất ở trên) */
  var sN = form.elements.ngay, sT = form.elements.thang, sY = form.elements.nam, i, h;
  for (h = '<option value="">Ngày</option>', i = 1; i <= 31; i++) h += '<option value="' + i + '">' + i + '</option>'; sN.innerHTML = h;
  for (h = '<option value="">Tháng</option>', i = 1; i <= 12; i++) h += '<option value="' + i + '">Tháng ' + i + '</option>'; sT.innerHTML = h;
  for (h = '<option value="">Năm</option>', i = Math.min(new Date().getFullYear(), NAM_CUOI); i >= NAM_DAU; i--) h += '<option value="' + i + '">' + i + '</option>'; sY.innerHTML = h;

  function vien(k) {
    var m = MAU[k];
    return '<li><i style="--a:' + m[1] + ';--b:' + m[2] + '"></i><b>' + m[0] + '</b>' + (m[3] ? '<small>' + m[3] + '</small>' : '') + '</li>';
  }
  var hienTai = null;
  function ve(r) {
    hienTai = r;
    var me = SINH_RA[r.menh];
    kq.className = 'hm-kq co';
    kq.setAttribute('data-menh', r.menh);
    kq.innerHTML =
      '<p class="hm-nam">Sinh ' + hai(r.ngay) + '/' + hai(r.thang) + '/' + r.nam + ' · năm ' + e(r.canChi) + '</p>' +
      '<h3 class="hm-menh">Mệnh ' + e(r.menh) + ' <small>' + e(r.napAm) + '</small></h3>' +
      (r.truocTet ? '<p class="hm-tet">Bạn sinh trước Tết ' + r.nam + ' (mồng 1 là ' + hai(r.tet[0]) + '/' + hai(r.tet[1]) + '), nên tính theo năm âm lịch ' + e(r.canChi) + '.</p>' : '') +
      '<div class="hm-nhom"><span class="hm-nhan">Màu của mệnh ' + e(r.menh) + '</span><ul class="hm-mau">' + CUA[r.menh].map(vien).join('') + '</ul></div>' +
      '<div class="hm-nhom"><span class="hm-nhan">Màu tương sinh · ' + e(me) + ' sinh ' + e(r.menh) + '</span><ul class="hm-mau">' + CUA[me].map(vien).join('') + '</ul></div>' +
      '<div class="hm-nut"><a class="nut dac" href="' + (document.getElementById('san-pham') ? '#san-pham' : 'san-pham.html') + '">Xem sản phẩm</a>' +
        '<a class="nut" href="' + (typeof linkZalo === 'function' ? linkZalo() : 'lien-he.html') + '" target="_blank" rel="noopener">Nhờ Ngọc Trầm chọn giúp</a></div>' +
      '<p class="hm-luu" data-luu></p>' +
      '<p class="hm-ghi">Gợi ý theo quan niệm ngũ hành, để bạn tham khảo khi chọn màu.</p>';
    veLuu();
  }
  /* dòng lưu ngày sinh: chỉ hiện khi web có bật tài khoản khách */
  function veLuu() {
    var o = kq.querySelector('[data-luu]'); if (!o || !hienTai) return;
    var K = window.KHACH;
    if (!K || !K.bat) { o.hidden = true; return; }
    o.hidden = false;
    if (!K.user) { o.innerHTML = '<a href="tai-khoan.html">Đăng nhập</a> để lưu ngày sinh vào tài khoản của bạn.'; return; }
    if (K.ho && K.ho.ngaySinh === iso(hienTai)) { o.textContent = 'Ngày sinh này đã lưu trong tài khoản của bạn.'; return; }
    o.innerHTML = '<button type="button" class="hm-luu-nut">Lưu ngày sinh vào tài khoản</button><small>Đến sinh nhật, Ngọc Trầm gửi lời chúc qua email. Không muốn nhận, bạn bỏ tích ở trang Tài khoản.</small>';
    o.firstChild.onclick = function () {
      var b = this; b.disabled = true;
      K.ghi({ngaySinh: iso(hienTai)}).then(function () { veLuu(); if (typeof baoTin === 'function') baoTin('Đã lưu ngày sinh'); })
        .catch(function () { b.disabled = false; if (typeof baoTin === 'function') baoTin('Lưu không được, thử lại nhé'); });
    };
  }
  function bao(loi) {
    var o = form.querySelector('.hm-loi'); if (!o) return;
    o.textContent = loi || ''; o.hidden = !loi;
  }
  function xem(tuBam) {
    var r = tinh(sN.value, sT.value, sY.value);
    if (r.loi) { if (tuBam || (sN.value && sT.value && sY.value)) bao(r.loi); return; }
    bao(''); ve(r);
    if (tuBam && innerWidth < 900) kq.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  }
  form.addEventListener('submit', function (ev) { ev.preventDefault(); xem(true); });
  [sN, sT, sY].forEach(function (s) { s.addEventListener('change', function () { s.classList.toggle('co', !!s.value); if (sN.value && sT.value && sY.value) xem(false); else bao(''); }); });

  /* khách đã đăng nhập và có ngày sinh trong tài khoản: điền sẵn + hiện luôn kết quả */
  function tuTaiKhoan() {
    var K = window.KHACH, m = K && K.ho && /^(\d{4})-(\d{2})-(\d{2})$/.exec(K.ho.ngaySinh || '');
    if (m && !hienTai) { sY.value = +m[1]; sT.value = +m[2]; sN.value = +m[3]; [sN, sT, sY].forEach(function (s) { s.classList.add('co'); }); xem(false); }
    else veLuu();
  }
  if (window.KHACH && KHACH.nghe) { KHACH.nghe.push(tuTaiKhoan); if (KHACH.user) tuTaiKhoan(); }
})();
