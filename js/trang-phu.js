/* =========================================================
   TRANG PHỤ: chọn size · chính sách · cẩm nang · liên hệ · về Ngọc Trầm
   Chữ chính sách, chăm sóc, liên hệ lấy từ cài đặt web (app › Quản trị web) — sửa ở app là các trang này đổi theo.
   ========================================================= */
var TRANG = document.body.dataset.trang;
var MUI_DI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function soVn(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
function theMeo(ds, so) {   // lưới thẻ mẹo: [{tieu, noi}]
  return (ds || []).map(function (x, i) {
    return '<div class="meo" data-hien style="--i:' + (i % 3) + '">' + (so ? '<span class="so">' + ('0' + (i + 1)).slice(-2) + '</span>' : '') +
      '<b>' + e(x.tieu) + '</b><p>' + e(x.noi) + '</p></div>';
  }).join('');
}

/* ---------- hiệu ứng chuyển động (ý từ thư viện lucianlabs) — CSS ở css/trang-phu-hu.css ---------- */
var IT = matchMedia('(prefers-reduced-motion: reduce)').matches;        // người dùng muốn ít chuyển động
var CHUOT = matchMedia('(hover: hover) and (pointer: fine)').matches;   // có chuột (máy tính)
function soZ() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1; }
function kep(x, a, b) { return Math.max(a, Math.min(b, x)); }
function khiThay(ds, fn, nguong) {   // gọi fn(el) một lần khi el cuộn vào màn hình
  ds = ds.filter(Boolean); if (!ds.length) return;
  if (!('IntersectionObserver' in window)) { ds.forEach(fn); return; }
  var o = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { o.unobserve(x.target); fn(x.target); } });
  }, {threshold: nguong || .5, rootMargin: '0px 0px -8% 0px'});
  ds.forEach(function (x) { o.observe(x); });
}
var SVG_MUI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* #392 nét bút vẽ tay: gạch chân / khoanh tròn — mỗi nét vẽ hai lần hơi run tay */
var NET_VE = {
  gach: ['0 0 200 12', ['M3 7.5C46 4 112 9.5 197 5', 'M10 10C70 7.5 140 11.2 192 8.4']],
  khoanh: ['0 0 200 60', ['M118 5C62 1 8 12 6 31c-2 19 52 27 104 25 52-2 88-12 86-29C194 9 150 2 84 8', 'M34 11C16 19 13 36 31 45']]
};
function veTay(el, kieu, tre) {
  if (!el) return; var n = NET_VE[kieu];
  el.classList.add('ve-tay', kieu);
  el.insertAdjacentHTML('beforeend', '<svg viewBox="' + n[0] + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    n[1].map(function (d) { return '<path pathLength="1" d="' + d + '"/>'; }).join('') + '</svg>');
  khiThay([el], function () { setTimeout(function () { el.classList.add('ve'); }, tre || 0); }, .9);
}
/* #281 bút dạ quang quét lần lượt từng ý chính — câu dài quét lâu hơn, xuống dòng thì quét hết dòng trên rồi sang dòng dưới */
function quetDaQuang(hop, spans) {
  if (!hop || !spans.length) return;
  khiThay([hop], function () {
    var d = .15;
    spans.forEach(function (s) {
      var t = Math.min(1.3, .3 + s.textContent.length * .02);
      s.style.setProperty('--t', t + 's'); s.style.setProperty('--d', d + 's'); s.classList.add('ve'); d += t * .85;
    });
  }, .35);
}
function boDaQuang(el, re) {   // bọc đoạn chữ khớp re trong el bằng <span class="dq">
  var t = el.textContent, m = re.exec(t); if (!m) return null;
  el.innerHTML = e(t.slice(0, m.index)) + '<span class="dq">' + e(m[0]) + '</span>' + e(t.slice(m.index + m[0].length));
  return el.querySelector('.dq');
}

/* ---------- mục lục trong trang: bấm thì cuộn mượt, cuộn tới đâu sáng mục đó ----------
   21/12 theo lucian #242 category-chip-scrollspy (điện thoại: thanh pill tự lướt cho mục đang đọc vào giữa, nền pill trượt sang)
   + #275 (máy tính: vạch dọc trượt theo mục). Dò gộp theo khung hình; bấm pill thì khoá dò trong lúc trang đang cuộn tới. */
function canhMucLuc(sel) {
  var hop = $(sel), lk = $$(sel + ' a[href^="#"]'); if (!hop || !lk.length) return;
  var muc = lk.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var GIAM_ = matchMedia('(prefers-reduced-motion: reduce)').matches, k = -1, hen = 0, khoa = 0;
  var nen = null;   /* nền trượt chỉ cho mục lục trang chính sách (.cs-muc); .tp-muc-luc giữ kiểu cũ */
  if (hop.classList.contains('cs-muc')) { nen = document.createElement('i'); nen.className = 'cs-muc-nen'; nen.setAttribute('aria-hidden', 'true'); hop.appendChild(nen); hop.classList.add('co-nen'); }
  function dat(i, ngay) {
    if (i === k && !ngay) return; k = i;
    lk.forEach(function (a, j) { a.classList.toggle('on', j === i); if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var a = lk[i], ngang = hop.scrollWidth > hop.clientWidth + 2;   /* điện thoại: thanh cuộn ngang */
    if (!nen) {   // 29/12: thanh mục lục kiểu cũ (chọn size, cẩm nang) cũng trượt tới mục đang đọc
      if (ngang) hop.scrollTo({left: a.offsetLeft - (hop.clientWidth - a.offsetWidth) / 2, behavior: GIAM_ || ngay ? 'auto' : 'smooth'});
      return;
    }
    if (ngay) nen.style.transition = 'none';
    nen.style.transform = 'translate3d(' + a.offsetLeft + 'px,' + a.offsetTop + 'px,0)';
    nen.style.width = ngang || matchMedia('(max-width:860px)').matches ? a.offsetWidth + 'px' : '';
    nen.style.height = a.offsetHeight + 'px';
    if (ngay) { void nen.offsetWidth; nen.style.transition = ''; }
    if (ngang) {
      var x = Math.max(0, Math.min(hop.scrollWidth - hop.clientWidth, a.offsetLeft - (hop.clientWidth - a.offsetWidth) / 2));
      hop.scrollTo({left: x, behavior: GIAM_ || ngay ? 'auto' : 'smooth'});
    }
  }
  function xem() {
    hen = 0; if (Date.now() < khoa) return;
    var i = 0;
    muc.forEach(function (m, j) { if (m && m.getBoundingClientRect().top < innerHeight * .35) i = j; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = lk.length - 1;   /* chạm đáy trang: mục cuối */
    dat(i);
  }
  lk.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      if (!muc[i]) return; ev.preventDefault();
      khoa = Date.now() + (GIAM_ ? 0 : 900); dat(i);
      cuonToi(muc[i]); history.replaceState(null, '', a.getAttribute('href'));
    });
  });
  addEventListener('scroll', function () { if (!hen) hen = requestAnimationFrame(xem); }, {passive: true});
  addEventListener('resize', function () { dat(Math.max(0, k), true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dat(Math.max(0, k), true); });
  xem(); dat(Math.max(0, k), true);
  if (location.hash) { var m = document.getElementById(location.hash.slice(1)); if (m) setTimeout(function () { cuonToi(m); }, 350); }
}

/* ---------- #469 sổ tay lật trang: mẹo giữ ngọc in trong một cuốn sổ hai trang (máy tính).
   Bấm / kéo mép trang phải để lật tới, trang trái để lật lui; giấy cong có bóng và đổ bóng xuống trang dưới.
   Điện thoại hoặc khi bật giảm chuyển động: vẫn là lưới thẻ đọc bình thường. Mọi trang luôn nằm trong DOM theo đúng thứ tự
   nên trình đọc màn hình đọc đủ cả 7 mẹo, không phụ thuộc đang lật tới đâu. ---------- */
function soTay(hop, ds) {
  if (!hop) return; hop.innerHTML = ''; if (!ds.length) return;
  var mat = ds.map(function (x, i) {
    return '<span class="so">' + ('0' + (i + 1)).slice(-2) + '</span><b>' + e(x.tieu) + '</b><p>' + e(x.noi) + '</p><i class="st-tr" aria-hidden="true">' + (i + 1) + '</i>';
  });
  var n = Math.ceil(mat.length / 2), tong = mat.length, la = '';
  for (var k = 0; k < n; k++) la += '<div class="st-to"><div class="st-mat truoc">' + mat[2 * k] + '<i class="st-bong"></i></div>' +
    (mat[2 * k + 1] ? '<div class="st-mat sau">' + mat[2 * k + 1] + '<i class="st-bong"></i></div>'
                    : '<div class="st-mat sau trong" aria-hidden="true"><img src="img/hoa.png" alt=""><i class="st-bong"></i></div>') + '</div>';
  hop.innerHTML = '<div class="so-tay" data-hien role="group" aria-label="Sổ tay giữ ngọc">' +
    '<div class="st-sach">' +
      '<div class="st-bia" aria-hidden="true"><small>Sổ tay Ngọc Trầm</small><b>Giữ ngọc<br><em>luôn đẹp</em></b><span>Bấm vào trang bên phải<br>hoặc kéo mép giấy để lật</span></div>' +
      '<div class="st-cuoi"><small>Hết sổ tay</small><b>Còn điều gì<br><em>chưa rõ?</em></b><a href="' + linkZalo() + '" target="_blank" rel="noopener">Nhắn Zalo cho cửa hàng</a></div>' +
      la + '<i class="st-bc p"></i><i class="st-bc t"></i>' +
    '</div>' +
    '<div class="st-dieu"><button type="button" class="st-lui" aria-label="Lật về trang trước">' + SVG_MUI + '</button>' +
    '<span class="st-dem" aria-live="polite"></span><button type="button" class="st-toi" aria-label="Lật sang trang sau">' + SVG_MUI + '</button></div></div>';
  var st = hop.firstChild, sach = st.firstChild, to = [].slice.call(sach.querySelectorAll('.st-to')),
      lui = st.querySelector('.st-lui'), toi = st.querySelector('.st-toi'), dem = st.querySelector('.st-dem'),
      bcP = sach.querySelector('.st-bc.p'), bcT = sach.querySelector('.st-bc.t'), lat = 0, thu = 0, keo = null;
  var mq = matchMedia('(min-width: 900px)');
  function bat() { st.classList.toggle('lat-duoc', mq.matches && !IT); }
  bat(); if (mq.addEventListener) mq.addEventListener('change', bat); else mq.addListener(bat);
  function sapXep() {
    to.forEach(function (l, k) {
      l.style.zIndex = l._bay ? n + 5 + l._bay : (k < lat ? k + 1 : n - k + 1);
      l.classList.toggle('lat', k < lat);
      l.classList.toggle('tren-phai', k === lat && !l._bay); l.classList.toggle('tren-trai', k === lat - 1 && !l._bay);
    });
    lui.disabled = lat === 0; toi.disabled = lat === n;
    var so = [2 * lat, 2 * lat + 1].filter(function (x) { return x >= 1 && x <= tong; });
    dem.textContent = so.length ? 'Trang ' + so.join(' – ') + ' / ' + tong : 'Hết sổ tay';
  }
  function bay(k, tien) {   // lá k đang bay: nằm trên cùng cho tới khi đáp xuống
    var l = to[k]; l._bay = ++thu; l.classList.remove('dang-lat'); void l.offsetWidth; l.classList.add('dang-lat');
    var bc = tien ? bcP : bcT; bc.classList.add('on'); setTimeout(function () { bc.classList.remove('on'); }, 480);
    sapXep();
    clearTimeout(l._hen); l._hen = setTimeout(function () { l._bay = 0; l.classList.remove('dang-lat'); sapXep(); }, 980);
  }
  function lat1(huong) {
    var k = huong > 0 ? lat : lat - 1; if (k < 0 || k >= n) return;
    lat += huong; bay(k, huong > 0);
  }
  lui.addEventListener('click', function () { lat1(-1); });
  toi.addEventListener('click', function () { lat1(1); });
  st.addEventListener('keydown', function (ev) {
    if (!st.classList.contains('lat-duoc')) return;
    if (ev.key === 'ArrowRight') { lat1(1); ev.preventDefault(); } else if (ev.key === 'ArrowLeft') { lat1(-1); ev.preventDefault(); }
  });
  sach.addEventListener('pointerdown', function (ev) {
    if (!st.classList.contains('lat-duoc') || ev.button > 0 || ev.target.closest('a')) return;
    var r = sach.getBoundingClientRect(), phai = ev.clientX > r.left + r.width / 2, k = phai ? lat : lat - 1;
    if (k < 0 || k >= n) return;
    keo = {k: k, phai: phai, x0: ev.clientX, w: r.width / 2, g: phai ? 0 : -180, di: false, id: ev.pointerId};
  });
  sach.addEventListener('pointermove', function (ev) {
    if (!keo || ev.pointerId !== keo.id) return;
    var dx = ev.clientX - keo.x0, l = to[keo.k];
    if (!keo.di) {
      if (Math.abs(dx) < 6) return;
      keo.di = true; try { sach.setPointerCapture(ev.pointerId); } catch (er) {}
      l.classList.add('keo'); l._bay = ++thu; sapXep();
    }
    var t = kep((keo.phai ? -dx : dx) / (keo.w * 1.15), 0, 1);
    keo.g = keo.phai ? -180 * t : -180 + 180 * t;
    l.style.setProperty('--g', keo.g.toFixed(1) + 'deg');
    [].forEach.call(l.querySelectorAll('.st-bong'), function (b) { b.style.opacity = (Math.sin(t * Math.PI) * .9).toFixed(3); });
    (keo.phai ? bcP : bcT).classList.toggle('on', t > .05 && t < .7);
  });
  function tha() {
    if (!keo) return; var c = keo, l = to[c.k]; keo = null;
    if (!c.di) { lat1(c.phai ? 1 : -1); return; }   // chỉ bấm, không kéo: lật luôn
    [].forEach.call(l.querySelectorAll('.st-bong'), function (b) { b.style.opacity = ''; });
    bcP.classList.remove('on'); bcT.classList.remove('on');
    l.classList.remove('keo'); l.style.removeProperty('--g');   // giấy tự đáp về phía gần hơn
    if (c.phai && c.g < -90) lat++; else if (!c.phai && c.g > -90) lat--;
    sapXep(); clearTimeout(l._hen); l._hen = setTimeout(function () { l._bay = 0; sapXep(); }, 980);
  }
  sach.addEventListener('pointerup', tha); sach.addEventListener('pointercancel', tha);
  sapXep();
}

/* ================= CHỌN SIZE ================= */
if (TRANG === 'chon-size') (function () {
  var CO_HAT = [6, 8, 10, 12];   // ly ≈ mm
  var soHatVong = function (tay, ly) { return Math.round((tay + .2 + .2 * ly) * 10 / ly); };   // cùng công thức với trang Tự thiết kế (soHat)   // 29/12: bỏ mức tối thiểu 16 (hạt 12 ly tay 13–17 cm đều ra 16, sai)
  function tinh() {
    var t = +$('#szTay').value;
    $('#szGt').textContent = soVn(t) + ' cm';
    $('#szKq').innerHTML = '<li><span>Chu vi chuỗi khi xâu</span><b>≈ ' + soVn(t + 1.5) + ' cm</b></li>' +
      CO_HAT.map(function (ly) { return '<li><span>Hạt ' + ly + ' ly</span><b>≈ ' + soHatVong(t, ly) + ' hạt</b></li>'; }).join('');
    $('#szTk').href = 'thiet-ke.html?t=' + t;
    $('#szTay').style.setProperty('--p', ((t - 12) / 8 * 100) + '%');
    $$('#szBang tbody tr').forEach(function (r) { r.classList.toggle('on', +r.dataset.t === Math.round(t)); });
  }
  $('#szBang').innerHTML = '<thead><tr><th>Cỡ tay</th><th>Chu vi<span class="dt-an"> chuỗi</span></th>' + CO_HAT.map(function (l) { return '<th><span class="dt-an">Hạt </span>' + l + ' ly</th>'; }).join('') + '</tr></thead><tbody>' +
    [13, 14, 15, 16, 17, 18, 19].map(function (t) {
      return '<tr data-t="' + t + '"><td>' + t + ' cm</td><td>' + soVn(t + 1.5) + ' cm</td>' + CO_HAT.map(function (l) { return '<td>' + soHatVong(t, l) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody>';
  $('#szTay').addEventListener('input', tinh); tinh();

  /* nhẫn: size Việt Nam, chu vi (mm) = size + 40 */
  var kieu = 'cv';
  $('#szBangNhan').innerHTML = '<thead><tr><th>Size</th><th>Chu vi ngón (mm)</th><th>Đường kính nhẫn (mm)</th></tr></thead><tbody>' +
    Array.apply(null, Array(15)).map(function (_, i) {
      var s = i + 6, cv = s + 40;
      return '<tr data-s="' + s + '"><td>' + s + '</td><td>' + cv + '</td><td>' + soVn(cv / Math.PI) + '</td></tr>';
    }).join('') + '</tbody>';
  function doiNhan() {
    var v = parseFloat(String($('#szMm').value).replace(',', '.')), ra = $('#szRa');
    $$('#szBangNhan tbody tr').forEach(function (r) { r.classList.remove('on'); });
    if (!v) { ra.innerHTML = '<small>Size nhẫn của bạn</small><b>—</b><span>Nhập số đo để xem</span>'; return; }
    var cv = kieu === 'cv' ? v : v * Math.PI, s = Math.ceil(cv - 40 - 0.25);
    if (s < 6 || s > 20) { ra.innerHTML = '<small>Size nhẫn của bạn</small><b>?</b><span>Số đo nằm ngoài bảng (size 6 – 20). Bạn nhắn cửa hàng để được tư vấn.</span>'; return; }
    ra.innerHTML = '<small>Size nhẫn của bạn</small><b>' + s + '</b><span>Chu vi ' + soVn(s + 40) + ' mm · đường kính ' + soVn((s + 40) / Math.PI) + ' mm</span>';
    var r = $('#szBangNhan tr[data-s="' + s + '"]'); if (r) r.classList.add('on');
  }
  $$('.sz-kieu button').forEach(function (b) {
    b.onclick = function () {
      kieu = b.dataset.kieu;
      $$('.sz-kieu button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('#szNhanNhan').textContent = kieu === 'cv' ? 'Chu vi ngón tay (mm)' : 'Đường kính trong của nhẫn (mm)';
      $('#szMm').placeholder = kieu === 'cv' ? 'Ví dụ 52' : 'Ví dụ 16,5';
      doiNhan();
    };
  });
  $('#szMm').addEventListener('input', doiNhan);
  canhMucLuc('.tp-muc-luc');

  /* #464 thước dây kéo ngang đo cỡ tay — kim giữa đứng yên, kéo / hất thước; nối thẳng vào ô #szTay (vẫn dùng phím mũi tên được)
     #017 bóng số phía trên nghiêng theo tốc độ kéo rồi bật về thẳng */
  (function () {
    var inp = $('#szTay'), hop = $('#szTinh'), bong = $('#szGt'); if (!inp || !hop) return;
    var MIN = +inp.min, MAX = +inp.max, BUOC = +inp.step || .5, DAU = MIN - 4, CUOI = MAX + 4;
    hop.classList.add('co-thuoc'); inp.classList.add('an-di');
    var th = document.createElement('div'); th.className = 'thuoc'; th.setAttribute('aria-hidden', 'true');
    th.innerHTML = '<div class="bang"></div><i class="kim"></i>';
    inp.parentNode.insertBefore(th, inp.nextSibling);
    th.insertAdjacentHTML('afterend', '<small class="thuoc-goi" aria-hidden="true">Kéo thước sang trái, phải để chọn cỡ tay</small>');
    var bang = th.firstChild, PX = 58;
    function veThuoc() {
      var z = soZ(); PX = 58 * z;
      var w = (CUOI - DAU) * PX, h = 60 * z, s = '';
      for (var i = 0; i <= (CUOI - DAU) * 10; i++) {
        var x = (i * PX / 10).toFixed(1), cm = i % 10 === 0, nua = i % 5 === 0;
        s += '<line x1="' + x + '" x2="' + x + '" y1="0" y2="' + ((cm ? 26 : nua ? 17 : 9) * z).toFixed(1) + '" stroke="' + (cm ? '#1d3a46' : 'rgba(29,58,70,.5)') + '" stroke-width="' + (cm ? 1.4 : 1) + '"/>';
        if (cm) s += '<text x="' + x + '" y="' + (46 * z).toFixed(1) + '" text-anchor="middle" font-size="' + (14 * z).toFixed(1) + '" font-family="Lora,Georgia,serif" fill="' + (DAU + i / 10 >= MIN && DAU + i / 10 <= MAX ? '#1d3a46' : 'rgba(29,58,70,.35)') + '">' + (DAU + i / 10) + '</text>';
      }
      bang.style.width = w + 'px';
      bang.innerHTML = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>';
    }
    var v = +inp.value, van = 0, dich = null, keo = null, raf = 0, last = 0, goc = 0, gocV = 0, tuThuoc = false;
    var lam = function (x) { return Math.round(x / BUOC) * BUOC; };
    function datViTri() { bang.style.transform = 'translate3d(' + (th.clientWidth / 2 - (v - DAU) * PX).toFixed(1) + 'px,0,0)'; }
    function datGiaTri() {
      var r = kep(lam(v), MIN, MAX);
      if (+inp.value !== r) { inp.value = r; tuThuoc = true; inp.dispatchEvent(new Event('input', {bubbles: true})); tuThuoc = false; }
    }
    function khung(now) {
      raf = 0;
      var dt = Math.min(.033, Math.max(.001, (now - last) / 1000)); last = now;
      if (!keo) {
        if (IT) { if (dich != null) v = dich; van = 0; }
        else if (dich == null) {                                   // trôi theo quán tính sau khi hất
          v += van * dt; van *= Math.pow(.03, dt);
          if (v < MIN || v > MAX) { v = kep(v, MIN - .4, MAX + .4); dich = kep(lam(v), MIN, MAX); }
          else if (Math.abs(van) < 1.5) dich = kep(lam(v + van * .12), MIN, MAX);
        } else {                                                   // lò xo hút về vạch gần nhất
          van += ((dich - v) * 160 - van * 19) * dt; v += van * dt;
          if (Math.abs(dich - v) < .002 && Math.abs(van) < .02) { v = dich; van = 0; }
        }
      }
      var nghieng = IT ? 0 : kep(van * 2.2, -13, 13);   // kéo thước sang trái thì bóng ngả sang phải (ngược hướng kéo)
      gocV += ((nghieng - goc) * 240 - gocV * 15) * dt; goc += gocV * dt;
      if (IT) { goc = 0; gocV = 0; }
      bong.style.transform = Math.abs(goc) > .01 ? 'rotate(' + goc.toFixed(2) + 'deg)' : '';
      datViTri(); datGiaTri();
      if (keo || Math.abs(van) > .02 || Math.abs(goc) > .03 || Math.abs(gocV) > .05 || (dich != null && v !== dich)) raf = requestAnimationFrame(khung);
    }
    function chay() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(khung); } }
    th.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0) return;
      keo = {x0: ev.clientX, v0: v, lx: ev.clientX, lt: performance.now(), di: false, id: ev.pointerId};
      van = 0; dich = null; chay();
    });
    th.addEventListener('pointermove', function (ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var dx = ev.clientX - keo.x0;
      if (!keo.di) { if (Math.abs(dx) < 4) return; keo.di = true; th.classList.add('keo'); try { th.setPointerCapture(ev.pointerId); } catch (er) {} }
      var tho = keo.v0 - dx / PX;
      v = tho < MIN ? MIN - (MIN - tho) * .3 : tho > MAX ? MAX + (tho - MAX) * .3 : tho;   // ra quá đầu thước thì nặng tay
      var now = performance.now(), t = Math.max(.008, (now - keo.lt) / 1000);
      van = van * .6 + (-(ev.clientX - keo.lx) / PX / t) * .4; keo.lx = ev.clientX; keo.lt = now;
      chay();
    });
    function tha(ev) {
      if (!keo) return; var k = keo; keo = null; th.classList.remove('keo');
      if (!k.di) {   // chạm một cái: thước chạy tới vạch vừa chạm
        var r = th.getBoundingClientRect();
        dich = kep(lam(v + (ev.clientX - r.left - r.width / 2) / PX), MIN, MAX); van = 0;
      } else if (performance.now() - k.lt > 90) van = 0;   // dừng tay rồi mới thả: không trôi
      if (IT) dich = kep(lam(v), MIN, MAX);
      chay();
    }
    th.addEventListener('pointerup', tha); th.addEventListener('pointercancel', tha);
    inp.addEventListener('input', function () { if (tuThuoc) return; dich = +inp.value; van = 0; chay(); });   // phím mũi tên
    veThuoc(); datViTri();
    addEventListener('resize', function () { veThuoc(); datViTri(); });
  })();

  /* #013 nền trượt co giãn khi đổi kiểu đo nhẫn: dãn dài như dây chun rồi bật gọn vào ô mới */
  (function () {
    var k = $('.sz-kieu'); if (!k) return;
    var nen = document.createElement('i'); nen.className = 'nen'; nen.setAttribute('aria-hidden', 'true');
    k.insertBefore(nen, k.firstChild); k.classList.add('co-nen');
    var x0 = 0, w0 = 0;
    function dat(b, dong) {
      var x = b.offsetLeft, w = b.offsetWidth;
      if (dong && !IT && w0 && nen.animate) {
        var trai = Math.min(x0, x), rong = Math.max(x0 + w0, x + w) - trai;
        nen.animate([
          {transform: 'translateX(' + x0 + 'px)', width: w0 + 'px'},
          {transform: 'translateX(' + trai + 'px) scaleY(.8)', width: rong + 'px', offset: .45},
          {transform: 'translateX(' + x + 'px) scaleX(1.05) scaleY(.94)', width: w + 'px', offset: .75},
          {transform: 'translateX(' + x + 'px)', width: w + 'px'}
        ], {duration: 560, easing: 'cubic-bezier(.3,.7,.25,1)'});
      }
      nen.style.transform = 'translateX(' + x + 'px)'; nen.style.width = w + 'px'; x0 = x; w0 = w;
    }
    [].slice.call(k.querySelectorAll('button')).forEach(function (b) { b.addEventListener('click', function () { dat(b, true); }); });
    var lai = function () { var b = k.querySelector('button.on'); if (b) dat(b, false); };
    lai(); addEventListener('resize', lai); if (document.fonts) document.fonts.ready.then(lai);
  })();
})();

/* ================= CHÍNH SÁCH ================= */
if (TRANG === 'chinh-sach') (function () {
  var tt = CH.thanhToan || {}, cachTra = [];
  if (tt.ck !== false) cachTra.push('Chuyển khoản ngân hàng' + (tt.tenNganHang ? ' (' + tt.tenNganHang + ')' : '') + ' — số tài khoản và mã QR hiện ở bước đặt hàng.');
  if (tt.cod !== false) cachTra.push('Thanh toán khi nhận hàng (COD) — được kiểm tra hàng trước khi trả tiền.');
  if (tt.coc) cachTra.push('Với đơn giá trị cao, cửa hàng xin bạn cọc trước' + (tt.cocPhanTram ? ' ' + tt.cocPhanTram + '%' : '') + ' giá trị đơn.');
  cachTra.push('Miễn phí ship cho đơn từ ' + gia(NGUONG_SHIP) + '.');
  var MUC = [
    {id: 'giao-hang', ten: 'Giao hàng', ds: CHINH_SACH.giao},
    {id: 'thanh-toan', ten: 'Thanh toán', ds: cachTra},
    {id: 'doi-tra', ten: 'Đổi trả', ds: CHINH_SACH.doi},
    {id: 'bao-hanh', ten: 'Bảo hành', ds: CHINH_SACH.bh},
    {id: 'charm-vang', ten: 'Lưu ý charm vàng', ds: CHINH_SACH.luuY},
    {id: 'bao-mat', ten: 'Bảo mật thông tin', html: 1, ds: [   // bản đầy đủ: bao-mat.html, dieu-khoan.html (29/11)
      'Ngọc Trầm chỉ hỏi những thông tin cần để giao hàng: họ tên, số điện thoại, địa chỉ nhận và email (nếu bạn tạo tài khoản).',
      'Cửa hàng không bán hay chia sẻ thông tin của bạn cho bên khác, trừ đơn vị vận chuyển cần địa chỉ để giao hàng.',
      'Xem đầy đủ ở <a href="bao-mat.html">Chính sách bảo mật</a> và <a href="dieu-khoan.html">Điều khoản sử dụng</a>.'
    ]}
  ].filter(function (m) { return m.ds && m.ds.length; });
  var HD = (ND.hoiDap || []).filter(function (x) { return x.hoi && x.dap; });   // hỏi đáp sửa ở app › Nội dung trang
  var dsMuc = MUC.concat(HD.length ? [{id: 'hoi-dap', ten: 'Hỏi nhanh'}] : []);
  $('#csMuc').innerHTML = '<span class="nho">Mục lục</span>' + dsMuc.map(function (m, i) { return '<a href="#' + m.id + '"><i>' + ('0' + (i + 1)).slice(-2) + '</i>' + m.ten + '</a>'; }).join('') +
    '<div class="cs-hoi"><b>Còn thắc mắc?</b><a href="' + linkZalo() + '" target="_blank" rel="noopener">Nhắn Zalo ' + e(LIEN_HE.sdt || '') + '</a></div>';
  $('#csNoi').innerHTML = MUC.map(function (m, i) {
    return '<section class="cs-phan" id="' + m.id + '" data-hien><span class="so-phan">' + ('0' + (i + 1)).slice(-2) + '</span><h2>' + m.ten + '</h2>' +
      '<ul class="ds-tp">' + m.ds.map(function (x) { return '<li>' + (m.html ? x : e(x)) + '</li>'; }).join('') + '</ul></section>';
  }).join('') +
    /* #044 hỏi đáp: bấm câu hỏi thì lời đáp mở mượt, nét dọc của dấu cộng nằm xuống thành dấu trừ; mỗi lần mở một câu */
    (HD.length ? '<section class="cs-phan" id="hoi-dap" data-hien><span class="so-phan">' + ('0' + dsMuc.length).slice(-2) + '</span><h2>Hỏi nhanh</h2><div class="hg">' +
      HD.map(function (x, i) {
        return '<div class="hg-muc"><h3><button type="button" class="hg-hoi" id="hgh' + i + '" aria-expanded="false" aria-controls="hgd' + i + '"><span>' + e(x.hoi) + '</span><i class="hg-cong" aria-hidden="true"></i></button></h3>' +
          '<div class="hg-dap" id="hgd' + i + '" role="region" aria-labelledby="hgh' + i + '"><div><p>' + hdDap(x) + '</p></div></div></div>';
      }).join('') + '</div></section>' : '') +
    '<p class="cs-cap">Chính sách áp dụng cho mọi đơn mua tại cửa hàng và trên website Ngọc Trầm Store.</p>';
  $$('.hg-hoi').forEach(function (b) {
    b.addEventListener('click', function () {
      var mo = b.getAttribute('aria-expanded') !== 'true';
      var y0 = b.getBoundingClientRect().top, het = performance.now() + 700, goc = document.documentElement;
      $$('.hg-hoi').forEach(function (x) { var m = x === b && mo; x.setAttribute('aria-expanded', String(m)); x.closest('.hg-muc').classList.toggle('mo', m); });
      /* 21/12: câu đang mở phía trên đóng lại thì câu vừa bấm bị kéo lên khỏi ngón tay (đo 170px) → giữ câu vừa bấm đứng yên trong lúc các ô co/giãn */
      (function giu() {
        var d = b.getBoundingClientRect().top - y0;
        if (Math.abs(d) > .5) { goc.style.scrollBehavior = 'auto'; scrollBy(0, d); goc.style.scrollBehavior = ''; }
        if (performance.now() < het) requestAnimationFrame(giu);
      })();
    });
  });
  theoDoi($('#csNoi'));
  canhMucLuc('#csMuc');
})();

/* ================= BẢO MẬT · ĐIỀU KHOẢN (nội dung viết sẵn trong HTML) ================= */
if (TRANG === 'bao-mat' || TRANG === 'dieu-khoan' || TRANG === 'chinh-sach-si') { theoDoi($('#csNoi')); canhMucLuc('#csMuc'); }

/* ================= CẨM NANG ================= */
/* #377 ảnh ghim theo chữ: khung ảnh đứng yên (máy tính: cột trái; điện thoại: dải trên), đoạn chữ nào đi qua vạch đọc thì ảnh của nó
   trồi từ dưới lên, ảnh cũ lùi lên trên; cuộn ngược thì đi ngược lại */
function ghimTheoChu(hop, ten) {
  var hinhs = [].slice.call(hop.querySelectorAll('.ghim-anh figure')), ds = [].slice.call(hop.querySelectorAll('.ghim-ds .ngoc-the')),
      so = hop.querySelector('.ghim-so b'), tenO = hop.querySelector('.ghim-ten'), khung = hop.querySelector('.ghim-khung'), cur = -1, cho = 0;
  function den(i) {
    if (i === cur) return;
    var cu = cur; cur = i;
    hinhs.forEach(function (f, k) {
      var lop = k === i ? 'on' : k < i ? 'truoc' : 'sau';
      if (k !== i && k !== cu) { f.style.transition = 'none'; f.className = lop; void f.offsetWidth; f.style.transition = ''; }
      else f.className = lop;
    });
    ds.forEach(function (a, k) { a.classList.toggle('dang', k === i); });
    if (so) lanChu(so, ('0' + (i + 1)).slice(-2));
    if (tenO) lanChu(tenO, ten[i] || '');
  }
  function xem() {
    cho = 0;
    var r = hop.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var hep = innerWidth <= 760, vach = hep ? khung.getBoundingClientRect().bottom + (innerHeight - khung.getBoundingClientRect().bottom) * .35 : innerHeight * .5, chon = 0;
    ds.forEach(function (a, k) { if (a.getBoundingClientRect().top <= vach) chon = k; });
    den(chon);
  }
  khung.addEventListener('click', function () { if (ds[cur]) ds[cur].click(); });
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(xem); }, {passive: true});
  addEventListener('resize', xem);
  if (tenO) tenO.textContent = ten[0] || '';
  den(0); xem();
}
/* #213 các bước tự chuyển: vài giây sang bước kế, thanh dưới bước đang xem chạy theo thời gian còn lại;
   chạm bước nào xem bước đó, rê chuột / chạm vào khung thì tạm dừng, khuất khỏi màn hình thì dừng */
