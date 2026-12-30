/* Trang Tài khoản: đăng nhập / đăng ký / quên mật khẩu, hồ sơ, thiết kế đã lưu, món yêu thích */
var sau = new URLSearchParams(location.search).get('sau') || '';
if (!/^[a-z0-9-]+\.html(?:[?#][^\s]*)?$/i.test(sau) || /\/\/|\\/.test(sau)) sau = '';   // 12/12: chỉ quay về trang của chính web (chặn chuyển hướng sang web lạ)
var o = $('#tkNoi');
/* 29/12: khách sỉ sang đây từ si.html — chỉ nhận Zalo / Google (mật khẩu tự đặt thì đưa cho nhau được); ?vao=zl|gg: mở luôn cách đó */
var choSi = /^si\.html/.test(sau), vaoLuon = (new URLSearchParams(location.search).get('vao') || '').replace(/^(?!(zl|gg)$).*$/, '');
if (vaoLuon) try { history.replaceState(null, '', 'tai-khoan.html?sau=' + encodeURIComponent(sau)); } catch (er) {}
/* 13/12: link trong email (đặt lại mật khẩu, xác minh, khôi phục email) trỏ về đây thay cho trang mặc định của Firebase:
   tai-khoan.html?mode=resetPassword&oobCode=… */
/* Firebase không cho đổi link mặc định trong mẫu email (EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED) → mỗi lần gửi tự kèm địa chỉ trang này:
   bấm link trong email là về ngoctramjewelry.com/tai-khoan.html?mode=…&oobCode=… (handleCodeInApp), web tự xử lý. Lỗi thì gửi kiểu thường. */
function guiDatLai(email) {
  var kem = {url: location.origin + '/tai-khoan.html', handleCodeInApp: true};
  return KHACH.auth.sendPasswordResetEmail(email, kem).catch(function (er) {
    if (/continue-uri|argument-error|invalid-dynamic-link|operation-not-allowed/.test(er && er.code || '')) return KHACH.auth.sendPasswordResetEmail(email);
    throw er;
  });
}
/* 13/12 · Đăng nhập Zalo (Firebase không có sẵn): nút → trang Zalo (máy tính hiện mã QR để quét bằng app Zalo, điện thoại mở app)
   → Zalo trả về tai-khoan.html?code=…&state=… → máy chủ nhỏ trên Cloudflare (may-chu-dang-nhap/worker.js) đổi code lấy vé Firebase.
   app: App ID ở developers.zalo.me · may: địa chỉ máy chủ Cloudflare. Để trống thì nút Zalo báo "đang cài đặt". */
/* Facebook: app Meta chưa được duyệt (cần xác minh doanh nghiệp + xét duyệt) → khách ngoài chưa đăng nhập được. Duyệt xong đổi thành true. */
var FB_BAT = false;
var ZALO = {app: '1257625218513622755', may: 'https://ngoc-tram-dang-nhap.phampew4.workers.dev'};
var ZL = (function () {
  var q = new URLSearchParams(location.search), c = q.get('code'), st = q.get('state'), luu = null;
  if (!c || !st) return null;
  try { luu = JSON.parse(localStorage.getItem('zalo-vao') || 'null'); } catch (er) {}
  try { localStorage.removeItem('zalo-vao'); } catch (er) {}
  if (luu && luu.sau && !sau) { sau = luu.sau; choSi = /^si\.html/.test(sau); }   // phiên hỏng vẫn nhớ khách đang vào trang sỉ
  if (!luu || luu.s !== st || Date.now() - luu.t > 15 * 60e3) return {loi: 'Phiên đăng nhập Zalo đã hết hạn. Bạn bấm lại nút Zalo nhé.'};
  return {code: c, v: luu.v};
})();
var HD = (function () { var q = new URLSearchParams(location.search); return q.get('oobCode') && q.get('mode') ? {mode: q.get('mode'), code: q.get('oobCode')} : null; })();
function loiVn(err) {
  var m = {
    'auth/invalid-email': 'Email không hợp lệ.', 'auth/missing-password': 'Bạn chưa nhập mật khẩu.',
    'auth/invalid-credential': 'Email hoặc mật khẩu chưa đúng.', 'auth/wrong-password': 'Email hoặc mật khẩu chưa đúng.',
    'auth/user-not-found': 'Chưa có tài khoản với email này.', 'auth/email-already-in-use': 'Email này đã có tài khoản — bạn đăng nhập nhé.',
    'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.', 'auth/too-many-requests': 'Thử quá nhiều lần, đợi vài phút rồi thử lại.',
    'auth/user-disabled': 'Tài khoản đang bị khoá. Bạn nhắn Zalo cửa hàng để được hỗ trợ.',
    'auth/popup-closed-by-user': 'Bạn đã đóng cửa sổ đăng nhập.', 'auth/cancelled-popup-request': 'Bạn đã đóng cửa sổ đăng nhập.',
    'auth/operation-not-allowed': 'Cách đăng nhập này cửa hàng đang cài đặt — bạn dùng Google hoặc email trước nhé.',
    'auth/account-exists-with-different-credential': 'Email của bạn đã có tài khoản ở cửa hàng (đăng nhập bằng Google hoặc mật khẩu). Bạn đăng nhập bằng cách cũ nhé.',
    'auth/expired-action-code': 'Link này đã hết hạn. Bạn gửi lại link mới nhé.', 'auth/invalid-action-code': 'Link này đã được dùng hoặc không còn hiệu lực. Bạn gửi lại link mới nhé.', 'auth/network-request-failed': 'Mất kết nối mạng, thử lại nhé.'
  };
  return m[err && err.code] || 'Có lỗi xảy ra, bạn thử lại nhé.';
}

if (!KHACH.bat) {
  o.innerHTML = '<div class="tk-hop giua"><span class="nho">Tài khoản</span><h1>Sắp ra mắt</h1><p class="dan">Tính năng tài khoản khách đang được chuẩn bị. Bạn vẫn có thể hỏi mua qua Zalo như thường.</p>' +
    '<a class="nut dac" href="index.html">Về trang chủ</a></div>';
} else {
  o.innerHTML = '<div class="tk-hop giua"><p class="dan">Đang tải…</p></div>';
  KHACH.san.then(function () { KHACH.nghe.push(ve); if (HD) veHanhDong(); else if (ZL) veZaloVe(); else ve(KHACH.user); });
  /* quay về từ Google/Facebook mà lỗi (vd tài khoản đã đăng ký kiểu khác) → hiện lỗi ở màn đăng nhập */
  KHACH.san.then(function () { return KHACH.auth && KHACH.auth.getRedirectResult(); }).catch(function (er) {
    if (KHACH.user) return; veDangNhap('vao'); var p = $('#loiTk'); if (p) { p.hidden = false; p.textContent = loiVn(er); }
  });
}

function ve(u) {
  if (HD || ZL) return;   // đang xử lý link từ email / Zalo trả về, đừng vẽ đè
  if (!u) return veDangNhap('vao');
  if (sau && !ve.daVe) { ve.daVe = true; location.replace(sau); return; }
  veHoSo();
}

/* ---------- đăng nhập / đăng ký ---------- */
/* khung bên cạnh form: ảnh món thật đang có ở cửa hàng chuyển dần, kèm những gì tài khoản giữ giúp khách */
var IC_LOI = {
  tim: '<path d="M12 20.3s-7.3-4.5-7.3-9.6A3.9 3.9 0 0 1 12 8.1a3.9 3.9 0 0 1 7.3 2.6c0 5.1-7.3 9.6-7.3 9.6z"/>',
  tk: '<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="4.8" r="1.8"/><circle cx="18.2" cy="15.6" r="1.8"/><circle cx="5.8" cy="15.6" r="1.8"/>',
  giao: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  don: '<path d="M7 3.5h10v17l-2.5-1.6-2.5 1.6-2.5-1.6L7 20.5z"/><path d="M9.8 8.5h4.4M9.8 12h4.4"/>'
};
var LOI_TK = [['tim', 'Món yêu thích', 'Lưu trên mọi máy bạn đăng nhập'], ['tk', 'Thiết kế chuỗi', 'Phối dở vẫn còn, quay lại làm tiếp'],
  ['giao', 'Thông tin giao hàng', 'Điền sẵn, lần sau đặt nhanh hơn'], ['don', 'Đơn đã đặt', 'Xem lại đơn và tình trạng giao']];
function canhTk(dk, qm) {
  return '<aside class="tk-canh" aria-label="Tài khoản Ngọc Trầm giữ giúp bạn"><div class="tk-canh-anh" aria-hidden="true"></div>' +
    '<div class="tk-canh-chu"><span class="tk-canh-nho">Ngọc Trầm · Tài khoản của bạn</span>' +
    '<p class="tk-canh-tieu">' + (qm ? 'Đặt lại xong là mọi thứ <em>vẫn còn nguyên</em>' : dk ? 'Một tài khoản, <em>giữ giúp bạn</em>' : 'Mọi thứ bạn đã chọn, <em>vẫn ở đây</em>') + '</p>' +
    '<ul class="tk-loi">' + LOI_TK.map(function (x, i) {
      return '<li style="--i:' + i + '"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC_LOI[x[0]] + '</svg></i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></li>';
    }).join('') + '</ul></div></aside>';
}
var _canhHen = 0;
function chayCanh() {
  clearInterval(_canhHen);
  var hop = o.querySelector('.tk-canh-anh'); if (!hop) return;
  taiDuLieu.then(function () {
    if (!hop.isConnected) return;
    var mon = conHang('').filter(function (x) { return x.anh && x.anh.length && x.loai !== 'charm'; });
    for (var i = mon.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = mon[i]; mon[i] = mon[j]; mon[j] = t; }
    mon = mon.slice(0, 5); if (!mon.length) return;
    hop.innerHTML = mon.map(function (x, i) { return '<figure' + (i ? '' : ' class="on"') + '>' + hinh(x.anh[0], x.ten, 900) + '</figure>'; }).join('');
    var f = hop.querySelectorAll('figure'), k = 0;
    if (GIAM || f.length < 2) return;
    _canhHen = setInterval(function () {
      if (!hop.isConnected) return clearInterval(_canhHen);
      if (document.hidden) return;
      f[k].classList.remove('on'); k = (k + 1) % f.length; f[k].classList.add('on');
    }, 4500);
  });
}
function veDangNhap(che) {
  if (choSi) che = 'vao';
  var dk = che === 'dk', qm = che === 'qm';
  o.innerHTML = '<div class="tk-hop tk-vao">' +
    '<span class="nho">' + (dk ? 'Tạo tài khoản' : qm ? 'Quên mật khẩu' : 'Chào mừng trở lại') + '</span>' +
    '<h1>' + (dk ? 'Đăng <em>ký</em>' : qm ? 'Lấy lại <em>mật khẩu</em>' : 'Đăng <em>nhập</em>') + '</h1>' +
    '<p class="dan">' + (qm ? 'Nhập email, cửa hàng gửi link đặt lại mật khẩu vào hộp thư của bạn.' : 'Lưu thiết kế chuỗi, món yêu thích và thông tin giao hàng để lần sau mua nhanh hơn.') + '</p>' +
    '<div class="tk-vao-luoi"><div class="tk-the">' +
    (qm ? '' : '<button class="nut nut-gg" id="nutGg"><svg viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12s4.2 9.5 9.4 9.5c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z"/></svg>Tiếp tục với Google</button>' +
      '<div class="tk-mxh' + (FB_BAT ? '' : ' mot') + '">' + (FB_BAT ? '<button class="nut nut-gg nut-fb" id="nutFb" aria-label="Tiếp tục với Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#0866FF"/><path fill="#fff" d="M13.4 22.4v-7.1h2.4l.4-2.9h-2.8v-1.8c0-.8.3-1.4 1.4-1.4h1.5V6.6c-.3 0-1.2-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.2H8.1v2.9h2.4v7.1z"/></svg>Facebook</button>' : '') +
      '<button class="nut nut-gg nut-zl" id="nutZl" aria-label="Tiếp tục với Zalo — quét mã QR"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#0068FF"/><text x="12" y="15.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="8.6" fill="#fff">Zalo</text></svg>' + (FB_BAT ? 'Zalo' : 'Tiếp tục với Zalo') + ' <small>quét QR</small></button></div>' +
      '<div class="hoac"><span>hoặc</span></div>') +
    '<form id="fTk" novalidate>' +
      (dk ? '<label>Họ tên<input name="ten" autocomplete="name" required></label>' : '') +
      '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
      (qm ? '' : '<label>Mật khẩu<input name="mk" type="password" autocomplete="' + (dk ? 'new-password' : 'current-password') + '" minlength="6" required></label>') +
      (dk ? '<label class="dong-y"><input type="checkbox" name="dongY" required><span>Tôi đồng ý để Ngọc Trầm lưu email, tên, thông tin giao hàng, thiết kế và món yêu thích của tôi, theo <a href="bao-mat.html" target="_blank">Chính sách bảo mật</a> và <a href="dieu-khoan.html" target="_blank">Điều khoản</a>.</span></label>' : '') +
      '<p class="loi-tk" id="loiTk" hidden></p>' +
      '<button class="nut dac tk-nut" type="submit"><span class="tk-chu">' + (dk ? 'Tạo tài khoản' : qm ? 'Gửi link đặt lại' : 'Đăng nhập') + '</span><i class="gh-xoay" aria-hidden="true"></i></button>' +
    '</form>' +
    '<div class="tk-doi">' +
      (dk ? 'Đã có tài khoản? <a href="#" data-che="vao">Đăng nhập</a>'
       : qm ? '<a href="#" data-che="vao">← Quay lại đăng nhập</a>'
       : '<a href="#" data-che="qm">Quên mật khẩu?</a> · Chưa có tài khoản? <a href="#" data-che="dk">Đăng ký</a>') +
    '</div>' + (dk || qm ? '' : '<p class="tk-luuy">Đăng nhập lần đầu bằng Google' + (FB_BAT ? ', Facebook' : '') + ' hoặc Zalo là bạn tạo tài khoản và đồng ý với <a href="bao-mat.html" target="_blank">Chính sách bảo mật</a> và <a href="dieu-khoan.html" target="_blank">Điều khoản</a>.</p>') + '</div>' + canhTk(dk, qm) + '</div></div>';
  if (choSi) {
    o.querySelector('.tk-vao > .nho').textContent = 'Dành cho khách sỉ & cộng tác viên';
    o.querySelector('.tk-vao > h1').innerHTML = 'Đăng nhập <em>khách sỉ</em>';
    o.querySelector('.tk-vao > .dan').textContent = 'Vào bằng Zalo hoặc Google của bạn, xong là về lại trang giá sỉ.';
    $$('.hoac, .tk-doi, #fTk label, #fTk button').forEach(function (x) { x.hidden = true; x.style.display = 'none'; });
  }
  chayCanh();
  o.querySelectorAll('[data-che]').forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); veDangNhap(a.dataset.che); }; });
  var loi = function (s) { var p = $('#loiTk'); p.hidden = !s; p.textContent = s || ''; };
  var the = o.querySelector('.tk-the') || o.querySelector('.tk-hop');
  var rung = function () { if (GIAM || !the) return; the.classList.remove('rung'); void the.offsetWidth; the.classList.add('rung'); };   // sai thì thẻ lắc đầu nhẹ
  if (the) the.addEventListener('animationend', function (ev) { if (ev.animationName === 'tkRung') the.classList.remove('rung'); });
  var chiO = function () {   // đưa ô đồng ý vào giữa màn và khoanh đỏ, khách bấm nút trên cao vẫn thấy vì sao chưa vào được
    var c = $('#fTk').dongY, l = c.closest('.dong-y'); l.classList.add('sai'); l.scrollIntoView({block: 'center', behavior: GIAM ? 'auto' : 'smooth'});
    c.addEventListener('change', function () { l.classList.remove('sai'); loi(''); }, {once: true}); rung();
  };
  var vaoMxh = function (loai) {
    if (dk && !$('#fTk').dongY.checked) { loi('Bạn tích ô đồng ý trước nhé.'); chiO(); return; }
    loi('');
    if (loai === 'zl') return vaoZalo().catch(function (er) { loi(er && er.tin || 'Chưa mở được Zalo, bạn thử lại nhé.'); rung(); });
    var p = loai === 'fb' ? new firebase.auth.FacebookAuthProvider() : new firebase.auth.GoogleAuthProvider();
    if (loai === 'fb') p.addScope('email');
    /* 13/12: chuyển cả trang sang Google rồi quay về (không mở tab phụ tự tắt) — lỗi khi quay về hiện ở getRedirectResult */
    var nut = $(loai === 'fb' ? '#nutFb' : '#nutGg');
    var chuyen = function () {
      if (nut) { nut.disabled = true; nut.classList.add('dang'); }
      KHACH.auth.signInWithRedirect(p).catch(function (er) { if (nut) { nut.disabled = false; nut.classList.remove('dang'); } loi(loiVn(er)); rung(); });
    };
    if (loai === 'gg') return motCham(chuyen, loi, rung);   // Google: thử khung One Tap nhỏ ở góc trước, không hiện được thì chuyển trang
    chuyen();
  };
  napGsi().catch(function () {});   // nạp sẵn thư viện Google để bấm là khung One Tap hiện ngay
  [['#nutGg', 'gg'], ['#nutFb', 'fb'], ['#nutZl', 'zl']].forEach(function (x) { var n = $(x[0]); if (n) n.onclick = function () { vaoMxh(x[1]); }; });
  if (vaoLuon) { var vl = vaoLuon; vaoLuon = ''; setTimeout(function () { vaoMxh(vl); }, 0); }
  $('#fTk').onsubmit = function (ev) {
    ev.preventDefault(); loi('');
    var f = ev.target, b = f.querySelector('button'), email = f.email.value.trim();
    /* 21/12 (lucian #434 field-states): ô trống / sai dạng thì báo ngay tại ô, không quay vòng chờ máy chủ */
    var oSai = !/^\S+@\S+\.\S+$/.test(email) ? f.email : (!qm && f.mk && f.mk.value.length < 6 ? f.mk : null);
    if (oSai) {
      loi(oSai === f.email ? 'Bạn nhập email đúng dạng nhé (ví dụ ten@gmail.com).' : 'Mật khẩu cần ít nhất 6 ký tự.'); rung();
      oSai.classList.add('sai'); oSai.focus({preventScroll: true});
      oSai.addEventListener('input', function () { oSai.classList.remove('sai'); }, {once: true});
      return;
    }
    b.disabled = true; b.classList.add('dang'); b.setAttribute('aria-label', 'Đang xử lý');   // nút co thành vòng xoay
    var xong = function () { b.disabled = false; b.classList.remove('dang'); b.removeAttribute('aria-label'); };
    var sai = function (er) { xong(); loi(loiVn(er)); rung(); };
    if (dk && !f.dongY.checked) { xong(); loi('Bạn tích ô đồng ý trước khi tạo tài khoản nhé.'); chiO(); return; }
    if (qm) return guiDatLai(email).then(function () { xong(); baoTin('Đã gửi link — bạn mở hộp thư (cả mục Spam) nhé'); veDangNhap('vao'); })
      .catch(sai);
    if (dk) return KHACH.auth.createUserWithEmailAndPassword(email, f.mk.value)
      .then(function (r) { return r.user.updateProfile({displayName: f.ten.value.trim()}).then(function () { return KHACH.doc().set({ten: f.ten.value.trim(), email: email}, {merge: true}); }); })
      .then(function () { return KHACH.taiHo(); }).then(function () { xong(); ve(KHACH.user); })
      .catch(sai);
    KHACH.auth.signInWithEmailAndPassword(email, f.mk.value).catch(sai);
  };
}

