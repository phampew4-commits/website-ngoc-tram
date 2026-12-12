/* DANH MỤC TRẦM ĐỐT (tram-dot.html) — 12/12: anh muốn tram-huong.html chỉ là trang giới thiệu, còn danh mục có trang riêng chứa được nhiều món.
   - Dữ liệu: data/tram-dot.json (chung.js tải sẵn vào TD qua taiTramDot). Mỗi dòng (loai) → các món (sp) → quy cách (giá).
   - Hàng ô tròn = các dòng trầm (?dong=<id> để mở sẵn một dòng); tìm theo tên/mã; sắp xếp theo giá.
   - Lưới thẻ dùng chung kiểu .sp của Cửa hàng, 24 món mỗi lượt + "Xem thêm". Bấm thẻ → san-pham.html?tram=<id>.
   - Món chỉ một quy cách: nút giỏ trên ảnh thêm thẳng 1 cái; nhiều quy cách: nút giỏ mở trang món để chọn. */
(function () {
  var MOI = 24, hien = 0, dong = '', tu = '', sx = '', tat = [];
  var link = function (s) { return 'san-pham.html?tram=' + encodeURIComponent(s.id); };
  var giaCua = function (s) { return (s.quyCach || []).map(function (q) { return +q.gia || 0; }).filter(Boolean); };
  var chuan = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); };
  window.moSp = function (id) { sangTrang('san-pham.html?tram=' + encodeURIComponent(id)); };

  function theTd(m, i) {
    var s = m.s, l = m.l, g = giaCua(s), q = (s.quyCach || []).filter(function (x) { return +x.gia > 0; });
    var anh = s.anh ? hinh(s.anh, s.ten, 700) + (s.anhThem && s.anhThem[0] ? hinh(s.anhThem[0], s.ten, 700, ' class="sau"') : '')
                    : '<img src="img/tram/' + e(l.ve || l.id) + '.svg" alt="' + e(s.ten) + '" loading="lazy">';
    var nut = !q.length ? '' : q.length === 1
      ? '<button class="tron" data-gio="td-' + e(s.id) + '-' + e(q[0].id) + '" aria-label="Thêm ' + e(q[0].ten) + ' vào giỏ">' + IC_GIO + '</button>'
      : '<a class="tron" href="' + link(s) + '" aria-label="Chọn quy cách">' + IC_GIO + '</a>';
    var nho = g.length ? Math.min.apply(null, g) : 0;
    var giaChu = !g.length ? '<span class="td-cho">Giá đang cập nhật</span>'
      : (g.length > 1 && nho !== Math.max.apply(null, g) ? '<small class="td-tu">Từ </small>' : '') + gia(nho);
    return '<div class="sp" data-hien style="--i:' + (i % 4) + '" data-k="' + e(s.id) + '"><div class="h">' +
      '<span class="nhan">' + e(l.ten) + '</span>' + anh + '<div class="viec">' + nut + '</div></div>' +
      '<h3><a class="sp-lk" href="' + link(s) + '">' + e(s.ten) + '</a></h3>' +
      '<div class="g">' + giaChu + '<span class="ma">' + (q.length === 1 ? e(q[0].ten) : q.length > 1 ? q.length + ' quy cách' : '') + '</span></div></div>';
  }
  function ketQua() {
    var t = chuan(tu.trim());
    var r = tat.filter(function (m) {
      return (!dong || m.l.id === dong) && (!t || chuan(m.s.ten + ' ' + (m.s.ma || '') + ' ' + m.l.ten).indexOf(t) >= 0);
    });
    if (sx) r = r.slice().sort(function (a, b) {
      var ga = Math.min.apply(null, giaCua(a.s).concat(1e12)), gb = Math.min.apply(null, giaCua(b.s).concat(1e12));
      if (ga === 1e12 || gb === 1e12) return ga === gb ? 0 : ga === 1e12 ? 1 : -1;   // món chưa có giá luôn xuống cuối
      return sx === 'tang' ? ga - gb : gb - ga;
    });
    return r;
  }
  function ve(lai) {
    var r = ketQua(), L = $('#tdLuoi');
    if (lai) { hien = 0; L.innerHTML = ''; }
    $('#tdSo').innerHTML = '<b>' + r.length + '</b> sản phẩm' + (tu.trim() ? ' khớp “' + e(tu.trim()) + '”' : '');
    if (!r.length) {
      L.innerHTML = '<div class="rong ch-rong"><p>Chưa có món trầm nào khớp.</p><div class="ch-rong-nut"><button type="button" class="nut" id="tdXoa">Xem tất cả trầm đốt</button> ' +
        '<a class="nut dac" href="' + linkZalo() + '" target="_blank" rel="noopener">Hỏi qua Zalo</a></div></div>';
      $('#tdXoa').onclick = function () { tu = ''; $('#tdTim').value = ''; chonDong(''); };
      $('#tdThem').hidden = true; return;
    }
    var moi = r.slice(hien, hien + MOI); hien += moi.length;
    L.insertAdjacentHTML('beforeend', moi.map(theTd).join('')); theoDoi(L);
    $('#tdThem').hidden = hien >= r.length;
    $('#tdThem').innerHTML = 'Xem thêm · <b>' + (r.length - hien) + '</b> món';
  }
  function tieuDe() {
    var l = TD.loai.filter(function (x) { return x.id === dong; })[0];
    document.title = (l ? l.ten + ' · Trầm đốt' : 'Trầm đốt') + ' · Ngọc Trầm Store';
    $('#tdTieu').innerHTML = '<span class="dong-chu"><span>' + (l ? e(l.ten) : 'Trầm <em>đốt</em>') + '</span></span>';
    $('#tdDuong').hidden = $('#tdDuongTen').hidden = !l; $('#tdDuongTen').textContent = l ? l.ten : '';
    $('#tdMo').hidden = !(l && l.mo); $('#tdMo').textContent = l ? (l.mo || '') : '';
    var gt = $('#tdGt'); if (gt) gt.href = 'tram-huong.html' + (l ? '#' + l.id : '');
    $$('#tdDm .dm-o').forEach(function (o) { o.classList.toggle('on', o.dataset.dong === dong); o.setAttribute('aria-pressed', o.dataset.dong === dong); });
  }
  function chonDong(id) {
    dong = id || '';
    history.replaceState(null, '', 'tram-dot.html' + (dong ? '?dong=' + encodeURIComponent(dong) : ''));
    tieuDe(); ve(true);
    var o = $('#tdDm .dm-o.on'), dm = $('#tdDm');
    if (o && dm.scrollWidth > dm.clientWidth) dm.scrollTo({left: o.offsetLeft - (dm.clientWidth - o.offsetWidth) / 2, behavior: GIAM ? 'auto' : 'smooth'});
  }
  taiTramDot.then(function () {
    var dsDong = (TD.loai || []).filter(function (l) { return (l.sp || []).some(function (s) { return s && s.id && s.ten; }); });
    tat = []; dsDong.forEach(function (l) { l.sp.forEach(function (s) { if (s && s.id && s.ten) tat.push({l: l, s: s}); }); });
    $('#tdTong').textContent = tat.length;
    var dau = tat.filter(function (m) { return m.s.anh; })[0];
    var o = [{id: '', ten: 'Tất cả', n: tat.length, anh: dau ? dau.s.anh : ''}].concat(dsDong.map(function (l) {
      return {id: l.id, ten: l.ten, n: l.sp.length, ve: l.ve || l.id};
    }));
    $('#tdDm').innerHTML = o.map(function (x, i) {
      return '<button type="button" class="dm-o" role="listitem" data-dong="' + e(x.id) + '" style="--i:' + i + '"><span class="h' + (x.ve ? ' ve' : '') + '">' +
        (x.ve ? '<img src="img/tram/' + e(x.ve) + '.svg" alt="" loading="lazy">' : x.anh ? hinh(x.anh, '', 300) : '') + '</span><b>' + e(x.ten) + '</b><small>' + x.n + ' món</small></button>';
    }).join('');
    $('#tdDm').onclick = function (ev) { var b = ev.target.closest('.dm-o'); if (b) chonDong(b.dataset.dong === dong ? '' : b.dataset.dong); };
    var q = new URLSearchParams(location.search).get('dong') || location.hash.slice(1);
    chonDong(dsDong.some(function (l) { return l.id === q; }) ? q : '');
    var hen; $('#tdTim').oninput = function () { clearTimeout(hen); hen = setTimeout(function () { tu = $('#tdTim').value; ve(true); }, 180); };
    $('#tdSx').onchange = function () { sx = this.value; ve(true); };
    $('#tdThem').onclick = function () { ve(false); };
  });
})();