function buocTuChuyen(hop, ds) {
  var T = 6000;
  hop.className = 'tu-buoc';
  hop.innerHTML = '<div class="tb-tab" role="tablist" aria-label="Các điều nên xem">' + ds.map(function (x, i) {
      return '<button type="button" role="tab" id="tbT' + i + '" aria-controls="tbO' + i + '" aria-selected="' + !i + '" data-i="' + i + '"' + (i ? ' tabindex="-1"' : '') + '>' +
        '<span class="so">' + ('0' + (i + 1)).slice(-2) + '</span><b>' + e(x.tieu) + '</b><i class="tb-chay"><i></i></i></button>'; }).join('') + '</div>' +
    '<div class="tb-noi">' + ds.map(function (x, i) {
      return '<div class="tb-o' + (i ? '' : ' on') + '" role="tabpanel" id="tbO' + i + '" aria-labelledby="tbT' + i + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
        '<span class="so-lon">' + ('0' + (i + 1)).slice(-2) + '</span><div><b>' + e(x.tieu) + '</b><p>' + e(x.noi) + '</p></div></div>'; }).join('') + '</div>';
  var nut = [].slice.call(hop.querySelectorAll('.tb-tab button')), o = [].slice.call(hop.querySelectorAll('.tb-o')), cur = 0;
  hop.style.setProperty('--tb-t', T + 'ms');
  function den(i) {
    var lui = i < cur; cur = (i + ds.length) % ds.length;
    hop.classList.toggle('lui', lui);
    nut.forEach(function (b, k) { var on = k === cur; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      var c = b.querySelector('.tb-chay i'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; });
    o.forEach(function (p, k) { p.classList.toggle('on', k === cur); p.setAttribute('aria-hidden', k !== cur); });
  }
  nut.forEach(function (b) {
    b.addEventListener('click', function () { den(+b.dataset.i); });
    b.querySelector('.tb-chay i').addEventListener('animationend', function () { if (+b.dataset.i === cur) den(cur + 1); });
  });
  hop.querySelector('.tb-tab').addEventListener('keydown', function (ev) {
    var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    ev.preventDefault(); den(cur + d); nut[cur].focus();
  });
  if (GIAM) { hop.classList.add('dung', 'tinh'); return; }
  function dung(v) { hop.classList.toggle('dung', v); }
  hop.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') dung(true); });
  hop.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') dung(false); });
  hop.addEventListener('focusin', function () { dung(true); });
  hop.addEventListener('focusout', function () { dung(false); });
  dung(true);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { dung(!es[0].isIntersecting); }, {threshold: .35}).observe(hop);
  else dung(false);
}
if (TRANG === 'cam-nang') (function () {
  var MO_TA = {   // giới thiệu ngắn từng dòng ngọc (chỉ tả vẻ ngoài, không nói công dụng)
    'Phỉ thuý': 'Ngọc cứng, mặt bóng như kính. Sắc xanh, tím, vàng hay trắng tuỳ viên — càng trong, càng đều màu thì càng quý.',
    'Lam băng': 'Phỉ thuý ánh xanh lam nhạt, nước trong như băng, nhìn thanh và mát mắt.',
    'Lục đế': 'Phỉ thuý xanh lục đậm, đều màu và có độ trong — sắc xanh được chuộng nhất của phỉ thuý.',
    'Hoà điền': 'Ngọc mang tên vùng Hoà Điền. Thớ ngọc mịn, bóng như sáp, sắc trắng sữa đến xanh nhạt, cầm ấm tay.',
    'Ngọc bích': 'Sắc xanh rêu đến xanh đậm, thớ ngọc dai và mịn — đeo lâu ngày mặt ngọc càng bóng.',
    'Trầm hương': 'Gỗ dó tích nhựa thơm qua nhiều năm. Hương ấm, nhẹ, vân gỗ mỗi hạt một khác.',
    'Hoàng long': 'Sắc vàng đến cam đỏ ấm áp, mặt ngọc bóng mịn, hợp phối cùng charm vàng.'
  };
  taiDuLieu.then(function () {
    var con = conHang('');
    var coMon = NGOC_TIM.filter(function (t) { return con.some(function (x) { return ngocCua(x).indexOf(t) >= 0; }); });   // dòng đang có hàng
    var anhDong = [];
    var the = coMon.map(function (t, i) {
      var mon = con.filter(function (x) { return ngocCua(x).indexOf(t) >= 0; }), x = mon.filter(function (y) { return y.loai !== 'charm'; })[0] || mon[0];
      anhDong.push(x ? hinh(x.anh[0], t, 900) : '');
      return '<a class="ngoc-the" data-hien data-i="' + i + '" style="--i:' + (i % 3) + '" href="cua-hang.html?ngoc=' + slug(t) + '"><span class="h">' + (x ? hinh(x.anh[0], t, 600) : '') + '</span>' +
        '<span class="tt"><small>' + (mon.length ? mon.length + ' món đang có' : 'Tạm hết hàng') + '</small><b>' + e(t) + '</b><p>' + e(MO_TA[t] || '') + '</p>' +
        '<span class="di">Xem các món' + MUI_DI + '</span></span></a>';
    }).join('');
    var cn = $('#cnNgoc');
    cn.classList.add('cn-ghim');
    cn.innerHTML = '<div class="ghim-khung" aria-hidden="true"><div class="ghim-anh">' + anhDong.map(function (h, i) {
        return '<figure data-i="' + i + '"' + (i ? ' class="sau"' : ' class="on"') + '>' + h + '</figure>'; }).join('') + '</div>' +
      '<div class="ghim-nhan"><span class="ghim-so"><b>01</b> / ' + ('0' + coMon.length).slice(-2) + '</span><span class="ghim-ten"></span></div></div>' +
      '<div class="ghim-ds">' + the + '</div>';
    ghimTheoChu(cn, coMon);
    theoDoi($('#cnNgoc'));
  });
  soTay($('#cnGiuNgoc'), (CH.chamSoc || {}).ngoc || []);
  $('#cnGiuTram').innerHTML = theMeo((CH.chamSoc || {}).tram, true);
  $('#cnCharm').innerHTML = '<ul class="ds-tp">' + CHINH_SACH.luuY.concat([
    'Tháo charm khi tắm, bơi hay dùng hoá chất tẩy rửa để vàng không xỉn màu.',
    'Cất charm riêng trong túi vải, tránh cọ xát với đá cứng làm xước mặt vàng.'
  ]).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
  /* #281 bút dạ quang: quét tên từng mẹo giữ trầm, và ý "không phải vàng tích sản" ở charm vàng */
  $$('#cnGiuTram .meo b').forEach(function (b) { b.innerHTML = '<span class="dq">' + b.innerHTML + '</span>'; });
  quetDaQuang($('#cnGiuTram'), $$('#cnGiuTram .dq'));
  var dqCharm = $$('#cnCharm li').map(function (li) { return boDaQuang(li, /không phải [^,.;—]+/i); }).filter(Boolean);
  quetDaQuang($('#cnCharm'), dqCharm);
  /* #392 nét bút vẽ tay: gạch chân "giữ ngọc" ở tiêu đề, khoanh "miễn phí" ở ô đánh bóng charm */
  veTay($('.tp-dau h1 em'), 'gach', 1100);
  $$('[data-ve]').forEach(function (x) { veTay(x, x.dataset.ve, 250); });
  buocTuChuyen($('#cnOnline'), [
    {tieu: 'Xin thêm video', noi: 'Màu ngọc trên màn hình có thể chênh nhẹ. Nhắn cửa hàng quay video món dưới ánh sáng tự nhiên trước khi chốt.'},
    {tieu: 'Nhìn độ trong và màu', noi: 'Soi ngọc qua ánh sáng: nước ngọc càng trong, màu càng đều thì món càng sáng đẹp khi đeo.'},
    {tieu: 'Ghi lại mã món', noi: 'Mỗi món ở Ngọc Trầm có một mã riêng và bộ ảnh thật — mua xong vẫn tra lại được.'},
    {tieu: 'Đúng cỡ tay', noi: 'Chuỗi vừa tay đeo mới đẹp và bền dây. Đo cỡ tay trước theo hướng dẫn chọn size.'}
  ]);
  $('#cnOnline').insertAdjacentHTML('afterend', '<div class="cnang-di"><a class="nut" href="chon-size.html">Hướng dẫn chọn size' + MUI_DI + '</a><a class="nut dac" href="cua-hang.html">Xem tất cả sản phẩm' + MUI_DI + '</a></div>');
  theoDoi($('#noi'));
  canhMucLuc('.tp-muc-luc');
})();

/* ================= LIÊN HỆ ================= */
if (TRANG === 'lien-he') (function () {
  var tt = trangThaiMo();
  var IC_LH = {
    dc: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    gio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    dt: '<path d="M6.6 3.5h2.6l1.4 4-2 1.4a10.5 10.5 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    tin: '<path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2z"/>'
  };
  var o = function (ic, nho, noi, them) { return '<div class="lh-the" data-hien><span class="ic">' + _sv(IC_LH[ic]) + '</span><div><small>' + nho + '</small>' + noi + (them || '') + '</div></div>'; };
  $('#lhThe').innerHTML =
    o('dc', 'Địa chỉ', '<b>' + e(LIEN_HE.diaChi) + '</b>', LIEN_HE.banDo ? '<a href="' + e(LIEN_HE.banDo) + '" target="_blank" rel="noopener">Chỉ đường' + MUI_DI + '</a>' : '') +
    o('gio', 'Giờ mở cửa', '<b>' + e(LIEN_HE.gio) + '</b>', '<div class="mo-cua' + (tt.mo ? ' mo' : '') + '"><i></i>' + tt.chu + '</div>') +
    o('dt', 'Điện thoại · Zalo', '<b><a href="tel:' + e(LIEN_HE.sdt) + '">' + e(LIEN_HE.sdt) + '</a></b>') +
    o('tin', 'Nhắn tin', '<b>Trả lời trong giờ mở cửa</b>',
      '<div class="hang"><a class="nut dac" href="' + linkZalo() + '" target="_blank" rel="noopener" style="background:#0068ff;border-color:#0068ff">Zalo</a>' +
      '<a class="nut" href="' + linkFb() + '" target="_blank" rel="noopener">Messenger</a></div>');
  if (LIEN_HE.toaDo) $('#lhBd').innerHTML = '<iframe title="Bản đồ Ngọc Trầm Store" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(LIEN_HE.toaDo) + '&z=16&hl=vi&output=embed"></iframe>';
  var mxh = [['fb', LIEN_HE.fanpage[0] && LIEN_HE.fanpage[0].link, 'Facebook', LIEN_HE.fanpage[0] && LIEN_HE.fanpage[0].ten],
             ['ig', LIEN_HE.instagram, 'Instagram', (/instagram\.com\/([^\/?]+)/.exec(LIEN_HE.instagram || '') || [])[1]],
             ['tt', LIEN_HE.tiktok, 'TikTok', (/tiktok\.com\/(@[^\/?]+)/.exec(LIEN_HE.tiktok || '') || [])[1]]]
    .concat(LIEN_HE.fanpage.slice(1).map(function (f) { return ['fb', f.link, 'Facebook', f.ten]; }))
    .filter(function (x) { return x[1]; });
  $('#lhMxh').innerHTML = mxh.map(function (x) {
    return '<a class="mxh-the" data-hien href="' + e(x[1]) + '" target="_blank" rel="noopener"><span class="ic">' + bieuTuong(x[0]) + '</span><small>' + x[2] + '</small><b>' + e(x[3] || x[2]) + '</b><span class="di">Theo dõi' + MUI_DI + '</span></a>';
  }).join('');
  theoDoi($('#noi'));

  /* #005 máy bay giấy: bấm "Nhắn Zalo" thì một chiếc máy bay giấy nhỏ cất cánh từ nút, lượn một vòng rồi bay đi,
     để lại vệt chấm mờ dần. Link vẫn mở Zalo như cũ (tab mới) — hiệu ứng chỉ trang trí, không chặn gì. */
  if (IT) return;
  var DUONG = 'M0 0C18 -52 104 -78 112 -30C118 6 62 14 58 -22C54 -70 210 -150 560 -300';
  function bayGiay(nut) {
    var r = nut.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, NS = 'http://www.w3.org/2000/svg';
    if (nut.animate) nut.animate([{transform: 'scale(1)'}, {transform: 'scale(.94)'}, {transform: 'scale(1)'}], {duration: 320, easing: 'ease-out'});
    var vet = document.createElementNS(NS, 'svg'); vet.setAttribute('class', 'mb-vet'); vet.setAttribute('width', '1'); vet.setAttribute('height', '1');
    vet.style.left = x + 'px'; vet.style.top = y + 'px';
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', DUONG); p.setAttribute('stroke', 'none'); vet.appendChild(p);
    document.body.appendChild(vet);
    var L = p.getTotalLength(), TG = 1500;
    for (var i = 1; i < 34; i++) {
      var q = p.getPointAtLength(L * i / 34), c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); c.setAttribute('r', '1.3'); c.setAttribute('fill', '#d1ad66'); c.style.opacity = 0;
      vet.appendChild(c);
      c.animate([{opacity: 0}, {opacity: .9, offset: .08}, {opacity: 0}], {duration: 900, delay: TG * i / 34, fill: 'both'});
    }
    var mb = document.createElement('div'); mb.className = 'mb-giay'; mb.setAttribute('aria-hidden', 'true');
    mb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2.5 11.2 21 3.5l-4.6 17-5.1-5.6z" fill="#fbf8f2" stroke="#a8823a" stroke-width="1.2" stroke-linejoin="round"/><path d="M11.3 14.9 21 3.5 7.2 13z" fill="#ebe2d2" stroke="#a8823a" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.2 13l1.3 5.8 2.8-3.9" fill="#d1ad66" stroke="#a8823a" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    mb.style.left = x + 'px'; mb.style.top = y + 'px'; mb.style.offsetPath = 'path("' + DUONG + '")';
    document.body.appendChild(mb);
    var a = mb.animate([{offsetDistance: '0%', opacity: 0, scale: .5}, {opacity: 1, scale: 1, offset: .08}, {opacity: 1, offset: .8}, {offsetDistance: '100%', opacity: 0, scale: .8}],
      {duration: TG, easing: 'cubic-bezier(.35,.1,.6,1)', fill: 'both'});
    a.onfinish = function () { mb.remove(); };
    setTimeout(function () { vet.remove(); mb.remove(); }, TG + 1000);
  }
  $$('#noi a[href*="zalo.me"], .lh [data-zalo]').forEach(function (a) { a.addEventListener('click', function () { bayGiay(a); }); });
})();