/* ---------- link từ email: đặt mật khẩu mới / xác minh / khôi phục email ---------- */
function hdXong(tin) {   // bỏ mã khỏi địa chỉ (không để lộ khi chia sẻ / tải lại) rồi về trang tài khoản thường
  HD = null; try { history.replaceState(null, '', 'tai-khoan.html'); } catch (er) {}
  if (tin) baoTin(tin);
  ve(KHACH.user);
}
function hdKhung(nho, h1, dan, than) {
  o.innerHTML = '<div class="tk-hop tk-vao"><span class="nho">' + nho + '</span><h1>' + h1 + '</h1><p class="dan">' + dan + '</p>' +
    '<div class="tk-vao-luoi"><div class="tk-the" id="hdThe">' + than + '</div>' + canhTk(false, true) + '</div></div>';
  chayCanh();
}
function hdLoi(er) {
  hdKhung('Liên kết', 'Link <em>không dùng được</em>', loiVn(er),
    '<p class="tk-hd-chu">Link trong email chỉ dùng được một lần và có hạn khoảng 1 giờ. Bạn bấm nút dưới để nhận link mới.</p>' +
    '<div class="tk-hd-nut"><a class="nut dac" href="#" id="hdGuiLai">Gửi lại link đặt mật khẩu</a><a class="nut" href="tai-khoan.html">Về trang đăng nhập</a></div>');
  $('#hdGuiLai').onclick = function (ev) { ev.preventDefault(); HD = null; try { history.replaceState(null, '', 'tai-khoan.html'); } catch (er2) {} veDangNhap('qm'); };
}
function veHanhDong() {
  var a = KHACH.auth, m = HD.mode, c = HD.code;
  o.innerHTML = '<div class="tk-hop giua"><p class="dan">Đang kiểm tra link…</p></div>';
  if (m === 'resetPassword') return a.verifyPasswordResetCode(c).then(function (email) {
    hdKhung('Đặt lại mật khẩu', 'Mật khẩu <em>mới</em>', 'Đặt mật khẩu mới cho tài khoản của bạn. Xong là vào luôn, không cần đăng nhập lại.',
      '<form id="fHd" novalidate>' +
        '<label>Email<input type="email" value="' + e(email) + '" autocomplete="username" readonly></label>' +
        '<label>Mật khẩu mới<input name="mk" type="password" autocomplete="new-password" minlength="6" required></label>' +
        '<label>Nhập lại mật khẩu mới<input name="mk2" type="password" autocomplete="new-password" minlength="6" required></label>' +
        '<p class="loi-tk" id="loiTk" hidden></p>' +
        '<button class="nut dac tk-nut" type="submit"><span class="tk-chu">Lưu mật khẩu mới</span><i class="gh-xoay" aria-hidden="true"></i></button>' +
      '</form><div class="tk-doi"><a href="tai-khoan.html">← Quay lại đăng nhập</a></div>');
    var the = $('#hdThe'), loi = function (s) { var p = $('#loiTk'); p.hidden = !s; p.textContent = s || ''; if (s && !GIAM) { the.classList.remove('rung'); void the.offsetWidth; the.classList.add('rung'); } };
    the.addEventListener('animationend', function () { the.classList.remove('rung'); });
    $('#fHd').mk.focus();
    $('#fHd').onsubmit = function (ev) {
      ev.preventDefault(); loi('');
      var f = ev.target, b = f.querySelector('button'), mk = f.mk.value;
      if (mk.length < 6) return loi('Mật khẩu cần ít nhất 6 ký tự.');
      if (mk !== f.mk2.value) return loi('Hai ô mật khẩu chưa giống nhau.');
      b.disabled = true; b.classList.add('dang'); b.setAttribute('aria-label', 'Đang lưu');
      a.confirmPasswordReset(c, mk).then(function () {
        HD = null; try { history.replaceState(null, '', 'tai-khoan.html'); } catch (er) {}
        baoTin('Đã đặt mật khẩu mới');
        return a.signInWithEmailAndPassword(email, mk).catch(function () { ve(null); });
      }).catch(function (er) { b.disabled = false; b.classList.remove('dang'); b.removeAttribute('aria-label'); if (/action-code/.test(er.code || '')) hdLoi(er); else loi(loiVn(er)); });
    };
  }).catch(hdLoi);
  if (m === 'verifyEmail' || m === 'verifyAndChangeEmail') return a.applyActionCode(c).then(function () {
    var u = a.currentUser; (u ? u.reload() : Promise.resolve()).catch(function () {}).then(function () { hdXong(m === 'verifyEmail' ? 'Đã xác minh email' : 'Đã đổi email đăng nhập'); });
  }).catch(hdLoi);
  if (m === 'recoverEmail') return a.checkActionCode(c).then(function (info) {
    var cu = info.data && info.data.email || '';
    return a.applyActionCode(c).then(function () {
      hdKhung('Khôi phục email', 'Đã đưa email <em>về như cũ</em>', 'Email đăng nhập của bạn đã trở lại là ' + e(cu) + '.',
        '<p class="tk-hd-chu">Nếu bạn không hề đổi email, có thể ai đó đã vào tài khoản của bạn. Bạn nên đặt lại mật khẩu ngay.</p>' +
        '<div class="tk-hd-nut"><button class="nut dac" id="hdDatLai">Gửi link đặt lại mật khẩu</button><a class="nut" href="tai-khoan.html">Về tài khoản</a></div>');
      HD = null; try { history.replaceState(null, '', 'tai-khoan.html'); } catch (er) {}
      $('#hdDatLai').onclick = function () { guiDatLai(cu).then(function () { baoTin('Đã gửi link — bạn mở hộp thư (cả mục Spam) nhé'); }, function (er) { baoTin(loiVn(er)); }); };
    });
  }).catch(hdLoi);
  hdXong();
}

