/* =====================================================================
   MỤC VÒNG BẢN (trang chủ) — 24/12 anh chọn kiểu A: danh sách tên bên trái, cuộn một nấc là sang chiếc kế, dòng đang sáng mở ra số đo + giá.
   · Số đo, giá, còn hàng lấy từ kho lúc mở trang; tên = tên màu trong danh sách MAU.
   · Giữ lại trên màn khi cuộn: data-khop="ghim" (js/cuon-khop.js), mỗi nấc = --buoc trong css/vong-ban.css.
   ===================================================================== */
(function vongBan() {
  var muc = $('#vong-ban'); if (!muc) return;
  /* 25/12 anh dặn: mỗi MÀU một chiếc ĐẮT NHẤT làm biểu tượng, xếp giá từ cao xuống. Mỗi màu: [mã, ảnh lớn, ảnh nhỏ (-1 = không có)], chiếc đầu bán thì sang chiếc kế cùng màu, hết thì ẩn màu đó.
     Có chiếc mới đắt hơn cùng màu thì chèn lên đầu dòng. Chỉ chọn ảnh không lộ tem / mã. */
  /* 26/12 anh dặn rút gọn: chỉ 4 màu khác hẳn nhau (bốn dòng đầu), dòng sau là dự bị khi màu nào hết hàng */
  var SO = 4, MAU = [
    ['Hoa bay', ['SP022912', 3, 0], ['SP026878', 0, 2]],
    ['Xanh cay', ['SP022970', 3, 1]],
    ['Hoàng phỉ', ['SP020230', 5, 4], ['SP025298', 0, 1]],
    ['Tím tử la lan', ['SP024866', 1, 0], ['SP024865', 0, 1]],
    /* dự bị */
    ['Trắng', ['SP022917', 2, 0], ['SP024740', 3, 1]],
    ['Xanh táo', ['SP023004', 3, 2], ['SP023003', 3, 1]],
    ['Xuân tài', ['SP022969', 1, 3], ['SP026846', 0, 3]],
    ['Monet', ['SP019736', 2, -1], ['SP026814', 0, 3]]
  ];
  var DO = /([\d.,]+)\s*[-x×]\s*([\d.,]+)(?:\s*[-x×]\s*([\d.,]+))?\s*$/, kho = conHang('vong'), L = [];
  function pb(s) { return (s || '').replace('.', ','); }
  MAU.forEach(function (c) {
    if (L.length < SO) c.slice(1).some(function (v) {
      var x = kho.filter(function (y) { return y.ma === v[0]; })[0]; if (!x || !x.anh || !x.anh[0]) return false;
      var d = x.ten.match(DO) || []; L.push({x: x, ten: c[0], ni: pb(d[1]), ban: pb(d[2]), day: pb(d[3]), a: x.anh[v[1]] || x.anh[0], b: x.anh[v[2]] || ''}); return true;
    });
  });
  if (L.length < 3) { muc.hidden = true; return; }
  L.sort(function (a, b) { return b.x.gia - a.x.gia; });

  var ds = $('.vb-ds', muc), khung = $('.vb-anh', muc), nho = $('.vb-tay', muc), dang = -1, lop = 1, A = [], B = [], theo = false;
  muc.style.setProperty('--n', L.length);
  function so(t, v) { return '<div><dt>' + t + '</dt><dd>' + v + '<small> mm</small></dd></div>'; }
  ds.innerHTML = L.map(function (m, i) {
    return '<li><button type="button" class="vb-dong" data-i="' + i + '" aria-expanded="false" aria-controls="vb' + i + '"><b>' + e(m.ten) + '</b><span>' + gia(m.x.gia) + '</span></button>' +
      '<div class="vb-mo" id="vb' + i + '"><div>' + (m.ni ? '<dl>' + so('Ni', m.ni) + so('Bản', m.ban) + (m.day ? so('Dày', m.day) : '') + '</dl>' : '') + '<div class="vb-gia"><p>' + gia(m.x.gia) + '</p><a class="nut dac" href="' + linkSp(m.x) + '" aria-label="Xem vòng ' + e(m.ten) + '">Xem chiếc này</a></div></div></div></li>';
  }).join('');
  $('.vb-het', muc).textContent = 'Xem tất cả ' + kho.length + ' vòng ngọc';
  var li = [].slice.call(ds.children);
  /* 25/12: mỗi chiếc một lớp riêng có nền: bản nhẹ hiện trước, bản nét tải xong thì đè lên. Mạng chậm cũng không bao giờ còn ảnh chiếc khác nằm dưới tên chiếc này */
  function hinhVb(o, id, w, thu) {
    var m = new Image(); m.alt = ''; m.decoding = 'async'; m.referrerPolicy = 'no-referrer';
    m.onload = function () { m.classList.add('xong'); };
    m.onerror = function () { m.remove(); if (!thu) setTimeout(function () { hinhVb(o, id, w, 1); }, 1500); };
    m.style.zIndex = w; m.src = anh(id, w); o.appendChild(m);
  }
  function nap(K, i, id, w) {
    if (!id) return null;
    var o = K[i]; if (!o) { o = K[i] = document.createElement('div'); o.className = 'vb-lop'; hinhVb(o, id, w > 700 ? 500 : w); }
    return o;
  }
  function net(i) { var o = nap(A, i, L[i].a, 1000); if (!o.net) { o.net = 1; hinhVb(o, L[i].a, innerWidth > 900 ? 1600 : 1000); } }   /* bản nét: chiếc đang xem trước, rồi hai chiếc cạnh */
  function thay(o, m, k, dai) {
    if (!m) return; m.style.zIndex = lop; if (m.parentNode !== o) o.appendChild(m);
    if (k && !GIAM && m.animate) m.animate(k, {duration: dai, easing: 'cubic-bezier(.16,1,.3,1)'});
  }
  function doi(i) {
    if (i === dang) return;
    var h = i > dang ? 1 : -1, dau = dang < 0; dang = i; lop++; net(i); [i + h, i - h].forEach(function (k) { if (L[k]) setTimeout(net, 300, k); });
    li.forEach(function (o, n) { var s = n === i; o.classList.toggle('on', s); o.firstChild.setAttribute('aria-expanded', s); });
    thay(khung, nap(A, i, L[i].a, 1000), dau ? null : [{clipPath: h > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', scale: '1.08'}, {clipPath: 'inset(0 0 0 0)', scale: '1'}], 760);
    nho.classList.toggle('trong', !L[i].b); thay(nho, nap(B, i, L[i].b, 600), dau ? null : [{opacity: 0, scale: '1.12'}, {opacity: 1, scale: '1'}], 620);
  }
  function dai() { return muc.offsetHeight - innerHeight; }
  function tinh() {   // đang cuộn tới chiếc thứ mấy
    theo = false; var r = muc.getBoundingClientRect(), d = dai();
    document.documentElement.classList.toggle('vb-ne', r.top < innerHeight * .4 && r.bottom > innerHeight * .6);   /* nút lên đầu trang né ra cho khỏi đè ảnh nhỏ */
    if (d > 40) doi(Math.max(0, Math.min(L.length - 1, Math.floor((-r.top + 6) / (d / L.length)))));
  }
  function nghe() { if (!theo) { theo = true; requestAnimationFrame(tinh); } }
  doi(0);
  new IntersectionObserver(function (es) {
    if (es[es.length - 1].isIntersecting) { L.forEach(function (m, i) { nap(A, i, m.a, 1000); nap(B, i, m.b, 600); }); tinh(); addEventListener('scroll', nghe, {passive: true}); }
    else { removeEventListener('scroll', nghe); document.documentElement.classList.remove('vb-ne'); }
  }, {rootMargin: '600px 0px'}).observe(muc);
  ds.addEventListener('click', function (ev) {   // bấm một dòng: trang trượt tới đúng nấc của chiếc đó, cuộn tiếp vẫn khớp
    var b = ev.target.closest('.vb-dong'); if (!b) return;
    var i = +b.dataset.i, d = dai(); if (d <= 40) { doi(i); return; }
    scrollTo({top: Math.round(muc.getBoundingClientRect().top + scrollY + d / (L.length - 1) * i), behavior: GIAM ? 'instant' : 'smooth'});
  });
})();