/* ================= VỀ NGỌC TRẦM ================= */
/* #370 đường thời gian các bước (trang Cách chọn từng món): cuộn xuống thì đường giữa sáng dần từ trên, tới bước nào chấm bước đó bật sáng; cuộn lên thì tắt lại.
   14/12: tách thành hàm dùng chung — trước nằm trong trang Về Ngọc Trầm */
function dongThoiGian(bu, buoc) {
  if (!bu) return;
  bu.innerHTML = buoc.map(function (x, i) {
    return '<div class="meo" data-hien style="--i:' + i + '"><i class="tl-cham" aria-hidden="true"></i><span class="so">' + ('0' + (i + 1)).slice(-2) + '</span><b>' + e(x[0]) + '</b><p>' + e(x[1]) + '</p></div>';
  }).join('') + '<i class="tl-ray" aria-hidden="true"><i class="tl-sang"></i></i>';
  bu.classList.add('vnt-tl');
  var cho = 0;
  function sangDan() {
    cho = 0;
    var r = bu.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    var p = kep((innerHeight * .62 - r.top) / Math.max(60, r.height - innerHeight * .28), 0, 1), z = soZ();   /* 14/12: sáng hết khi đáy dòng thời gian chạm 90% màn (trước phải cuộn tới khi đáy lên 62%) */
    bu.style.setProperty('--p', p.toFixed(4));
    [].forEach.call(bu.querySelectorAll('.meo'), function (m) { m.classList.toggle('sang', m.offsetTop + 40 * z <= p * r.height); });
  }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(sangDan); }, {passive: true});
  addEventListener('resize', sangDan); sangDan();
}