/* ---------- đăng nhập Zalo ---------- */
/* ---------- Google One Tap (13/12) ----------
   Khung nhỏ của Google ở góc trên trang, liệt kê tài khoản Google đang đăng nhập trên trình duyệt; bấm một lần là vào, không rời trang.
   Google chỉ hiện khi khách đã đăng nhập Google trên trình duyệt (và chưa tắt khung gần đây) — không hiện thì chuyển trang như cũ.
   Mã client là client web Firebase tự tạo (công khai); Google Cloud đã cho phép nguồn ngoctramjewelry.com + localhost:8790. */
var GSI_ID = '655585162253-kljqk5n3e2pt67dn3g01h4910oti77kj.apps.googleusercontent.com', gsiHua = null, gsiSau = null;
function napGsi() {
  if (!gsiHua) gsiHua = new Promise(function (ok, hong) {
    if (window.google && google.accounts && google.accounts.id) return ok();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = ok; s.onerror = function () { gsiHua = null; hong(); }; document.head.appendChild(s);
  }).then(function () {
    google.accounts.id.initialize({client_id: GSI_ID, use_fedcm_for_prompt: true, itp_support: true, auto_select: false,
      cancel_on_tap_outside: true, context: 'signin', callback: function (r) { if (gsiSau) gsiSau(r); }});
  });
  return gsiHua;
}
function motCham(chuyen, loi, rung) {
  var xong = false, thoi = function (f) { if (xong) return; xong = true; f(); };
  gsiSau = function (r) {   // khách chọn tài khoản trong khung → đăng nhập Firebase bằng mã Google trả về
    thoi(function () {
      KHACH.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential))
        .catch(function (er) { loi(loiVn(er)); rung(); });
    });
  };
  var cho = setTimeout(function () { thoi(chuyen); }, 2500);   // thư viện Google nạp không kịp → chuyển trang luôn
  napGsi().then(function () {
    clearTimeout(cho);
    if (xong) return;
    google.accounts.id.prompt(function (n) {
      if (n.isNotDisplayed && n.isNotDisplayed()) return thoi(chuyen);
      if (n.isSkippedMoment && n.isSkippedMoment()) {
        var ly = n.getSkippedReason ? n.getSkippedReason() : '';
        if (ly === 'user_cancel' || ly === 'tap_outside') { xong = true; return; }   // khách tự đóng khung → để yên, bấm lại nút thì hỏi lại
        thoi(chuyen);
      }
    });
  }, function () { clearTimeout(cho); thoi(chuyen); });
}

