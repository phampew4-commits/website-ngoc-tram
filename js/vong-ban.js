/* =====================================================================
   MỤC VÒNG BẢN (trang chủ) — 24/12 anh chọn kiểu A: danh sách tên bên trái, cuộn một nấc là sang chiếc kế, dòng đang sáng mở ra số đo + giá.
   · Tên, số đo, giá, còn hàng lấy từ kho lúc mở trang: chiếc bán rồi tự nhường chỗ cho chiếc dự bị phía dưới, rồi tới vòng bản khác còn hàng.
   · Thêm / đổi chiếc: sửa danh sách VB. ten = tên ngắn (bỏ trống thì lấy tên kho); a = ảnh cầm tay, b = ảnh đeo trên tay (đếm từ 0).
   · Giữ lại trên màn khi cuộn: data-khop="ghim" (js/cuon-khop.js), mỗi nấc = --buoc trong css/vong-ban.css.
   ===================================================================== */
(function vongBan() {
  var muc = $('#vong-ban'); if (!muc) return;
  var SO = 7, VB = [
    /* 25/12: các chiếc mới lên web, xen màu và xen giá */
    {ma: 'SP022970', ten: 'Băng xanh cay', a: 3, b: 1}, {ma: 'SP024866', ten: 'Tím tử la lan', a: 1, b: 0}, {ma: 'SP025240', ten: 'Trắng điểm xanh', a: 0, b: 1},
    {ma: 'SP019731', ten: 'Nền băng điểm tím', a: 0, b: 2}, {ma: 'SP024728', ten: 'Tím điểm lục', a: 0, b: 2}, {ma: 'SP021868', ten: 'Băng', a: 0, b: 1}, {ma: 'SP024740', ten: 'Trắng', a: 3, b: 1},
    /* dự bị */ {ma: 'SP022969', ten: 'Xuân tài băng', a: 1, b: 2}, {ma: 'SP021872', ten: 'Bạch đế thanh', a: 3, b: 2}, {ma: 'SP024681', ten: 'Xanh lục táo', a: 3, b: 1},
    {ma: 'SP026849', ten: 'Hoa bay lục', a: 0, b: 3}, {ma: 'SP026814', ten: 'Monet tím', a: 0, b: 3}, {ma: 'SP026878', ten: 'Hoa bay', a: 0, b: 2}, {ma: 'SP026846', ten: 'Xuân tài', a: 0, b: 3}
  ];
  var DO = /([\d.,]+)\s*[-x×]\s*([\d.,]+)\s*[-x×]\s*([\d.,]+)\s*$/, kho = conHang('vong').filter(function (x) { return DO.test(x.ten) && !/đũa|cặp|[\d,]+\s*[-x×]\s*[\d,]+\s*[-x×]\s*[\d,]+\s*[-x×]\s*[\d,]+/i.test(x.ten) && x.anh && x.anh[0]; });
  function ngan(t) { t = t.replace(DO, '').replace(/^(vòng\s+)?(nk|nguyên khối|khối)\s*(phỉ thuý|pt)?\s*(bản hẹ|lá hẹ)?\s*/i, '').trim() || 'Phỉ thuý'; return t.charAt(0).toUpperCase() + t.slice(1); }
  function lam(x, v) { var d = x.ten.match(DO), n = x.anh; v = v || {}; return {x: x, ten: v.ten || ngan(x.ten), ni: d[1].replace('.', ','), ban: d[2].replace('.', ','), day: d[3].replace('.', ','), a: n[v.a || 0] || n[0], b: v.b >= 0 ? n[v.b] || '' : ''}; }
  var L = [], co = {};
  VB.forEach(function (v) { var x = kho.filter(function (y) { return y.ma === v.ma; })[0]; if (x && L.length < SO) { co[x.ma] = 1; L.push(lam(x, v)); } });
  kho.forEach(function (x) { if (L.length < SO && !co[x.ma]) L.push(lam(x)); });
  if (L.length < 3) { muc.hidden = true; return; }

  var ds = $('.vb-ds', muc), khung = $('.vb-anh', muc), nho = $('.vb-tay', muc), dang = -1, lop = 1, A = [], B = [], theo = false;
  muc.style.setProperty('--n', L.length);
  function so(t, v) { return '<div><dt>' + t + '</dt><dd>' + v + '<small> mm</small></dd></div>'; }
  ds.innerHTML = L.map(function (m, i) {
    return '<li><button type="button" class="vb-dong" data-i="' + i + '" aria-expanded="false" aria-controls="vb' + i + '"><b>' + e(m.ten) + '</b><span>' + gia(m.x.gia) + '</span></button>' +
      '<div class="vb-mo" id="vb' + i + '"><div><dl>' + so('Ni', m.ni) + so('Bản', m.ban) + so('Dày', m.day) + '</dl><div class="vb-gia"><p>' + gia(m.x.gia) + '</p><a class="nut dac" href="' + linkSp(m.x) + '" aria-label="Xem vòng ' + e(m.ten) + '">Xem chiếc này</a></div></div></div></li>';
  }).join('');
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