if (TRANG === 've-ngoc-tram') (function () {
  var v = ND.van || {};

  /* #214 lưới bento cho các cam kết: ô to nhỏ đan nhau, rê chuột (hoặc cuộn tới trên điện thoại) thì cảnh nhỏ trong ô chạy */
  var CANH = [
    [/video/i, '<rect class="ve" pathLength="1" x="18" y="30" width="74" height="52" rx="9"/><path class="len" d="M49 44l19 12-19 12z"/><g class="loe"><path d="M88 18v12M82 24h12"/></g>'],
    [/chất lượng/i, '<circle class="ve" pathLength="1" cx="48" cy="48" r="25"/><path class="ve" pathLength="1" d="M67 67l21 21"/><g class="loe"><path d="M48 37v22M37 48h22"/></g>'],
    [/tư vấn/i, '<path class="ve" pathLength="1" d="M24 26h56a9 9 0 0 1 9 9v26a9 9 0 0 1-9 9H46L30 84V70h-6a9 9 0 0 1-9-9V35a9 9 0 0 1 9-9z"/><g class="loe"><circle cx="38" cy="48" r="3"/><circle cx="52" cy="48" r="3"/><circle cx="66" cy="48" r="3"/></g>'],
    [/thông tin/i, '<path class="ve" pathLength="1" d="M30 16h36l16 16v62H30z"/><path class="len" d="M40 50h32M40 62h32M40 74h20"/><g class="loe"><path d="M66 16v16h16"/></g>'],
    [/ngọc|đá|phỉ/i, '<circle class="ve" pathLength="1" cx="55" cy="56" r="30"/><circle cx="55" cy="56" r="19" opacity=".45"/><path class="ve" pathLength="1" d="M38 46a20 20 0 0 1 15-10"/><g class="loe"><path d="M82 24v12M76 30h12"/></g>'],
    [/vàng|\dK/i, '<path class="len" d="M18 86h32l-6-15H24z"/><path class="len" d="M58 86h32l-6-15H64z"/><path class="len" d="M38 66h32l-6-15H44z"/><g class="loe"><path d="M80 26v12M74 32h12"/></g>'],
    [/ảnh|hình|video/i, '<path class="ve" pathLength="1" d="M20 40V24h16M74 24h16v16M90 72v16H74M36 88H20V72"/><circle class="ve" pathLength="1" cx="55" cy="56" r="15"/><g class="loe"><circle cx="55" cy="56" r="26" fill="#d1ad66" opacity=".35" stroke="none"/></g>'],
    [/giao|ship|gửi/i, '<path class="ve" pathLength="1" d="M14 92C40 92 34 52 60 54S88 44 92 34"/><path d="M92 34s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z"/><circle cx="92" cy="19" r="3"/><g class="loe"><circle cx="14" cy="92" r="6" fill="#d1ad66" stroke="none"/></g>'],
    [/./, '<path class="ve" pathLength="1" d="M55 20l8 27 27 8-27 8-8 27-8-27-27-8 27-8z"/><g class="loe"><circle cx="55" cy="55" r="12" fill="#d1ad66" opacity=".35" stroke="none"/></g>']
  ];
  /* 17/12 hình thật cho từng điều, khớp theo chữ của điều đó (đổi chữ trong cài đặt mà không khớp thì thẻ quay về biểu tượng nét vẽ):
     - Ngọc tự nhiên: ảnh giấy kiểm định cầm trên tay (Drive: Giấy kiểm định/18-05-2026 (3))
     - Ảnh thật, video thật: clip quay món 03674 đang có sẵn trên web
     - Tư vấn: ảnh nhân viên ở quầy, quay từ sau lưng, không thấy mặt ai (Drive: Cửa hàng/11-05-2026 - Nhân viên trong cửa hàng)
     - Thông tin rõ ràng: thẻ chữ chép đúng thông tin đang hiện ở trang món 03674 */
  var HINH_GIU = [
    [/ngọc tự nhiên/i, '<img src="img/giu/giay-kiem-dinh.jpg" alt="Giấy kiểm định ngọc phỉ thuý tự nhiên cầm trên tay" loading="lazy" decoding="async">'],
    [/ảnh thật|video thật/i, '<video muted loop playsinline preload="none" poster="video/sp/03674.jpg" data-src="video/sp/03674.mp4" aria-label="Video quay một chuỗi phỉ thuý đeo trên tay"></video>'],
    [/tư vấn/i, '<video muted loop playsinline preload="none" poster="video/tu-van-thu-vong.jpg" data-src="video/tu-van-thu-vong.mp4" aria-label="Đeo thử vòng ngọc cho khách"></video>'],
    [/thông tin/i, '<div class="ck-the" aria-label="Ví dụ thông tin một món trên web"><small>Mã 03674</small><strong>Chuỗi phỉ thuý dáng bánh xe mix charm vàng</strong>' +
      '<dl><div><dt>Dòng sản phẩm</dt><dd>Chuỗi mix charm</dd></div><div><dt>Chất ngọc</dt><dd>Phỉ thuý</dd></div><div><dt>Charm vàng</dt><dd>14K – 18K</dd></div><div><dt>Đi kèm</dt><dd>5 chi tiết, ghi rõ từng món</dd></div></dl></div>']
  ];
  var ck = $('#vntCk');
  /* 14/12: 6 điều anh chốt cho trang này (cc.g1…g6 trong cài đặt); không dùng camKet vì camKet còn cho dải cam kết trang chủ, tối đa 4 */
  var GIU = [1, 2, 3, 4, 5, 6].map(function (i) { return String(v['cc.g' + i] || '').trim(); }).filter(Boolean);
  if (!GIU.length) GIU = ['Ngọc tự nhiên', 'Ảnh thật, video thật', 'Tư vấn nhiệt tình', 'Thông tin rõ ràng'];   /* 17/12 gọn còn bốn điều, chữ anh chốt: ảnh thật + video thật gộp một, bỏ 'Chất lượng ảnh' */
  ck.innerHTML = GIU.map(function (c, i) {
    var canh = CANH.filter(function (x) { return x[0].test(c); })[0][1];
    /* 17/12 anh chê bốn dòng chữ đơn giản quá → mỗi điều có một hình thật làm chứng (HINH_GIU bên dưới), hình thay cho biểu tượng nét vẽ.
       Câu mô tả dưới tên (cc.g1mt…g4mt) là lời của anh: có thì hiện, chưa có thì không hiện gì. */
    var hinh = HINH_GIU.filter(function (x) { return x[0].test(c); })[0], mt = String(v['cc.g' + (i + 1) + 'mt'] || '').trim();
    return '<div class="vnt-ck-o' + (hinh ? ' co-hinh' : '') + '" data-hien style="--i:' + i + '">' +
      (hinh ? '<div class="ck-hinh">' + hinh[1] + '</div>' : '<svg class="ck-canh" viewBox="0 0 110 110" aria-hidden="true" focusable="false">' + canh + '</svg>') +
      '<span>' + ('0' + (i + 1)).slice(-2) + '</span><b>' + e(c) + '</b>' + (mt ? '<p>' + e(mt) + '</p>' : '') + '</div>';
  }).join('');
  /* video trong thẻ (clip món hàng, ~1 MB, không tiếng): vào khung nhìn mới tải + chạy, khuất thì dừng */
  (function () {
    var vds = $$('#vntCk .ck-hinh video'); if (!vds.length || IT || !('IntersectionObserver' in window)) return;
    /* 25/12 hai thẻ đều là video (ô 03 đổi sang clip đeo thử vòng): mỗi lúc chỉ một video chạy, hết lượt thì tới video kế đang thấy, để trang giữ 120 khung */
    var thay = [], dang = null;
    function luot(sau) {
      if (dang && thay.indexOf(dang) < 0) { dang.pause(); dang = null; }
      if (!thay.length || (dang && !sau)) return;
      var ds = vds.filter(function (o) { return thay.indexOf(o) >= 0; }); dang = ds[(ds.indexOf(sau || dang) + 1) % ds.length];
      if (!dang.getAttribute('src')) dang.src = dang.dataset.src;
      var q = dang.play(); if (q && q.catch) q.catch(function () {});
    }
    vds.forEach(function (vd) { vd.loop = false; vd.addEventListener('ended', function () { luot(vd); }); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { var k = thay.indexOf(x.target); if (x.intersectionRatio >= .4) { if (k < 0) thay.push(x.target); } else if (k >= 0) thay.splice(k, 1); });
      luot();
    }, {threshold: [0, .4]});
    vds.forEach(function (vd) { io.observe(vd); });
  })();
  if (GIU.length >= 4) ck.classList.add('bento');
  if (GIU.length === 4) ck.classList.add('ck4');   /* bốn điều: xếp một hàng bốn cột trên máy tính, khỏi lẻ một ô */
  var oCk = $$('#vntCk .vnt-ck-o');
  function choiCanh(o) { if (IT) return; o.classList.remove('chay'); void o.offsetWidth; o.classList.add('chay'); clearTimeout(o._h); o._h = setTimeout(function () { o.classList.remove('chay'); }, 2300); }
  khiThay(oCk, function (o) { setTimeout(function () { choiCanh(o); }, 500 + (+o.style.getPropertyValue('--i') || 0) * 180); }, .6);
  if (CHUOT) oCk.forEach(function (o) { o.addEventListener('pointerenter', function () { if (!o.classList.contains('chay')) choiCanh(o); }); });

  /* #049 thẻ minh hoạ nhiều lớp: 4 lối đi cuối trang có hình vẽ ba lớp, rê chuột thì các lớp lệch nhau theo độ sâu */
  var HINH = [
    '<path d="M40 70c30-34 120-40 170-6" stroke="#d1ad66" stroke-opacity=".5"/>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { var t = i / 6, x = 52 + t * 140, y = 64 - Math.sin(t * Math.PI) * 26; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (i === 3 ? 11 : 8) + '" fill="' + (i === 3 ? '#d1ad66' : 'rgba(127,186,160,.55)') + '" stroke="#d1ad66" stroke-opacity=".6"/>'; }).join(''),
    '<path d="M70 36h100" stroke="#d1ad66" stroke-opacity=".5"/><circle cx="120" cy="64" r="20" fill="none" stroke="#d1ad66"/><circle cx="120" cy="64" r="9" fill="#d1ad66" fill-opacity=".8"/><path d="M120 36v8" stroke="#d1ad66"/><circle cx="92" cy="36" r="6" fill="rgba(127,186,160,.6)"/><circle cx="148" cy="36" r="6" fill="rgba(127,186,160,.6)"/>',
    '<path d="M86 46c-10 4-14 12-14 22h14V54h-6c0-4 2-7 6-8zM124 46c-10 4-14 12-14 22h14V54h-6c0-4 2-7 6-8z" fill="#d1ad66" fill-opacity=".85"/><path d="M138 74h40M138 62h28" stroke="#d1ad66" stroke-opacity=".5"/>',
    '<path d="M120 84s-20-18-20-32a20 20 0 0 1 40 0c0 14-20 32-20 32z" fill="none" stroke="#d1ad66"/><circle cx="120" cy="52" r="7" fill="#d1ad66"/><ellipse cx="120" cy="88" rx="30" ry="5" fill="none" stroke="#d1ad66" stroke-opacity=".4"/>'
  ];
  $$('.vnt-di-ds a').forEach(function (a, i) {
    a.classList.add('co-lop');
    a.insertAdjacentHTML('afterbegin', '<span class="lop" aria-hidden="true">' +
      '<svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" style="--d:6"><circle cx="190" cy="30" r="34" fill="rgba(209,173,102,.12)"/><circle cx="40" cy="96" r="44" fill="rgba(255,255,255,.04)"/></svg>' +
      '<svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" style="--d:12"><path d="M-10 92c40-26 80-30 120-12s90 14 140-10v50H-10z" fill="rgba(255,255,255,.05)" stroke="rgba(209,173,102,.3)"/></svg>' +
      '<svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" style="--d:20" fill="none" stroke-width="1.4">' + (HINH[i % HINH.length]) + '</svg></span>');
    if (!CHUOT || IT) return;
    a.addEventListener('pointermove', function (ev) {
      var r = a.getBoundingClientRect();
      a.classList.add('theo');
      a.style.setProperty('--px', (((ev.clientX - r.left) / r.width - .5) * 2).toFixed(3));
      a.style.setProperty('--py', (((ev.clientY - r.top) / r.height - .5) * 2).toFixed(3));
    });
    a.addEventListener('pointerleave', function () { a.classList.remove('theo'); a.style.setProperty('--px', 0); a.style.setProperty('--py', 0); });
  });

  /* #346 câu ẩn trong vòng tròn: rê chuột lên câu lớn đầu trang, trong vòng tròn hiện câu "Không có hai viên ngọc giống nhau."
     (câu đầu của đoạn cc.quet, sửa ở app). Bấm giữ thì vòng tròn tràn đầy khung. Điện thoại: hiện cả hai câu, câu sau nằm dưới. */
  (function () {
    /* 14/12: chữ ẩn = 2 dòng cùng cỡ tiêu đề, nằm đúng chỗ 2 dòng trên (anh chê chữ thu nhỏ). Sửa ở app: cc.an1, cc.an2 */
    var h1 = $('.vnt-dau h1'), a1 = String(v['cc.an1'] || 'Từ quầy vòng nhỏ,').trim(), a2 = String(v['cc.an2'] || 'giữ nghề từ 2013.').trim();
    if (!h1 || !a1) return;
    h1.classList.add('co-an');
    h1.insertAdjacentHTML('beforeend', '<span class="an-cau" aria-hidden="true"><span class="an-d">' + e(a1) + '</span>' + (a2 ? ' <span class="an-d"><em>' + e(a2) + '</em></span>' : '') + '</span><i class="an-vong" aria-hidden="true"></i>');
    if (!CHUOT || IT) return;
    var lop = h1.querySelector('.an-cau'), vong = h1.querySelector('.an-vong'), vung = $('.vnt-dau');
    /* 14/12: đặt từng dòng chữ ẩn đúng giữa dòng tiêu đề tương ứng (dòng tiêu đề có khoảng đệm riêng nên không canh được bằng line-height) */
    function canhDong() {
      var ds = h1.querySelectorAll('.dong-chu'), an = lop.querySelectorAll('.an-d'), b = lop.getBoundingClientRect();
      [].forEach.call(an, function (x, i) { var d = ds[Math.min(i, ds.length - 1)]; if (!d) return; var r = d.getBoundingClientRect(); x.style.top = (r.top + r.height / 2 - b.top).toFixed(1) + 'px'; });
    }
    canhDong(); addEventListener('resize', canhDong); if (document.fonts) document.fonts.ready.then(canhDong); setTimeout(canhDong, 2700);
    var pos = {x: 0, y: 0}, sp = {x: 0, y: 0}, vt = {x: 0, y: 0}, r = 0, rT = 0, day = false, raf = 0, last = 0, R = 80, demo = null, daRe = false;
    function khung(now) {
      raf = 0;
      var dt = Math.min(.033, Math.max(.001, (now - last) / 1000)); last = now;
      if (demo) { var t = kep((now - demo.t0) / 2400, 0, 1), w = lop.offsetWidth; pos = {x: w * (.12 + .76 * (t * t * (3 - 2 * t))), y: lop.offsetHeight * (.5 + Math.sin(t * Math.PI * 2) * .12)}; if (t >= 1) { demo = null; rT = 0; } }
      vt.x += ((pos.x - sp.x) * 240 - vt.x * 23) * dt; vt.y += ((pos.y - sp.y) * 240 - vt.y * 23) * dt; sp.x += vt.x * dt; sp.y += vt.y * dt;
      r += (rT - r) * Math.min(1, dt * (day ? 5 : 11));
      var toc = Math.min(1, Math.hypot(vt.x, vt.y) / 1600), g = Math.atan2(vt.y, vt.x);
      var rx = r * (1 + toc * .35 * Math.abs(Math.cos(g))), ry = r * (1 + toc * .35 * Math.abs(Math.sin(g)));
      lop.style.setProperty('--x', sp.x.toFixed(1) + 'px'); lop.style.setProperty('--y', sp.y.toFixed(1) + 'px');
      lop.style.setProperty('--rx', rx.toFixed(1) + 'px'); lop.style.setProperty('--ry', ry.toFixed(1) + 'px');
      vong.style.width = rx * 2 + 'px'; vong.style.height = ry * 2 + 'px';
      vong.style.transform = 'translate(' + (lop.offsetLeft + sp.x - rx).toFixed(1) + 'px,' + (lop.offsetTop + sp.y - ry).toFixed(1) + 'px)';
      vong.style.opacity = !day && r > 4 ? '1' : '0';
      if (demo || Math.abs(pos.x - sp.x) + Math.abs(pos.y - sp.y) > .3 || Math.abs(rT - r) > .3 || Math.hypot(vt.x, vt.y) > 2) raf = requestAnimationFrame(khung);
    }
    function chay() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(khung); } }
    function viTri(ev) { var b = lop.getBoundingClientRect(); return {x: ev.clientX - b.left, y: ev.clientY - b.top, trong: ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top - 30 && ev.clientY <= b.bottom + 30}; }
    vung.addEventListener('pointermove', function (ev) {
      var q = viTri(ev); demo = null; daRe = true;
      R = parseFloat(getComputedStyle(h1).fontSize) * 1.05;
      if (q.trong) {   // tâm vòng giữ trong khung chữ → vòng không chạm mép khung (mép bị cắt vuông)
        var mx = R * 1.4, my = R * 1.02;   /* 14/12: trước my = .75R → vòng lòi khỏi khung, đáy bị cắt bằng */ q.x = kep(q.x, mx, Math.max(mx, lop.offsetWidth - mx)); q.y = kep(q.y, my, Math.max(my, lop.offsetHeight - my));
        if (!r && !day) { sp.x = q.x; sp.y = q.y; } pos = {x: q.x, y: q.y}; if (!day) rT = R;
      }
      else if (!day) rT = 0;
      chay();
    });
    vung.addEventListener('pointerleave', function () { if (!day) { rT = 0; chay(); } });
    vung.addEventListener('pointerdown', function (ev) { var q = viTri(ev); if (!q.trong) return; day = true; pos = {x: q.x, y: q.y}; rT = Math.hypot(lop.offsetWidth, lop.offsetHeight); chay(); });
    addEventListener('pointerup', function () { if (!day) return; day = false; rT = R; chay(); });
    // chưa ai rê chuột: vòng tròn tự lướt qua một lần cho biết có câu ẩn
    setTimeout(function () {
      if (daRe || scrollY > innerHeight * .5) return;
      R = parseFloat(getComputedStyle(h1).fontSize) * 1.05;
      sp = {x: lop.offsetWidth * .12, y: lop.offsetHeight * .5}; rT = R; demo = {t0: performance.now()}; chay();
    }, 2200);
  })();

  taiDuLieu.then(function () {
    var con = conHang('');
    /* dải số liệu #vntSo: dựng ở phần #426 cuối file (số lăn khi cuộn tới) */
    var x = con.filter(function (y) { return y.loai === 'chuoi'; })[0] || con[0];
    if (x && !$('#vntAnh img')) $('#vntAnh').innerHTML = hinh(x.anh[1] || x.anh[0], '', 1600, ' fetchpriority="high"');   /* 14/12: đầu trang đã có ảnh cửa hàng thì giữ */
    daiAnh(con.filter(function (y) { return y !== x && y.loai === 'chuoi' && y.anh && y.anh.length; }).slice(0, 8));
    var bd = $('#vntBdAnh'), mon = con.filter(function (y) { return y.loai === 'chuoi' && y.anh && y.anh.length; })[3];
    if (bd && mon) { bd.href = linkSp(mon); bd.innerHTML = hinh(mon.anh[0], mon.ten, 900); }
    theoDoi($('#noi'));
  });
  theoDoi($('#noi'));
  requestAnimationFrame(function () { setTimeout(function () { $$('.vnt-dau .tieu-de,.vnt-dau [data-hien]').forEach(function (x) { x.classList.add('hien'); }); }, 150); });

  /* 14/12 Lịch sử — logo bay, phóng vào ngôi sao giữa hoa rồi thu về, bay tiếp (anh dặn). Đoạn ghim dài nhiều màn; độ kéo P (đơn vị "nhịp"):
     mở đầu U0: hai hàng chữ tách ra, logo bay từ ngoài màn theo đường cong vào đậu giữa khe chữ, chữ mờ dần.
     mỗi mốc UM nhịp, t trong mốc:
       0–.55   phóng vào: logo to dần quanh ngôi sao 4 cánh, ảnh mốc hiện trong ngôi sao (img/hoa-sao.svg) tới khi tràn màn
       .55–1.25 ảnh tràn màn, chữ mốc hiện rồi mờ
       1.25–1.8 thu về: ảnh co ngược vào ngôi sao, logo nhỏ lại như cũ
       1.8–2.3 logo lượn một vòng bay sang mốc sau; mốc cuối thì bay xuống phần tiếp theo, nền chuyển sang màu phần sau.
     Logo đậu ở 45° để ngôi sao đứng. Lõi hoa giữ nguyên. */
  (function () {
    var sec = $('#lich-su'); if (!sec || !sec.querySelector('.ls2-lop')) return;
    var ghim = sec.querySelector('.ls2-ghim'), lop = $$('#lich-su .ls2-lop'), logo = sec.querySelector('.ls2-logo'), mo = sec.querySelector('.ls2-mo'),
        cham = $$('#lich-su .ls2-moc i'), mocBox = sec.querySelector('.ls2-moc');
    var GIU = .6;   /* 17/12: mỗi mốc giờ kể 2–3 câu nên giữ ảnh + chữ lâu hơn 0,6 nhịp cuộn cho kịp đọc (trước chữ rõ hẳn chỉ ~0,3 nhịp) */
    var U0 = 1.1, UM = 2.3 + GIU, NHIP = .85, n = lop.length, tong = U0 + n * UM, L = 150, S = 100, cho = 0;
    var NEN = [[230, 228, 212], [239, 223, 197], [225, 228, 210], [240, 224, 214]];   // tùng ngả ngọc · cúc hổ phách · trúc xanh · mai hồng
    var ROI = {cx: 0};
    var SAO = .0343;                                                // bán kính trong của ngôi sao / cạnh logo (đo từ hoa-sao.svg)
    if (IT) return;
    sec.classList.add('chay');
    function de(x) { return x * x * (3 - 2 * x); }
    function vao(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function phong(t) {                                             // mức phóng 0..1 của mốc theo t
      if (t <= 0 || t >= 1.8 + GIU) return 0;
      if (t < .55) return t / .55;
      if (t < 1.25 + GIU) return 1;
      return 1 - (t - 1.25 - GIU) / .55;
    }
    function doLai() {
      L = Math.round(kep(Math.min(innerWidth, innerHeight) * .2, 96, 170));
      S = Math.hypot(innerWidth, innerHeight) / 2 / (SAO * L) * 1.06;   // phóng tới mức ngôi sao phủ kín màn
      ghim.style.setProperty('--L', L + 'px');
      sec.style.height = Math.round(innerHeight * (1 + (tong - .5) * NHIP)) + 'px';   /* 21/12 anh duyệt: thả ghim lúc logo bắt đầu bay xuống (0,5 nhịp cuối), phần sau lên ngay, hết khoảng trơn ~1 màn */
      ve();
    }
    function ve() {
      cho = 0;
      var r = sec.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      var P = kep(-r.top / (innerHeight * NHIP), 0, tong), W = innerWidth, H = innerHeight;
      // mở đầu: chữ tách trước, logo lượn vào theo khe giữa
      var tach = de(kep(P / .45, 0, 1));
      mo.style.setProperty('--gap', (16 + tach * (L + 40)).toFixed(1) + 'px');
      var m0 = kep((P - .8) / .3, 0, 1);
      mo.style.setProperty('--mo', (1 - m0).toFixed(3)); mo.style.setProperty('--mo-y', (m0 * 50).toFixed(1));
      var lx = 0, ly = 0, lr = 0, ls = 1, lo = 1, het = 0;
      var k = Math.floor((P - U0) / UM), t = P - U0 - k * UM, cx = Math.max(0, Math.min(n - 1, k));
      if (k < 0) {
        var bay = kep((P - .05) / .75, 0, 1), eb = vao(bay), u = 1 - eb;
        var X0 = -W * .62, Y0 = H * .42, CX = -W * .32;              // từ dưới trái lượn lên, vào ngang theo khe giữa hai hàng chữ
        lx = u * u * X0 + 2 * u * eb * CX; ly = u * u * Y0;
        lr = -120 * u; ls = .35 + .65 * eb + .1 * Math.sin(kep((P - .75) / .3, 0, 1) * Math.PI); lo = Math.min(1, bay * 4);
      } else if (k < n) {
        var z = phong(t);
        if (z > 0) {
          ls = Math.pow(S, Math.pow(z, 1.35));                        // cấp số nhân → cảm giác lao đều vào / lùi đều ra
          lo = 1 - kep(Math.log(ls / 8) / Math.log(S / 8 * .7), 0, 1);
        }
        if (t >= 1.8 + GIU) {
          var s = vao(kep((t - 1.8 - GIU) / .5, 0, 1)), dir = k % 2 ? -1 : 1;
          if (k < n - 1) {                                             // lướt qua cảnh sang mốc sau (cảnh trôi ngang), logo chỉ nghiêng nhẹ, không xoay vòng
            var q = Math.sin(s * Math.PI);
            lx = q * W * .05; ly = -q * H * .05; lr = q * 10; ls = 1 - .2 * q; cx = k + s;
          } else {                                                     // mốc cuối: bay xuống phần tiếp theo
            lx = dir * s * W * .25; ly = s * s * H * .75; lr = 300 * s; ls = 1 - .5 * s; lo = 1 - kep((s - .6) / .4, 0, 1);
            het = s;
          }
        }
      } else { lo = 0; het = 1; }
      sec.style.setProperty('--het', het.toFixed(3)); ghim.style.setProperty('--cx', cx.toFixed(4));
      ghim.style.setProperty('--intro', (k < 0 ? 1 - kep((P - .8) / .3, 0, 1) : 0).toFixed(3));
      var c0 = Math.floor(cx), c1 = Math.min(n - 1, c0 + 1), f = cx - c0, A = NEN[c0], B = NEN[c1];   // màu nền ngả theo cảnh
      sec.style.setProperty('--nen-ls', 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(A[j] + (B[j] - A[j]) * f); }).join(',') + ')');
      ROI.cx = cx; ROI.lg = [lx, ly, L * ls]; ROI.P = P;
      logo.style.setProperty('--lx', lx.toFixed(1) + 'px'); logo.style.setProperty('--ly', ly.toFixed(1) + 'px');
      logo.style.setProperty('--lr', (lr + 45).toFixed(2) + 'deg');
      logo.style.setProperty('--Lz', (L * ls).toFixed(1) + 'px'); logo.style.setProperty('--lo', lo.toFixed(3));
      logo.style.visibility = lo > .002 ? '' : 'hidden';
      var dang = -1;
      lop.forEach(function (o, i) {
        var ti = P - U0 - i * UM, z = phong(ti), m = z > 0 ? Math.pow(S, Math.pow(z, 1.35)) : 0;
        o.classList.toggle('hien', z > 0);
        o.classList.toggle('tran', m >= S * .999);
        if (z > 0 && m < S) o.style.setProperty('--m', (L * m).toFixed(1) + 'px');
        o.style.setProperty('--k', (1.3 - .3 * de(z)).toFixed(4));
        o.style.setProperty('--c', (kep((ti - .55) / .25, 0, 1) * (1 - kep((ti - 1.1 - GIU) / .2, 0, 1))).toFixed(3));
        if (ti > .5 && ti < 1.3 + GIU) dang = i;
      });
      mocBox.style.setProperty('--dm', dang >= 0 ? '1' : '0');
      cham.forEach(function (c, i) { c.classList.toggle('on', i === dang); });
    }
    addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(ve); }, {passive: true});
    addEventListener('resize', doLai); addEventListener('load', doLai); doLai();
    /* 15/12 anh bỏ đôi chim ("chim 2d không hợp"), giữ tranh tùng cúc trúc mai và thêm: nụ mai nở dần, gió lùa khóm trúc, bụi vàng lấp lánh.
       16/12 anh bảo bỏ khói trầm bay theo logo: đừng thêm lại. Tất cả vẽ trên canvas .ls2-bay, tự chạy theo thời gian. */
    (function () {
      var cv = sec.querySelector('canvas.ls2-bay'); if (!cv || !cv.getContext) return;
      var g = cv.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1), W = 0, H = 0, truoc = 0, tk = 1;
      var mai = sec.querySelector('.c3 .c-mai'), maiAnh = mai && mai.querySelector('.c-anh'), trucAnh = sec.querySelector('.c-truc .c-anh');
      var MAU = '170,126,50';
      function rd(a, b) { return a + Math.random() * (b - a); }
      /* --- nụ mai nở: hoa 5 cánh nét vàng vẽ chồng lên chỗ nụ (mốc .c-moc trong khung mai, data-r = bán kính theo % bề rộng cây) --- */
      var HOA = [].map.call(mai ? mai.querySelectorAll('.c-moc') : [], function (m) {
        return {m: m, r: (+m.getAttribute('data-r') || 5) / 100, b: 0, rot: rd(0, 6.28), d: [0, 1, 2, 3, 4].map(function () { return rd(.88, 1.08); }), nh: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return [i * .698 + rd(-.2, .2), rd(.3, .5)]; })};
      });
      var maiMo = 1, tMo = -9;
      function veHoa(x, y, R, h, nen, lw) {
        var b = h.b, i, p, a, D, w;
        g.save(); g.translate(x, y); g.rotate(h.rot); g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgb(' + MAU + ')'; g.fillStyle = nen;
        for (i = 0; i < 5; i++) {                                      // cánh xoè dần từ chụm (nụ) ra đủ 5 hướng
          p = de(kep(b * 1.7 - i * .14, 0, 1)); if (p <= 0) continue;
          a = (2.51 + (i - 2) * .2) * (1 - p) + i * 1.2566 * p; D = R * (.28 + .72 * p) * h.d[i]; w = D * (.3 + .68 * p);
          g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -D * .1);
          g.bezierCurveTo(-w * .62, -D * .2, -w * .74, -D * .97, 0, -D); g.bezierCurveTo(w * .74, -D * .97, w * .62, -D * .2, 0, -D * .1);
          g.fill(); g.stroke(); g.restore();
        }
        var q = de(kep((b - .5) / .5, 0, 1));
        if (q > 0) {                                                   // nhị hoa toả ra sau cùng
          g.lineWidth = lw * .7; g.fillStyle = 'rgb(' + MAU + ')';
          h.nh.forEach(function (n) {
            var d = R * n[1] * q, cs = Math.cos(n[0]), sn = Math.sin(n[0]);
            g.beginPath(); g.moveTo(cs * R * .05, sn * R * .05); g.lineTo(cs * d, sn * d); g.stroke();
            g.beginPath(); g.arc(cs * d, sn * d, Math.max(.8, R * .04), 0, 6.283); g.fill();
          });
        }
        g.restore();
      }
      function hoaMai(t, dt, cx, o) {
        if (!HOA.length || Math.abs(cx - 3) > 1.05) { if (cx < 2.3) HOA.forEach(function (h) { h.b = 0; }); return; }
        var muc = cx < 2.3 ? 0 : cx < 2.6 ? -1 : ROI.P !== undefined && ROI.P < U0 + 3 * UM + 1.25 + GIU ? Math.min(4, HOA.length) : HOA.length;   /* tới nơi nở 4 bông, lùi khỏi banner thì nở hết */
        if (t - tMo > 1) { tMo = t; maiMo = (+getComputedStyle(maiAnh).opacity || 1) * (+getComputedStyle(mai).opacity || 1); }
        var rong = mai.offsetWidth, nen = sec.style.getPropertyValue('--nen-ls') || '#f0e0d8', lw = Math.max(.75, rong * .0027);
        g.globalAlpha = maiMo;
        HOA.forEach(function (h, j) {
          var mo = muc < 0 ? h.b > 0 : j < muc && (j === 0 || HOA[j - 1].b > .3);
          h.b = kep(h.b + (mo ? dt / 1.5 : muc === 0 ? -dt / .5 : 0), 0, 1);
          if (h.b <= 0) return;
          var r = h.m.getBoundingClientRect();
          veHoa(r.left - o.left, r.top - o.top, rong * h.r, h, nen, lw);
        });
        g.globalAlpha = 1;
      }
      /* --- gió lùa khóm trúc: vài giây một cơn, khóm trúc ngả theo, lá rơi bị thổi tạt (ROI.thoi cho lớp lá rơi) --- */
      var tGio = rd(2, 4), gioT = -99, gioCu = -1;
      function gio(t, dt, cx) {
        if (Math.abs(cx - 2) < .3) { tGio -= dt; if (tGio <= 0) { gioT = t; tGio = rd(6.5, 10); } }
        var e = (t - gioT) / 2.6, v = e >= 0 && e <= 1 ? Math.pow(Math.sin(e * Math.PI), 2) * (1 + .22 * Math.sin(e * 24)) : 0;
        ROI.thoi = v; v = Math.round(v * 200) / 200;
        if (trucAnh && v !== gioCu) { gioCu = v; trucAnh.style.setProperty('--gio', v); }
      }
      /* --- bụi vàng: đốm sáng nhỏ trôi rất chậm, nhấp nháy; trôi ngang chậm hơn cảnh để có chiều sâu --- */
      var BUI = [];
      function taoBui() { BUI = []; for (var i = 0, so = W < 760 ? 11 : 20; i < so; i++) BUI.push({x: Math.random(), y: Math.random(), r: rd(.7, 1.9), p: rd(0, 6.28), v: rd(.005, .013), sau: rd(.12, .45), sao: Math.random() < .35}); }
      function bui(t, cx) {
        BUI.forEach(function (b) {
          var x = ((b.x * (W + 40) - cx * W * b.sau + Math.sin(t * .3 + b.p) * 14) % (W + 40) + W + 40) % (W + 40) - 20, y = (((b.y - t * b.v) % 1) + 1) % 1 * (H + 20) - 10;
          var nh = Math.sin(t * 1.1 + b.p), a = .12 + .5 * nh * nh, r = b.r * tk;
          g.fillStyle = 'rgba(214,176,104,' + a.toFixed(3) + ')';
          if (b.sao) { var R = r * 3.2 * (.6 + .4 * nh * nh), k = R * .22; g.beginPath(); g.moveTo(x, y - R); g.quadraticCurveTo(x + k, y - k, x + R, y); g.quadraticCurveTo(x + k, y + k, x, y + R); g.quadraticCurveTo(x - k, y + k, x - R, y); g.quadraticCurveTo(x - k, y - k, x, y - R); g.fill(); }
          else { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
        });
      }
      ROI.khoi = function (now) {
        var dt = Math.min(.05, (now - truoc) / 1000 || .016), t = now / 1000, cx = ROI.cx; truoc = now;
        if (cv.clientWidth !== W || cv.clientHeight !== H) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; tk = kep(Math.min(W, H) / 760, .8, 1.25); taoBui(); }
        g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); if (!W) return;
        bui(t, cx); gio(t, dt, cx); hoaMai(t, dt, cx, cv.getBoundingClientRect());
      };
    })();
    /* lá/hoa rơi theo cảnh: tùng = lá kim, cúc = cánh dài, trúc = lá trúc, mai = hoa 5 cánh. Chỉ chạy khi mục đang trên màn.
       Khi cảnh trôi ngang (cx đổi) thì "gió" đẩy lá sang trái cho khớp chuyển động. */
    (function () {
      var cv = sec.querySelector('.ls2-roi'); if (!cv || !cv.getContext) return;
      var g = cv.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1), Wc = 0, Hc = 0, ds = [], chay = false, cxTruoc = 0, gio = 0;
      var SO = innerWidth < 760 ? 12 : 22;
      function co() { Wc = cv.clientWidth; Hc = cv.clientHeight; cv.width = Wc * DPR; cv.height = Hc * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); }
      function moi(dau) {
        return {x: Math.random() * Wc, y: dau ? Math.random() * Hc : -20 - Math.random() * 60, v: .25 + Math.random() * .55, s: .7 + Math.random() * .8,
          r: Math.random() * 6.28, vr: (Math.random() - .5) * .03, p: Math.random() * 6.28, loai: Math.round(ROI.cx) };
      }
      function ve1(d) {
        g.save(); g.translate(d.x, d.y); g.rotate(d.r); g.scale(d.s, d.s);
        g.strokeStyle = 'rgba(184,137,63,.75)'; g.fillStyle = 'rgba(214,176,104,.45)'; g.lineWidth = 1 / d.s;
        if (d.loai === 0) { g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(-9, 0); g.lineTo(-3, -4); g.stroke(); }           // lá kim tùng
        else if (d.loai === 1) { g.beginPath(); g.ellipse(0, 0, 9, 2.2, 0, 0, 6.28); g.fill(); g.stroke(); }                          // cánh cúc
        else if (d.loai === 2) { g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(0, -5, 12, 0); g.quadraticCurveTo(0, 5, -12, 0); g.fill(); g.stroke(); }   // lá trúc
        else { for (var i = 0; i < 5; i++) { g.beginPath(); g.ellipse(0, -4.2, 2.6, 3.6, 0, 0, 6.28); g.fill(); g.stroke(); g.rotate(1.2566); } }        // hoa mai
        g.restore();
      }
      var tr = 0;
      function lap(now) {
        if (!chay) { tr = 0; return; }
        var f = tr ? Math.min(3, Math.max(.2, (now - tr) / 16.67)) : 1; tr = now;   /* theo thời gian thật: màn 120Hz lá không rơi nhanh gấp đôi */
        gio = Math.max(-6, Math.min(6, gio * Math.pow(.9, f) + (ROI.cx - cxTruoc) * Wc * .6)); cxTruoc = ROI.cx;   /* giới hạn gió: kéo nhanh không thổi bay hết chim/lá */
        g.clearRect(0, 0, Wc, Hc);
        ds.forEach(function (d, i) {
          var th = d.loai === 2 ? ROI.thoi || 0 : 0;   /* cơn gió lùa khóm trúc thổi tạt lá */
          d.p += .02 * f; d.y += d.v * (1 + th * .6) * f; d.x += (Math.sin(d.p) * .5 - gio * (.6 + d.s * .5) - th * (1.6 + d.s * 1.4)) * f; d.r += d.vr * (1 + th * 3) * f;
          if (d.y > Hc + 30 || d.x < -60 || d.x > Wc + 60) { var m = moi(false); if (d.x < -60) { m.x = Wc + 30; m.y = Math.random() * Hc; } ds[i] = m; }
          ve1(d);
        });
        if (ROI.khoi) ROI.khoi(performance.now());
        requestAnimationFrame(lap);
      }
      co(); for (var i = 0; i < SO; i++) ds.push(moi(true));
      addEventListener('resize', co);
      new IntersectionObserver(function (es) {
        var hien = es[0].isIntersecting;
        if (hien && !chay) { chay = true; cxTruoc = ROI.cx; requestAnimationFrame(lap); } else if (!hien) chay = false;
      }).observe(sec);
    })();
  })();

  /* 14/12 Đội ngũ: mỗi người = cc.dn<i>ten, cc.dn<i>vai, cc.dn<i>gt, cc.dn<i>anh (đường dẫn ảnh) trong cài đặt; chưa có ai thì mục giữ ẩn */
  (function () {
    var sec = $('#doi-ngu'), luoi = $('#vntDn'); if (!sec || !luoi) return;
    var ds = [];
    for (var i = 1; i <= 6; i++) {
      var ten = String(v['cc.dn' + i + 'ten'] || '').trim(); if (!ten) continue;
      ds.push({ten: ten, vai: String(v['cc.dn' + i + 'vai'] || '').trim(), gt: String(v['cc.dn' + i + 'gt'] || '').trim(), anh: String(v['cc.dn' + i + 'anh'] || '').trim(), chu: String(v['cc.dn' + i + 'chu'] || '').trim()});
    }
    if (!ds.length) return;
    luoi.innerHTML = ds.map(function (x, i) {
      var tat = x.chu || x.ten.split(/\s+/).pop().charAt(0);   /* cc.dn<i>chu: chữ hiện khi chưa có ảnh, cho tên viết kiểu tên trước họ sau (Tuấn Đặng) */
      return '<div class="vnt-dn-o" data-hien style="--i:' + i + '">' +
        (x.anh ? '<span class="vnt-dn-anh"><img src="' + e(x.anh) + '" alt="' + e(x.ten) + '" loading="lazy" decoding="async"></span>' : '<span class="vnt-dn-anh chu" aria-hidden="true">' + e(tat) + '</span>') +
        '<h3>' + e(x.ten) + '</h3>' + (x.vai ? '<small>' + e(x.vai) + '</small>' : '') + (x.gt ? '<p>' + e(x.gt) + '</p>' : '') + '</div>';   /* 16/12 anh dặn: chức vụ ghi ngay dưới tên */
    }).join('');
    if (ds.length === 3) luoi.classList.add('it3');
    if (ds.length === 2) sec.classList.add('n2');   /* chỉ có hai người: tiêu đề bên trái, hai thẻ bên phải cho khỏi trống nửa hàng */
    sec.hidden = false; theoDoi(sec);
  })();

  /* 17/12 mục video đổi sang ba video kênh TikTok (tệp gốc lưu trên web, dài 27–91 giây, có tiếng). Link kênh lấy từ cài đặt. Cách phát: xem chú thích ở hàm cap bên dưới. */
  (function () {
    var tk = $('#vntVdTiktok'), L = CH.lienHe || {}; if (tk && L.tiktok) tk.href = L.tiktok;
    var ds = $$('.vnt-vd-o.vd-bam'); if (!ds.length) return;
    var vds = ds.map(function (o) { return o.querySelector('video'); });
    ds.forEach(function (o, i) {
      var vd = vds[i], nut = o.querySelector('.vnt-vd-bam'); if (!vd || !nut) return;
      nut.addEventListener('click', function () {
        if (!vd.getAttribute('src')) { vd.src = vd.dataset.src; vd.preload = 'auto'; }
        if (tieng && tieng !== vd) tat(tieng);
        tieng = vd; vd.muted = false; vd.loop = false; vd.controls = true; o.classList.add('da-mo');
        vds.forEach(function (x) { if (x && x !== vd && !x.paused) x.pause(); });
        var q = vd.play(); if (q && q.catch) q.catch(function () {});
      });
      vd.addEventListener('play', function () { o.classList.add('phat'); });
      vd.addEventListener('pause', function () { o.classList.remove('phat'); });
    });
    /* 17/12 anh bảo cho video tự phát: vào khung nhìn thì tự chạy, tắt tiếng (trình duyệt chỉ cho tự phát khi tắt tiếng), lặp lại.
       Máy tính: lần lượt từng video (25/12); điện thoại: chỉ thẻ đang ở giữa slide. Bấm vào video = bật tiếng video đó + hiện thanh điều khiển, các video khác dừng.
       Video có tiếng cuộn khuất thì dừng và quay về kiểu tự phát tắt tiếng. Người chọn giảm chuyển động (IT) thì không tự phát, bấm mới phát. */
    var tieng = null, hep = window.matchMedia ? window.matchMedia('(max-width:900px)') : {matches: false};
    function tat(vd) { vd.pause(); vd.muted = true; vd.loop = true; vd.controls = false; var o = vd.closest('.vnt-vd-o'); if (o) o.classList.remove('da-mo'); if (tieng === vd) tieng = null; }
    /* 25/12 (anh muốn 120 khung/giây): từ hai phim chạy cùng lúc là Chrome hạ cả trang xuống 30 khung/giây.
       Máy tính: mỗi lúc một phim chạy, 5 giây chuyền sang phim kế; rê chuột vào phim nào thì phim đó chạy. */
    var luot = 0, re = -1, henL = 0;
    function chuyen() { henL = 0; if (re < 0 && !document.hidden) { for (var k = 1; k <= vds.length; k++) { var j = (luot + k) % vds.length; if (vds[j] && vds[j]._thay) { luot = j; break; } } } cap(); }
    ds.forEach(function (o, i) {
      o.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') { re = luot = i; cap(); } });
      o.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') { re = -1; clearTimeout(henL); henL = 0; cap(); } });
    });
    function cap() {
      if (tieng && !tieng._thay) tat(tieng);
      var co = vds.some(function (v) { return v && v._thay; });
      if (co && vds[luot] && !vds[luot]._thay) vds.some(function (v, i) { if (v && v._thay) { luot = i; return true; } });
      if (co && !hep.matches && !tieng && !IT) { if (!henL) henL = setTimeout(chuyen, 5000); } else { clearTimeout(henL); henL = 0; }
      vds.forEach(function (vd, i) {
        if (!vd || vd === tieng) return;
        var muon = !IT && !tieng && vd._thay && (hep.matches && ds[i].parentNode.classList.contains('co-slide') ? ds[i].classList.contains('giua') : i === luot);
        if (muon) {
          if (!vd.getAttribute('src')) { vd.src = vd.dataset.src; vd.preload = 'auto'; }
          vd.muted = true; vd.loop = true;
          if (vd.paused) { var q = vd.play(); if (q && q.catch) q.catch(function () {}); }
        } else if (!vd.paused) vd.pause();
      });
    }
    /* 17/12 điện thoại: lưới thành slide, hàng chấm bên dưới; thẻ nào gần giữa khung nhất thì là thẻ đang xem (CSS chỉ dùng ở ≤900px) */
    (function () {
      var luoi = $('.vnt-vd-luoi.bam'); if (!luoi || ds.length < 2) return;
      var hang = document.createElement('div'); hang.className = 'vnt-vd-cham';
      var cham = ds.map(function (o, i) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Tới video ' + (i + 1));
        b.addEventListener('click', function () {
          var dich = o.offsetLeft - luoi.offsetLeft - (luoi.clientWidth - o.offsetWidth) / 2;
          if (luoi.scrollTo && !IT) luoi.scrollTo({left: dich, behavior: 'smooth'}); else luoi.scrollLeft = dich;
        });
        hang.appendChild(b); return b;
      });
      luoi.parentNode.insertBefore(hang, luoi.nextSibling); luoi.classList.add('co-slide');
      var cho = 0;
      function xet() {
        cho = 0; var g = luoi.getBoundingClientRect(), tam = g.left + g.width / 2, gan = 0, kc = 1e9;
        ds.forEach(function (o, i) { var r = o.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - tam); if (d < kc) { kc = d; gan = i; } });
        ds.forEach(function (o, i) { o.classList.toggle('giua', i === gan); cham[i].classList.toggle('on', i === gan); });
        if (tieng && hep.matches && !tieng.closest('.vnt-vd-o').classList.contains('giua')) tat(tieng);
        cap();
      }
      luoi.addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(xet); }, {passive: true});
      window.addEventListener('resize', xet); xet();
    })();
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target._thay = x.intersectionRatio >= .4; }); cap(); }, {threshold: [0, .4]});
    vds.forEach(function (vd) { if (vd) io.observe(vd); });
  })();

  /* 14/12 mục "Ở cửa hàng": địa chỉ, giờ mở cửa, link chỉ đường lấy từ cài đặt (app › Quản trị web); video chỉ tải + chạy khi cuộn tới */
  (function () {
    var L = CH.lienHe || {}, p = $('#vntChDc'), bd = $('#vntChBanDo');
    if (p && L.diaChi) p.textContent = 'Cửa hàng ở ' + L.diaChi + (L.gio ? ', mở cửa ' + L.gio : '') + '. Ngọc, trầm và charm vàng bày ngay tại đây, bạn ghé xem tận tay trước khi chọn.';
    if (bd) { if (L.banDo) bd.href = L.banDo; else { bd.removeAttribute('target'); bd.href = 'lien-he.html'; } }
    var vd = $('.vnt-ch video'); if (!vd || IT) return;
    if (!('IntersectionObserver' in window)) { vd.preload = 'auto'; vd.play().catch(function () {}); return; }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { vd.preload = 'auto'; var q = vd.play(); if (q && q.catch) q.catch(function () {}); } else vd.pause();
    }, {rootMargin: '200px 0px'}).observe(vd);
  })();

  /* #241 dải ảnh món thật chạy ngang khi cuộn dọc (máy tính: ghim khung lại; điện thoại / giảm chuyển động: vuốt ngang bình thường).
     Số mã to phía sau mỗi ảnh trôi trễ hơn dải một chút cho có chiều sâu. */
  function daiAnh(ds) {
    var sec = $('#vntDai'); if (!sec || ds.length < 4) return;
    $('#vntDaiDs').innerHTML = ds.map(function (x, i) {   // 12/12: số to = số thứ tự 01, 02… (mã dài như SP018056 rộng hơn khe giữa 2 thẻ nên đè lên nhau; mã đã có ở dòng nhỏ)
      return '<a class="vd-o" href="' + linkSp(x) + '"><span class="vd-so" aria-hidden="true">' + (i < 9 ? '0' : '') + (i + 1) + '</span><span class="vd-h">' + hinh(x.anh[0], x.ten, 600) + '</span>' +
        '<small>Mã ' + e(x.ma) + '</small><b>' + e(x.ten) + '</b></a>';
    }).join('');
    sec.hidden = false;
    var ray = sec.querySelector('.vd-ray'), dai = $('#vntDaiDs'), thanh = $('#vntDaiP'), so = $$('#vntDaiDs .vd-so');
    var mq = matchMedia('(min-width: 900px)'), lech = 0, p = 0, pt = 0, raf = 0;
    function doLai() {
      var ghim = mq.matches && !IT && !$('.vnt-ls2.chay');   /* 14/12: Lịch sử đã ghim (logo phóng to) → dải món vuốt ngang thường, tránh hai đoạn ghim liền nhau */
      sec.classList.toggle('ghim', ghim);
      if (!ghim) { sec.style.height = ''; dai.style.transform = ''; so.forEach(function (s) { s.style.removeProperty('--tre'); }); return; }
      lech = Math.max(0, dai.scrollWidth - ray.clientWidth + parseFloat(getComputedStyle(ray).paddingLeft) * 2);
      sec.style.height = (innerHeight + lech) + 'px';
      cuon();
    }
    function cuon() {
      if (!sec.classList.contains('ghim')) {   // vuốt ngang: thanh tiến trình theo vị trí cuộn ngang
        var m = ray.scrollWidth - ray.clientWidth; thanh.style.setProperty('--p', m > 0 ? (ray.scrollLeft / m).toFixed(3) : 0); return;
      }
      var r = sec.getBoundingClientRect();
      p = kep(-r.top / Math.max(1, lech), 0, 1);
      dai.style.transform = 'translate3d(' + (-p * lech).toFixed(1) + 'px,0,0)';
      thanh.style.setProperty('--p', p.toFixed(4));
      if (!raf) raf = requestAnimationFrame(tre);
    }
    var luc = 0;
    function tre(now) {   // số mã đuổi theo chậm hơn
      raf = 0; pt += (p - pt) * (1 - Math.pow(.88, luc ? Math.min(4, (now - luc) / 16.67) : 1)); luc = now;
      var d = kep((p - pt) * lech * .18, -48, 48);   // trễ tối đa 48px: số không trôi sang thẻ bên cạnh
      so.forEach(function (s) { s.style.setProperty('--tre', d.toFixed(1)); });
      if (Math.abs(p - pt) > .0005) raf = requestAnimationFrame(tre); else luc = 0;
    }
    addEventListener('scroll', cuon, {passive: true}); ray.addEventListener('scroll', cuon, {passive: true});
    addEventListener('resize', doLai); if (mq.addEventListener) mq.addEventListener('change', doLai);
    doLai();
  }
})();