function b64u(b) { var t = ''; new Uint8Array(b).forEach(function (x) { t += String.fromCharCode(x); }); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function vaoZalo() {
  if (!ZALO.app || !ZALO.may) return Promise.reject({tin: 'Đăng nhập Zalo cửa hàng đang cài đặt — bạn dùng Google hoặc email trước nhé.'});
  /* 30/12: Zalo chỉ nhận địa chỉ web thật; bấm ở bản thử trên máy (localhost) là ra trang lỗi -14003 của Zalo → báo ngay tại chỗ */
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return Promise.reject({tin: 'Đây là bản xem thử nên không vào bằng Zalo được. Bạn mở ngoctramjewelry.com để đăng nhập nhé.'});
  var v = b64u(crypto.getRandomValues(new Uint8Array(32))), st = b64u(crypto.getRandomValues(new Uint8Array(12)));
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (h) {
    // localStorage: trên điện thoại Zalo có thể mở lại web ở tab khác
    localStorage.setItem('zalo-vao', JSON.stringify({v: v, s: st, t: Date.now(), sau: sau}));
    location.href = 'https://oauth.zaloapp.com/v4/permission?app_id=' + encodeURIComponent(ZALO.app) +
      '&redirect_uri=' + encodeURIComponent(location.origin + '/tai-khoan.html') + '&code_challenge=' + b64u(h) + '&state=' + st;
  });
}
function veZaloVe() {
  var xong = function () { ZL = null; try { history.replaceState(null, '', 'tai-khoan.html'); } catch (er) {} };
  var hong = function (tin) { xong(); veDangNhap('vao'); var p = $('#loiTk'); if (p) { p.hidden = false; p.textContent = tin; } };
  if (ZL.loi) return hong(ZL.loi);
  o.innerHTML = '<div class="tk-hop giua"><span class="nho">Zalo</span><h1>Đang <em>đăng nhập</em></h1><p class="dan">Chờ chút, cửa hàng đang nhận thông tin từ Zalo…</p></div>';
  fetch(ZALO.may.replace(/\/$/, '') + '/zalo', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({code: ZL.code, v: ZL.v})})
    .then(function (r) { return r.json().catch(function () { return {}; }); })
    .then(function (d) {
      if (!d.token) throw {tin: 'Zalo chưa xác nhận được. Bạn thử lại nhé.'};
      KHACH.tenMoi = d.ten || '';   // khach.js lấy tên này khi tạo hồ sơ lần đầu (Zalo không có email)
      return KHACH.auth.signInWithCustomToken(d.token).then(function (kq) {
        var u = kq.user, doi = {};
        if (!u.displayName && d.ten) doi.displayName = d.ten;
        if (!u.photoURL && d.anh) doi.photoURL = d.anh;
        return Object.keys(doi).length ? u.updateProfile(doi).catch(function () {}) : null;
      });
    })
    .then(function () { xong(); ve(KHACH.user); }, function (er) { hong(er && er.tin || loiVn(er)); });
}

