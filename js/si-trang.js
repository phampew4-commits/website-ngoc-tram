/* Trang khách sỉ si.html: đăng nhập → danh mục (#) → danh sách món một danh mục (#loai=charm) → chi tiết (san-pham.html?ma=…&si=1)
   #ds = danh sách hỏi sỉ đã gom. Giá sỉ lấy từ SI (js/si.js), không có trong san-pham.json. */
(function () {
  var Q = new URLSearchParams(location.search), VE = Q.get('ve') || '';
  var du = null, MOI = 24, hien = MOI, loaiDang = '', dongDang = '';

  window.moSp = function (k) { sangTrang(SI.ct(k)); };

  function giaSi(x) { return du && du.g[khoa(x)] || 0; }
  function con(loai) { return (loai === 'tramdot' ? SI.tram() : ds).filter(function (x) { return x.tt !== 'Đã bán' && (!loai || x.loai === loai); }); }

  /* ---------- cửa vào: mỗi bước một lời, một việc ---------- */
  var IC = {
    khoa: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.3 10.5V7.8a3.7 3.7 0 017.4 0v2.7"/>',
    cho: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
    tk: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1-3.8 4-5.8 7.5-5.8s6.5 2 7.5 5.8"/>'
  };
  var LG_ZL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#0068FF"/><text x="12" y="15.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="8.4" font-weight="700" fill="#fff">Zalo</text></svg>';
  var LG_GG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-3.9V7.5H3.1a10 10 0 0 0 0 9z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5L6.4 10C7.2 7.7 9.4 6 12 6z"/></svg>';
  function theCua(ic, tieu, dan, than) {
    $('#siThe').innerHTML = '<span class="si-o-khoa" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + IC[ic] + '</svg></span>' +
      '<h2>' + tieu + '</h2><p class="dan">' + dan + '</p>' + (than || '');
  }
  function linkVao(cach) { return 'tai-khoan.html?vao=' + cach + '&sau=' + encodeURIComponent('si.html' + (VE ? '?ve=' + VE : '')); }
  function dangLa(t) {
    return '<p class="tk-doi si-la">Đang vào bằng ' + e(t.cach || 'tài khoản') + (t.tenTk || t.ten ? ': <b>' + e(t.tenTk || t.ten) + '</b>' : '') + '<br><button type="button" data-si-doi-tk>Đổi tài khoản</button></p>';
  }
  var ngungNgong = null;
  /* 01/01/2027: hỏi khách đang bán ở đâu. Chọn nơi nào thì mới mở ô của nơi đó, form khỏi dài */
  var KENH = [['cuaHang', 'Cửa hàng'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['san', 'Shopee'], ['zalo', 'Zalo'], ['chua', 'Mới bắt đầu']];
  function oBan() {
    return '<fieldset class="si-ban"><legend>Bạn đang bán ở đâu?</legend><div class="si-kenh">' + KENH.map(function (k) {
      return '<label><input type="checkbox" name="kenh" value="' + k[0] + '"><span>' + k[1] + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg></label>';
    }).join('') + '</div>' +
      '<div class="si-mo" data-mo="diaChi" inert><div><label>Địa chỉ cửa hàng<input name="diaChi" autocomplete="street-address" maxlength="200"></label></div></div>' +
      '<div class="si-mo" data-mo="link" inert><div><label>Link trang bán hàng<input name="link" inputmode="url" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="300" aria-describedby="linkNhac"></label><p class="si-o-nhac" id="linkNhac">Dán link fanpage, kênh TikTok hoặc gian hàng. Không có link thì ghi đúng tên trang.</p></div></div></fieldset>' +
      '<label><span><span data-chu-ghi>Nhắn thêm cho cửa hàng</span> <small>(nếu có)</small></span><input name="ghiChu" autocomplete="off" maxlength="300"></label>';
  }
  function kenhChon(f) { return [].filter.call(f.kenh, function (o) { return o.checked; }).map(function (o) { return o.value; }); }
  function canLink(k) { return k.some(function (x) { return x === 'facebook' || x === 'tiktok' || x === 'san'; }); }
  function ganBan(f) {
    f.addEventListener('change', function (ev) {
      if (ev.target.name !== 'kenh') return;
      if (ev.target.checked) [].forEach.call(f.kenh, function (o) { if (o !== ev.target && (o.value === 'chua') !== (ev.target.value === 'chua')) o.checked = false; });   // "mới bắt đầu" không đi cùng nơi bán khác
      var k = kenhChon(f), mo = {diaChi: k.indexOf('cuaHang') >= 0, link: canLink(k)};
      $$('[data-mo]', f).forEach(function (o) { o.classList.toggle('mo', mo[o.dataset.mo]); o.inert = !mo[o.dataset.mo]; });
      $('[data-chu-ghi]', f).textContent = k[0] === 'chua' ? 'Bạn định bán ở đâu' : 'Nhắn thêm cho cửa hàng';
      $('#xinLoi').hidden = true;
    });
  }
  function docBan(f) {
    var k = kenhChon(f), g = {kenh: k}, o = function (n) { return f[n].value.replace(/\s+/g, ' ').trim(); };
    if (!k.length) return {sai: ['kenh', 'Bạn chọn nơi đang bán giúp cửa hàng nhé.']};
    if (k.indexOf('cuaHang') >= 0) { g.diaChi = o('diaChi'); if (g.diaChi.length < 5) return {sai: ['diaChi', 'Bạn ghi địa chỉ cửa hàng giúp nhé.']}; }
    if (canLink(k)) { g.link = o('link'); if (g.link.length < 3) return {sai: ['link', 'Bạn dán link hoặc ghi tên trang bán hàng giúp nhé.']}; }
    if (o('ghiChu')) g.ghiChu = o('ghiChu');
    return {gui: g};
  }
  function veCua(t) {
    if (ngungNgong) { ngungNgong(); ngungNgong = null; }
    clearTimeout(henMo); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    datTieu('Bảng giá <em>sỉ</em>', ''); $('#noi').classList.remove('si-ben');
    $('#siKhoa').hidden = false; $('#siNoi').hidden = true; $('#siDan').hidden = false;
    $('#siCu').hidden = t.buoc === 'cho' || t.buoc === 'xin';
    var zalo = '<a class="nut dac si-rong" href="' + linkZalo() + '" target="_blank" rel="noopener">Nhắn Zalo cửa hàng</a>';
    if (t.buoc === 'chua') theCua('khoa', 'Đăng nhập <em>khách sỉ</em>', 'Vào bằng Zalo hoặc Google của bạn. Lần đầu, cửa hàng xác nhận rồi mở giá sỉ cho bạn.',
      '<div class="si-cach"><a class="nut nut-gg" href="' + linkVao('zl') + '">' + LG_ZL + 'Vào bằng Zalo</a><a class="nut nut-gg" href="' + linkVao('gg') + '">' + LG_GG + 'Vào bằng Google</a></div>');
    else if (t.buoc === 'mail') theCua('tk', 'Cần <em>Zalo hoặc Google</em>', 'Bạn đang vào bằng email và mật khẩu. Trang giá sỉ chỉ mở cho tài khoản Zalo hoặc Google.',
      '<button type="button" class="nut dac si-rong" data-si-doi-tk>Đổi cách đăng nhập</button>');
    else if (t.buoc === 'xin') {
      theCua('tk', 'Xin xem <em>giá sỉ</em>', 'Giá sỉ dành cho người đang bán hàng. Bạn điền vài thông tin để cửa hàng xem và mở giá cho bạn.',
        '<form id="fXin" novalidate><label>Tên của bạn hoặc tên shop<input name="ten" autocomplete="name" maxlength="80" value="' + e(t.ten || '') + '"></label>' +
        '<label>Số điện thoại có Zalo<input name="sdt" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" value="' + e(t.sdt || '') + '"></label>' +
        /* 29/12: vào bằng Zalo thì cửa hàng không có email của khách → hỏi thêm (bỏ trống được) để duyệt xong gửi thư báo */
        (KHACH.user.email ? '' : '<label><span>Email nhận tin báo <small>(nếu có)</small></span><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" value="' + e(t.email || '') + '"></label>') +
        oBan() +
        '<p class="loi-tk" id="xinLoi" role="alert" hidden></p><button class="nut dac" type="submit">Xin quyền</button></form>' + dangLa(t));
      ganBan($('#fXin'));
      $('#fXin').onsubmit = function (ev) {
        ev.preventDefault();
        var f = ev.target, ten = f.ten.value.trim(), sdt = f.sdt.value.replace(/[^0-9+]/g, ''), nut = f.querySelector('[type=submit]'), loi = $('#xinLoi');
        var sai = !ten ? ['ten', 'Bạn điền tên giúp cửa hàng nhé.'] : !/^(0|\+?84)\d{9}$/.test(sdt) ? ['sdt', 'Số điện thoại chưa đúng, bạn xem lại nhé.'] : null;
        var email = f.email ? f.email.value.trim() : '';
        if (!sai && email && !/^[^@\s<>"',;]+@[^@\s<>"',;]+\.[a-z]{2,}$/i.test(email)) sai = ['email', 'Email chưa đúng, bạn xem lại hoặc bỏ trống nhé.'];
        var ban = docBan(f); if (!sai) sai = ban.sai;
        loi.hidden = !sai;
        if (sai) { loi.textContent = sai[1]; (f[sai[0]].length ? f[sai[0]][0] : f[sai[0]]).focus(); return; }
        nut.disabled = true; nut.textContent = 'Đang gửi…';
        (f.email && email !== (t.email || '') ? KHACH.ghi({email: email}).catch(function () {}) : Promise.resolve())
          .then(function () { return SI.xin(ten, sdt.replace(/^\+?84/, '0'), ban.gui); }).then(function () { return SI.xem(); }).then(moCua)
          .catch(function () { nut.disabled = false; nut.textContent = 'Xin quyền'; loi.hidden = false; loi.textContent = 'Chưa gửi được, bạn thử lại giúp cửa hàng nhé.'; });
      };
    } else if (t.buoc === 'cho') {
      theCua('cho', 'Đang chờ <em>xác nhận</em>', 'Cửa hàng đã nhận yêu cầu của <b>' + e(t.ten) + '</b>, số ' + e(t.sdt) + '. ' +
        (t.email ? 'Duyệt xong, cửa hàng gửi email tới <b class="si-mail">' + e(t.email) + '</b>. Nếu bạn đang mở trang này thì giá sỉ tự hiện.' : 'Xác nhận xong là trang này tự mở giá sỉ.'),
        zalo + '<p class="si-nhac">Cần xem gấp thì bạn nhắn cửa hàng một câu nhé.</p>' + dangLa(t));
      ngungNgong = SI.ngong(function () { SI.xem().then(moCua); });
    } else if (t.buoc === 'loi') theCua('khoa', 'Chưa mở được <em>trang giá</em>', 'Mạng đang chập chờn. Bạn tải lại trang giúp cửa hàng nhé.',
      '<button type="button" class="nut dac si-rong" onclick="location.reload()">Tải lại trang</button>');
    else theCua('khoa', 'Giá sỉ <em>chưa mở</em>', 'Tài khoản này hiện chưa xem được giá sỉ. Bạn nhắn Zalo để cửa hàng xem lại cho bạn.', zalo + dangLa(t));
    if (t.buoc === 'khoa' || t.buoc === 'tuChoi') ngungNgong = SI.ngong(function (tt) { if (tt === 'duyet') SI.xem().then(moCua); });   // cửa hàng mở lại là trang tự đổi
    theoDoi($('#siKhoa'));
    if (t.buoc !== 'chua') thayThe();
  }
  /* 29/12: từ Zalo / Google quay về, hoặc vừa gửi yêu cầu: đưa cả thẻ vào màn hình. Trước ô số điện thoại và nút nằm khuất dưới mép, khách tưởng xong rồi */
  function thayThe() {
    requestAnimationFrame(function () {
      var r = $('#siThe').getBoundingClientRect(), n = document.querySelector('header'), tren = (n ? n.offsetHeight : 0) + 14;
      if (r.top >= tren && r.bottom <= innerHeight) return;
      scrollTo({top: Math.max(0, r.top + scrollY - tren), behavior: GIAM ? 'auto' : 'smooth'});
    });
  }
  function moCua(t) {
    if (t.buoc !== 'duyet') return veCua(t);
    if (ngungNgong) { ngungNgong(); ngungNgong = null; if (!SI.daMo) { baoTin('Cửa hàng đã mở giá sỉ cho bạn'); scrollTo(0, 0); } }
    SI.daMo = true;
    if (VE) { taiTramDot.then(function () { location.replace(SI.ct(VE)); }); return; }
    vao(t.du);
  }
  function hienKhoa() { return SI.xem().then(moCua); }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-si-doi-tk]')) return;
    KHACH.auth.signOut().then(function () { veCua({buoc: 'chua'}); });
  });

  $('#fSi').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, nut = $('#siVao'), loi = $('#siLoi');
    loi.hidden = true; nut.disabled = true; nut.textContent = 'Đang mở bảng giá…';
    SI.dangNhap(f.ten.value, f.mk.value).then(function (d) {
      if (VE) { taiTramDot.then(function () { location.replace(SI.ct(VE)); }); return; }
      baoTin('Chào ' + d.ten + ' — đã mở bảng giá sỉ'); vao(d);
    }).catch(function (er) {
      loi.textContent = er === 'sai' ? 'Tên đăng nhập hoặc mật khẩu chưa đúng.'
        : er === 'may' ? 'Trình duyệt này chưa mở được bảng giá. Bạn thử Safari hoặc Chrome bản mới nhé.'
        : 'Chưa tải được bảng giá, bạn thử lại sau ít phút.';
      loi.hidden = false;
    }).then(function () { nut.disabled = false; nut.textContent = 'Xem giá sỉ'; });
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('.si-hien-mk'); if (!b) return;
    var i = b.previousElementSibling, an = i.type === 'password';
    i.type = an ? 'text' : 'password'; b.textContent = an ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-label', an ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
  $('#siThoat').addEventListener('click', function () {
    if (ngungNgong) { ngungNgong(); ngungNgong = null; }
    SI.daMo = false; du = null; SI.thoat().then(function () { location.hash = ''; baoTin('Đã đăng xuất khỏi bảng giá sỉ'); return hienKhoa(); });
  });

  function vao(d) {
    du = d;
    if (d.tk && !ngungNgong) ngungNgong = SI.ngong(function (tt) {   // cửa hàng khoá lúc khách đang xem: đóng bảng giá ngay
      if (tt === 'duyet' || !du) return;
      du = null; SI.du = null; $('#siDmLuoi').innerHTML = $('#siLuoi').innerHTML = $('#siGomNoi').innerHTML = ''; scrollTo({top: 0, behavior: 'instant'}); baoTin('Cửa hàng đã đóng giá sỉ của tài khoản này', 'loi'); hienKhoa();
    });
    Promise.all([taiDuLieu, taiTramDot]).then(function () {
      clearTimeout(henMo); $('#siKhoa').hidden = true; $('#siNoi').hidden = false;
      $('#siChao').innerHTML = '<span class="si-xc">Xin chào </span><b>' + e(d.ten) + '</b>' + (d.luc ? '<span> · giá sỉ cập nhật ' + e(d.luc.split(' ')[0]) + '</span>' : '');
      SI.ve(); var y = traCho(); theo(); if (y) scrollTo({top: y, behavior: 'instant'});
    });
  }

  /* ---------- điều hướng theo # ---------- */
  function theo() {
    if (!du) return;
    var h = location.hash.slice(1), m = /^loai=(\w+)/.exec(h);
    $('#siDm').hidden = !!h; $('#siMon').hidden = !m; $('#siGom').hidden = h !== 'ds';
    $('#siDan').hidden = !!h; $('#noi').classList.toggle('si-ben', !!h);   // vào trong rồi thì phần đầu trang gọn lại
    if (m && LOAI[m[1]]) veMon(m[1]);
    else if (h === 'ds') veGom();
    else { veDm(); datTieu('Bảng giá <em>sỉ</em>', ''); }
  }
  /* 29/12: nhớ chỗ đang xem của từng màn. Bấm sang màn mới thì về đầu, bấm lùi thì về đúng chỗ cũ */
  var cho = {}, bam = false;
  document.addEventListener('click', function (ev) { var a = ev.target.closest('a[href^="#"]'); if (a && !a.classList.contains('si-ve')) { cho[location.hash] = scrollY; bam = true; $$('.tb-xep .tb').forEach(function (x) { x.remove(); }); } }, true);
  addEventListener('hashchange', function () { var y = bam ? 0 : cho[location.hash] || 0; bam = false; if (!y) scrollTo({top: 0, behavior: 'instant'}); theo(); if (y) scrollTo({top: y, behavior: 'instant'}); });
  /* mở một món rồi lùi về (máy không giữ được trang cũ): trả lại cách xếp, số món đã mở, chỗ đang xem */
  addEventListener('pagehide', function () {
    if (du) try { sessionStorage.setItem('siCho', JSON.stringify({h: location.hash, l: loaiDang, d: dongDang, n: hien, t: $('#siTim').value, x: $('#siXep').value, y: scrollY})); } catch (er) {}
  });
  function traCho() {
    var nv = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type, c = null;
    if (nv !== 'back_forward') return; try { c = JSON.parse(sessionStorage.getItem('siCho') || 'null'); } catch (er) {}
    if (!c || c.h !== location.hash) return;
    if (c.l && c.h === '#loai=' + c.l) { loaiDang = c.l; dongDang = c.d; hien = c.n; $('#siTim').value = c.t; $('#siXep').value = c.x; }
    return c.y;
  }   // 29/12: về đầu trước rồi mới thay hàng, khỏi nháy khoảng trống
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('.si-ve'); if (!a) return;
    ev.preventDefault(); var ve = location.hash === '#ds' && loaiDang ? '#loai=' + loaiDang : ''; history.pushState(null, '', 'si.html' + ve); theo(); scrollTo({top: cho[ve] || 0, behavior: 'instant'});   // từ danh sách quay về đúng danh mục đang xem
  });

  function datTieu(html, duong) {
    $('#siTieu').innerHTML = '<span class="dong-chu"><span>' + html + '</span></span>';
    $('#siTieu').classList.add('hien');
    $('#siDuong').innerHTML = '<a href="index.html">Trang chủ</a><span>/</span><a href="si.html">Khách sỉ</a>' + (duong ? '<span>/</span><span>' + duong + '</span>' : '');
    document.title = (duong ? duong.replace(/<[^>]+>/g, '') + ' · ' : '') + 'Bảng giá sỉ · Ngọc Trầm Store';
  }

  /* ---------- danh mục ---------- */
  function veDm() {
    var o = THU_TU.concat('tramdot').map(function (l) {
      var mon = con(l); if (!mon.length) return '';
      var co = mon.filter(giaSi).length;
      var bia = mon.slice().sort(function (a, b) { return (giaSi(b) ? 1 : 0) - (giaSi(a) ? 1 : 0) || ngaySo(b.ngay) - ngaySo(a.ngay); }).slice(0, 3);
      if (l === 'tramdot') {   /* ảnh bìa: mỗi dòng một kiểu */
        var ba = ['nhang-vong', 'co-tam', 'lu-xong'].map(function (d) { return mon.filter(function (x) { return x.dongId === d; })[0]; }).filter(Boolean);
        if (ba.length === 3) bia = ba;
      }
      return '<a class="si-dm-o" href="#loai=' + l + '" data-hien>' +
        '<span class="si-dm-anh">' + bia.map(function (x, i) { return hinh(x.anh[0], '', 600, ' class="a' + i + '"'); }).join('') + '</span>' +
        '<span class="si-dm-chu"><b>' + e(LOAI[l].ten) + '</b><small>' + mon.length + ' món' + (co < mon.length ? (co ? ' · ' + co + ' món có giá sỉ' : ' · hỏi giá sỉ') : '') + '</small></span>' +
        '<span class="si-dm-mui" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>';
    }).join('');
    $('#siDmLuoi').innerHTML = o || '<p class="dan">Hiện chưa có món nào đang bán.</p>';
    theoDoi($('#siDm'));
  }

  /* ---------- danh sách món một danh mục ---------- */
  function theSi(x, i) { return SI.the(x, i, du); }
  function locMon() {
    var t = boDau($('#siTim').value.trim()), xep = $('#siXep').value;
    var mon = con(loaiDang).filter(function (x) {
      if (dongDang && x.dongId !== dongDang) return false;
      if (!t) return true;
      var s = boDau(x.ten + ' ' + x.ma + ' ' + (x.mo_ta || ''));
      return t.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; });
    });
    if (xep === 'moi') mon.sort(function (a, b) { return ngaySo(b.ngay) - ngaySo(a.ngay); });
    else mon.sort(function (a, b) {
      var ga = giaSi(a), gb = giaSi(b);
      if (!ga !== !gb) return ga ? -1 : 1;   // món chưa có giá sỉ xuống cuối
      return xep === 'thap' ? ga - gb : gb - ga;
    });
    return dungDauTruoc(mon, $('#siTim').value);
  }
  function themMon() {   // nối thêm món mới, món đang xem đứng yên
    var mon = locMon(), tu = hien; hien += MOI;
    $('#siLuoi').insertAdjacentHTML('beforeend', mon.slice(tu, hien).map(theSi).join('')); $('#siThem').hidden = mon.length <= hien;
    SI.ve(); theoDoi($('#siLuoi'));
  }
  function veLuoi() {
    var mon = locMon();
    $('#siSo').textContent = mon.length ? mon.length + ' món' + ($('#siTim').value.trim() ? ' khớp' : ' đang có') : '';
    $('#siLuoi').innerHTML = mon.length ? mon.slice(0, hien).map(theSi).join('')
      : '<p class="si-trong">Không có món nào khớp. Bạn thử từ khác, hoặc nhắn Zalo hỏi Ngọc Trầm.</p>';
    $('#siThem').hidden = mon.length <= hien;
    SI.ve(); theoDoi($('#siLuoi'));
  }
  function veDong() {   // trầm đốt: hàng nút lọc theo dòng (có tăm, nụ, nhang vòng, lư…)
    var o = $('#siDong'), co = loaiDang === 'tramdot', dong = [];
    o.hidden = !co; if (!co) return;
    var mon = con('tramdot');
    mon.forEach(function (x) {
      var d = dong.filter(function (y) { return y.id === x.dongId; })[0];
      if (d) d.n++; else dong.push({id: x.dongId, ten: x.dong, n: 1});
    });
    o.innerHTML = [{id: '', ten: 'Tất cả', n: mon.length}].concat(dong).map(function (d) {
      var on = d.id === dongDang;
      return '<button type="button" data-dong="' + e(d.id) + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + e(d.ten) + '<span>' + d.n + '</span></button>';
    }).join('');
  }
  $('#siDong').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    dongDang = b.dataset.dong; hien = MOI;
    $$('#siDong button').forEach(function (y) { y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); });
    veLuoi();
  });
  function veMon(l) {
    if (loaiDang !== l) { loaiDang = l; dongDang = ''; hien = MOI; $('#siTim').value = ''; $('#siXep').value = 'moi'; }
    datTieu(e(LOAI[l].ten) + ' <em>giá sỉ</em>', e(LOAI[l].ten));
    veDong(); veLuoi();
  }
  var hen;
  $('#siTim').addEventListener('input', function () { clearTimeout(hen); hen = setTimeout(function () { hien = MOI; veLuoi(); }, 160); });
  $('#siXep').addEventListener('change', function () { hien = MOI; veLuoi(); });
  $('#siNutThem').addEventListener('click', themMon);

  /* ---------- danh sách hỏi sỉ ---------- */
  function veGom() {
    datTieu('Danh sách <em>hỏi sỉ</em>', 'Danh sách');
    var ma = SI.ds(), mon = ma.map(SI.mon).filter(Boolean);
    var tong = mon.reduce(function (s, x) { return s + (x.tt === 'Đã bán' ? 0 : giaSi(x)); }, 0);
    var hoi = mon.filter(function (x) { return x.tt !== 'Đã bán' && !giaSi(x); }).length;
    $('#siGomNoi').innerHTML = !mon.length
      ? '<div class="si-trong-ds"><p>Chưa có món nào. Bấm biểu tượng <span class="si-ic">' + IC_SI_THEM + '</span> trên ảnh món, hoặc nút "Thêm vào danh sách" ở trang chi tiết.</p><a class="nut" href="si.html">Xem hàng</a></div>'
      : '<ul class="si-gom-ds">' + mon.map(function (x) {
          var g = giaSi(x), ban = x.tt === 'Đã bán';
          return '<li' + (ban ? ' class="ban"' : '') + '><a href="' + SI.ct(khoa(x)) + '">' + hinh(x.anh[0], x.ten, 200) + '</a>' +
            '<div><a href="' + SI.ct(khoa(x)) + '"><b>' + e(x.ten) + '</b></a><small>#' + e(x.ma) + ' · ' + e(LOAI[x.loai].ngan) + (ban ? ' · đã bán' : '') + '</small></div>' +
            '<span class="si-gom-g">' + (ban ? '—' : g ? gia(g) : 'Hỏi giá') + '</span>' +
            '<button type="button" class="si-bo" data-si-bo="' + e(khoa(x)) + '" aria-label="Bỏ món này">×</button></li>';
        }).join('') + '</ul>' +
        '<div class="si-gom-chan"><p>' + mon.length + ' món' + (tong ? ' · tạm tính theo giá sỉ <b>' + gia(tong) + '</b>' + (hoi ? ' (chưa gồm ' + hoi + ' món hỏi giá)' : '') : '') + '</p>' +
        '<div class="hang"><button type="button" class="si-xoa-het">Xoá hết</button>' +
        '<a class="nut dac si-gui" href="' + linkZalo() + '" target="_blank" rel="noopener">' + bieuTuong('zalo') + 'Chép danh sách &amp; mở Zalo</a></div>' +
        '<p class="ghi">Danh sách được chép sẵn kèm mã và giá sỉ — mở Zalo xong bạn chỉ cần dán vào tin nhắn.</p></div>';
    theoDoi($('#siGom'));
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-si-bo]');
    if (b) { SI.doi(b.dataset.siBo); return veGom(); }
    var xh = ev.target.closest('.si-xoa-het');
    if (xh && !xh.dataset.chac) { xh.dataset.chac = 1; xh.textContent = 'Bấm lần nữa để xoá hết'; setTimeout(function () { delete xh.dataset.chac; xh.textContent = 'Xoá hết'; }, 4000); return; }
    if (xh) { SI.xoaHet(); scrollTo({top: 0, behavior: 'instant'}); baoTin('Đã xoá danh sách hỏi sỉ'); return veGom(); }
    var g = ev.target.closest('.si-gui'); if (!g || !du) return;
    var mon = SI.ds().map(SI.mon).filter(function (x) { return x && x.tt !== 'Đã bán'; });
    if (navigator.clipboard) navigator.clipboard.writeText(SI.chu(mon, du, du.ten)).catch(function () {});
    baoTin('Đã chép ' + mon.length + ' mã — dán vào Zalo nhé');
  });

  /* ---------- mở trang ---------- */
  var henMo = setTimeout(function () { if (!du) { $('#siCu').hidden = true; $('#siKhoa').hidden = false; } }, 600);   // mạng chậm: hiện "Đang mở…" thay vì khoảng trống
  SI.sanCu().then(function (d) {
    if (d && VE) { taiTramDot.then(function () { location.replace(SI.ct(VE)); }); return; }
    if (d) { SI.du = d; vao(d); } else hienKhoa();
  });
})();