/* ================= CÁCH CHỌN TỪNG MÓN (14/12) =================
   Các bước lấy chữ từ cài đặt web (quy.b1…b3 — sửa ở app); bước chụp ảnh lấy đúng ý câu Hỏi đáp "Ảnh trên web có phải ảnh thật?".
   Ô "Charm vàng" lấy nguyên câu lưu ý trong chính sách (chinhSach.luuY) nếu có. */
if (TRANG === 'cach-chon') (function () {
  var v = ND.van || {};
  dauDong($('.cc-dau')); chomSao($('.cc-dau'));   /* 17/12: chuyển động đầu trang + chòm sao, dùng chung với trang Câu chuyện (hai hàm ở cuối tệp) */
  var luuY = ((CH.chinhSach || {}).luuY || [])[0];
  /* 16/12 NHẬT KÝ MỘT CHUYẾN NHẬP HÀNG — anh kể quy trình đi nhập hàng, chê bản thẻ chữ "toàn là text", rồi dặn:
     "chia sẻ như kể lại một hành trình, có ảnh video minh hoạ, tham khảo lucianlabs".
     · Lời kể bám đúng lời anh (xưng "mình"), không thêm chi tiết anh chưa kể; chặng cuối lấy từ cài đặt web (quy.b3 — sửa ở app).
     · Ảnh / video thật cắt từ kho video của anh (img/cach-chon/, video không tiếng 3–7 giây, lặp) — chọn đoạn chỉ thấy tay và ngọc.
     · lucian #318 (scroll-draw-route): đường nối các chặng bằng đường cong C a.x my b.x my b.x b.y, vẽ tới đâu theo độ cuộn tới đó
       (mốc = 55% chiều cao màn hình như bản gốc), máy bay nhỏ M12 0L-8 -8L-4 0L-8 8z bay ở đầu nét và quay theo hướng đường;
       tới chặng nào chấm chặng đó bật (lò xo .45s) và lời kể hiện ra (mờ .35s, trượt 10px + phóng nhẹ .5s lò xo).
     · lucian #282 (clip-reveal-photos): ảnh / video hé mở từ khe giữa — --c đi từ 1 (khép) về 0 (mở) khi mép trên đi từ 90% xuống 42% màn hình;
       khe = inset(0 c·46%), hình bên trong scale(1 + c·.3), chú thích mờ 1 − c·3 và trượt c·30px.
     Người dùng tắt chuyển động: đường vẽ sẵn, mọi chặng hiện sẵn, video đứng yên ở ảnh tĩnh. */
  var NK = [
    {noi: 'Bắc Ninh', t: 'Lên đường', n: ['Mỗi đợt nhập hàng, mình sang tận Myanmar hoặc Trung Quốc để tự tay chọn từng món.', 'Có khi chủ hàng báo về một lô đẹp, mình bay ngay trong ngày để kịp tới xem.']},
    {noi: 'Myanmar', t: 'Một sạp riêng giữa chợ ngọc', n: ['Ở Myanmar, Ngọc Trầm có một sạp hàng riêng. Các thương nhân mang ngọc tới tận bàn để chào hàng.', 'Món nào mình cũng cầm lên xem trước đã.'],
      vd: ['myanmar-sap', 'Bàn chọn vòng ở chợ ngọc Myanmar'], anh: ['anh-cho-ngoc', 'Một góc chợ ngọc']},
    {noi: 'Myanmar', t: 'Chọn bằng mắt trước', n: ['Món nào cũng được chọn lọc bằng mắt thường trước: màu, độ trong, vân ngọc.', 'Nhà mình chỉ lấy hàng từ trung phẩm trở lên. Ngọc rẻ bất thường trên mạng dễ là ảnh một kiểu, hàng tới tay một kiểu.'],
      vd: ['chon-bang-mat', 'Soi một viên đá thô ở sạp']},
    {noi: 'Myanmar', t: 'Có giấy sẵn, vẫn đem đi kiểm định', n: ['Món nào định lấy, mình đem đi kiểm định rồi mới chốt, kể cả khi thương nhân đã có giấy sẵn.', 'Nhập hàng nhiều năm, Ngọc Trầm đã có quá nhiều bài học về hàng giả.'],
      vd: ['kiem-dinh', 'Đem từng món đi kiểm định trước khi chốt'], anh: ['anh-tui-giay', 'Giấy kiểm định trả về sau khi soi']},
    {noi: 'Trung Quốc', t: 'Xưởng ngọc và những sạp quen', n: ['Ở Trung Quốc, Ngọc Trầm có xưởng gia công ngọc, nên phôi mua ở đây thường được chế tác ngay.', 'Mình còn tới các chợ ngọc lớn, lấy hàng ở những sạp uy tín của người thân: giá tốt, chất lượng bảo đảm thì mới lấy. Bạn hàng làm ăn với nhau lâu năm nên mình rất tin.'],
      /* 16/12 anh thêm thư mục video "nhặt hàng tháng 11": lấy đoạn soi đèn (chỉ thấy tay) và đoạn chồng vòng trên phong bì */
      vd: [['xuong-ngoc', 'Xưởng gia công ngọc'], ['nhat-soi-den', 'Soi đèn từng chiếc vòng trước khi nhặt'], ['nhat-lo-vong', 'Một lô vòng ở sạp quen']]},
    /* 16/12 anh chê video khay charm xấu, dặn chặng này dùng ẢNH BẢN VẼ / ẢNH VẼ TAY. Chưa có ảnh nên chặng chỉ có chữ (không để hình tạm).
       Có ảnh thì chép vào img/cach-chon/ rồi thêm:  anh: [['ban-ve-1', 'chú thích'], ['ban-ve-2', 'chú thích']]  — từ 2 hình là tự thành slide kéo. */
    {noi: 'Trung Quốc', t: 'Gửi phôi tới xưởng vàng', n: ['Với món chế tác vàng, mình đem phôi tới một xưởng vàng quen. Xưởng vẽ thiết kế, hoặc các bạn nhân viên nhà mình phác thảo sơ để xưởng vẽ chi tiết.', 'Chốt bản vẽ với xưởng rồi mới làm.']},
    /* thành quả: ảnh thật các món chế tác vàng 14K đang có trên web (điền sau khi tải dữ liệu, xem TQ_UU bên dưới) */
    {noi: 'Trung Quốc', t: 'Thành quả: trang sức vàng 14K', n: ['Gia công xong, mình có những món trang sức vàng 14K như thế này. Bên này họ không làm vàng 10K, nước vàng lên rất đẹp.', 'Từ đó nhà mình có những món tinh xảo, không đụng hàng.'], sp: 1},
    {noi: 'Bắc Ninh', t: 'Hàng về tới nhà', n: ['Chọn xong, hàng được đóng gói gửi về Việt Nam. Về tới nhà, chúng mình kiểm hàng, nhập từng mã và chụp tỉ mỉ từng món.', 'Món tới tay bạn là chính món trong ảnh. Có những món nhà mình chỉ làm đúng một chiếc, không có chiếc thứ hai.'],
      vd: ['kiem-hang', 'Lô vòng vừa về tới cửa hàng']},
    {noi: 'Tới tay bạn', t: v['quy.b3t'] || 'Đóng hộp & gửi đi', n: [v['quy.b3n'] || 'Mỗi món được kiểm tra lần cuối, gửi video cho bạn xem trước, rồi đóng hộp cẩn thận và giao tận nơi.'],
      vd: ['dong-hop', 'Đóng hộp tại cửa hàng']}
  ];
  var nk = $('#ccNk');
  if (nk) nk.innerHTML = '<svg class="nk-svg" aria-hidden="true" focusable="false"><path class="nk-nen"/><path class="nk-ve"/><path class="nk-bay" d="M12 0L-8 -8L-4 0L-8 8z"/></svg><ol class="nk-ds">' + NK.map(function (x, i) {
    var ds = (x.vd ? (typeof x.vd[0] === 'string' ? [x.vd] : x.vd) : []).map(function (h) { return ['vd'].concat(h); }).concat((x.anh ? (typeof x.anh[0] === 'string' ? [x.anh] : x.anh) : []).map(function (h) { return ['anh'].concat(h); })), doi = ds.length > 1 || x.sp;
    var hinh2 = ds.map(function (h) {
      return h[0] === 'vd'
        ? '<figure class="nk-mo nk-vd"><div class="nk-khe cc-vd"><video muted loop playsinline preload="none" data-poster="img/cach-chon/' + h[1] + '.jpg" data-src="img/cach-chon/' + h[1] + '.mp4" aria-label="' + e(h[2]) + '"></video></div>' + (doi ? '' : '<figcaption>' + e(h[2]) + '</figcaption>') + '</figure>'
        : '<figure class="nk-mo nk-anh"><div class="nk-khe"><img src="img/cach-chon/' + h[1] + '.jpg" alt="' + e(h[2]) + '" loading="lazy" decoding="async" draggable="false"></div>' + (doi ? '' : '<figcaption>' + e(h[2]) + '</figcaption>') + '</figure>';
    }).join('');
    /* chặng có từ 2 hình → slide kéo (anh dặn 16/12): hình đang xem to, hình kề bên nhỏ; kéo hoặc bấm tới hình nhỏ thì nó to ra */
    if (doi) hinh2 = '<div class="nk-hinh nk-keo"' + (x.sp ? ' id="ccTq"' : '') + ' style="--p:0"><div class="nk-ray">' + hinh2 + '</div><div class="nk-chan"><div class="nk-ct">' + ds.map(function (h) { return '<span>' + e(h[2]) + '</span>'; }).join('') + '</div>' +
      '<div class="nk-diem">' + ds.map(function (h, k) { return '<button type="button" aria-label="Xem hình ' + (k + 1) + ': ' + e(h[2]) + '"><i></i></button>'; }).join('') + '</div></div></div>';
    else if (hinh2) hinh2 = '<div class="nk-hinh">' + hinh2 + '</div>';
    return '<li class="nk-o' + (i ? '' : ' nk-dau') + (hinh2 ? '' : ' nk-khong') + (doi ? ' nk-doi' : '') + '"><i class="nk-cham" aria-hidden="true"><i></i></i>' +
      '<div class="nk-chu"><small>' + (i ? 'Chặng ' + ('0' + i).slice(-2) + ' · ' : '') + e(x.noi) + '</small><h3>' + e(x.t) + '</h3>' + x.n.map(function (c) { return '<p>' + e(c) + '</p>'; }).join('') + '</div>' +
      hinh2 + '</li>';
  }).join('') + '</ol>';
  var nkSvg = nk && nk.querySelector('.nk-svg'), nkNen = nk && nk.querySelector('.nk-nen'), nkVe = nk && nk.querySelector('.nk-ve'), nkBay = nk && nk.querySelector('.nk-bay'),
      nkO = $$('#ccNk .nk-o'), nkMo = $$('.nk-mo, .nk-chan'), ccVd = $$('.cc-vd video'), nkL = 0, nkBang = [], nkCho = 0;
  function nkDo() {   // đo lại vị trí các chấm rồi dựng đường (#318: nối bằng đường cong, tay nắm ở giữa hai chặng theo chiều dọc)
    if (!nk) return;
    var kr = nk.getBoundingClientRect(); if (!kr.width) return;
    var P = nkO.map(function (o) { var c = o.querySelector('.nk-cham').getBoundingClientRect(); return [c.left + c.width / 2 - kr.left, c.top + c.height / 2 - kr.top]; });
    var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
    for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], my = ((a[1] + b[1]) / 2).toFixed(1); d += ' C' + a[0].toFixed(1) + ' ' + my + ' ' + b[0].toFixed(1) + ' ' + my + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); }
    nkSvg.setAttribute('width', kr.width); nkSvg.setAttribute('height', kr.height); nkSvg.setAttribute('viewBox', '0 0 ' + kr.width.toFixed(1) + ' ' + kr.height.toFixed(1));
    nkNen.setAttribute('d', d); nkVe.setAttribute('d', d);
    nkL = nkVe.getTotalLength(); nkVe.style.strokeDasharray = nkL.toFixed(1) + ' ' + nkL.toFixed(1);
    nkBang = []; for (var s = 0; s <= 400; s++) { var pt = nkVe.getPointAtLength(nkL * s / 400); nkBang.push([pt.y, nkL * s / 400]); }
    nkO.forEach(function (o, k) { o._l = k ? nkDai(P[k][1]) : 0; });
    ccXem();
  }
  function nkDai(y) {   // độ dài đường ứng với độ cao y
    if (!nkBang.length || y <= nkBang[0][0]) return 0;
    for (var i = 1; i < nkBang.length; i++) if (nkBang[i][0] >= y) return nkBang[i - 1][1] + (nkBang[i][1] - nkBang[i - 1][1]) * (y - nkBang[i - 1][0]) / Math.max(.01, nkBang[i][0] - nkBang[i - 1][0]);
    return nkL;
  }
  function ccAnh(vd) { if (vd.dataset.poster) { vd.poster = vd.dataset.poster; vd.removeAttribute('data-poster'); } }
  function ccChay(vd) {
    ccAnh(vd); if (IT) return;
    if (vd.dataset.src) { vd.src = vd.dataset.src; vd.removeAttribute('data-src'); }
    vd.muted = true;
    if (vd.paused) { var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }
  function ccXem() {
    nkCho = 0;
    var vh = innerHeight;
    if (nk && nkL) {
      var kr = nk.getBoundingClientRect();
      if (kr.bottom > -300 && kr.top < vh + 300) {
        var len = IT ? nkL : Math.max(0, Math.min(nkL, nkDai(vh * .55 - kr.top)));
        nkVe.style.strokeDashoffset = (nkL - len).toFixed(1);
        var p1 = nkVe.getPointAtLength(len), p2 = nkVe.getPointAtLength(Math.min(nkL, len + 2));
        nkBay.setAttribute('transform', 'translate(' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ') rotate(' + (len >= nkL - 1 ? 90 : Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI).toFixed(1) + ')');
        nkBay.style.opacity = IT || len >= nkL - 1 ? 0 : 1;
        nkO.forEach(function (o) { o.classList.toggle('on', len >= o._l - 2); });
      }
    }
    nkMo.forEach(function (f) {   // #282
      var r = (f.classList.contains('nk-chan') ? f.previousElementSibling : f).getBoundingClientRect();   /* chú thích + chấm của slide hiện cùng lúc với khung hình */
      if (r.bottom < -200 || r.top > vh + 200) return;
      f.style.setProperty('--c', IT ? 0 : Math.max(0, Math.min(1, (r.top - vh * .42) / (vh * .48))).toFixed(3));
    });
    var nhat = null, xaNhat = 1e9;   /* 25/12: hai phim chạy cùng lúc làm Chrome hạ cả trang xuống 30 khung/giây → chỉ phim gần giữa màn nhất chạy */
    ccVd.forEach(function (x) {
      var r = x.getBoundingClientRect();
      if (r.bottom > -vh * .8 && r.top < vh * 1.8) ccAnh(x);
      var fg = x.closest('.nk-ray .nk-mo'), dangXem = !fg || parseFloat(fg.style.getPropertyValue('--t') || 0) > .5;   /* trong slide kéo: chỉ hình đang xem mới chạy */
      var ck = x.closest('.cc-ck2-ds > li'); if (ck && CK_SAN.matches && !ck.classList.contains('on')) dangXem = false;   /* mục cam kết trên máy tính: 3 video xếp chồng, chỉ video của phần đang xem mới chạy */
      if (dangXem && r.width && r.bottom > vh * .12 && r.top < vh * .88) { var xa = Math.abs(r.top + r.height / 2 - vh / 2); if (xa < xaNhat) { xaNhat = xa; nhat = x; } }
    });
    ccVd.forEach(function (x) { if (x !== nhat && !x.paused) x.pause(); });
    if (nhat) ccChay(nhat);
  }
  function ccHen() { if (!nkCho) nkCho = requestAnimationFrame(ccXem); }
  /* 16/12 Bộ đổi cảnh tự chạy, dùng chung cho mục cam kết và mục "Đọc thông tin một món" (lucian #057 testimonial-carousel):
     cảnh đang xem có thanh / vòng đếm thời gian còn lại (--p đi từ 0 tới 1 trong o.ms), đầy thì sang cảnh kế.
     Tạm dừng khi chuột đang ở trong khối, khi có ô trong khối đang được chọn bằng bàn phím / vừa bấm, khi khối ra khỏi màn hình;
     người dùng tắt chuyển động thì không tự chạy, chỉ đổi khi bấm.
     o = {goc, xem (phần tử phải nằm trong màn hình thì mới chạy), nguong, n, ms, hien(i, cu, chieu), tienDo(i, p)} */
  function doiCanh(o) {
    var cur = 0, t0 = performance.now(), acc = 0, ly = {}, dung = false, raf = 0;
    function vong(now) {
      raf = 0; if (dung || IT) return;
      var p = Math.max(0, Math.min(1, (acc + now - t0) / o.ms));
      o.tienDo(cur, p);
      if (p >= 1) toi(cur + 1, 1);
      raf = requestAnimationFrame(vong);
    }
    function tinh() {
      var d = false, k; for (k in ly) if (ly[k]) d = true;
      if (d === dung) return;
      if (d) acc += performance.now() - t0; else t0 = performance.now();
      dung = d; if (!dung && !raf && !IT) raf = requestAnimationFrame(vong);
    }
    function nghi(k, v) { ly[k] = !!v; tinh(); }
    function toi(i, chieu) {
      i = (i % o.n + o.n) % o.n; if (i === cur) return;
      var cu = cur; cur = i; o.hien(i, cu, chieu || (i > cu ? 1 : -1)); acc = 0; t0 = performance.now();
    }
    o.goc.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') nghi('chuot', true); });
    o.goc.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') nghi('chuot', false); });
    o.goc.addEventListener('focusin', function () { nghi('chon', true); });
    o.goc.addEventListener('focusout', function (ev) { if (!o.goc.contains(ev.relatedTarget)) nghi('chon', false); });
    if ('IntersectionObserver' in window) {
      ly.xa = true; dung = true;
      new IntersectionObserver(function (es) { nghi('xa', !es[es.length - 1].isIntersecting); }, {threshold: o.nguong || 0}).observe(o.xem || o.goc);
    } else raf = requestAnimationFrame(vong);
    return {toi: toi, nghi: nghi, dang: function () { return cur; }};
  }
  /* 16/12 mục cam kết: 3 phần, mỗi phần một video (anh: "có 3 phần mỗi phần một video hoặc ảnh minh hoạ").
     Điện thoại: mỗi phần là một thẻ, video rồi chữ, video nào vào màn hình thì chạy.
     Máy tính: 3 video xếp chồng ở cột trái; phần đang xem (tự chạy 5,2 giây một phần, rê chuột / bấm / Tab tới phần nào thì xem phần đó)
     hiện video của nó, hai phần kia chữ dịu đi; vạch vàng trên đầu phần đang xem là thời gian còn lại. */
  var CK_SAN = matchMedia('(min-width:900px)');
  (function () {
    var kh = $('#ccCk'); if (!kh) return;
    var li = [].slice.call(kh.querySelectorAll('.cc-ck2-ds > li')); if (li.length < 2) return;
    var bo = doiCanh({goc: kh, n: li.length, ms: 5200, nguong: .35,
      hien: function (i) {
        li.forEach(function (o, k) {
          o.classList.toggle('on', k === i); o.style.setProperty('--p', 0);
          if (k === i) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current');
        });
        ccHen();
      },
      tienDo: function (i, p) { li[i].style.setProperty('--p', p.toFixed(3)); }});
    function rong() {
      var r = CK_SAN.matches; bo.nghi('hep', !r);
      li.forEach(function (o) { if (r) o.tabIndex = 0; else o.removeAttribute('tabindex'); });
      ccHen();
    }
    li.forEach(function (o, k) {
      o.addEventListener('click', function () { if (CK_SAN.matches) bo.toi(k); });
      o.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse' && CK_SAN.matches) bo.toi(k); });
      o.addEventListener('focus', function () { if (CK_SAN.matches) bo.toi(k); });
    });
    if (CK_SAN.addEventListener) CK_SAN.addEventListener('change', rong); else if (CK_SAN.addListener) CK_SAN.addListener(rong);
    rong();
  })();
  /* Slide kéo các hình của một chặng. p = vị trí đang xem (0 = hình 1, 1 = hình 2…, lẻ khi đang kéo dở); mỗi hình có độ gần t = 1 − |p − i|:
     hình đang xem rộng 62% khung, hình kề bên 34%, cách nhau 4%; hình xa hơn nằm ngoài khung. Có hình sau thì hình đang xem nằm sát trái
     và hình sau ló bên phải; tới hình cuối thì hình trước ló bên trái.
     Cách kéo + đà + dừng lấy theo lucian #339 đã dùng ở hàng gợi ý trang sản phẩm (keoNgang trong chi-tiet.js): nhích quá 6px mới tính là kéo,
     vận tốc đo trong 100ms cuối, điểm rơi = vị trí + vận tốc × 320, trượt về hình gần điểm rơi nhất trong 420–950ms theo 1 − (1 − t)⁴. */
  function nkKeo(kh) {
    function tim(s) { return [].slice.call(kh.querySelectorAll(s)); }   /* $$ của web chỉ tìm cả trang, không nhận gốc */
    var ray = kh.querySelector('.nk-ray'), o = tim('.nk-mo'), chu = tim('.nk-ct > *'), nut = tim('.nk-diem button'), n = o.length, p = 0, hoat = 0, keo = null, vua = 0;
    if (n < 2) return;
    function dat(v) {
      p = Math.max(0, Math.min(n - 1, v)); kh.style.setProperty('--p', p.toFixed(4));
      var x = -38 * Math.max(0, Math.min(n - 2, p));
      for (var i = 0; i < n; i++) {
        var g = Math.max(0, 1 - Math.abs(p - i)), s = g.toFixed(4);
        o[i].style.setProperty('--t', s); o[i].style.left = x.toFixed(3) + '%'; x += 34 + 28 * g + 4;
        if (chu[i]) chu[i].style.setProperty('--t', s); if (nut[i]) nut[i].style.setProperty('--t', s);
      }
      ccHen();
    }
    function tam() { return Math.max(1, ray.clientWidth * (n > 2 ? .5 : .28)); }   /* quãng tay kéo để sang hẳn hình kế */
    function huy() { if (hoat) { cancelAnimationFrame(hoat); hoat = 0; } }
    function xong() {
      var i = Math.round(p);
      nut.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      chu.forEach(function (c, k) { c.classList.toggle('on', k === i); });
    }
    function truot(dich) {
      dich = Math.max(0, Math.min(n - 1, Math.round(dich)));
      huy(); var tu = p, d = dich - tu;
      if (IT || Math.abs(d) < .002) { dat(dich); xong(); return; }
      var t0 = performance.now(), ms = Math.min(950, Math.max(420, Math.abs(d) * tam() * 1.1));
      hoat = requestAnimationFrame(function b(now) {
        var k = Math.min(1, (now - t0) / ms); dat(tu + d * (1 - Math.pow(1 - k, 4)));
        if (k < 1) hoat = requestAnimationFrame(b); else { hoat = 0; xong(); }
      });
    }
    dat(0); xong(); kh.classList.add('san');
    ray.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
    /* 16/12 anh vuốt 2 ngón trên bàn di không kéo được slide → nhận cả cuộn ngang (bàn di, chuột lăn ngang, Shift + lăn).
       Hình đi theo ngón tay; ngừng vuốt 110ms thì về hình gần nhất — đã vuốt quá 15% thì đi tiếp theo chiều vuốt.
       Cuộn dọc không đụng tới, trang vẫn cuộn như thường. Chặn luôn cử chỉ "lùi trang" của trình duyệt khi vuốt ngang trên slide. */
    var lan = 0, lanTu = null, lanBo = 0;
    ray.addEventListener('wheel', function (ev) {
      var dx = ev.deltaX, dy = ev.deltaY;
      if (ev.shiftKey && !dx) { dx = dy; dy = 0; }
      if (Math.abs(dx) <= Math.abs(dy)) return;
      ev.preventDefault();
      if (ev.deltaMode === 1) dx *= 16;
      if (performance.now() < lanBo && Math.abs(dx) < 8) return;   /* đuôi quán tính của bàn di sau khi đã bắt đầu trượt về chỗ: bỏ qua */
      huy(); if (lanTu === null) lanTu = p;
      dat(p + dx / tam());
      clearTimeout(lan);
      lan = setTimeout(function () {
        var d = p - lanTu; lanTu = null; lanBo = performance.now() + 700;
        truot(Math.abs(d) > .15 ? (d > 0 ? Math.ceil(p - .001) : Math.floor(p + .001)) : p);
      }, 110);
    }, {passive: false});
    ray.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button) return;
      huy(); keo = {x: ev.clientX, p: p, id: ev.pointerId, dang: false, mau: [[ev.timeStamp, p]]};
    });
    ray.addEventListener('pointermove', function (ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var dx = ev.clientX - keo.x;
      if (!keo.dang) { if (Math.abs(dx) < 6) return; keo.dang = true; try { ray.setPointerCapture(ev.pointerId); } catch (er) {} ray.classList.add('dang-keo'); }
      dat(keo.p - dx / tam());
      keo.mau.push([ev.timeStamp, p]);
      while (keo.mau.length > 2 && ev.timeStamp - keo.mau[0][0] > 100) keo.mau.shift();
    });
    function tha(ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var k = keo; keo = null;
      if (!k.dang) { if (ev.type === 'pointercancel') truot(p); return; }   /* máy lấy cử chỉ để cuộn dọc: về hình gần nhất */
      ray.classList.remove('dang-keo'); vua = 1; setTimeout(function () { vua = 0; }, 60);
      var a = k.mau[0], b = k.mau[k.mau.length - 1], v = b[0] > a[0] && ev.timeStamp - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
      truot(Math.max(Math.round(k.p) - 1, Math.min(Math.round(k.p) + 1, p + v * 320)));   /* mỗi lần vung tay đi tối đa một hình */
    }
    ray.addEventListener('pointerup', tha); ray.addEventListener('pointercancel', tha);
    ray.addEventListener('click', function (ev) {   /* bấm vào hình nào thì hình đó to ra; vừa kéo xong thì không tính là bấm */
      if (vua) { vua = 0; return; }
      var f = ev.target.closest('.nk-mo'); truot(f ? o.indexOf(f) : p);
    });
    nut.forEach(function (b, k) { b.addEventListener('click', function () { truot(k); }); });
  }
  $$('.nk-keo').forEach(function (kh) { if (kh.id !== 'ccTq') nkKeo(kh); });
  /* Chặng "Thành quả": ảnh thật các món chế tác vàng 14K đang còn hàng trên web. Ưu tiên các món em đã xem ảnh (16/12, ảnh rõ, không chữ đè);
     món nào bán hết thì tự rút khỏi slide, thiếu thì lấy thêm nhẫn / lắc / charm 14K chế tác nước ngoài khác. Dưới 2 món thì bỏ khung hình. */
  var TQ_UU = ['SP023206', 'SP026895', '23139', 'SP023271', 'SP025826', 'SP026903', '25146', 'SP023215', 'SP023199', 'SP026902'];
  taiDuLieu.then(function () {
    var kh = $('#ccTq'); if (!kh) return;
    var ung = [];
    ['nhan', 'lac', 'charm', 'khuyen'].forEach(function (l) { ung = ung.concat(conHang(l).filter(function (y) { return y.nn && y.anh && y.anh.length && /14k/i.test(y.ten); })); });
    var chon = [], ten = {};
    TQ_UU.forEach(function (m) { var y = ung.filter(function (z) { return String(z.ma) === m; })[0]; if (y && !ten[y.ten]) { ten[y.ten] = 1; chon.push(y); } });
    ung.forEach(function (y) { if (chon.length < 6 && !ten[y.ten]) { ten[y.ten] = 1; chon.push(y); } });
    chon = chon.slice(0, 6);
    if (chon.length < 2) { kh.remove(); nkDo(); return; }
    kh.querySelector('.nk-ray').innerHTML = chon.map(function (y) {
      return '<figure class="nk-mo nk-anh"><div class="nk-khe"><img src="' + anh(y.anh[0], 800) + '" alt="' + e(y.ten) + '" loading="lazy" decoding="async" draggable="false"></div></figure>';
    }).join('');
    kh.querySelector('.nk-ct').innerHTML = chon.map(function (y) { return '<a href="' + linkSp(y) + '">' + e(y.ten) + ' <span aria-hidden="true">→</span></a>'; }).join('');
    kh.querySelector('.nk-diem').innerHTML = chon.map(function (y, k) { return '<button type="button" aria-label="Xem hình ' + (k + 1) + ': ' + e(y.ten) + '"><i></i></button>'; }).join('');
    nkMo = $$('.nk-mo, .nk-chan'); nkKeo(kh); ccXem();
  });
  addEventListener('scroll', ccHen, {passive: true}); addEventListener('resize', nkDo);
  nkDo(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(nkDo);
  setTimeout(nkDo, 700); setTimeout(nkDo, 2000);
  if (nk && window.ResizeObserver) new ResizeObserver(nkDo).observe(nk);

  /* Mục "Đọc thông tin một món" (16/12 lần 2, anh: "dùng nhiều sản phẩm làm minh hoạ, nội dung bên phải thay đổi có animation"):
     lấy tối đa 10 MÓN THẬT đang còn hàng (chuỗi có charm, vòng khối, nhẫn vàng, charm vàng chế tác, mặt dây, lắc, khuyên). Ảnh bên trái lần lượt
     đổi món, 6 dòng bên phải đổi theo đúng thông tin của món đó. Dòng 1, 2, 6 món nào cũng có; dòng 3–5 tuỳ loại.
     Chữ giải thích lấy từ dữ liệu / mô tả của chính món (hàm cau), loại nào thiếu dữ liệu thì bỏ loại đó, không để chữ tạm; không còn món nào thì ẩn cả mục.
     Hàng ảnh nhỏ (điện thoại: ngay dưới ảnh lớn; máy tính: đầu cột phải, trên 6 dòng, để không bị khuất mép dưới màn hình) + vòng đếm theo lucian #057 (ảnh đang xem to ra 44 → 58px, vòng quanh nó đầy dần theo thời gian còn lại; kéo ảnh lớn quá 50px thì sang món kế).
     Chữ đổi theo #020 (dòng giá trị lăn lên: bản mới từ dưới trồi lên, bản cũ trượt lên rồi mờ, .5s nảy + .3s mờ); nhãn và lời giải thích
     mờ đi rồi hiện lại nhích 6px trong .45s. Ô nào hai món trùng chữ thì dùng chung một bản nên đứng yên, chỉ chỗ khác mới chuyển động.
     Mỗi ô chữ là một chồng các bản đặt trùng chỗ nhau (cao bằng bản dài nhất) nên đổi món không làm trang xô lệch. */
  taiDuLieu.then(function () {
    var hop = $('#ccMon'); if (!hop) return;
    function mo(x) { return String(x.moTaWeb || x.mo_ta || '').replace(/\s+/g, ' '); }
    function cau(x, re) { var c = mo(x).split(/\.\s+/).filter(function (s) { return re.test(s); })[0]; return c ? e(c.replace(/\.+$/, '')) + '.' : ''; }
    function giua(ds) { return ds[Math.floor(ds.length / 2)]; }   /* món tầm giữa, không lấy món đắt nhất */
    function coAnh(x) { return x.anh && x.anh.length; }
    function chatLieu(x) { var m = /(vàng\s*\d+K|bạc\s*925)/i.exec(x.ten + ' ' + mo(x)); return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).replace(/\s+/, ' ') : ''; }
    var DO_TAY = ' Chưa chắc cỡ tay, xem <a href="chon-size.html">hướng dẫn đo cỡ tay</a>.', LY = 'Kích thước ghi theo ly (1 ly = 1 mm).',
        CO = /Kích thước ([\d,]+ × [\d,]+) ly/, chon = [];
    /* 16/12 lần 3 (anh: "5 mẫu thấy hơi ít", "dùng charm chế tác, không dùng charm ngọc trơn"): tối đa 10 món.
       Mỗi loại trả về 1–2 món; xếp xen kẽ để hàng ảnh nhỏ đủ loại trước rồi mới tới món thứ hai của chuỗi, vòng, nhẫn. */
    var TUOI = 'Tuổi vàng ghi ngay trong tên món.', NN = /chế tác nước ngoài/;
    function hai(ds, uu) {   /* 2 món khác tên: món được ưu tiên (nếu có) hoặc món tầm giữa, rồi một món ở khoảng 1/5 phía giá cao */
      var a = (uu && ds.filter(uu)) || [], kq = [a[0] || giua(ds), a[1] || ds[Math.floor(ds.length / 5)]].filter(Boolean);
      return kq[1] && kq[1].ten === kq[0].ten ? [kq[0]] : kq;
    }
    function vangNN(loai, dong3) {   /* món vàng chế tác nước ngoài: chất liệu, chế tác, và một dòng riêng của loại */
      return hai(conHang(loai).filter(function (y) { return coAnh(y) && y.nn && /^vàng/i.test(chatLieu(y)) && NN.test(mo(y)) && dong3[2].test(mo(y)); }),
                 function (y) { return TQ_UU.indexOf(y.ma) >= 0; }).map(function (x) {
        return [x, [['Chất liệu', chatLieu(x), TUOI], ['Chế tác', 'Chế tác nước ngoài', cau(x, NN)], [dong3[0], dong3[1], dong3[3] || cau(x, dong3[2])]]];
      });
    }
    var LOAI = {
      chuoi: hai(conHang('chuoi').filter(function (x) { return coAnh(x) && x.nn && x.tp && x.tp.length >= 2 && /\d+\s*ly/i.test(x.ten); })).map(function (x) {
        return [x, [
          ['Cỡ hạt', (x.ten.match(/(\d+(?:[.,]\d+)?)\s*ly/i) || [])[1] + ' ly', 'Cỡ hạt ghi theo ly (1 ly = 1 mm). Hạt càng lớn chuỗi càng đầy tay.' + DO_TAY],
          ['Charm đi kèm', x.tp.length + ' chi tiết', e(x.tp.slice(0, 3).join(' · ')) + (x.tp.length > 3 ? ' …' : '') + '. Trang món liệt kê đủ từng charm và tuổi vàng của charm đó.'],
          ['Charm vàng', 'Chế tác nước ngoài', e(luuY || 'Charm vàng là charm trang sức, không phải vàng tích sản.')]
        ]];
      }),
      vong: (function () {
        var SO = /Ni ([\d,]+) mm, bản ([\d,]+) mm, dày ([\d,]+) mm/;
        return hai(conHang('vong').filter(function (y) { return coAnh(y) && SO.test(mo(y)) && /một khối ngọc liền/.test(mo(y)); })).map(function (x) {
          var m = SO.exec(mo(x));
          return [x, [
            ['Ni vòng', m[1] + ' mm', 'Ni là đường kính lòng trong của vòng.' + DO_TAY],
            ['Bản và độ dày', 'Bản ' + m[2] + ' · dày ' + m[3] + ' mm', x.ten.indexOf(m[1] + '-' + m[2] + '-' + m[3]) >= 0 ? 'Ba số trong tên món lần lượt là ni, bản và dày, tính bằng mm.' : 'Số đo thân vòng tính bằng mm.'],
            ['Thân vòng', 'Một khối ngọc liền', cau(x, /một khối ngọc liền/)]
          ]];
        });
      })(),
      nhan: vangNN('nhan', ['Cỡ nhẫn', 'Over size', /over size/]),
      charm: vangNN('charm', ['Cách dùng', 'Gắn vào chuỗi, vòng, lắc', /Gắn được vào chuỗi ngọc, vòng hoặc lắc/, 'Gắn được vào chuỗi ngọc, vòng hoặc lắc; xem thử cách phối ở trang <a href="thiet-ke.html">Tự thiết kế chuỗi</a>.']).slice(0, 1),   /* charm vàng chế tác, không lấy charm ngọc trơn */
      matday: [giua(conHang('matday').filter(function (y) { return coAnh(y) && chatLieu(y) && CO.test(mo(y)) && /Giá chưa kèm dây chuyền/.test(mo(y)); }))].filter(Boolean).map(function (x) {
        return [x, [
          ['Chất liệu', chatLieu(x), /^vàng/i.test(chatLieu(x)) ? TUOI : 'Chất liệu ghi ngay trong tên món.'],
          ['Kích thước', CO.exec(mo(x))[1] + ' ly', LY],
          ['Dây chuyền', 'Chưa kèm dây', cau(x, /Giá chưa kèm dây chuyền/)]
        ]];
      }),
      lac: vangNN('lac', ['Cách đeo', 'Đeo riêng hoặc đeo chồng', /Lắc dáng mảnh/]).slice(0, 1),
      khuyen: vangNN('khuyen', ['Cách đeo', 'Hằng ngày lẫn đi tiệc', /Khuyên nhỏ gọn/]).slice(0, 1)
    };
    ['chuoi', 'vong', 'nhan', 'charm', 'matday', 'lac', 'khuyen'].forEach(function (k) { if (LOAI[k][0]) chon.push(LOAI[k][0]); });
    ['chuoi', 'vong', 'nhan'].forEach(function (k) { if (LOAI[k][1]) chon.push(LOAI[k][1]); });
    chon = chon.filter(function (c) { return c[1].every(function (d) { return d[1] && d[2]; }); }).slice(0, 10);
    var n = chon.length;
    if (!n) { hop.closest('section').hidden = true; return; }
    var dong = chon.map(function (c) {
      var x = c[0], nhieu = x.toiDa > 1;
      return [
        ['Mã sản phẩm', x.ma, 'Mỗi món có một mã riêng. Gửi mã cho cửa hàng là đúng món bạn hỏi, kể cả khi cần bảo hành sau này.'],
        nhieu ? ['Ảnh thật', x.anh.length + ' ảnh thật của mẫu này', 'Ảnh cửa hàng tự chụp. Muốn xem kỹ hơn, bạn cứ nhắn xin thêm video trước khi chốt.']
              : ['Ảnh thật', x.anh.length + ' ảnh của chính món này', 'Không phải ảnh mẫu. Muốn xem kỹ hơn, bạn cứ nhắn xin thêm video trước khi chốt.']
      ].concat(c[1], [
        ['Số lượng', nhieu ? 'Có sẵn ' + x.toiDa + ' chiếc' : 'Độc bản', nhieu ? 'Ngọc tự nhiên nên vân và sắc mỗi chiếc có thể khác nhẹ so với ảnh.' : 'Món bạn nhận là chính món trong ảnh.']
      ]);
    });
    var chong = [];   /* chong[k][i] = bản thứ mấy của ô chữ k dùng cho món i */
    function taoChong(the, lop, cac) {
      var khac = [], map = cac.map(function (s) { var k = khac.indexOf(s); return k < 0 ? khac.push(s) - 1 : k; });
      chong.push(map);
      return '<' + the + ' class="cc-ch' + lop + '" data-ch>' + khac.map(function (s, k) {
        return '<span class="cc-ch-o' + (k === map[0] ? ' on' : '') + '"' + (k === map[0] ? '' : ' aria-hidden="true"') + '>' + s + '</span>';
      }).join('') + '</' + the + '>';
    }
    /* 16/12 dòng "Ảnh thật" (lần 2, anh sửa lại ý): không còn dòng chữ phụ; các ảnh nhỏ của chính món đang xem nằm ngay dưới,
       bấm ảnh nào thì ảnh đó hiện lên ẢNH LỚN của món (không phải ô xem riêng bên cạnh). data-to = ảnh cỡ lớn, chỉ tải khi bấm. */
    function boAnh(x, dau) {
      return x.anh.slice(0, 10).map(function (id, k) {
        return '<button type="button" class="cc-tv-nut"' + (k ? '' : ' aria-current="true"') + ' data-to="' + anh(id, 900) + '" aria-label="Xem ảnh ' + (k + 1) + ' của ' + e(x.ten) + '"><img ' + (dau ? 'loading="lazy" src' : 'data-src') + '="' + anh(id, 160) + '" alt="" decoding="async" referrerpolicy="no-referrer" draggable="false"></button>';
      }).join('');
    }
    var VONG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="tr" cx="20" cy="20" r="18.5"/><circle class="pr" cx="20" cy="20" r="18.5" pathLength="100"/></svg>';
    hop.innerHTML = '<div class="cc-mon-trai" data-hien><div class="cc-mon-khung">' + chon.map(function (c, i) {
        var x = c[0], nguon = (i < 2 ? 'src' : 'data-src') + '="' + anh(x.anh[0], 900) + '"';
        return '<a class="cc-mon-anh' + (i ? '' : ' on') + '" href="' + linkSp(x) + '"' + (i ? ' aria-hidden="true" tabindex="-1"' : '') + '><img ' + nguon + ' alt="' + e(x.ten) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false">' +
          '<span class="cc-mon-ten"><small>Món đang có tại cửa hàng</small><b>' + e(x.ten) + '</b><i>' + gia(x.gia) + '</i></span></a>';
      }).join('') + '</div></div><div class="cc-mon-phai">' +
      (n > 1 ? '<div class="cc-mon-chon" data-hien><div class="cc-mon-day">' + chon.map(function (c, i) {
        return '<button type="button" class="cc-mon-nut"' + (i ? '' : ' aria-current="true"') + ' aria-label="Xem món ' + (i + 1) + ': ' + e(c[0].ten) + '"><i><img src="' + anh(c[0].anh[0], 160) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false"></i>' + VONG + '</button>';
      }).join('') + '</div><span class="cc-mon-dem" aria-hidden="true">1 / ' + n + '</span></div>' : '') +
      '<ol class="cc-mon-ds">' + dong[0].map(function (d, i) {
        function cot(j, thoat) { return dong.map(function (r) { return thoat ? e(r[i][j]) : r[i][j]; }); }
        return '<li data-hien style="--i:' + (i % 3) + ';--j:' + i + '"><span class="so">' + ('0' + (i + 1)).slice(-2) + '</span><div>' +
          taoChong('small', '', cot(0, 1)) + taoChong('b', ' cc-lan', cot(1, 1)) + (i === 1 ? '' : taoChong('p', '', cot(2))) +
          (i === 1 ? taoChong('span', ' cc-tv', chon.map(function (c, k) { return boAnh(c[0], !k); })) : '') + '</div></li>';
      }).join('') + '</ol></div>';
    theoDoi(hop);
    function taiTv(i) {
      var o = hop.querySelectorAll('.cc-tv > .cc-ch-o')[i]; if (!o) return;
      [].forEach.call(o.querySelectorAll('.cc-tv-nut img[data-src]'), function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
    }
    hop.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.cc-tv-nut'); if (!b) return;
      var a = hop.querySelector('.cc-mon-anh.on'); if (!a) return;
      [].forEach.call(b.parentNode.querySelectorAll('.cc-tv-nut'), function (t) { if (t === b) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      var lop = document.createElement('img'), lan = a._lan = (a._lan || 0) + 1;
      lop.className = 'cc-mon-lop'; lop.alt = ''; lop.decoding = 'async'; lop.referrerPolicy = 'no-referrer'; lop.draggable = false;
      lop.onload = function () {
        if (a._lan !== lan) return;   /* bấm nhanh nhiều ảnh: chỉ ảnh bấm sau cùng được hiện */
        var cu = [].slice.call(a.querySelectorAll('.cc-mon-lop'));
        a.insertBefore(lop, a.querySelector('.cc-mon-ten')); lop.getBoundingClientRect(); lop.classList.add('on');
        setTimeout(function () { cu.forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); }); }, 500);
      };
      lop.src = b.dataset.to;
      /* điện thoại: ảnh lớn nằm phía trên, có thể đã trôi khỏi màn hình → kéo trang lên vừa đủ để thấy ảnh lớn, nhưng không đẩy ảnh nhỏ vừa bấm ra khỏi màn hình */
      var kh = hop.querySelector('.cc-mon-khung').getBoundingClientRect(), dau = document.getElementById('dau'), tren = 8;
      if (dau && /fixed|sticky/.test(getComputedStyle(dau).position)) tren += Math.min(110, Math.max(0, dau.getBoundingClientRect().bottom));   /* #dau có thể cao hơn thanh nhìn thấy (chứa cả bảng menu) nên chặn ở 110px */
      var d = Math.min(tren - kh.top, innerHeight - 12 - b.getBoundingClientRect().bottom);
      if (d > 4) scrollBy({top: -d, behavior: IT ? 'auto' : 'smooth'});
    });
    if (n < 2) return;
    function tim(s) { return [].slice.call(hop.querySelectorAll(s)); }   /* $$ của web chỉ tìm cả trang, không nhận gốc */
    var oCh = tim('[data-ch]'), oAnh = tim('.cc-mon-anh'), nut = tim('.cc-mon-nut'), dem = hop.querySelector('.cc-mon-dem'), kg = hop.querySelector('.cc-mon-khung'), day = hop.querySelector('.cc-mon-day');
    function taiAnh(k) { var im = oAnh[k].querySelector('img'); if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
    var bo = doiCanh({goc: hop, xem: hop.querySelector('.cc-mon-chon'), nguong: .5, n: n, ms: 7000,
      hien: function (i, cu) {
        oCh.forEach(function (el, k) {
          var a = chong[k][cu], b = chong[k][i]; if (a === b) return;
          var cuO = el.children[a], moiO = el.children[b];
          cuO.classList.remove('on'); cuO.classList.add('ra'); cuO.setAttribute('aria-hidden', 'true');
          setTimeout(function () { cuO.classList.remove('ra'); }, 520);
          moiO.classList.remove('ra'); moiO.classList.add('on'); moiO.removeAttribute('aria-hidden');
        });
        oAnh.forEach(function (a, k) {
          a.classList.toggle('on', k === i);
          if (k === i) { a.removeAttribute('aria-hidden'); a.removeAttribute('tabindex'); } else { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; }
        });
        taiAnh(i); taiAnh((i + 1) % n); taiTv(i); taiTv((i + 1) % n);
        nut.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.style.setProperty('--p', 0); });
        dem.textContent = (i + 1) + ' / ' + n;
        if (day.scrollWidth > day.clientWidth + 2) {   /* nhiều món hơn bề ngang (điện thoại): tự trượt dải ảnh nhỏ để ảnh đang xem nằm giữa; chỉ cuộn dải, không đụng tới trang */
          var dich = nut[i].offsetLeft - (day.clientWidth - nut[i].offsetWidth) / 2;
          if (day.scrollTo && !IT) day.scrollTo({left: dich, behavior: 'smooth'}); else day.scrollLeft = dich;
        }
      },
      tienDo: function (i, p) { nut[i].style.setProperty('--p', p.toFixed(3)); }});
    nut.forEach(function (b, k) { b.addEventListener('click', function () { bo.toi(k); }); });
    function phim(ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); bo.toi(bo.dang() + 1, 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); bo.toi(bo.dang() - 1, -1); }
    }
    kg.addEventListener('keydown', phim); hop.querySelector('.cc-mon-chon').addEventListener('keydown', phim);
    /* kéo ảnh lớn sang ngang (#057): ảnh đi theo 60% quãng tay kéo, kéo quá 50px thì sang món kế / món trước; vừa kéo xong thì không tính là bấm vào link */
    var keo = null, vua = 0;
    kg.addEventListener('pointerdown', function (ev) { if (ev.pointerType === 'mouse' && ev.button) return; keo = {id: ev.pointerId, x: ev.clientX, dang: false}; });
    kg.addEventListener('pointermove', function (ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var dx = ev.clientX - keo.x;
      if (!keo.dang) { if (Math.abs(dx) < 6) return; keo.dang = true; try { kg.setPointerCapture(ev.pointerId); } catch (er) {} kg.classList.add('dang-keo'); }
      oAnh[bo.dang()].style.transform = 'translateX(' + (dx * .6).toFixed(1) + 'px)';
    });
    function tha(ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var k = keo, dx = ev.clientX - k.x; keo = null; if (!k.dang) return;
      kg.classList.remove('dang-keo'); oAnh.forEach(function (a) { a.style.transform = ''; });
      vua = 1; setTimeout(function () { vua = 0; }, 60);
      if (ev.type === 'pointerup' && Math.abs(dx) > 50) bo.toi(bo.dang() + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
    kg.addEventListener('pointerup', tha); kg.addEventListener('pointercancel', tha);
    kg.addEventListener('click', function (ev) { if (vua) { vua = 0; ev.preventDefault(); } }, true);
    kg.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
    /* vuốt 2 ngón trên bàn di (anh dùng bàn di Mac): gom quãng vuốt ngang, quá 50px thì đổi MỘT món rồi chờ hết đà vuốt (180ms không còn tín hiệu) mới nhận lần sau */
    var lanX = 0, lanKhoa = 0, lanHen = 0;
    kg.addEventListener('wheel', function (ev) {
      var dx = ev.deltaX, dy = ev.deltaY;
      if (ev.shiftKey && !dx) { dx = dy; dy = 0; }
      if (Math.abs(dx) <= Math.abs(dy)) return;
      ev.preventDefault();
      clearTimeout(lanHen); lanHen = setTimeout(function () { lanX = 0; lanKhoa = 0; }, 180);
      if (lanKhoa) return;
      lanX += ev.deltaMode === 1 ? dx * 16 : dx;
      if (Math.abs(lanX) > 50) { lanKhoa = 1; bo.toi(bo.dang() + (lanX > 0 ? 1 : -1), lanX > 0 ? 1 : -1); }
    }, {passive: false});
  });
  /* 16/12 mục "Khi món về tới tay bạn": lấy nguyên câu trong chính sách (sửa ở app là trang này đổi theo), không chép cứng.
     Lúc nhận = các câu nói về kiểm tra hàng / quay video; về sau = bảo hành. Nhóm nào không có câu thì ẩn nhóm đó, cả hai trống thì ẩn cả mục. */
  var sau = $('#ccSau');
  if (sau) {
    var luc = CHINH_SACH.giao.filter(function (x) { return /kiểm tra hàng|quay video/i.test(x); }).concat(CHINH_SACH.doi.slice(0, 1));
    var veSau = CHINH_SACH.bh.filter(function (x) { return !/^không bảo hành/i.test(x); });
    var o2 = function (tieu, ds, i) { return ds.length ? '<div class="meo" data-hien style="--i:' + i + '"><b>' + tieu + '</b><ul class="ds-tp">' + ds.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul></div>' : ''; };
    var h = o2('Lúc nhận hàng', luc, 0) + o2('Về sau', veSau, 1);
    if (h) sau.innerHTML = '<div class="cc-doc cc-doi">' + h + '</div><div class="cnang-di"><a class="nut" href="chinh-sach.html">Xem chính sách đầy đủ' + MUI_DI + '</a></div>';
    else sau.closest('section').hidden = true;
  }
  theoDoi($('#noi'));
  requestAnimationFrame(function () { setTimeout(function () { $$('.vnt-dau .tieu-de,.vnt-dau [data-hien]').forEach(function (x) { x.classList.add('hien'); }); }, 150); });
})();