/* ---------- lịch chọn ngày sinh ---------- */
/* 16/12 anh dặn làm giống lucianlabs: mẫu "date-picker" (u431). Giữ đúng chuyển động bản gốc: một vòng chọn duy nhất nảy kiểu lò xo sang ngày vừa bấm
   (transform .5s cubic-bezier(.3,1.45,.5,1)) rồi loé sáng 400ms; đổi tháng thì lưới ngày trượt ngang 44px (.42s cubic-bezier(.25,1,.4,1));
   nút mũi tên lún .86 rồi nảy lại; hôm nay có chấm; phím mũi tên / PageUp / PageDown đi từng ngày, tuần, tháng.
   Khác bản gốc vì đây là NGÀY SINH: mở ra từ ô bấm, chọn được 01/01/1930 → hôm nay (bản gốc: hôm nay → 4 tháng tới), bấm tên tháng để nhảy thẳng
   tới năm rồi tháng (lật từng tháng về mấy chục năm trước thì không dùng nổi), tuần bắt đầu thứ Hai, ô 36px cho ngón tay. CSS: .ns-* trong style.css */
function lichNgaySinh(goc, khiDoi) {
  if (!goc) return;
  var q = function (s) { return goc.querySelector(s); };
  var o = q('.ns-o'), gt = q('.ns-gt'), an = q('input[type=hidden]'), the = q('.ns-c'), td = q('.ns-td'), tdChu = q('.ns-td b'), navs = goc.querySelectorAll('.ns-nav'),
      wk = q('.ns-wk'), grid = q('.ns-g'), selEl = q('.ns-sel'), kNgay = q('.ns-ngay'), kNam = q('.ns-nam'), kThang = q('.ns-thang'), live = q('.ns-live');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  var WDF = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var first = new Date(1930, 0, 1), last = today;
  var m0 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(an.value), sel = m0 ? new Date(+m0[1], +m0[2] - 1, +m0[3]) : null;
  var view = sel ? new Date(sel.getFullYear(), sel.getMonth(), 1) : new Date(1995, 0, 1), che = 'ngay', namChon = view.getFullYear(), hen = 0;
  wk.innerHTML = WD.map(function (w) { return '<span>' + w + '</span>'; }).join('');
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  function chu(d) { return hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function doc(d) { return WDF[d.getDay()] + ', ngày ' + d.getDate() + ' tháng ' + (d.getMonth() + 1) + ' năm ' + d.getFullYear(); }
  function btn(day) { return grid.querySelector('[data-day="' + day + '"]'); }
  function inView(d) { return !!d && d.getFullYear() === view.getFullYear() && d.getMonth() === view.getMonth(); }
  function veO() { gt.textContent = sel ? chu(sel) : 'Chọn ngày sinh'; o.classList.toggle('trong', !sel); var cu = an.value; an.value = sel ? sel.getFullYear() + '-' + hai(sel.getMonth() + 1) + '-' + hai(sel.getDate()) : ''; if (khiDoi && an.value !== cu) khiDoi(an.value); }
  /* vòng chọn chỉ có một, chạy tới chỗ ngày được chọn như lò xo */
  function moveSel(jump) {
    var b = inView(sel) ? btn(sel.getDate()) : null;
    selEl.classList.toggle('is-jump', !!jump);
    if (b) { selEl.style.setProperty('--sx', b.offsetLeft + 'px'); selEl.style.setProperty('--sy', b.offsetTop + 'px'); }
    selEl.style.setProperty('--ss', b ? 1 : 0);
    if (jump) { void selEl.offsetWidth; selEl.classList.remove('is-jump'); }
  }
  function render(dir) {
    var y = view.getFullYear(), m = view.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), html = '';
    for (var i = 0; i < 42; i++) {
      var day = i - off + 1;
      if (day < 1 || day > n) { html += '<span role="gridcell"></span>'; continue; }
      var d = new Date(y, m, day), isT = key(d) === key(today), ok = key(d) >= key(first) && key(d) <= key(last), isS = !!sel && key(d) === key(sel);
      html += '<button type="button" role="gridcell" class="ns-d" data-day="' + day + '" tabindex="-1" aria-selected="' + isS + '"' + (isT ? ' aria-current="date"' : '') + ' aria-label="' + doc(d) + (isT ? ', hôm nay' : '') + '"' + (ok ? '' : ' disabled') + '>' + day + '</button>';
    }
    grid.innerHTML = html;
    var focusDay = inView(sel) ? sel.getDate() : (inView(today) ? today.getDate() : 1), fb = btn(focusDay);
    if (fb && !fb.disabled) fb.tabIndex = 0; else { var en = grid.querySelector('.ns-d:not(:disabled)'); if (en) en.tabIndex = 0; }
    tdChu.textContent = 'Tháng ' + (m + 1) + ', ' + y;
    navs[0].disabled = y * 12 + m <= first.getFullYear() * 12 + first.getMonth();
    navs[1].disabled = y * 12 + m >= last.getFullYear() * 12 + last.getMonth();
    grid.classList.remove('is-l', 'is-r');
    if (dir && !rm) { void grid.offsetWidth; grid.classList.add(dir > 0 ? 'is-l' : 'is-r'); }
    moveSel(true);
  }
  function pick(d, focus) {
    var prev = sel;
    sel = d;
    Array.prototype.forEach.call(grid.querySelectorAll('.ns-d'), function (b) { var on = +b.dataset.day === d.getDate(); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    moveSel(!inView(prev));
    if (!rm && selEl.animate) { selEl.animate([{ borderRadius: '50%', filter: 'brightness(1.15)' }, { borderRadius: '50%', filter: 'none' }], { duration: 400 }); }
    live.textContent = doc(d);
    veO();
    if (focus) btn(d.getDate()).focus({ preventScroll: true });
  }
  function shift(n) {
    var nv = new Date(view.getFullYear(), view.getMonth() + n, 1);
    if (nv.getFullYear() * 12 + nv.getMonth() < first.getFullYear() * 12 || key(nv) > key(last)) return false;
    view = nv; render(n); return true;
  }
  /* ba lớp trong cùng một khung: ngày / năm / tháng */
  function doiChe(c) {
    che = c;
    kNgay.hidden = c !== 'ngay'; kNam.hidden = c !== 'nam'; kThang.hidden = c !== 'thang';
    the.classList.toggle('chon-nam', c !== 'ngay'); td.setAttribute('aria-expanded', c !== 'ngay');
    var k = c === 'nam' ? kNam : c === 'thang' ? kThang : null;
    if (k && !rm) { k.classList.remove('vao'); void k.offsetWidth; k.classList.add('vao'); }
  }
  function veNam() {
    var h = '', y, dang = sel ? sel.getFullYear() : 0;   /* chưa chọn ngày nào thì không tô năm nào, chỉ cuộn tới quanh năm đang xem */
    for (y = last.getFullYear(); y >= first.getFullYear(); y--) h += '<button type="button" role="option" class="ns-n" data-y="' + y + '" aria-selected="' + (y === dang) + '">' + y + '</button>';
    kNam.innerHTML = h; tdChu.textContent = 'Chọn năm sinh';
    doiChe('nam');
    var b = kNam.querySelector('[data-y="' + (dang || view.getFullYear()) + '"]'); if (b) kNam.scrollTop = b.offsetTop - kNam.clientHeight / 2 + b.offsetHeight / 2;
  }
  function veThang(y) {
    namChon = y;
    for (var h = '', m = 0; m < 12; m++) {
      var ok = y * 12 + m <= last.getFullYear() * 12 + last.getMonth();
      h += '<button type="button" role="option" class="ns-t" data-m="' + m + '" aria-selected="' + (!!sel && sel.getFullYear() === y && sel.getMonth() === m) + '"' + (ok ? '' : ' disabled') + '>Tháng ' + (m + 1) + '</button>';
    }
    kThang.innerHTML = h; tdChu.textContent = 'Năm ' + y;
    doiChe('thang');
  }
  function ngoai(ev) { if (!goc.contains(ev.target)) dong(); }
  function phim(ev) { if (ev.key === 'Escape') { dong(); o.focus({ preventScroll: true }); } }
  function mo() {
    clearTimeout(hen); the.hidden = false; void the.offsetWidth; the.classList.add('mo'); o.setAttribute('aria-expanded', 'true');
    if (sel) { view = new Date(sel.getFullYear(), sel.getMonth(), 1); doiChe('ngay'); render(0); } else veNam();
    document.addEventListener('pointerdown', ngoai, true); document.addEventListener('keydown', phim);
    var r = the.getBoundingClientRect(); if (r.bottom > innerHeight - 8) the.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'nearest' });
  }
  function dong() {
    if (the.hidden) return;
    the.classList.remove('mo'); o.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', ngoai, true); document.removeEventListener('keydown', phim);
    clearTimeout(hen); hen = setTimeout(function () { the.hidden = true; }, 200);
  }
  o.addEventListener('click', function () { if (the.hidden || !the.classList.contains('mo')) mo(); else dong(); });
  td.addEventListener('click', function () { if (che === 'ngay') veNam(); else if (che === 'thang') veNam(); else { doiChe('ngay'); render(0); } });
  navs[0].addEventListener('click', function () { shift(-1); });
  navs[1].addEventListener('click', function () { shift(1); });
  kNam.addEventListener('click', function (ev) { var b = ev.target.closest('.ns-n'); if (b) veThang(+b.dataset.y); });
  kThang.addEventListener('click', function (ev) {
    var b = ev.target.closest('.ns-t'); if (!b || b.disabled) return;
    var cu = view; view = new Date(namChon, +b.dataset.m, 1); doiChe('ngay'); render(key(view) >= key(cu) ? 1 : -1);
  });
  grid.addEventListener('click', function (ev) {
    var b = ev.target.closest('.ns-d'); if (!b || b.disabled) return;
    pick(new Date(view.getFullYear(), view.getMonth(), +b.dataset.day), false);
    clearTimeout(hen); hen = setTimeout(dong, 520);   /* chờ vòng chọn nảy xong rồi mới đóng */
  });
  /* phím mũi tên: từng ngày / từng tuần; PageUp / PageDown: từng tháng — chọn luôn như bản gốc, Enter thì đóng */
  grid.addEventListener('keydown', function (ev) {
    var b = ev.target.closest('.ns-d');
    if (!b) return;
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(new Date(view.getFullYear(), view.getMonth(), +b.dataset.day), true); dong(); o.focus({ preventScroll: true }); return; }
    var cur = new Date(view.getFullYear(), view.getMonth(), +b.dataset.day), nd = null;
    var mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[ev.key];
    if (mv) nd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + mv);
    else if (ev.key === 'PageDown' || ev.key === 'PageUp') nd = new Date(cur.getFullYear(), cur.getMonth() + (ev.key === 'PageDown' ? 1 : -1), Math.min(cur.getDate(), 28));
    else return;
    ev.preventDefault(); ev.stopPropagation();
    if (key(nd) < key(first)) nd = new Date(first);
    if (key(nd) > key(last)) nd = new Date(last);
    var dir = (nd.getFullYear() * 12 + nd.getMonth()) - (view.getFullYear() * 12 + view.getMonth());
    if (dir) { view = new Date(nd.getFullYear(), nd.getMonth(), 1); render(dir); }
    pick(nd, true);
  });
  q('.ns-xoa').addEventListener('click', function () { sel = null; veO(); moveSel(true); dong(); });
  q('.ns-xong').addEventListener('click', dong);
  veO();
}

