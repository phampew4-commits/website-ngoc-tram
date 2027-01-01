/* Trang Trầm hương nhà làm (tram-huong.html)
   - Sản phẩm từng dòng lấy từ data/tram-dot.json (chung.js tải sẵn vào TD qua taiTramDot)
   - Mỗi quy cách có giá là một món giỏ mã td-<sp.id>-<quyCach.id>, mua được nhiều (GIO.themSl)
   - Nét vàng chạy dọc trang + hình vẽ theo thanh cuộn + các chuyển động trang trí */
(function () {
  var html = document.documentElement;
  var CHUP = /[?&]chup=1/.test(location.search);   // ?chup=1: hiện + vẽ sẵn mọi thứ để chụp ảnh toàn trang
  if (CHUP) html.classList.add('chup');
  var GIAM = CHUP || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tien = function (n) { return (+n).toLocaleString('vi-VN') + 'đ'; };
  function trong(g, s) { return [].slice.call((g || document).querySelectorAll(s)); }

  var IC_TRU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 12h12"/></svg>';
  var IC_CONG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 6v12M6 12h12"/></svg>';
  var IC_TUI = '<svg class="th-tui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>';
  var IC_TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var IC_ZALO = '<svg class="th-ic-zalo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 4c-4.7 0-8.5 3.2-8.5 7.2 0 2.2 1.2 4.2 3 5.5L6 20l3.6-1.8c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.2 8.5-7.3S16.7 4 12 4z"/></svg>';
  var zalo = function () { return linkZalo(); };
  var moiTab = function () { return LIEN_HE.sdt ? ' target="_blank" rel="noopener"' : ''; };

  /* ================= DỰNG THẺ SẢN PHẨM ================= */
  function theSp(l, s, i, lon) {
    var q = (s.quyCach || []).filter(function (x) { return x && x.ten; });
    if (!q.length) q = [{id: 'qc1', ten: 'Một quy cách', gia: null}];
    var dau = q[0], coGia = +dau.gia > 0;
    var chip = q.map(function (x, j) {
      return '<button type="button" data-qc="' + e(x.id) + '" data-gia="' + (+x.gia > 0 ? +x.gia : '') + '"' + (j ? '' : ' class="on"') +
        ' aria-pressed="' + (j ? 'false' : 'true') + '">' + e(x.ten) + '</button>';
    }).join('');
    var anhO = s.anh ? hinh(s.anh, s.ten, 600) : '';
    return '<article class="th-sp' + (lon ? ' lon' : '') + (coGia ? '' : ' chua-gia') + '" id="sp-' + e(s.id) + '" data-sp="' + e(s.id) + '" data-ten="' + e(s.ten) + '" data-hien style="--i:' + (i % 4) + '">' +
      '<figure class="th-sp-anh">' + anhO + (lon ? '<span class="th-noi-bat">Nổi bật</span>' : '') +
      '<span class="th-co">' + IC_TICK + '<span>Trong giỏ</span></span>' + '</figure>' +
      '<div class="th-sp-noi"><div class="th-sp-tt"><h3 class="th-sp-ten">' + e(s.ten) + '</h3>' + (s.mo ? '<p class="th-sp-mo">' + e(s.mo) + '</p>' : '') +
      '<div class="th-qc" role="group" aria-label="Quy cách">' + chip + '</div></div>' +
      '<div class="th-chot"><div class="th-gia"><b class="th-gia-so">' + (coGia ? tien(dau.gia) : '') + '</b><span class="th-cho-gia">Giá đang cập nhật</span></div>' +
      '<div class="th-sl"><button type="button" class="th-bot" aria-label="Bớt một" disabled>' + IC_TRU + '</button><input type="number" inputmode="numeric" min="1" max="99" value="1" aria-label="Số lượng"><button type="button" class="th-them1" aria-label="Thêm một">' + IC_CONG + '</button></div>' +
      '<button type="button" class="nut dac th-them">' + IC_TUI + '<span>Thêm vào giỏ</span></button>' +
      '<a class="nut th-zalo" href="' + zalo() + '"' + moiTab() + '>' + IC_ZALO + '<span>Nhắn Zalo hỏi giá</span></a>' +
      '<p class="th-da" hidden>' + IC_TICK + '<span class="th-da-chu"></span><a href="gio-hang.html">Xem giỏ</a></p></div></div></article>';
  }
  function oTrong(l) {
    return '<div class="th-trong" data-hien><div><b>' + e(l.ten) + ' đang được cập nhật</b><p>Ngọc Trầm đang chụp ảnh và lên giá các sản phẩm dòng này. Nhắn Zalo để hỏi những loại đang có sẵn.</p></div>' +
      '<a class="nut dac th-zalo-dac" href="' + zalo() + '"' + moiTab() + '>' + IC_ZALO + 'Hỏi qua Zalo</a></div>';
  }

  function ganThe(the) {
    var id = the.dataset.sp, ten = the.dataset.ten;
    var o = the.querySelector('.th-sl input'), bot = the.querySelector('.th-bot'), them1 = the.querySelector('.th-them1');
    var dangChon = function () { return the.querySelector('.th-qc button.on'); };
    function datSl(n) { n = Math.max(1, Math.min(99, parseInt(n, 10) || 1)); o.value = n; bot.disabled = n <= 1; them1.disabled = n >= 99; }
    function chon(b) {
      trong(the, '.th-qc button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      var g = b.dataset.gia; the.classList.toggle('chua-gia', !g);
      if (g) the.querySelector('.th-gia-so').textContent = tien(g);
    }
    trong(the, '.th-qc button').forEach(function (b) { b.onclick = function () { chon(b); }; });
    bot.onclick = function () { datSl(+o.value - 1); };
    them1.onclick = function () { datSl(+o.value + 1); };
    o.onchange = function () { datSl(o.value); };
    datSl(1);
    var nut = the.querySelector('.th-them');
    nut.onclick = function () {
      var b = dangChon(); if (!b || !b.dataset.gia) return;
      var k = 'td-' + id + '-' + b.dataset.qc, n = +o.value;
      if (!TD.mon[k]) { baoTin('Sản phẩm này chưa đặt được — nhắn Zalo giúp Ngọc Trầm nhé'); return; }
      GIO.themSl(k, n); datSl(1); capNhatDa();
      bayTram(nut);
      nut.classList.add('xong'); nut.querySelector('span').textContent = 'Đã thêm';
      setTimeout(function () { nut.classList.remove('xong'); nut.querySelector('span').textContent = 'Thêm vào giỏ'; }, 1600);
      baoTin('Đã thêm ' + n + ' × ' + ten + ' (' + b.textContent + ') vào giỏ');
    };
    the.querySelector('.th-zalo').addEventListener('click', function () {
      var b = dangChon(), chu = 'Chào Ngọc Trầm, mình muốn hỏi giá ' + ten + (b ? ' (' + b.textContent + ')' : '');
      try { navigator.clipboard.writeText(chu); baoTin('Đã chép câu hỏi giá — dán vào Zalo nhé'); } catch (er) {}
    });
  }
  function capNhatDa() {   // thẻ nào đang có trong giỏ: viền vàng + dòng "Trong giỏ: …"
    trong(document, '.th-sp').forEach(function (the) {
      var id = the.dataset.sp, ds = [], tong = 0;
      trong(the, '.th-qc button').forEach(function (b) {
        var k = 'td-' + id + '-' + b.dataset.qc;
        if (GIO.co(k)) { var n = GIO.sl(k); tong += n; ds.push(n + ' × ' + b.textContent); }
      });
      var da = the.querySelector('.th-da'); da.hidden = !tong; the.classList.toggle('trong-gio', !!tong);
      if (tong) { da.querySelector('.th-da-chu').textContent = 'Trong giỏ: ' + ds.join(', '); the.querySelector('.th-co span').textContent = 'Trong giỏ · ' + tong; }
    });
  }
  addEventListener('storage', capNhatDa);
  addEventListener('pageshow', capNhatDa);

  var GIOI_HAN = 6;
  taiTramDot.then(function () {
    (TD.loai || []).forEach(function (l, li) {
      var sec = document.getElementById(l.id); if (!sec) return;
      var ds = sec.querySelector('[data-ds]'), kieu = ds.dataset.ds, sp = (l.sp || []).filter(function (s) { return s && s.id && s.ten; });
      if (l.mo) sec.querySelector('[data-mo]').textContent = l.mo;
      if (l.dacDiem && l.dacDiem.length) sec.querySelector('[data-dd]').innerHTML = l.dacDiem.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('');
      var so = ('0' + (li + 1)).slice(-2);
      sec.querySelector('[data-dem]').textContent = sp.length ? sp.length + ' sản phẩm' : 'Đang cập nhật';
      var dd = sec.querySelector('[data-dem-ds]');
      if (dd) dd.textContent = sp.length ? 'Chọn quy cách để xem giá' : 'Đang cập nhật';
      ds.innerHTML = sp.length ? sp.slice(0, GIOI_HAN).map(function (s, i) { return theSp(l, s, i, kieu === 'noi' && !!s.noiBat); }).join('') : oTrong(l);   // 12/12: trang giới thiệu chỉ trưng vài món
      if (sp.length) ds.insertAdjacentHTML('afterend', '<div class="th-xem-het"><a class="nut" href="tram-dot.html?dong=' + e(l.id) + '">' +
        (sp.length > GIOI_HAN ? 'Xem tất cả ' + sp.length + ' sản phẩm ' : 'Xem trong danh mục ') + e(l.ten.toLowerCase()) + ' →</a></div>');
      sec.classList.toggle('it', sp.length < 3);
      trong(ds, '.th-sp').forEach(ganThe);
      theoDoi(sec);
    });
    capNhatDa();
    ganHang(); dungLai();
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) {   // ảnh, phông tải xong còn đẩy trang dài ra → canh lại tới khi đứng yên; khách chạm vào thì thôi
      var dung = false, lan = 0, thoi = function () { dung = true; }, canh2 = function () { if (dung || lan++ > 12) return; t.scrollIntoView({block: 'start', behavior: 'instant'}); setTimeout(canh2, 200); };
      ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (k) { addEventListener(k, thoi, {passive: true, once: true}); }); setTimeout(canh2, 60); } }
  });

  /* ================= HÀNG VUỐT NGANG ================= */
  function ganHang() {
    trong(document, '.th-dong').forEach(function (sec) {
      var hang = sec.querySelector('.th-hang'), lui = sec.querySelector('.th-lui'), toi = sec.querySelector('.th-toi');
      if (!hang || !lui) return;
      function buoc() { var c = hang.querySelector('.th-sp'); return c ? c.offsetWidth + 18 : 300; }
      function canh() { lui.disabled = hang.scrollLeft < 4; toi.disabled = hang.scrollLeft + hang.clientWidth > hang.scrollWidth - 4; }
      lui.onclick = function () { hang.scrollBy({left: -buoc()}); };
      toi.onclick = function () { hang.scrollBy({left: buoc()}); };
      hang.addEventListener('scroll', canh, {passive: true}); canh();
    });
  }

  /* ================= THANH CHỌN DÒNG: SÁNG ĐÚNG DÒNG ĐANG XEM =================
     30/12: anh bảo bỏ hẳn phần vẽ 2D → gỡ sợi chỉ vàng chạy dọc trang và mọi hình nét; giữ lại phần theo dõi dòng đang xem. */
  var wrap = document.getElementById('hanhTrinh'), navK = document.querySelector('.th-dieu .khung'), navA = trong(document, '.th-dieu a'), dong = [], hen2, raf = 0, dangOn = -1;
  function dung() { dong = trong(document, '.th-dong[data-loai]').map(function (s) { var r = s.getBoundingClientRect(); return {top: r.top + scrollY, bot: r.bottom + scrollY}; }); ve(); }
  function ve() {
    raf = 0;
    var mt = scrollY + innerHeight * .4, on = -1;
    dong.forEach(function (s, i) { if (mt >= s.top && mt < s.bot) on = i; });
    if (on === dangOn) return;
    dangOn = on;
    navA.forEach(function (a, i) { a.classList.toggle('on', i === on); });
    if (on >= 0 && navK.scrollWidth > navK.clientWidth) { var a = navA[on]; navK.scrollTo({left: a.offsetLeft - (navK.clientWidth - a.offsetWidth) / 2, behavior: GIAM ? 'auto' : 'smooth'}); }
  }
  function dungLai() { clearTimeout(hen2); hen2 = setTimeout(dung, 160); }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(ve); }, {passive: true});
  if ('ResizeObserver' in window) new ResizeObserver(dungLai).observe(wrap);
  addEventListener('load', dungLai); dung();

  /* ================= CHUYỂN ĐỘNG THÊM ================= */
  function bayTram(nut) {   // dùng hàm bay vào giỏ chung của chung.js (ảnh thật nếu có, không thì chấm vàng)
    var the = nut.closest('.th-sp'), img = the && the.querySelector('.th-sp-anh img');
    if (typeof window.bayVaoGio === 'function') window.bayVaoGio(nut, img || null);
  }

  /* ================= NHỊP THỞ Ở PHẦN TRẦM THIỀN (lucian #193) =================
     Bấm vòng tròn: hít vào 4s (nở) – giữ 2s – thở ra 4s (co), hiện số giây còn lại; bấm lần nữa / cuộn đi chỗ khác thì dừng.
     Giảm chuyển động: vòng không co giãn (CSS), chữ + số giây vẫn chạy. */
  var tho = document.querySelector('.th-tho');
  if (tho) (function () {
    var vong = tho.querySelector('.th-tho-vong'), chu = tho.querySelector('.th-tho-tt b'), so = tho.querySelector('.th-tho-tt i'), doc = tho.querySelector('.th-tho-doc');
    var PHA = [['Hít vào', 4000], ['Giữ', 2000], ['Thở ra', 4000]], bat = false, t0 = 0, rafT = 0, phaCu = -1, soCu = '';
    var em = function (x) { return (1 - Math.cos(Math.PI * x)) / 2; };
    function lap(now) {
      if (!bat) return;
      var t = (now - t0) % 10000, i = t < 4000 ? 0 : t < 6000 ? 1 : 2, k = (t - (i ? (i === 1 ? 4000 : 6000) : 0)) / PHA[i][1];
      tho.style.setProperty('--tho', (i === 0 ? em(k) : i === 1 ? 1 : 1 - em(k)).toFixed(4));
      tho.style.setProperty('--pha', k.toFixed(4));
      if (i !== phaCu) { phaCu = i; tho.dataset.pha = i; chu.textContent = doc.textContent = PHA[i][0]; }
      var g = String(Math.max(1, Math.ceil((1 - k) * PHA[i][1] / 1000)));
      if (g !== soCu) { soCu = g; so.textContent = g; }
      rafT = requestAnimationFrame(lap);
    }
    function batDau() { bat = true; t0 = performance.now(); phaCu = -1; soCu = ''; tho.classList.add('dang'); vong.setAttribute('aria-pressed', 'true'); rafT = requestAnimationFrame(lap); }
    function thoi(im) {
      if (!bat) return;
      bat = false; cancelAnimationFrame(rafT); tho.classList.remove('dang'); delete tho.dataset.pha;
      tho.style.setProperty('--tho', 0); tho.style.setProperty('--pha', 0);
      vong.setAttribute('aria-pressed', 'false'); chu.textContent = 'Bấm để bắt đầu'; so.textContent = ''; if (!im) doc.textContent = 'Đã dừng';
    }
    vong.addEventListener('click', function () { if (bat) thoi(); else batDau(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) thoi(true); }).observe(tho);
  })();

  if (GIAM) return;
  html.classList.add('dong');
  var R = Math.random;

  /* đầu trang nghiêng theo chuột */
  var hero = document.querySelector('.th-hero');
  if (hero && matchMedia('(hover:hover)').matches) {
    hero.addEventListener('mousemove', function (ev) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      hero.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    hero.addEventListener('mouseleave', function () { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
  }

  /* ---------- chuẩn bị cho các hiệu ứng theo thanh cuộn (một vòng rAF chung: đọc hết vị trí trước, ghi sau) ---------- */
  var bq = document.querySelector('.th-trich blockquote'), tus = [];
  if (bq) {   // câu trích: tách từng chữ (lucian #388)
    (function tach(nut) {
      [].slice.call(nut.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'tu'; s.textContent = w; f.appendChild(s); tus.push({el: s, q: -1});
          });
          nut.replaceChild(f, c);
        } else if (c.nodeType === 1) tach(c);
      });
    })(bq);
  }
  /* số chương 01–04 lăn như dải số (lucian #390): hàng chục đứng yên, hàng đơn vị là dải 0…n lăn từ n-1 tới n */
  var soLon = trong(document, '.th-so-lon').map(function (el) {
    var t = el.textContent.trim(), n = parseInt(t.slice(-1), 10) || 0, dai = '';
    for (var i = 0; i <= n; i++) dai += '<i>' + i + '</i>';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = e(t.slice(0, -1)) + '<span class="th-so-cuon"><span class="th-so-dai">' + dai + '</span></span>';
    return {el: el, goc: el.parentNode, n: n, v: -1};
  });
  /* khung vòm hé mở từ khe giữa (lucian #282) */
  var vom = trong(document, '.th-gt-anh').map(function (el) { return {el: el, v: -1}; });
  /* nền tối hoà vào phần sáng kề bên (lucian #329) */
  var hoa = trong(document, '.th-ket').map(function (el) { return {el: el, v: -1, ra: false}; });
  /* bước nhà làm: đường thời gian sáng dần (lucian #370) */
  var olB = document.querySelector('.th-buoc'), liB = olB ? trong(olB, 'li') : [], mocB = [], docB = false, sangB = -1;
  var mqDoc = matchMedia('(max-width:760px)');
  function doMoc() {
    if (!olB) return;
    docB = mqDoc.matches;
    var W = olB.clientWidth, H = olB.clientHeight;
    mocB = liB.map(function (li) { return docB ? (li.offsetTop + 30) / Math.max(1, H) : (li.offsetLeft + 26) / Math.max(1, W); });
  }
  /* thẻ "Dùng an toàn" xếp chồng (lucian #223) — chỉ khi CSS đã cho thẻ dính (máy tính) */
  var the1 = document.querySelector('.th-dung-o'), the2 = the1 && document.querySelector('.th-dung-o + .th-dung-o'), luiCu = -1;
  function doThe() {
    if (!the2) return;
    the2.style.removeProperty('--cao');
    if (getComputedStyle(the1).position === 'sticky') the2.style.setProperty('--cao', the1.offsetHeight + 'px');
  }

  var cho = 0, kep = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var em = function (x) { return x * x * (3 - 2 * x); };
  /* 21/12 (anh báo trang lag): trước đây --lech ghi lên cả <section> mỗi khung hình → trình duyệt tính lại kiểu cho toàn bộ phần tử trong mục
     chỉ để dịch 2 dòng chữ. Nay ghi thẳng vào đúng các phần tử dùng nó (số lớn + nhãn nhỏ), làm tròn 0,004 để bớt lần ghi. */
  var dongLech = trong(document, '.th-dong').map(function (s) { return {s: s, els: trong(s, '.th-so-lon,.th-gt-chu .nho'), v: null}; });
  function khung() {
    cho = 0;
    var vh = innerHeight, ghi = [];
    /* đọc */
    var ra = Math.min(1, scrollY / vh);
    var lechs = dongLech.map(function (o) {
      if (!o.els.length) return null;
      var r = o.s.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) return null;
      return Math.round(Math.max(-1.2, Math.min(1.2, (r.top + Math.min(r.height, vh) / 2 - vh / 2) / vh)) * 250) / 250;
    });
    var pBq = 0;
    if (bq) { var b = bq.getBoundingClientRect(); pBq = kep((vh * .92 - b.top) / (vh * .4)); }
    soLon.forEach(function (o) { var r = o.goc.getBoundingClientRect(); o.p = (r.bottom < -200 || r.top > vh + 200) ? null : kep((vh * .92 - r.top) / (vh * .42)); });
    vom.forEach(function (o) { var r = o.el.getBoundingClientRect(); o.p = (r.bottom < -100 || r.top > vh + 100) ? null : kep((vh * .96 - r.top) / (vh * .56)); });
    hoa.forEach(function (o) {
      var r = o.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) { o.p = null; return; }
      var vao = kep((vh - r.top) / (vh * .36)), roi = kep(r.bottom / (vh * .3));
      o.raMoi = roi < vao; o.p = .55 + .45 * em(Math.min(vao, roi));
    });
    var pB = -1;
    if (olB) {
      var rb = olB.getBoundingClientRect();
      if (rb.bottom > -100 && rb.top < vh + 100) pB = docB ? kep((vh * .62 - rb.top) / Math.max(60, rb.height - vh * .28)) : kep((vh * .86 - rb.top) / Math.max(40, Math.min(vh * .42, rb.height - vh * .1)));   /* 14/12: sáng hết khi đáy hàng thẻ chạm ~96% màn (máy tính) / 90% (điện thoại) — trước phải cuộn quá mới sáng đủ */
    }
    var lui = -1;
    if (the2 && the2.style.getPropertyValue('--cao')) {
      var r2 = the2.getBoundingClientRect(), h1 = the1.offsetHeight, dinh = parseFloat(getComputedStyle(the2).top) || 0;
      lui = kep(1 - (r2.top - dinh) / Math.max(1, h1));
    }
    /* ghi */
    if (hero && ra !== khung._ra) { khung._ra = ra; hero.style.setProperty('--ra', ra.toFixed(3)); }
    dongLech.forEach(function (o, i) { var v = lechs[i]; if (v === null || v === o.v) return; o.v = v; for (var k = 0; k < o.els.length; k++) o.els[k].style.setProperty('--lech', v); });
    if (tus.length) {
      var N = tus.length;
      tus.forEach(function (t, i) {
        var q = kep((pBq * (N + 2.2) - i) / 2.2); q = Math.round(q * 50) / 50;
        if (q !== t.q) { t.q = q; t.el.style.setProperty('--q', q); }
      });
    }
    soLon.forEach(function (o) {
      if (o.p === null) return;
      var v = Math.round((Math.max(0, o.n - 1) + (o.n ? em(o.p) : 0)) * 1000) / 1000;
      if (v !== o.v) { o.v = v; o.el.style.setProperty('--cuon', v); }
    });
    vom.forEach(function (o) {
      if (o.p === null) return;
      var v = Math.round(em(o.p) * 500) / 500;
      if (v !== o.v) { o.v = v; o.el.style.setProperty('--mo', v); }
    });
    hoa.forEach(function (o) {
      if (o.p === null) return;
      var v = Math.round(o.p * 500) / 500;
      if (v !== o.v) { o.v = v; o.el.style.setProperty('--hoa', v); }
      if (o.raMoi !== o.ra) { o.ra = o.raMoi; o.el.classList.toggle('ra', o.ra); }
    });
    if (pB >= 0 && Math.abs(pB - sangB) > .001) {
      sangB = pB; olB.style.setProperty('--sang', pB.toFixed(3));
      liB.forEach(function (li, i) { li.classList.toggle('sang', pB >= mocB[i] - .005); });
    }
    if (lui >= 0 && Math.abs(lui - luiCu) > .002) { luiCu = lui; the1.style.setProperty('--lui', lui.toFixed(3)); }
  }
  function doLai() { doMoc(); doThe(); khung(); }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(khung); }, {passive: true});
  addEventListener('resize', function () { clearTimeout(khung._h); khung._h = setTimeout(doLai, 120); });
  if (document.fonts) document.fonts.ready.then(doLai);
  addEventListener('load', doLai);
  doLai();

  /* thanh 4 dòng: nền tròn trượt theo mục đang xem */
  if (navK) {
    var nen = document.createElement('span'); nen.className = 'th-dieu-nen'; navK.insertBefore(nen, navK.firstChild);
    var dat = function () {
      var a = navK.querySelector('a.on');
      if (!a) { nen.style.opacity = 0; return; }
      nen.style.opacity = 1; nen.style.width = a.offsetWidth + 'px'; nen.style.height = a.offsetHeight + 'px';
      nen.style.top = a.offsetTop + 'px'; nen.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    };
    new MutationObserver(dat).observe(navK, {subtree: true, attributes: true, attributeFilter: ['class']});
    addEventListener('resize', dat);
  }
})();