/* ================= 404 ================= */
/* #089 số 0 ở giữa là la bàn: kim đuổi theo con trỏ bằng lò xo (vượt quá một chút rồi về), hai số 4 nghiêng về phía con trỏ.
   Không rê chuột thì kim chỉ về nút "Về trang chủ". */
if (TRANG === '404') (function () {
  var so = $('.so-404'), kim = $('.la-ban .kim'), lb = $('.la-ban'), ve = $('#ve404'); if (!so || !kim) return;
  var a = 0, va = 0, dich = 0, raf = 0, last = 0;
  function khung(now) {
    raf = 0;
    var dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now;
    if (IT) { a = dich; va = 0; } else { va += (200 * (dich - a) - 15 * va) * dt; a += va * dt; }
    kim.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
    if (Math.abs(va) > .05 || Math.abs(dich - a) > .05) raf = requestAnimationFrame(khung);
  }
  function chay() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(khung); } }
  function ngam(deg) { dich = a + ((((deg - a) % 360) + 540) % 360) - 180; chay(); }   // quay đường ngắn nhất
  function huong(x, y, nghieng) {
    var r = lb.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    ngam(Math.atan2(dx, -dy) * 180 / Math.PI);
    so.style.setProperty('--r', nghieng ? kep(dx / (innerWidth / 2), -1, 1).toFixed(3) : 0);
  }
  function veNha() { if (!ve) return; var r = ve.getBoundingClientRect(); huong(r.left + r.width / 2, r.top + r.height / 2, false); }
  if (CHUOT) {
    addEventListener('pointermove', function (ev) { huong(ev.clientX, ev.clientY, true); });
    document.documentElement.addEventListener('pointerleave', veNha);
  } else addEventListener('pointerdown', function (ev) { huong(ev.clientX, ev.clientY, true); setTimeout(veNha, 1600); });
  if (ve) { ve.addEventListener('focus', veNha); }
  a = -40; setTimeout(veNha, IT ? 0 : 500);
  addEventListener('resize', veNha);
})();