/* ---------- thẻ Màu hợp mệnh (cột phải, cạnh form) ---------- */
/* Dùng lại phần tính + phần lõi thẻ kết quả của js/hop-mau.js (window.hopMau). Chỉ nói mệnh + màu hợp / tương sinh, "để tham khảo"; không gắn màu vào sản phẩm. */
function veMauHop(ns, lanDau) {
  var k = $('#tkMauKq'); if (!k || !window.hopMau) return;
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ns || ''), r = m ? hopMau.tinh(+m[3], +m[2], +m[1]) : null;
  k.innerHTML = r && !r.loi
    ? hopMau.theKq(r) + '<p class="hm-ghi">Gợi ý theo quan niệm ngũ hành, để bạn tham khảo khi chọn màu.</p><a class="nut" href="cua-hang.html">Xem sản phẩm</a>'
    : '<p class="dan">Chọn ngày sinh ở phần Thông tin giao hàng để xem màu hợp mệnh của bạn.</p>';
  if (!lanDau) { k.classList.remove('doi'); void k.offsetWidth; k.classList.add('doi'); }
}

/* ---------- hồ sơ ---------- */
function veHoSo() {
  var h = KHACH.ho || {}, u = KHACH.user;
  var tk = (h.thietKe || []), yt = (h.yeuThich || []);
  o.innerHTML =
    '<div class="tk-dau"><div><span class="nho">Tài khoản của bạn</span><h1>Xin chào, <em>' + e(h.ten || u.displayName || 'bạn') + '</em></h1><p class="dan">' + e(u.email || '') + '</p></div>' +
      '<button class="nut" id="dangXuat">Đăng xuất</button></div>' +
    '<div class="tk-luoi">' +
      '<section class="tk-the"><h2>Thông tin giao hàng</h2><form id="fHo">' +
        '<label>Họ tên<input name="ten" value="' + e(h.ten || '') + '" autocomplete="name"></label>' +
        '<label>Số điện thoại<input name="sdt" value="' + e(h.sdt || '') + '" inputmode="tel" autocomplete="tel"></label>' +
        '<label>Địa chỉ nhận hàng<textarea name="diaChi" rows="3" autocomplete="street-address">' + e(h.diaChi || '') + '</textarea></label>' +
        /* 16/12 ngày sinh (không bắt buộc): để gợi ý màu hợp mệnh (js/hop-mau.js) + app gửi thư chúc sinh nhật / năm mới. Anh dặn: mặc định là gửi, KHÔNG hỏi khách (bỏ ô tích) và cũng bỏ luôn dòng "ngừng nhận" — đừng thêm lại. App vẫn bỏ qua hồ sơ có chucSn === false (để cửa hàng tự đặt khi khách nhắn xin dừng). */
        '<div class="ns" id="nsHop"><span class="ns-nhan" id="nsNhan">Ngày sinh (không bắt buộc)</span>' +
          '<button type="button" class="ns-o" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="nsNhan nsGt"><span class="ns-gt" id="nsGt"></span>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>' +
          '<input type="hidden" name="ngaySinh" value="' + e(/^\d{4}-\d{2}-\d{2}$/.test(h.ngaySinh || '') ? h.ngaySinh : '') + '">' +
          '<div class="ns-c" role="dialog" aria-label="Chọn ngày sinh" hidden>' +
            '<div class="ns-hd"><button type="button" class="ns-td" aria-live="polite"><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg></button>' +
              '<button type="button" class="ns-nav" aria-label="Tháng trước"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button>' +
              '<button type="button" class="ns-nav" aria-label="Tháng sau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></div>' +
            '<div class="ns-than"><div class="ns-ngay"><div class="ns-wk" aria-hidden="true"></div><div class="ns-gw"><i class="ns-sel" aria-hidden="true"></i><div class="ns-g" role="grid" aria-label="Ngày"></div></div></div>' +
              '<div class="ns-nam" role="listbox" aria-label="Năm" hidden></div><div class="ns-thang" role="listbox" aria-label="Tháng" hidden></div></div>' +
            '<div class="ns-chan"><button type="button" class="ns-xoa">Bỏ ngày sinh</button><button type="button" class="ns-xong">Xong</button></div>' +
            '<p class="ns-live" role="status"></p></div></div>' +
        '<button class="nut dac" type="submit">Lưu thông tin</button></form></section>' +
      '<div class="tk-cot"><section class="tk-the"><h2>Thiết kế đã lưu <small>' + tk.length + '</small></h2>' +
        (tk.length ? '<ul class="ds-tk">' + tk.map(function (x) {
          return '<li><a href="thiet-ke.html#' + e(x.hash) + '"><b>' + e(x.ten || 'Thiết kế') + '</b><small>' + new Date(x.luc).toLocaleDateString('vi-VN') + ' · ' + e(x.moTa || '') + '</small></a>' +
            '<span>' + (x.gia ? '≈ ' + gia(x.gia) : '') + '</span><button class="xoa-tk" data-bo="' + e(x.hash) + '" aria-label="Bỏ thiết kế">✕</button></li>'; }).join('') + '</ul>'
          : '<p class="dan">Chưa có thiết kế nào. <a href="thiet-ke.html">Thử tự thiết kế chuỗi</a>, rồi bấm "Lưu vào tài khoản".</p>') + '</section>' +
        /* 16/12 anh dặn: màu hợp mệnh hiện luôn ở ô trống cạnh form (không dẫn sang trang chủ). Đổi theo ngày vừa chọn trong lịch, chưa cần bấm Lưu. */
        (window.hopMau ? '<section class="tk-the tk-mau"><h2>Màu hợp mệnh</h2><div id="tkMauKq"></div></section>' : '') + '</div>' +
    '</div>' +
    '<section class="tk-the tk-don" id="tkDon"><h2>Đơn đã đặt</h2><p class="dan">Đang xem lại…</p></section>' +
    '<section class="tk-yt"><h2>Món yêu thích <small>' + yt.length + '</small></h2><div class="luoi" id="luoiYt"></div>' +
      (yt.length ? '' : '<p class="dan">Bấm ♡ ở trang sản phẩm để lưu món bạn thích vào đây.</p>') + '</section>' +
    '<section class="tk-xoa"><h2>Xoá tài khoản</h2><p class="dan">Xoá hồ sơ, thông tin giao hàng, thiết kế đã lưu và món yêu thích. Đơn đã đặt cửa hàng vẫn giữ để bảo hành và sổ sách; ' +
      'muốn xoá cả đơn, bạn <a href="' + linkZalo() + '" target="_blank" rel="noopener">nhắn Zalo cửa hàng</a>. Xem <a href="bao-mat.html#quyen">quyền của bạn</a>.</p>' +
      '<button class="nut" type="button" id="xoaTk">Xoá tài khoản</button></section>';
  veDonCuaToi();
  $('#dangXuat').onclick = function () { KHACH.auth.signOut().then(function () { baoTin('Đã đăng xuất'); }); };
  $('#xoaTk').onclick = function () {   // xoá hồ sơ Firestore rồi xoá tài khoản đăng nhập; Firebase đòi đăng nhập lại nếu phiên đã lâu
    if (!confirm('Xoá hẳn tài khoản ' + (u.email || '') + '?\nHồ sơ, thiết kế và món yêu thích sẽ mất, không lấy lại được.')) return;
    var b = this; b.disabled = true;
    KHACH.db.collection('siXin').doc(u.uid).delete().catch(function () {}).then(function () { return KHACH.doc().delete(); }).then(function () { return KHACH.user.delete(); })
      .then(function () { baoTin('Đã xoá tài khoản'); })
      .catch(function (er) {
        b.disabled = false;
        baoTin(er && er.code === 'auth/requires-recent-login' ? 'Vì an toàn, bạn đăng xuất, đăng nhập lại rồi bấm xoá lần nữa nhé' : 'Xoá chưa được, bạn thử lại hoặc nhắn Zalo cửa hàng');
      });
  };
  veMauHop(h.ngaySinh, true);
  lichNgaySinh($('#nsHop'), veMauHop);
  $('#fHo').onsubmit = function (ev) {
    ev.preventDefault(); var f = ev.target, b = f.querySelector('button');
    var sd = f.sdt.value.trim();   /* 21/12: kiểm số điện thoại như trang giỏ (≥ 9 chữ số) */
    if (sd && sd.replace(/\D/g, '').length < 9) { baoTin('Số điện thoại chưa đúng, bạn xem lại nhé'); f.sdt.classList.add('sai'); f.sdt.focus(); f.sdt.addEventListener('input', function () { f.sdt.classList.remove('sai'); }, {once: true}); return; }
    b.disabled = true;
    var ns = /^\d{4}-\d{2}-\d{2}$/.test(f.ngaySinh.value) ? f.ngaySinh.value : '';
    KHACH.ghi({ten: f.ten.value.trim(), sdt: f.sdt.value.trim(), diaChi: f.diaChi.value.trim(), ngaySinh: ns})
      .then(function () { baoTin('Đã lưu thông tin'); }).catch(function () { baoTin('Lưu không được, thử lại nhé'); })
      .then(function () { b.disabled = false; });
  };
  o.querySelectorAll('[data-bo]').forEach(function (b) { b.onclick = function () { KHACH.boThietKe(b.dataset.bo).then(veHoSo); }; });
  if (yt.length) taiDuLieu.then(function () {
    var mon = yt.map(function (m) { return ds.filter(function (x) { return x.ma === m || x.id === m; })[0]; }).filter(Boolean);
    $('#luoiYt').innerHTML = mon.map(the).join('') || '<p class="dan">Các món bạn thích đã được bán hoặc tạm ẩn.</p>';
    theoDoi($('#luoiYt'));
  });
}

