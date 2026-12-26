/* =====================================================================
   LOOKBOOK "Soi thật gần" (trang chủ) — 23/12 anh chọn mẫu 5 trên Figma, thay mục "Cách Ngọc Trầm chọn từng món".
   Mỗi chuỗi: một ảnh đeo tay + các điểm soi; chạm điểm nào thì kính lúp mở ra ảnh chụp cận thật của đúng chi tiết đó.
   · Tên, giá, còn hàng lấy từ kho lúc mở trang: món bán rồi tự ẩn; charm không còn trong thành phần thì bỏ điểm đó.
   · Thêm chuỗi: cắt ảnh vuông vào img/lookbook/ (<mã>-1600, <mã>-800, <mã>-<điểm>, <mã>-<điểm>-nho, đuôi .webp) rồi thêm một dòng dưới đây.
     Ảnh cận <mã>-<điểm> cắt sát cho món chiếm khoảng 3/4 vòng kính, không thì kính lúp nhìn chẳng lớn hơn ảnh chính.
     x, y = vị trí điểm trên ảnh vuông (0…1); kinh = chỗ đặt kính lúp trên máy tính, chọn vùng trống để không che ngọc.
   ===================================================================== */
(function lookbook() {
  var muc = $('#lookbook'); if (!muc) return;
  var LOOK = [
    {ma: '25345', kinh: [.148, .802], diem: [
      {k: 'co', x: .359, y: .643, ten: 'Cỏ bốn lá rơi', phu: 'Vàng 10K', tp: 'Cỏ bốn lá rơi vàng 10K'},
      {k: 'cua', x: .533, y: .426, ten: 'Cua phỉ thuý trắng', phu: 'Vàng 14K', tp: 'Charm xuyên cua phỉ thuý trắng vàng 14K'},
      {k: 'hat', x: .547, y: .571, ten: 'Hạt ngọc bích xanh táo', phu: '6 ly'}]},
    {ma: 'SP026773', kinh: [.8, .205], diem: [
      {k: 'holo', x: .41, y: .775, ten: 'Hồ lô phỉ thuý', phu: 'Phỉ thuý băng trắng xanh', tp: 'Charm hồ lô phỉ thuý băng trắng xanh'},
      {k: 'dieu', x: .57, y: .395, ten: 'Điếu phỉ thuý', phu: 'Vàng 14K', tp: 'Charm xuyên điếu phỉ thuý vàng 14K'},
      {k: 'dzi', x: .495, y: .503, ten: 'Dzi mini', phu: 'Vàng 18K', tp: 'Charm dzi mini 18K'},
      {k: 'hat', x: .658, y: .623, ten: 'Hạt phỉ thuý băng hoa bay', phu: '6 ly'}]},
    {ma: '26139', kinh: [.148, .802], diem: [
      {k: 'matna', x: .453, y: .572, ten: 'Mặt nạ rơi', phu: 'Vàng 18K', tp: 'Charm rơi mặt nạ vàng 18K'},
      {k: 'binh', x: .533, y: .418, ten: 'Bình hoa', phu: 'Vàng 18K', tp: 'Bình hoa 18K'},
      {k: 'chan', x: .604, y: .352, ten: 'Lu quan tiền đá trắng', phu: 'Vàng 18K', tp: 'Chặn lu quan tiền đá trắng 18K'},
      {k: 'hat', x: .592, y: .565, ten: 'Hạt ngọc hồng lựu', phu: '6 ly'}]},
    {ma: '18117', kinh: [.142, .815], diem: [
      {k: 'holo', x: .545, y: .37, ten: 'Hồ lô tour đính đá', phu: 'Vàng 18K', tp: 'Charm full đá hồ lô tour vàng 18K'},
      {k: 'hoa', x: .318, y: .455, ten: 'Hoa 4 cánh', phu: 'Vàng 18K', tp: 'Charm 18K hoa 4 cánh'},
      {k: 'roi', x: .36, y: .67, ten: 'Charm rơi đính đá trắng', phu: 'Vàng 18K', tp: 'Charm rơi 1v đá trắng vàng 18K'},
      {k: 'hat', x: .487, y: .61, ten: 'Hạt phỉ thuý tím', phu: '6 ly'}]},
    {ma: 'SP016328', kinh: [.8, .205], diem: [
      {k: 'holo', x: .355, y: .72, ten: 'Hồ lô đính đá', phu: 'Vàng 18K', tp: 'Charm rơi hồ lô đính đá xanh đỏ vàng 18K'},
      {k: 'banhxe', x: .555, y: .443, ten: 'Bánh xe hoa văn', phu: 'Vàng 18K', tp: 'Charm xuyên bánh xe hoa văn vàng 18K'},
      {k: 'hat', x: .637, y: .548, ten: 'Hạt thạch anh tóc vàng', phu: '5,5 ly'}]}
  ];
  var G = 'img/lookbook/', BAN = '?v=2',   /* cắt lại ảnh cận thì tăng số này để máy khách lấy ảnh mới */
       MUOT = 'cubic-bezier(.16,1,.3,1)', DAY = 'cubic-bezier(.65,0,.35,1)';
  var hopAnh = $('.lb-anh', muc), khung = $('.lb-khung', muc), noiCham = $('.lb-noi', muc), kinh = $('.lb-kinh', muc), net = $('.lb-net line', muc),
      dsO = $('.lb-ds', muc), ten = $('.lb-ten', muc), mon = $('.lb-mon', muc), nut = $('.lb-xem', muc), dem = $('.lb-dem', muc);
  var L = [], i = 0, j = 0, luot = 0, mo = false;

  function so2(n) { return (n < 10 ? '0' : '') + n; }
  function chay(el, khungHinh, dai, tuy) {   // giảm chuyển động: bỏ qua, về thẳng trạng thái cuối
    if (GIAM || !el || !el.animate) return {finished: Promise.resolve(), cancel: function () {}};
    var a = el.animate(khungHinh, Object.assign({duration: dai, easing: MUOT, fill: 'backwards'}, tuy || {}));
    a.finished.catch(function () {});
    return a;
  }

  /* ---------- vị trí: ảnh vuông phủ kín khung (cover) → đổi toạ độ điểm sang px ---------- */
  function px(d) {
    var w = khung.clientWidth, h = khung.clientHeight, s = Math.max(w, h);
    return {x: (d.x - .5) * s + w / 2, y: (d.y - .5) * s + h / 2};
  }
  function tamKinh() {
    var w = khung.clientWidth, h = khung.clientHeight, r = kinh.offsetWidth / 2;
    if (getComputedStyle(muc).getPropertyValue('--lb-doc').trim() === '1') return {x: w - r - 20, y: h + r * .22 - r * .25, r: r};
    return {x: L[i].kinh[0] * w, y: Math.max(r + 18, Math.min(h - r - 18, L[i].kinh[1] * h)), r: r};
  }
  function dat() {
    if (!L.length) return;
    [].forEach.call(noiCham.children, function (b, n) { var p = px(L[i].diem[n]); b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; });
    if (!L[i].diem.length) return; var t = tamKinh(); kinh.style.left = t.x + 'px'; kinh.style.top = t.y + 'px';
    veNet(false);
  }
  function veNet(dong) {
    var p = px(L[i].diem[j]), t = tamKinh(), dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1, r0 = noiCham.children[j].offsetWidth / 2, dai = Math.max(0, d - r0 - t.r);
    net.setAttribute('x1', p.x + dx / d * r0); net.setAttribute('y1', p.y + dy / d * r0);
    net.setAttribute('x2', p.x + dx / d * (r0 + dai)); net.setAttribute('y2', p.y + dy / d * (r0 + dai));
    if (dong) { net.style.strokeDasharray = dai; chay(net, [{strokeDashoffset: dai}, {strokeDashoffset: 0}], 420, {easing: DAY}).finished.then(function () { net.style.strokeDasharray = ''; }, function () {}); }
  }

  /* ---------- kính lúp ---------- */
  function tuDiem() { var p = px(L[i].diem[j]), t = tamKinh(); return 'translate(' + (p.x - t.x) + 'px,' + (p.y - t.y) + 'px) scale(.1)'; }
  function napKinh() {
    var d = L[i].diem[j], im = new Image(); im.alt = d.ten + ', ảnh chụp cận'; im.decoding = 'async'; im.src = G + L[i].ma + '-' + d.k + '.webp' + BAN;
    return (im.decode ? im.decode() : Promise.resolve()).then(function () { return im; }, function () { return im; });
  }
  function moKinh() {
    if (!L[i].diem.length) return Promise.resolve();
    var l = luot;
    return napKinh().then(function (im) {
      if (l !== luot) return;
      kinh.replaceChildren(im); kinh.classList.add('mo'); muc.classList.add('lb-mo'); mo = true; dat(); veNet(true);
      chay(kinh, [{transform: tuDiem(), opacity: 0}, {opacity: 1, offset: .25}, {transform: 'none', opacity: 1}], 900);
      chay(im, [{transform: 'scale(1.5)'}, {transform: 'none'}], 1300);
    });
  }
  function doiKinh() {   // đổi điểm trong cùng một chuỗi: kính đứng yên, ảnh trong kính thay nhau
    var l = luot;
    napKinh().then(function (im) {
      if (l !== luot) return;
      kinh.appendChild(im); veNet(true);
      chay(kinh, [{transform: 'scale(.94)'}, {transform: 'none'}], 700);
      chay(im, [{opacity: 0, transform: 'scale(1.45)'}, {opacity: 1, offset: .45}, {opacity: 1, transform: 'none'}], 850).finished.then(function () {
        while (kinh.children.length > 1 && kinh.lastChild === im) kinh.removeChild(kinh.firstChild);
      }, function () {});
    });
  }
  function dongKinh() {
    muc.classList.remove('lb-mo'); if (!mo) return Promise.resolve(); mo = false;
    return chay(kinh, [{transform: 'none', opacity: 1}, {opacity: 1, offset: .6}, {transform: tuDiem(), opacity: 0}], 300, {easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards'}).finished
      .then(function (a) { kinh.classList.remove('mo'); if (a && a.cancel) a.cancel(); }, function () {});
  }

  /* ---------- chữ ---------- */
  function danhDau() {
    [].forEach.call(noiCham.children, function (b, n) { b.classList.toggle('on', n === j); b.setAttribute('aria-pressed', n === j); });
    [].forEach.call(dsO.children, function (b, n) { b.firstChild.classList.toggle('on', n === j); b.firstChild.setAttribute('aria-pressed', n === j); });
    var d = L[i].diem[j]; if (!d) { ten.innerHTML = ''; return; } ten.innerHTML = '<b>' + e(d.ten) + '</b><small>' + e(d.phu) + '</small>';
    chay(ten, [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}], 600);
  }
  function chon(n) { if (n === j || !L.length) return; if (L[i].tam) { j = n; danhDau(); doiAnh(n); return; } luot++; j = n; danhDau(); if (mo) doiKinh(); else moKinh(); }
  function veChu(dong) {
    var k = L[i], x = k.x;
    dsO.innerHTML = k.diem.map(function (d) {
      return '<li><button type="button"><img src="' + G + k.ma + '-' + d.k + '-nho.webp' + BAN + '" alt="" width="72" height="72" decoding="async"><span><b>' + e(d.ten) + '</b><small>' + e(d.phu) + '</small></span></button></li>';
    }).join('');
    if (k.tam) dsO.innerHTML = k.anhs.length < 2 ? '' : k.anhs.map(function (id, n) { return '<li><button type="button" aria-label="Xem ảnh ' + (n + 1) + ' của món này"><img src="' + anh(id, innerWidth > 900 ? 480 : 200) + '" alt="" width="200" height="200" decoding="async" referrerpolicy="no-referrer"></button></li>'; }).join('');
    if (window.DI && DI.chuLb) DI.chuLb(k);
    noiCham.innerHTML = k.diem.map(function (d) { return '<button type="button" class="lb-cham" aria-label="Soi gần: ' + e(d.ten) + '"><i></i></button>'; }).join('');
    mon.innerHTML = '<b>' + e(x.ten.replace(/ mix charm.*/i, '').replace(/ v(\d+)k\d*f\d*$/i, ' vàng $1K').replace(/(\d) (ly|li|mm|cm)\b/gi, '$1\u00a0$2')) + '</b><span>' + gia(x.gia) + '</span>';
    nut.href = linkSp(x);
    dem.innerHTML = '<b>' + so2(i + 1) + '</b> / ' + so2(L.length);
    danhDau(); dat();
    if (dong) {
      [].forEach.call(dsO.children, function (li, n) { chay(li, [{opacity: 0, transform: 'translateY(22px)'}, {opacity: 1, transform: 'none'}], 900, {delay: n * 95, easing: 'cubic-bezier(.2,.9,.2,1)'}); });
      chay(mon, [{opacity: 0, transform: 'translateY(16px)'}, {opacity: 1, transform: 'none'}], 900, {delay: 380, easing: 'cubic-bezier(.2,.9,.2,1)'});
    }
    [].forEach.call(noiCham.children, function (b, n) { chay(b.firstChild, [{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'none'}], 700, {delay: 450 + n * 90}); });
  }

  /* ---------- ảnh lớn ---------- */
  function anhLon(k) {
    if (k.im) return k.im;
    var im = k.im = new Image(); im.alt = k.x.ten; im.decoding = 'async'; im.draggable = false;
    if (k.tam) { im.referrerPolicy = 'no-referrer'; im.src = k.lon; k.xong = im.decode ? im.decode().catch(function () {}) : Promise.resolve(); return im; } im.sizes = '(max-width:900px) 100vw, 61vw'; im.srcset = G + k.ma + '-800.webp 800w, ' + G + k.ma + '-1600.webp 1600w'; im.src = G + k.ma + '-800.webp';
    k.xong = im.decode ? im.decode().catch(function () {}) : Promise.resolve();
    return im;
  }
  function sang(huong) {
    if (L.length < 2) return;
    var l = ++luot, cu = L[i], sau = (i + huong + L.length) % L.length, k = L[sau];
    anhLon(k);
    /* chữ cũ trượt lên khỏi dòng, chữ mới trồi lên theo (lucianlabs #237 line-mask-reveal: ra .55s, vào .9s, lệch nhau 55–95ms) */
    [].concat([].slice.call(dsO.children), [].slice.call(mon.children)).forEach(function (o, n) {
      chay(o, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-26px)'}], 340, {delay: n * 40, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards'});
    });
    Promise.all([dongKinh(), k.xong, new Promise(function (r) { setTimeout(r, GIAM ? 0 : 420); })]).then(function () {
      if (l !== luot) return;
      i = sau; j = 0;
      var im = k.im; khung.appendChild(im); im.style.transform = ''; veChu(true);
      chay(im, [{clipPath: huong > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', transform: 'scale(1.16)'}, {clipPath: 'inset(0 0 0 0)', transform: 'none'}], 1050, {easing: 'cubic-bezier(.7,0,.15,1)'}).finished.then(function () {
        while (khung.lastChild === im && khung.children.length > 1) khung.removeChild(khung.firstChild);
      }, function () {});
      if (cu.im) chay(cu.im, [{transform: cu.im.style.transform || 'none'}, {transform: 'translateX(' + (-huong * 9) + '%)'}], 1050, {easing: 'cubic-bezier(.7,0,.15,1)', fill: 'none'});
      setTimeout(function () { if (l === luot) moKinh(); }, GIAM ? 0 : 640);
      anhLon(L[(i + huong + L.length) % L.length]);   // tải sẵn chuỗi kế
    });
  }

  function doiAnh(n) {   /* món chưa có ảnh soi cận: bấm góc chụp nào thì ảnh lớn đổi sang góc đó */
    var k = L[i], l = ++luot, im = new Image(); im.alt = k.x.ten; im.draggable = false; im.referrerPolicy = 'no-referrer'; im.src = anh(k.anhs[n], 1600); k.doi = n > 0;
    im.decode().catch(function () {}).then(function () { if (l !== luot) return; k.im = im; khung.appendChild(im); chay(im, [{clipPath: 'inset(0 0 0 100%)', transform: 'scale(1.12)'}, {clipPath: 'inset(0 0 0 0)', transform: 'none'}], 950, {easing: 'cubic-bezier(.7,0,.15,1)'}).finished.then(function () { while (khung.lastChild === im && khung.children.length > 1) khung.removeChild(khung.firstChild); }, function () {}); });
  }

  /* ---------- chạm, rê, vuốt, phím ---------- */
  noiCham.addEventListener('click', function (ev) { var b = ev.target.closest('.lb-cham'); if (b) chon([].indexOf.call(noiCham.children, b)); });
  noiCham.addEventListener('pointerover', function (ev) { var b = ev.pointerType === 'mouse' && ev.target.closest('.lb-cham'); if (b) chon([].indexOf.call(noiCham.children, b)); });
  dsO.addEventListener('click', function (ev) { var li = ev.target.closest('li'); if (li) chon([].indexOf.call(dsO.children, li)); });
  $('.lb-lui', muc).addEventListener('click', function () { sang(-1); });
  $('.lb-toi', muc).addEventListener('click', function () { sang(1); });
  var g = null;
  hopAnh.addEventListener('pointerdown', function (ev) { if (ev.button || L.length < 2 || ev.target.closest('.lb-doi')) return; g = {x: ev.clientX, y: ev.clientY, dx: 0, id: ev.pointerId, keo: false}; });
  hopAnh.addEventListener('pointermove', function (ev) {
    if (!g || ev.pointerId !== g.id) return;
    g.dx = ev.clientX - g.x;
    if (!g.keo && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(ev.clientY - g.y)) { g.keo = true; try { khung.setPointerCapture(g.id); } catch (er) {} }
    if (g.keo && L[i].im) L[i].im.style.transform = 'translateX(' + g.dx * .3 + 'px) scale(1.04)';   // ảnh đi theo ngón tay
  });
  function tha(ev) {
    if (!g || ev.pointerId !== g.id) return;
    var h = g; g = null; if (!h.keo) return;
    var im = L[i].im;
    if (ev.type === 'pointerup' && Math.abs(h.dx) > 46) sang(h.dx < 0 ? 1 : -1);
    else { chay(im, [{transform: im.style.transform}, {transform: 'none'}], 600); im.style.transform = ''; }
  }
  hopAnh.addEventListener('pointerup', tha); hopAnh.addEventListener('pointercancel', tha);

  /* ---------- dựng: chỉ lấy chuỗi còn hàng và charm còn đúng trong thành phần ---------- */
  taiDuLieu.then(function () {
    LOOK.forEach(function (k) {
      var x = ds.filter(function (y) { return String(y.ma) === k.ma; })[0];
      if (!x || (x.tt && x.tt !== 'Còn hàng')) return;
      var tp = (x.tp || []).map(function (s) { return String(s).replace(/\s*\(×\d+\)\s*$/, ''); });
      k.diem = k.diem.filter(function (d) { return !d.tp || tp.indexOf(d.tp) >= 0; });
      k.x = x; if (k.diem.length > 1) L.push(k);
    });
    if (!L.length) return;
    muc.hidden = false; muc.classList.toggle('lb-mot', L.length < 2);
    var gan = new IntersectionObserver(function (es) {   // còn cách khoảng một màn hình mới tải ảnh
      if (!es[0].isIntersecting) return; gan.disconnect();
      khung.appendChild(anhLon(L[i])); veChu(false);
      if (window.ResizeObserver) new ResizeObserver(dat).observe(khung); else addEventListener('resize', dat);
      if (!GIAM) muc.classList.add('lb-cho');
      var vao = new (window.DI && DI.Doi || IntersectionObserver)(function (es) {
        if (!es[0].isIntersecting) return; vao.disconnect();
        L[i].xong.then(function () {
          muc.classList.remove('lb-cho'); var l = luot;
          veChu(true);
          setTimeout(function () { if (l === luot) moKinh(); }, GIAM ? 0 : 950);
          if (L[1]) setTimeout(function () { anhLon(L[1]); }, 1800);
        });
      }, {threshold: .3});
      vao.observe(hopAnh);
    }, {rootMargin: '900px 0px'});
    gan.observe(muc);
    /* món khách đang xem ở đầu trang: có sẵn trong lookbook thì mở đúng chuỗi đó, chưa có thì thêm một trang tạm bằng ảnh thật của món */
    if (window.DI && DI.Doi) {
      DI.lbDat = function (m) {
        var k = L.filter(function (y) { return !y.tam && y.x === m.x; })[0];
        if (L[i] && !L[i].doi && (k ? L[i] === k : L[i].tam && L[i].lon === m.lon)) return;
        L = L.filter(function (y) { return !y.tam; });
        if (!k) { k = {ma: m.x.ma, x: m.x, tam: true, lon: m.lon, diem: [], anhs: [m.id].concat(DI.sach(m.x).filter(function (a) { return a !== m.id; })).slice(0, 4)}; L.unshift(k); }
        i = L.indexOf(k); j = 0; luot++; mo = false; kinh.getAnimations().forEach(function (a) { a.cancel(); }); kinh.classList.remove('mo'); muc.classList.remove('lb-mo');
        if (khung.firstChild) { khung.replaceChildren(anhLon(k)); k.im.style.transform = ''; veChu(false); }
      };
      DI.lbToi = function () { var l = luot; if (!mo && !muc.classList.contains('lb-cho')) setTimeout(function () { if (l === luot && !mo) moKinh(); }, 350); };
      DI.lbCo = function () { return L[i]; };
      if (DI.cur) DI.lbDat(DI.cur);
    }
    /* điện thoại: kính lúp trôi tới góc dưới thì nút lên đầu trang lánh đi, kính qua khỏi thì nút hiện lại */
    new IntersectionObserver(function (es) { document.documentElement.classList.toggle('lb-ne-nut', es[es.length - 1].isIntersecting); }, {rootMargin: '-80% 0px 0px 0px'}).observe(kinh);
  });
})();