/* =========================================================
   ĐỢT 28/11 — chuyển động khi cuộn / xem cho từng trang (CSS cuối css/trang-phu-hu.css)
   #058 cẩm nang: thanh tiến độ đọc + "còn khoảng N phút đọc" · #461 thẻ nghiêng theo tay (cẩm nang)
   #426 số liệu lăn như đồng hồ đếm · #231 khung ảnh lớn dựng thẳng · #341 chòm sao ở đầu trang (về Ngọc Trầm)
   #318 đường giao hàng tự vẽ (chính sách) · #313 vòng tay co giãn theo cỡ tay (chọn size)
   #008 nút chép số điện thoại / địa chỉ (liên hệ) · #360 chữ 404 bay tung toé rồi ghép lại
   (Phần chung — tách chữ tiêu đề, lưới chấm, thẻ nổi lên… — nằm ở js/phu-dong.js, không làm lại ở đây.)
   ========================================================= */

/* #461 thẻ nghiêng theo tay khi rê chuột + một vệt sáng lướt ngang theo chuột. Chỉ máy có chuột; điện thoại / giảm chuyển động: bỏ.
   Dùng transform (perspective + rotate) — phần chung chỉ dùng translate / opacity / scale riêng nên không đè nhau. */
function nghiengTay(sel) {
  if (!CHUOT || IT) return;
  var the0 = null, ev0 = null, hen = 0;
  function ve() {
    hen = 0; var c = the0, ev = ev0; if (!c || !ev) return;
    var r = c.getBoundingClientRect(), px = kep((ev.clientX - r.left) / r.width, 0, 1), py = kep((ev.clientY - r.top) / r.height, 0, 1);
    c.style.transform = 'perspective(' + Math.round(1000 * soZ()) + 'px) rotateX(' + ((.5 - py) * 7).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 9).toFixed(2) + 'deg)';
    c.style.setProperty('--sx', ((1 - px) * 100).toFixed(1) + '%');
  }
  function roi(c) {
    c.classList.remove('nt-dang'); c.style.transform = ''; c.classList.add('nt-ve');
    clearTimeout(c._nt); c._nt = setTimeout(function () { c.classList.remove('nt-ve'); }, 750);
  }
  document.addEventListener('pointermove', function (ev) {
    if (ev.pointerType !== 'mouse') return;
    var c = ev.target.closest && ev.target.closest(sel);
    if (c && (c.hasAttribute('data-hien') && !c.classList.contains('hien') || /\bpd-(cho|len)\b/.test(c.className))) c = null;   // chưa hiện xong (kể cả hiệu ứng nổi lên của phu-dong) thì thôi
    if (c !== the0) {
      if (the0) roi(the0); the0 = c;
      if (c) {
        if (!c.querySelector(':scope > .nt-sang')) c.insertAdjacentHTML('beforeend', '<i class="nt-sang" aria-hidden="true"></i>');
        clearTimeout(c._nt); c.classList.remove('nt-ve'); c.classList.add('nt-dang');
      }
    }
    if (!c) return; ev0 = ev; if (!hen) hen = requestAnimationFrame(ve);
  }, {passive: true});
  document.documentElement.addEventListener('pointerleave', function () { if (the0) { roi(the0); the0 = null; } });
}

/* ---------- CẨM NANG ---------- */
if (TRANG === 'cam-nang') (function () {
  nghiengTay('#cnGiuTram .meo');

  /* #058 thanh tiến độ đọc mảnh màu vàng ngay dưới thanh đầu trang (đầu trang ẩn khi cuộn xuống thì thanh nhích lên mép màn hình),
     cùng chỉ báo nhỏ góc trái dưới "còn khoảng N phút đọc" — tính từ số chữ thật của bài (≈ 230 tiếng / phút). Hết bài: "Đã đọc xong". */
  var bai = $('#noi'); if (!bai) return;
  var thanh = document.createElement('div'); thanh.className = 'doc-thanh'; thanh.setAttribute('aria-hidden', 'true'); thanh.innerHTML = '<i></i>';
  var nhan = document.createElement('div'); nhan.className = 'doc-con'; nhan.setAttribute('aria-hidden', 'true');
  nhan.innerHTML = '<svg viewBox="0 0 20 20"><circle class="nen" cx="10" cy="10" r="8"/><circle class="chay" cx="10" cy="10" r="8" pathLength="100"/>' +
    '<path class="tich" d="M6.3 10.3l2.5 2.5 5-5.3" pathLength="1"/></svg><span></span>';
  document.body.appendChild(thanh); document.body.appendChild(nhan);
  var vach = thanh.firstChild, vong = nhan.querySelector('.chay'), chu = nhan.querySelector('span');
  var TOC = 230, tong = 0, hen = 0;
  function dem() {   // số tiếng (chữ) thật trong bài
    tong = String(bai.innerText || bai.textContent).split(/\s+/).filter(function (w) { return /[0-9A-Za-zÀ-ỹ]/.test(w); }).length;
    cap();
  }
  function cap() {
    hen = 0;
    var r = bai.getBoundingClientRect(), p = kep(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    vach.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    vong.style.strokeDashoffset = (100 - p * 100).toFixed(2);
    var xong = p > .985, phut = Math.max(1, Math.ceil(tong * (1 - p) / TOC));
    var s = xong ? 'Đã đọc xong' : 'Còn khoảng ' + phut + ' phút đọc';
    if (chu.textContent !== s) chu.textContent = s;
    nhan.classList.toggle('xong', xong);
    nhan.classList.toggle('hien', scrollY > innerHeight * .35 && tong > 0);
  }
  addEventListener('scroll', function () { if (!hen) hen = requestAnimationFrame(cap); }, {passive: true});
  addEventListener('resize', cap);
  dem(); taiDuLieu.then(function () { setTimeout(dem, 60); });
})();

/* ---------- VỀ NGỌC TRẦM ---------- */
if (TRANG === 've-ngoc-tram') (function () {
  dauDong($('.vnt-dau:not(.sang)')); chomSao($('.vnt-dau'));
  /* 17/12: ảnh bên trái mục Chia sẻ của nhà sáng lập đổi theo lá thư đang đọc — cách làm của lucian #377: lá thư có tâm gần giữa màn hình nhất là lá đang đọc.
     Chỉ chạy khi lưới có .la-doi (đủ ảnh từng người); điện thoại mỗi thư có ảnh riêng nên không cần. */
  /* 17/12 ô lá thư anh Cường là video xưởng trầm: chỉ tải khi cuộn tới, chạy khi đang hiện, khuất (hoặc đã đổi sang ảnh chị Trang) thì dừng.
     Hai thẻ video (máy tính + điện thoại) nhưng thẻ đang ẩn không bao giờ lọt vào màn nên không tải. */
  var vdLa = (function () {
    var ds = $$('.vnt-thu video[data-src]'); if (!ds.length || IT || !('IntersectionObserver' in window)) return null;
    function cap(vd) {
      var chay = vd._thay && (!vd.closest('.vta-h') || vd.classList.contains('on'));
      if (chay) { if (!vd.getAttribute('src')) { vd.src = vd.dataset.src; vd.preload = 'auto'; } vd.muted = true; if (vd.paused) { var q = vd.play(); if (q && q.catch) q.catch(function () {}); } }
      else if (!vd.paused) vd.pause();
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target._thay = x.intersectionRatio >= .3; cap(x.target); }); }, {threshold: [0, .3]});
    ds.forEach(function (vd) { io.observe(vd); });
    return function () { ds.forEach(cap); };
  })() || function () {};
  (function () {
    var luoi = $('.vnt-thu-luoi.la-doi'); if (!luoi) return;
    var anh = $$('.vnt-thu-anh .vta-h > img, .vnt-thu-anh .vta-h > video'), chu = $$('.vnt-thu-anh figcaption span'), la = $$('.vnt-thu-o .vnt-la');
    if (anh.length < 2 || la.length < 2) return;
    var dang = -1, cho = 0;
    function hien(i) {
      if (i === dang) return; dang = i;
      anh.forEach(function (a, k) { a.classList.toggle('on', k === i); a.classList.toggle('len', k < i); });
      chu.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      la.forEach(function (l, k) { l.classList.toggle('on', k === i); });
      vdLa();
    }
    function do_() {
      cho = 0;
      var giua = innerHeight / 2, hop = 0, xa = 1e9;
      la.forEach(function (l, k) { var r = l.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - giua); if (d < xa) { xa = d; hop = k; } });
      hien(hop);
    }
    luoi.classList.add('la-chay');   /* không dùng tên .chay: lớp ấy của dải chữ chạy có overflow:hidden, làm ảnh hết ghim */
    addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(do_); }, {passive: true});
    addEventListener('resize', do_);
    do_();
  })();   /* 17/12: hai hàm dùng chung với trang Cách chọn, ở cuối tệp */

  taiDuLieu.then(function () {
    var con = conHang(''), v = ND.van || {};
    /* #426 dải số liệu: từng chữ số lăn như đồng hồ đếm khi cuộn tới; rê chuột lên một số thì nó lăn lại một vòng.
       CHỈ số thật: số năm từ năm thành lập (cc.nam, mặc định 2013) tới năm nay · số món đang bán trong data/san-pham.json
       · số loại sản phẩm đang có hàng (LOAI) · số dòng ngọc đang có hàng · số dòng trầm nhà làm trong data/tram-dot.json. */
    var hop = $('#vntSo'); if (hop) hop.remove(); return;   /* 13/12: bỏ dải số (dấu hiệu kiểu AI theo Taste Skill) */
    var nam0 = +(v['cc.nam'] || 2013), soNam = new Date().getFullYear() - nam0;
    var loaiCo = THU_TU.filter(function (k) { return con.some(function (x) { return x.loai === k; }); }).length;
    var dongNgoc = NGOC_TIM.filter(function (t) { return con.some(function (x) { return ngocCua(x).indexOf(t) >= 0; }); }).length;
    var so = [[soNam, 'Năm chọn ngọc · từ ' + nam0], [con.length, 'Món đang có'], [loaiCo, 'Loại sản phẩm'], [dongNgoc, 'Dòng ngọc']]
      .filter(function (x) { return x[0] > 0; });
    taiJson('data/tram-dot.json').then(function (d) { return ((d && d.loai) || []).length; }, function () { return 0; }).then(function (n) {
      if (n) so.push([n, 'Dòng trầm nhà làm']);
      var DS = '01234567890123456789'.split('').map(function (c) { return '<b>' + c + '</b>'; }).join('');
      hop.classList.add('dem', 'c' + so.length);
      hop.innerHTML = so.map(function (x, i) {
        var s = String(x[0]);
        return '<div data-hien style="--i:' + i + '" role="group" aria-label="' + s + ' ' + e(x[1]) + '"><b class="dem-so" aria-hidden="true">' +
          s.split('').map(function (c, k) { return '<span class="cot"><span style="--k:' + k + '" data-d="' + c + '">' + DS + '</span></span>'; }).join('') +
          '</b><span aria-hidden="true">' + e(x[1]) + '</span></div>';
      }).join('');
      theoDoi(hop);
      var o = $$('#vntSo > div');
      function lan(div, tuDau) {
        var cot = [].slice.call(div.querySelectorAll('.cot > span'));
        cot.forEach(function (c) { c.style.transition = 'none'; c.style.setProperty('--d', tuDau ? 0 : c.dataset.d); });
        void div.offsetWidth;
        cot.forEach(function (c) { c.style.transition = ''; c.style.setProperty('--d', +c.dataset.d + 10); });
      }
      if (IT) { $$('#vntSo .cot > span').forEach(function (c) { c.style.setProperty('--d', +c.dataset.d + 10); }); return; }
      khiThay([hop], function () { o.forEach(function (d) { lan(d, true); }); }, .4);
      if (CHUOT) o.forEach(function (d) {
        var luc = 0;
        d.addEventListener('pointerenter', function () { if (!d.classList.contains('hien') || Date.now() - luc < 1500) return; luc = Date.now(); lan(d, false); });
      });
    });

    /* #231 khung ảnh lớn: lúc đầu ngửa ra sau và nhỏ, cuộn tới thì dựng thẳng, to dần, bóng đổ sâu dần cho tới khi phẳng mặt;
       phẳng rồi thì tên, mã, giá món hiện lên. Cuộn ngược lên thì ngả lại. Ảnh = một món chuỗi thật đang có (không trùng ảnh đầu trang). */
    var kh = $('#vntKhung'); if (!kh) return;
    var chuoi = con.filter(function (y) { return y.loai === 'chuoi' && y.anh && y.anh.length; });
    var y = chuoi[9] || chuoi[1] || con.filter(function (z) { return z.anh && z.anh.length; })[1]; if (!y) return;
    kh.innerHTML = '<div class="vk-man"><a class="vk-anh" href="' + linkSp(y) + '" tabindex="-1">' + hinh(y.anh[0], y.ten, 1400) + '</a>' +
      '<div class="vk-tt"><small>Một món đang có ở cửa hàng</small><b>' + e(y.ten) + '</b><span>Mã ' + e(y.ma) + ' · ' + gia(y.gia) + '</span>' +
      '<p>Ảnh chụp chính món này — món bạn nhận là món trong ảnh.</p><a class="nut" href="' + linkSp(y) + '">Xem món này' + MUI_DI + '</a></div></div>';
    kh.hidden = false;
    if (IT) { kh.classList.add('phang'); return; }
    var hen = 0;
    function cap() {
      hen = 0;
      var r = kh.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;   // đo khung bọc (không bị transform)
      var p = kep((innerHeight - r.top) / Math.max(1, (innerHeight + Math.min(kh.offsetHeight, innerHeight)) / 2), 0, 1), q = 1 - Math.pow(1 - p, 2);   // phẳng khi khung vào giữa màn hình
      kh.style.setProperty('--p', q.toFixed(4));
      kh.style.transform = 'perspective(' + Math.round(1500 * soZ()) + 'px) rotateX(' + (30 * (1 - q)).toFixed(2) + 'deg) scale(' + (.8 + .2 * q).toFixed(4) + ')';
      kh.classList.toggle('phang', p > .97);
    }
    addEventListener('scroll', function () { if (!hen) hen = requestAnimationFrame(cap); }, {passive: true});
    addEventListener('resize', cap); cap();
  });
})();