/* ---------- đơn đã đặt (Firestore donHang của chính mình) ---------- */
var TEN_TT = {moi: 'Cửa hàng đã nhận', dangGoi: 'Đang chuẩn bị gửi', daGui: 'Đã gửi đi', xong: 'Đã giao xong', huy: 'Đã huỷ'};
var TEN_TRA = {cod: 'Trả khi nhận', ck: 'Chuyển khoản trước', coc: 'Cọc trước'};

/* các bước giao hàng theo đúng trạng thái đơn cửa hàng cập nhật trong app; xe nhỏ chạy tới bước hiện tại. Đơn huỷ thì không vẽ. */
var BUOC_GIAO = ['Đã nhận', 'Chuẩn bị', 'Đã gửi đi', 'Đã giao'], VI_TRI = {moi: 0, dangGoi: 1, daGui: 2, xong: 3};
var XE = '<svg viewBox="0 0 44 30" aria-hidden="true"><path class="xe-thung" d="M2 5.5Q2 3 4.5 3H25v19H2z"/><path class="xe-dau" d="M25 9h8.2l6.8 7.4V22H25z"/>' +
  '<path class="xe-kinh" d="M28 11.5h4.2l4 4.4H28z"/><circle class="xe-banh" cx="10" cy="23.5" r="3.6"/><circle class="xe-banh" cx="33" cy="23.5" r="3.6"/></svg>';