/* ---------- CHÍNH SÁCH: #318 đường giao hàng tự vẽ theo độ cuộn ----------
   Từ "Ngọc Trầm" tới "Nhà bạn", nét uốn lượn vẽ tới đâu theo độ cuộn tới đó, kiện hàng nhỏ chạy theo đầu nét.
   Các mốc là câu lấy NGUYÊN VĂN từ chính sách giao hàng (CH.chinhSach.giao, sửa ở app) — không có câu khớp thì bỏ mốc đó. */
if (TRANG === 'chinh-sach') (function () {
  var sec = $('#giao-hang'), G = CHINH_SACH.giao || []; if (!sec || !G.length) return;
  function cau(re) {   // câu (trong chính sách) có chứa re
    for (var i = 0; i < G.length; i++) {
      var c = G[i].split(/\.\s+/).filter(function (s) { return re.test(s); })[0];
      if (c) return c.replace(/\.?\s*$/, '.');
    }
    return '';
  }
  var IC = {
    nha: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9.5 20v-6h5v6"/>',
    video: '<rect x="3" y="6.5" width="12.5" height="11" rx="2"/><path d="M15.5 10.5l5-3v9l-5-3"/>',
    hop: '<path d="M3.5 8.5h17v4h-17zM5 12.5v8h14v-8M12 8.5v12"/>',
    xe: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
    lich: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    tay: '<path d="M4 11.5l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M9.5 15.2l1.8 1.8 3.4-3.6"/>'
  };
  var MOC = [
    {ic: 'nha', tieu: 'Ngọc Trầm', noi: LIEN_HE.diaChi || 'Cửa hàng'},
    {ic: 'video', tieu: 'Quay video món hàng', noi: cau(/video/i)},
    {ic: 'hop', tieu: 'Đóng hộp chống sốc', noi: cau(/đóng hộp/i)},
    {ic: 'xe', tieu: 'Gửi đi', noi: cau(/Vietnam Post|toàn quốc/i)},
    {ic: 'lich', tieu: 'Trên đường tới bạn', noi: cau(/\d\s*[–-]\s*\d+\s*ngày/i)},
    {ic: 'tay', tieu: 'Nhà bạn', noi: cau(/kiểm tra hàng/i) || 'Nhận hàng.'}
  ].filter(function (m) { return m.noi; });
  if (MOC.length < 4) return;
  var dv = document.createElement('div'); dv.className = 'cs-duong';
  dv.innerHTML = '<p class="cd-nho">Hành trình một món hàng</p><div class="cd-khung"><svg class="cd-svg" aria-hidden="true" focusable="false"><path class="cd-nen"/><path class="cd-ve"/></svg>' +
    '<span class="cd-kien" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3.5 8.5h17v4h-17z" fill="#d1ad66"/><path d="M5 12.5h14v8H5z" fill="#fbf8f2"/><path d="M12 8.5v12" stroke="#a8823a" stroke-width="1.6"/>' +
    '<path d="M12 8.5S10.5 4 8 4.5 7 8.5 12 8.5zm0 0s1.5-4.5 4-4 1 4-4 4z" fill="none" stroke="#a8823a" stroke-width="1.4" stroke-linejoin="round"/><path d="M3.5 8.5h17v4h-17zM5 12.5v8h14v-8" fill="none" stroke="#a8823a" stroke-width="1.3" stroke-linejoin="round"/></svg></span>' +
    '<ol class="cd-moc">' + MOC.map(function (m, i) {
      return '<li class="cd-o' + (i === 0 ? ' cd-dau' : i === MOC.length - 1 ? ' cd-cuoi' : '') + '"><i class="cd-cham" aria-hidden="true">' + _sv(IC[m.ic]) + '</i>' +
        '<div class="cd-the"><b>' + e(m.tieu) + '</b><span>' + e(m.noi) + '</span></div></li>';
    }).join('') + '</ol></div>';
  sec.querySelector('.ds-tp').insertAdjacentElement('afterend', dv);
  var khung = dv.querySelector('.cd-khung'), svg = dv.querySelector('.cd-svg'), nen = dv.querySelector('.cd-nen'), net = dv.querySelector('.cd-ve'),
      kien = dv.querySelector('.cd-kien'), li = $$('.cd-o'), mau = [], dai = 0, hen = 0;
  function doLai() {
    var kr = khung.getBoundingClientRect(), z = soZ(), A = 30 * z;
    if (!kr.width) return;
    var tam = li.map(function (l) { var c = l.querySelector('.cd-cham').getBoundingClientRect(); return {x: c.left + c.width / 2 - kr.left, y: c.top + c.height / 2 - kr.top}; });
    mau = [{x: tam[0].x, y: tam[0].y, l: 0}]; dai = 0;
    for (var i = 0; i < tam.length - 1; i++) {   // mỗi đoạn là nửa chu kỳ sin, đổi phía luân phiên → đường uốn lượn liền mạch
      var a = tam[i], b = tam[i + 1], dau = i % 2 ? -1 : 1, N = 28;
      for (var k = 1; k <= N; k++) {
        var t = k / N, x = a.x + (b.x - a.x) * t + dau * A * Math.sin(Math.PI * t), yy = a.y + (b.y - a.y) * t, tr = mau[mau.length - 1];
        dai += Math.hypot(x - tr.x, yy - tr.y); mau.push({x: x, y: yy, l: dai});
      }
    }
    li.forEach(function (l, i) { l._l = mau[Math.min(mau.length - 1, i * 28)].l; });   // độ dài đường tới từng mốc
    var d = 'M' + mau.map(function (m) { return m.x.toFixed(1) + ' ' + m.y.toFixed(1); }).join('L');
    svg.setAttribute('width', kr.width); svg.setAttribute('height', kr.height); svg.setAttribute('viewBox', '0 0 ' + kr.width.toFixed(1) + ' ' + kr.height.toFixed(1));
    nen.setAttribute('d', d); net.setAttribute('d', d);
    net.style.strokeDasharray = dai.toFixed(1) + ' ' + (dai + 10).toFixed(1);
    cap();
  }
  function diemTai(yy) {   // điểm trên đường ứng với độ cao yy (đường luôn đi xuống)
    if (yy <= mau[0].y) return {i: 0, m: mau[0]};
    for (var i = 1; i < mau.length; i++) if (mau[i].y >= yy) {
      var a = mau[i - 1], b = mau[i], t = (yy - a.y) / Math.max(.001, b.y - a.y);
      return {i: i, m: {x: a.x + (b.x - a.x) * t, y: yy, l: a.l + (b.l - a.l) * t}};
    }
    return {i: mau.length - 1, m: mau[mau.length - 1]};
  }
  function cap() {
    hen = 0; if (!mau.length) return;
    var kr = khung.getBoundingClientRect();
    if (kr.bottom < -200 || kr.top > innerHeight + 200) return;
    var d = diemTai(IT ? 1e9 : innerHeight * .6 - kr.top), m = d.m, a = mau[Math.max(0, d.i - 1)], b = mau[Math.min(mau.length - 1, d.i + 1)];
    net.style.strokeDashoffset = (dai - m.l).toFixed(1);
    var goc = Math.atan2(b.x - a.x, b.y - a.y) * -180 / Math.PI * .45;   // kiện hàng ngả nhẹ theo hướng đi
    kien.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px) rotate(' + goc.toFixed(1) + 'deg)';
    kien.classList.toggle('toi', m.l >= dai - 1);
    li.forEach(function (l) { l.classList.toggle('toi', m.l >= l._l - 2); });
  }
  if (!IT) addEventListener('scroll', function () { if (!hen) hen = requestAnimationFrame(cap); }, {passive: true});
  addEventListener('resize', doLai);
  doLai(); if (document.fonts) document.fonts.ready.then(doLai);
  setTimeout(doLai, 1300);   // phần mục hiện dần xong thì đo lại cho chắc
})();

/* ---------- CHỌN SIZE: #313 vòng tay hạt ngọc co giãn theo cỡ tay đang chọn ----------
   Vòng = chu vi chuỗi khi xâu (cỡ tay + 1,5 cm), hạt 8 ly, số hạt đúng theo công thức của bảng; đổi cỡ thì vòng co giãn mượt (lò xo)
   và các hạt nảy nhẹ lần lượt. Chỉ nghe sự kiện input của #szTay (thước #464 cũng phát input) — không đụng phần tính toán có sẵn. */
if (TRANG === 'chon-size') (function () {
  var inp = $('#szTay'), gt = $('#szTinh .sz-gt'); if (!inp || !gt) return;
  var LY = 8, S = 27, hatCua = function (t) { return Math.max(16, Math.round((t + 1.5) * 10 / LY)); };
  var hop = document.createElement('div'); hop.className = 'sz-vong-tay'; hop.setAttribute('aria-hidden', 'true');
  hop.innerHTML = '<svg viewBox="-120 -120 240 240"><defs>' +
    '<radialGradient id="szNgoc" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#e3f0e6"/><stop offset=".4" stop-color="#8fbea6"/><stop offset="1" stop-color="#3d6f5d"/></radialGradient>' +
    '<radialGradient id="szVang" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="#fff3d6"/><stop offset=".45" stop-color="#d1ad66"/><stop offset="1" stop-color="#8a6526"/></radialGradient></defs>' +
    '<ellipse class="bong" cx="0" cy="106" rx="70" ry="7"/><circle class="day" r="60"/><g class="hat"></g>' +
    '<text class="so" y="2">0</text><text class="nho" y="22">hạt ' + LY + ' ly</text></svg>';
  gt.parentNode.insertBefore(hop, gt);
  var gHat = hop.querySelector('.hat'), day = hop.querySelector('.day'), bong = hop.querySelector('.bong'), so = hop.querySelector('.so'), NS = 'http://www.w3.org/2000/svg';
  var n = 0, hat = [], R = 0, vR = 0, Rd = 0, raf = 0, last = 0;
  function datHat(m) {
    gHat.innerHTML = ''; hat = [];
    for (var i = 0; i < m; i++) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', i === 0 ? 'url(#szVang)' : 'url(#szNgoc)');
      gHat.appendChild(c); hat.push(c);
    }
    n = m; so.textContent = m;
  }
  function ve() {
    var br = Math.min(13, R * Math.sin(Math.PI / n) * .97);
    hat.forEach(function (c, i) {
      var a = Math.PI / 2 + i * 2 * Math.PI / n;   // hạt vàng nằm dưới đáy
      c.setAttribute('cx', (Math.cos(a) * R).toFixed(2)); c.setAttribute('cy', (Math.sin(a) * R).toFixed(2));
      c.setAttribute('r', (i === 0 ? br * .82 : br).toFixed(2));
    });
    day.setAttribute('r', R.toFixed(2));
    bong.setAttribute('cy', (R + br + 9).toFixed(1)); bong.setAttribute('rx', (R * .78).toFixed(1));
  }
  function khung(now) {
    raf = 0;
    var dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now;
    vR += ((Rd - R) * 170 - vR * 17) * dt; R += vR * dt;
    if (Math.abs(Rd - R) < .02 && Math.abs(vR) < .05) { R = Rd; vR = 0; } else raf = requestAnimationFrame(khung);
    ve();
  }
  function nay() {
    if (IT || !hat[0] || !hat[0].animate) return;
    hat.forEach(function (c, i) {
      c.animate([{transform: 'scale(1)'}, {transform: 'scale(1.22)', offset: .35}, {transform: 'scale(.94)', offset: .7}, {transform: 'scale(1)'}],
        {duration: 460, delay: i * 14, easing: 'ease-out'});
    });
  }
  function cap() {
    var t = +inp.value; if (!t) return;
    var m = hatCua(t), doi = m !== n;
    Rd = (t + 1.5) / (2 * Math.PI) * S;
    if (doi) datHat(m);
    if (IT || !R) { R = Rd; vR = 0; ve(); }
    else { ve(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(khung); } }
    if (doi) nay();
  }
  inp.addEventListener('input', cap); cap();
})();

/* ---------- LIÊN HỆ: #008 nút chép số điện thoại và địa chỉ (lấy từ CH.lienHe như các thẻ) ----------
   Bấm thì chép; biểu tượng hai ô vuông chồng nhau vẽ lại thành dấu tích rồi trở về. */
if (TRANG === 'lien-he') (function () {
  var CHEP = [['Địa chỉ', LIEN_HE.diaChi, 'Chép địa chỉ', 'Đã chép địa chỉ cửa hàng'], ['Điện thoại', LIEN_HE.sdt, 'Chép số điện thoại', 'Đã chép số điện thoại']];
  var IC = '<svg class="cp" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg>' +
    '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 8" pathLength="1"/></svg>';
  function chep(s) {
    try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(function () { return true; }, function () { return cu(s); }); } catch (er) {}
    return Promise.resolve(cu(s));
  }
  function cu(s) {   // cách cũ cho trình duyệt không có clipboard API
    var t = document.createElement('textarea'); t.value = s; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (er) {} t.remove(); return ok;
  }
  $$('#lhThe .lh-the').forEach(function (the) {
    var nho = (the.querySelector('small') || {}).textContent || '', c = CHEP.filter(function (x) { return x[1] && nho.indexOf(x[0]) === 0; })[0];
    var b = the.querySelector('b'); if (!c || !b) return;
    var hang = document.createElement('div'); hang.className = 'lh-chep-hang';
    b.parentNode.insertBefore(hang, b); hang.appendChild(b);
    var nut = document.createElement('button'); nut.type = 'button'; nut.className = 'lh-chep'; nut.setAttribute('aria-label', c[2]); nut.innerHTML = IC;
    hang.appendChild(nut);
    var hen = 0;
    nut.addEventListener('click', function () {
      chep(String(c[1])).then(function (ok) {
        if (!ok) { baoTin('Chưa chép được — bạn giữ tay vào chữ để chép nhé', 'loi'); return; }
        clearTimeout(hen); nut.classList.remove('da'); void nut.offsetWidth; nut.classList.add('da'); nut.setAttribute('aria-label', 'Đã chép');
        baoTin(c[3]);
        hen = setTimeout(function () { nut.classList.remove('da'); nut.setAttribute('aria-label', c[2]); }, 1800);
      });
    });
  });
})();

/* ---------- 404: #360 chạm / bấm dòng chữ lớn thì các chữ bay tung toé, xoay, lơ lửng một chút rồi ghép lại đúng chỗ ----------
   Chỉ tách chữ của tiêu đề h1 — la bàn #089 không đụng tới. */
if (TRANG === '404') (function () {
  var h = $('.tp-404 h1'); if (!h || IT) return;
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  function tach(goc) {
    [].slice.call(goc.childNodes).forEach(function (nd) {
      if (nd.nodeType === 1) { tach(nd); return; }
      if (nd.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      nd.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
        var tu = document.createElement('span'); tu.className = 'tu'; tu.setAttribute('aria-hidden', 'true');
        Array.from(w).forEach(function (ch) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; tu.appendChild(s); });
        f.appendChild(tu);
      });
      goc.replaceChild(f, nd);
    });
  }
  tach(h); h.classList.add('tung-duoc'); h.tabIndex = 0;
  var bay = false;
  function tung() {
    if (bay || !h.animate) return; bay = true;
    var z = soZ(), chu = $$('.tp-404 h1 .ch'), xa = innerWidth < 600 ? 140 : 260, tre = 0;
    chu.forEach(function (c) {
      var r = c.getBoundingClientRect(), g = Math.random() * Math.PI * 2, d = (.45 + Math.random() * .55) * xa * z;
      var dx = Math.cos(g) * d, dy = Math.sin(g) * d * .8 - 30 * z;
      dx = kep(r.left + dx, 8, innerWidth - 8 - r.width) - r.left;   // không bay ra ngoài màn hình
      dy = kep(r.top + dy, 8, innerHeight - 8 - r.height) - r.top;
      var q = (Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 300), TG = 1500 + Math.random() * 300;
      tre = Math.max(tre, TG);
      c.animate([
        {transform: 'translate(0,0) rotate(0deg)', easing: 'cubic-bezier(.2,.75,.3,1)'},
        {transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) rotate(' + q.toFixed(0) + 'deg)', offset: .36, easing: 'ease-in-out'},
        {transform: 'translate(' + (dx * 1.04).toFixed(1) + 'px,' + (dy * 1.04 + 5).toFixed(1) + 'px) rotate(' + (q * 1.06).toFixed(0) + 'deg)', offset: .56, easing: 'cubic-bezier(.45,0,.2,1.3)'},
        {transform: 'translate(0,0) rotate(0deg)'}
      ], {duration: TG});
    });
    setTimeout(function () { bay = false; }, tre + 50);
  }
  h.addEventListener('click', tung);
  h.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tung(); } });
})();

/* tiêu đề đầu các trang phụ hiện ngay khi mở */
requestAnimationFrame(function () { setTimeout(function () { $$('.tp-dau .tieu-de,.tp-dau [data-hien]').forEach(function (x) { x.classList.add('hien'); }); }, 120); });

/* ---------- ĐẦU TRANG TỐI CÓ ẢNH (Cách chọn + Câu chuyện): hai hàm dùng chung — 17/12 anh muốn hai trang có cùng bộ hiệu ứng ----------
   (anh: trang Câu chuyện "cho nó mờ mờ giống bên kia", trang Cách chọn "cho nó hiệu ứng sao chiêm tinh như bên này") */
  /* 17/12 ĐẦU TRANG CÓ CHUYỂN ĐỘNG — gắn lớp dau-dong + data-bui="toi" trên <section> (anh: "đầu trang này không có hiệu ứng động gì hả em") — trước đó chỉ có chữ trượt lên lúc mở, ảnh trôi 18s rồi đứng.
     · ảnh nền thở chậm liên tục (CSS) + bụi vàng trôi lên (js/bui-vang.js, data-bui="toi" trên <section>, kiểu anh đã chọn 28/11);
     · cuộn, theo lucian #309: trong 420px đầu ảnh trôi chậm hơn trang (y × .35), cụm chữ hạ xuống (gốc 150px, ở đây chặn theo khoảng đệm dưới) và mờ dần (1 − p × 1.1);
     · rê chuột, theo lucian #270: ảnh lệch ngược hướng con trỏ (−nx × 16 × z, −ny × 12 × z; z = 2 vì là lớp sâu nhất), về chỗ .5s cubic-bezier(.2,.8,.3,1).
     Giảm chuyển động: bỏ hết. Ảnh dịch bằng 3 lớp lồng nhau để không giẫm transform: .vnt-anh (cuộn) > picture (chuột) > img (thở). */
function dauDong(dau) {
    if (!dau || IT) return;
    var nen = dau.querySelector('.vnt-anh'), lop = nen && nen.querySelector('picture'), chu = dau.querySelector('.khung'), raf = 0;
    if (!nen || !lop || !chu) return;
    var di = 80;   /* quãng chữ hạ xuống: mẫu gốc 150px, ở đây chặn bằng khoảng đệm dưới của đầu trang (80 / 56px) để chữ mờ hết trước khi chạm mép, không bị cắt ngang */
    function doDi() { di = Math.min(150, parseFloat(getComputedStyle(dau).paddingBottom) || 80); }
    doDi(); addEventListener('resize', function () { doDi(); if (!raf) raf = requestAnimationFrame(ve); });
    function ve() {
      raf = 0;
      var y = Math.max(0, window.scrollY || 0); if (y > dau.offsetHeight + 200) return;
      var p = Math.min(1, y / 420);
      nen.style.transform = 'translate3d(0,' + (y * .35).toFixed(1) + 'px,0)';
      chu.style.transform = 'translate3d(0,' + (p * di).toFixed(1) + 'px,0)';
      chu.style.opacity = Math.max(0, 1 - p * 1.1).toFixed(2);
    }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(ve); }, {passive: true});
    ve();
    if (!CHUOT) return;
    function lech(nx, ny) { lop.style.transform = 'translate3d(' + (-nx * 32).toFixed(1) + 'px,' + (-ny * 24).toFixed(1) + 'px,0)'; }
    dau.addEventListener('pointermove', function (ev) {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      var r = dau.getBoundingClientRect(); lech((ev.clientX - r.left) / r.width - .5, (ev.clientY - r.top) / r.height - .5);
    });
    dau.addEventListener('pointerleave', function () { lech(0, 0); });
}

  /* #341 chòm sao ở phần đầu trang tối: chấm vàng nhỏ trôi chậm, gần nhau thì nối nét mảnh; rê chuột thì con trỏ thành một điểm nối.
     Canvas dừng hẳn khi đầu trang ra khỏi màn hình hoặc tab ẩn; điện thoại ít chấm hơn; giảm chuyển động: vẽ một khung đứng yên. */
function chomSao(dau) {
    if (!dau || dau.classList.contains('sang') || !window.HTMLCanvasElement) return;   /* 14/12: đầu trang sáng (chia đôi) thì không vẽ sao */
    var cv = document.createElement('canvas'); cv.className = 'vnt-sao'; cv.setAttribute('aria-hidden', 'true');
    dau.insertBefore(cv, dau.querySelector('.khung'));
    var g = cv.getContext('2d'); if (!g) return;
    var DT = matchMedia('(max-width: 760px)').matches, W = 0, H = 0, pts = [], chuot = null, thay = true, raf = 0, last = 0;
    function moi() {
      var a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9;
      return {x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: v, r: .6 + Math.random() * 1.2};
    }
    function doLai() {
      W = dau.clientWidth; H = dau.clientHeight; if (!W || !H) return;
      var dpr = Math.min(DT ? 1.5 : 2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(kep(W * H / (DT ? 15000 : 15500), DT ? 18 : 36, DT ? 34 : 84));
      pts.forEach(function (p) { p.x = Math.min(p.x, W); p.y = Math.min(p.y, H); });
      while (pts.length < n) pts.push(moi()); pts.length = n;
      if (IT || !raf) ve(0);
    }
    function ve(dt) {
      var z = soZ(), D = 118 * z, M = 170 * z, i, j, p, q, dx, dy, d;
      g.clearRect(0, 0, W, H);
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        if (chuot) {   // chấm gần con trỏ bị hút nhẹ về phía nó
          dx = chuot.x - p.x; dy = chuot.y - p.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < M && d > 1) { p.vx += dx / d * 16 * dt; p.vy += dy / d * 16 * dt; }
        }
        var tc = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (tc > p.v * 2.2) { p.vx *= p.v * 2.2 / tc; p.vy *= p.v * 2.2 / tc; }
        else if (tc > p.v) { p.vx *= 1 - .6 * dt; p.vy *= 1 - .6 * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      g.lineWidth = .7;
      for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
        p = pts[i]; q = pts[j]; dx = p.x - q.x; dy = p.y - q.y;
        if (Math.abs(dx) > D || Math.abs(dy) > D) continue;
        d = Math.sqrt(dx * dx + dy * dy); if (d > D) continue;
        g.strokeStyle = 'rgba(209,173,102,' + ((1 - d / D) * .42).toFixed(3) + ')';
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
      }
      if (chuot) {
        g.lineWidth = .9;
        for (i = 0; i < pts.length; i++) {
          p = pts[i]; dx = p.x - chuot.x; dy = p.y - chuot.y; d = Math.sqrt(dx * dx + dy * dy); if (d > M) continue;
          g.strokeStyle = 'rgba(232,206,150,' + ((1 - d / M) * .6).toFixed(3) + ')';
          g.beginPath(); g.moveTo(chuot.x, chuot.y); g.lineTo(p.x, p.y); g.stroke();
        }
      }
      g.fillStyle = 'rgba(236,214,164,.85)';
      for (i = 0; i < pts.length; i++) { p = pts[i]; g.beginPath(); g.arc(p.x, p.y, p.r * z, 0, 6.2832); g.fill(); }
    }
    function khung(now) {
      raf = 0; if (!thay || document.hidden) return;
      var dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
      ve(dt); raf = requestAnimationFrame(khung);
    }
    function chay() { if (IT || raf || !thay || document.hidden) return; last = performance.now(); raf = requestAnimationFrame(khung); }
    doLai(); addEventListener('resize', doLai);
    if (IT) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { thay = es[0].isIntersecting; if (thay) chay(); }).observe(dau);
    document.addEventListener('visibilitychange', chay);
    if (CHUOT) {
      dau.addEventListener('pointermove', function (ev) { var r = dau.getBoundingClientRect(); chuot = {x: ev.clientX - r.left, y: ev.clientY - r.top}; });
      dau.addEventListener('pointerleave', function () { chuot = null; });
    }
    chay();
}