function xeGiao(tt) {
  if (!(tt in VI_TRI)) return '';
  var i = VI_TRI[tt];
  return '<div class="tk-giao' + (i === 3 ? ' toi-noi' : '') + '" style="--i:' + i + ';--n:' + i * 4 + '" role="img" aria-label="Tiến độ giao hàng: ' + e(TEN_TT[tt]) + '">' +
    '<div class="tk-duong"><span class="tk-vet"><i></i></span>' +
      BUOC_GIAO.map(function (t, k) { return '<b class="tk-moc' + (k <= i ? ' qua' : '') + '" style="--k:' + k + '"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></b>'; }).join('') +
      '<span class="tk-xe">' + XE + '</span></div>' +
    '<div class="tk-nhan-giao">' + BUOC_GIAO.map(function (t, k) { return '<span class="' + (k === i ? 'nay' : k < i ? 'qua' : '') + '" style="--k:' + k + '">' + t + '</span>'; }).join('') + '</div></div>';
}
var ioXe = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
  es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('xe-di'); ioXe.unobserve(x.target); } });
}, {threshold: .4}) : null;
/* 13/12: mã vận đơn cửa hàng nhập trong app (donHang.vanDon {ten, ma, link, ghiChu}); link chỉ nhận https */
function veVanDon(vd) {
  if (!vd || !(vd.ma || vd.link || vd.ghiChu)) return '';
  var link = /^https:\/\//.test(vd.link || '') ? vd.link : '';
  return '<div class="don-vd"><span>' + e(vd.ten || 'Vận chuyển') + (vd.ma ? ' · Mã vận đơn <b>' + e(vd.ma) + '</b>' : '') + '</span>' +
    (link ? '<a href="' + e(link) + '" target="_blank" rel="noopener">' + (vd.ma ? 'Tra cứu hành trình' : 'Theo dõi đơn') + ' ›</a>' : '') +
    (vd.ghiChu ? '<small>' + e(vd.ghiChu) + '</small>' : '') + '</div>';
}
/* 16/12: đơn huỷ — lý do cửa hàng chọn trong app (donHang.huy {chuKhach, ghiChu}) */
function veHuy(d) {
  var h = d.huy; if (d.trangThai !== 'huy' || !h || !(h.chuKhach || h.ghiChu)) return '';
  return '<div class="don-vd">' + (h.chuKhach ? '<span>' + e(h.chuKhach) + '</span>' : '') +
    (h.ghiChu ? '<small>Lời nhắn của cửa hàng: ' + e(h.ghiChu) + '</small>' : '') + '</div>';
}
function veDonCuaToi() {
  var khung = $('#tkDon'); if (!khung) return;
  KHACH.db.collection('donHang').where('uid', '==', KHACH.user.uid).limit(30).get().then(function (kq) {
    var ds = kq.docs.map(function (d) { return d.data(); }).sort(function (a, b) { return (b.luc && b.luc.seconds || 0) - (a.luc && a.luc.seconds || 0); });
    khung.innerHTML = '<h2>Đơn đã đặt <small>' + ds.length + '</small></h2>' + (ds.length ? '<ul class="ds-don">' + ds.map(function (d) {
      var ng = d.luc && d.luc.seconds ? new Date(d.luc.seconds * 1000).toLocaleDateString('vi-VN') : '';
      return '<li><div class="don-dau"><b>' + e(d.ma || '') + '</b><span class="chip-don tt-' + e(d.trangThai || 'moi') + '">' + e(TEN_TT[d.trangThai] || 'Cửa hàng đã nhận') + '</span></div>' +
        xeGiao(d.trangThai || 'moi') +
        veVanDon(d.vanDon) + veHuy(d) +
        '<div class="don-mon">' + (d.mon || []).map(function (m) { return e(m.ten) + ' <small>#' + e(m.ma) + '</small>'; }).join(' · ') + '</div>' +
        '<div class="don-chan"><span>' + ng + (d.traTien ? ' · ' + e(TEN_TRA[d.traTien] || TEN_TRA.cod) : '') + '</span><b>' + gia(d.tong || 0) + '</b></div></li>';
    }).join('') + '</ul>' : '<p class="dan">Chưa có đơn nào. Chọn món rồi bấm “Thêm vào giỏ” để đặt mua.</p>');
    [].forEach.call(khung.querySelectorAll('.tk-giao'), function (g) { if (ioXe && !GIAM) ioXe.observe(g); else g.classList.add('xe-di'); });
  }).catch(function () {
    khung.innerHTML = '<h2>Đơn đã đặt</h2><p class="dan">Chưa xem được danh sách đơn. Bạn nhắn Zalo cửa hàng để hỏi về đơn của mình nhé.</p>';
  });
}
