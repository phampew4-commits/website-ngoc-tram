/* ---------- dữ liệu ---------- */
/* món nào có video (video/sp/<mã>.mp4) — danh sách do app ghi lại mỗi lần đăng web */
var dsVideo = window.dsVideoSom || fetch('video/sp/ds.json', {cache: 'no-cache'}).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });

taiDuLieu.then(function () {
  if ($('#tongSp')) $('#tongSp').textContent = ds.filter(function (x) { return x.tt !== 'Đã bán'; }).length;   // 12/12: chỉ đếm món còn hàng (khớp trang Về Ngọc Trầm)
  dungHero(); dungNoiBat(); dungBst(); dungChay(); dungTab(); hienLuoi(true); dungLap();
  moTheoHash();
  var h = location.hash.slice(1), lo = /^loai-(\w+)$/.exec(h), dh = /^hd-/.test(h) && document.getElementById(h);
  if (lo) { chonLoai(lo[1]); setTimeout(function () { cuonToi(document.getElementById('san-pham')); }, 300); }
  if (dh) { dh.open = true; setTimeout(function () { cuonToi(dh); }, 300); }
}).catch(function () { $('#luoi').innerHTML = '<p class="rong">Chưa tải được danh sách sản phẩm.</p>'; });

/* ---------- HERO kiểu A (23/12): một món một màn ---------- */
/* Chọn loại ở đầu trang. Chuỗi dùng chữ + món cài trong app như cũ (hero.tieu…). Loại khác: chữ sửa trong app (hero.<loại>.tieu / .moTa), để trống thì lấy câu ở đây;
   mon = [mã, ảnh thứ mấy] đã chọn tay cho đẹp ở khung dọc; món bán rồi tự bỏ, thiếu thì lấy món mới của loại đó bù vào. */
var HERO_LOAI = {
  chuoi: {},
  charm: {tieu: 'Chạm khắc\ntâm ý,\n*viền vàng nâng ngọc*', moTa: 'Tạo hình hồ lô, hạt đậu và túi tiền tự nhiên, chế tác để phối linh hoạt.', nut: 'Xem charm',
    mon: [['CT10BO2Q', 1], ['23139', 0], ['25798', 2], ['CT10BZ9V', 1], ['25800', 2], ['25784', 1]]},
  nhan: {tieu: 'Nét ngọc\nvô sự,\n*an yên nơi đầu tay*', moTa: 'Phỉ thúy tự nhiên tạc dáng cổ điển, mang theo lời chúc bình an mỗi ngày.', nut: 'Xem nhẫn',
    mon: [['CT10UXL2', 1], ['CT10UWET', 1], ['SP026963', 1], ['CT10UXWC', 1], ['CT10URWT', 2], ['CT10URDJ', 0]]},
  khuyen: {tieu: 'Duyên ngọc\nbên tai,\n*sáng một gương mặt*', moTa: 'Từ nụ áp tai kín đáo đến dáng rơi uyển chuyển, tôn nét Á Đông.', nut: 'Xem khuyên tai',
    mon: [['CT0ZJY8C', 2], ['SP026785', 0], ['SP026784', 0], ['24582', 2], ['SP026786', 0], ['SP026782', 0]]},
  lac: {tieu: 'Sợi duyên\ngiữ lộc,\n*ôm trọn cổ tay*', moTa: 'Vẻ thanh thoát hằng ngày đi cùng biểu tượng cát tường truyền thống.', nut: 'Xem lắc tay',
    mon: [['SP026905', 1], ['SP026902', 2], ['SP026895', 2], ['SP026904', 2], ['SP026903', 2], ['SP026789', 2]]},
  matday: {tieu: 'Tín vật\ngiữ tâm,\n*an yên trước ngực*', moTa: 'Vô sự bài, hồ lô, đồng điếu và hoa sen\u00a0— mỗi mặt dây là một lời chúc riêng.', nut: 'Xem mặt dây',
    mon: [['SP026962', 1], ['SP026958', 2], ['CT10ZO01', 0], ['SP026960', 2], ['SP026961', 0], ['CT10LI4Z', 0]]}
};
var THOI_GIAN = 6000;
var TIET_KIEM = (function () { var c = navigator.connection; return !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))); })();   // 12/12
/* màn chờ mở lúc nào (không có màn chờ thì mở ngay) — mọi chuyển động đầu tiên chờ tín hiệu này */
var moMan = new Promise(function (r) {
  var g = document.documentElement; if (!g.classList.contains('tc-cho')) return r();
  var mo = new MutationObserver(function () { if (!g.classList.contains('tc-cho')) { mo.disconnect(); r(); } });
  mo.observe(g, {attributes: true, attributeFilter: ['class']});
});
var xongBia, biaDau = new Promise(function (r) { xongBia = r; });   // ảnh bìa món đầu đã nét
function dungHero() { dsVideo.then(function (vids) { dungHeroVoi(vids || []); }); }
function dungHeroVoi(vids) {
  var kt = {};   // mã → {w, h} (ds.json mới) — vẫn đọc được dạng cũ chỉ có mã
  vids.forEach(function (v) { if (v && typeof v === 'object') kt[String(v.ma)] = v; else kt[String(v)] = {ma: String(v)}; });
  var dungVideo = (ND.heroKieu || 'video') !== 'anh';   // app › Đầu trang › Trình chiếu: Video / Ảnh
  var coVid = function (x) { return dungVideo && !!kt[String(x.ma)]; };
  var doc = function (x) { var k = kt[String(x.ma)]; return !!(k && k.h && k.w && k.h / k.w >= 1.5); };   // video dọc: khít ô, nét nhất
  var cheDo = ND.heroCheDo || ((ND.heroAnh || []).length ? 'tay' : 'gia');
  var chonVid = (cheDo === 'tay' && ND.heroVid) || {};
  var vidCua = function (x) {   // admin chọn riêng > video của chính món > không có (hiện ảnh)
    var v = String(chonVid[x.ma] || '').replace(/[^\w.\/-]/g, '').replace(/\.\.+/g, '.');
    if (!dungVideo) return '';
    return v || (coVid(x) ? 'sp/' + x.ma + '.mp4' : '');
  };
  var tron = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var soMon = Math.min(9, Math.max(2, +ND.heroSo || 6)), cac = [];
  if (cheDo === 'tay') {
    cac = (ND.heroAnh || []).map(function (m) { return ds.filter(function (x) { return x.ma === String(m) || x.id === String(m); })[0]; }).filter(Boolean).slice(0, 6);
  }
  if (!cac.length) {
    /* tự chọn: món có video dọc trước (khít ô), rồi video vuông, rồi món chỉ có ảnh */
    var con = conHang('');
    if (cheDo === 'ngaunhien') {
      var loai = (ND.heroLoai && ND.heroLoai.length) ? ND.heroLoai : ['chuoi', 'nhan', 'khuyen', 'matday'];
      con = tron(con.filter(function (x) { return loai.indexOf(x.loai) >= 0; }));
    }
    var hang = function (x) { return doc(x) ? 0 : coVid(x) ? 1 : 2; };
    cac = con.slice().sort(function (a, b) { return hang(a) - hang(b); }).slice(0, soMon);
  }
  if (!cac.length) { xongBia(); return; }

  var hero = $('.hero'), san = $('#chieu'), nhan = $('#haNhan'), so = $('#tienTrinh');
  var N, M, the, lech, vid, mon, nut;   // bộ thẻ đang chạy (đổi loại thì thay cả bộ)
  var kep = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  /* bo = [{x: món, a: ảnh thứ mấy (không có = tự chọn video / ảnh đầu)}] */
  var COANH = innerWidth <= 900 ? 900 : 1200;
  function dungBo(bo) {
  N = bo.length; M = N === 1 ? 1 : N < 4 ? N * 2 : N;   // ít món thì lặp lại cho đủ thẻ xoay vòng, khỏi hụt chỗ
  var o1 = document.createElement('div'), o2 = document.createElement('div');
  o1.innerHTML = Array.apply(null, Array(M)).map(function (_, k) {
    var x = bo[k % N].x, a = bo[k % N].a, v = TIET_KIEM || GIAM || a != null ? '' : vidCua(x), uu = k === 0 ? ' fetchpriority="high"' : '', nen, nho = '';
    if (v) {
      nen = '<img src="video/' + v.replace(/\.\w+$/, '') + '.jpg" alt="' + e(x.ten) + '" decoding="async"' + (k < 3 ? '' : ' loading="lazy"') + uu + '>' +
        '<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"><source src="video/' + v + '" type="video/mp4"></video>';
    } else if (a != null) {   // ảnh chọn theo loại: bản 40px mờ nằm sẵn phía sau, ảnh nét tải xong thì rõ dần lên
      nen = '<img class="ha-cho" src="' + anh(x.anh[a], COANH) + '" alt="' + e(x.ten) + '" decoding="async" referrerpolicy="no-referrer" onload="this.classList.remove(\'ha-cho\')"' + (k < 3 ? '' : ' loading="lazy"') + '>';
      nho = ' style="background-image:url(' + anh(x.anh[a], 40) + ')"';
    } else nen = hinh(x.anh[a || 0], x.ten, 1200, uu || ' data-x').replace(k < 3 ? 'loading="lazy"' : '\n', '').replace(' data-x', '');
    return '<div class="ha-the' + (v ? '' : ' ha-tinh') + '"><div class="ha-lech"><div class="ha-mo"><div class="ha-trong"' + nho + '>' + nen + '</div></div></div></div>';
  }).join('');
  o2.innerHTML = bo.map(function (m) {
    var x = m.x;
    var d = function (lop, chu, j) { return '<span class="ha-d ' + lop + '" style="--j:' + j + '"><i>' + chu + '</i></span>'; };
    return '<a class="ha-mon" href="' + linkSp(x) + '" tabindex="-1">' + d('ha-ten', e(x.ten.replace(/ mix charm.*/i, '').replace(/ v(\d+)k\d*f\d*$/i, ' vàng $1K')).replace(/(\d) (ly|li|mm|cm)\b/gi, '$1\u00a0$2'), 0) + d('ha-gia', gia(x.gia), 1) + d('ha-ma', 'Mã ' + e(x.ma), 2) + '</a>';
  }).join('');
  so.innerHTML = N > 1 ? bo.map(function (m, i) { return '<button class="dung" aria-label="Món ' + (i + 1) + ': ' + e(m.x.ten) + '">0' + (i + 1) + '<i></i></button>'; }).join('') : '';

  the = [].slice.call(o1.children); lech = the.map(function (t) { return t.firstChild; }); vid = the.map(function (t) { return t.querySelector('video'); });
  mon = [].slice.call(o2.children); nut = $$('#tienTrinh button');
  the.forEach(function (t) { t.style.visibility = 'hidden'; san.appendChild(t); }); mon.forEach(function (m) { nhan.appendChild(m); });
  ganVid(); nut.forEach(function (b, i) { b.onclick = function () { if (bay && !vaoMan) toiMon(i); }; });
  }
  /* p = vị trí đang đứng (số thực, chạy mãi không quay đầu); d = i - p: 0 là thẻ lớn, 1 và 2 là hai thẻ sau, âm là đang bị thẻ mới trùm lên */
  var p = 0, xoe = [1, 0, 0, 0], bay = false, trongMan = true, dang = -1, vaoMan = false, raf = 0, hen = 0, W = 1, H = 1, bk = 12, cho = [], RONG = 1;
  function doKich() {
    W = san.offsetWidth || 1; H = san.offsetHeight || 1; RONG = innerWidth - san.getBoundingClientRect().left;
    var ngang = matchMedia('(min-width:901px) and (min-aspect-ratio:1/1)').matches, kh = ngang ? W * .056 : W * .043;
    var s1 = ngang ? .829 : .878, v1 = ngang ? .7 : .81, s2 = ngang ? .663 : .76;
    bk = parseFloat(getComputedStyle(the[0]).borderTopLeftRadius) || 12;
    cho = [{x: 0, s: 1, v: 1}, {x: W + kh, s: s1, v: v1}];
    cho.push({x: cho[1].x + W * s1 * v1 + kh, s: s2, v: .7});
    cho.push({x: Math.max(RONG + 20, cho[2].x + W * s2 * .7 + kh), s: s2 * .85, v: .7});
  }
  function ve() {
    for (var i = 0; i < M; i++) {
      var d = ((i - p) % M + M) % M; if (d > M - 1) d -= M;
      if (vaoMan) d = i - p;   // bộ mới đang chạy vào từ mép phải: chưa xoay vòng
      if (M === 1) d = 0;
      var t = the[i].style, an = d <= -1 || d >= 3;
      if (an) { if (t.visibility !== 'hidden') t.visibility = 'hidden'; continue; }
      var x, s, v, lx = 0;
      if (d <= 0) { x = 0; s = v = 1; lx = -d; }   // bị trùm: khung đứng yên, ảnh bên trong phóng nhẹ + trôi về trái (mép phải giữ nguyên nên không hở)
      else {
        var k = Math.floor(d), f = d - k, a = cho[k], b = cho[k + 1];
        x = a.x + (b.x - a.x) * f; s = a.s + (b.s - a.s) * f; v = a.v + (b.v - a.v) * f;
        if (xoe[3] < 1) { var g = xoe[Math.min(2, Math.round(d))]; x = (W - W * s * v) * (1 - g) + x * g; }   // lúc xuất hiện: rút từ sau lưng thẻ lớn ra
      }
      var c = (1 - v) / 2 * W; the[i].sv = [s, v];
      t.visibility = 'visible'; t.zIndex = d >= 0 ? 20 - Math.ceil(d) : 5;
      t.transform = 'translate3d(' + (x - c * s).toFixed(2) + 'px,0,0) scale(' + s.toFixed(4) + ')';
      t.clipPath = 'inset(0 ' + c.toFixed(2) + 'px round ' + (bk / s).toFixed(2) + 'px)';
      lech[i].style.transform = lx ? 'scale(' + (1 + .18 * lx).toFixed(4) + ')' : '';
    }
  }
  var mod = function (n, m) { return ((n % m) + m) % m; };

  /* ---- chữ + số đổi theo món ---- */
  function doiChu(n) {
    n = mod(n, N); if (n === dang) return;
    mon.forEach(function (m, i) {
      if (i === n) { m.classList.remove('di'); void m.offsetWidth; m.classList.add('on'); m.removeAttribute('tabindex'); }
      else { if (m.classList.contains('on')) m.classList.add('di'); else m.classList.remove('di'); m.classList.remove('on'); m.tabIndex = -1; }
    });
    nut.forEach(function (b, i) { b.classList.toggle('on', i === n); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    the.forEach(function (t, i) { t.classList.toggle('ha-truoc', mod(i, N) === n); });   // ảnh tĩnh: món đang đứng phóng rất chậm
    dang = n;
  }
  /* ---- video: chỉ món đang đứng ở thẻ lớn chạy; món kế tải sẵn ---- */
  var henTai = 0;
  function phat() {
    clearTimeout(henTai); if (vaoMan) return;
    var i0 = mod(Math.round(p), M);
    vid.forEach(function (v, i) {
      if (!v) return;
      if (i !== i0 || !trongMan || !bay) { v.pause(); if (i !== i0 && v.classList.contains('ha-phat')) { v.classList.remove('ha-phat'); veDau(v); } return; }
      if (!v.paused) return;
      v.preload = 'auto';
      var q = v.play(); if (q && q.catch) q.catch(function () {});
    });
    if (!trongMan || !bay) return;
    (function tai() {
      var a = vid[i0], b = vid[mod(i0 + 1, M)];
      if (a && a.readyState < 4 && !a.error) { henTai = setTimeout(tai, 700); return; }
      if (b && b.preload !== 'auto') { b.preload = 'auto'; if (b.readyState === 0) b.load(); }
    })();
  }
  /* ảnh bìa là khung hình ở giây 1 của video (quan_tri_web.py cắt -ss 1) → video cũng bắt đầu từ giây 1: ảnh chuyển sang video không thấy chỗ nối */
  function veDau(v) { try { if (v.duration > 2) v.currentTime = 1; } catch (er) {} }
  function ganVid() { vid.forEach(function (v) {
    if (!v) return;
    v.addEventListener('loadedmetadata', function () { veDau(v); });
    v.addEventListener('timeupdate', function () { if (!v.paused && !v.seeking && v.readyState >= 2 && the.indexOf(v.closest('.ha-the')) === mod(Math.round(p), M)) v.classList.add('ha-phat'); });
  }); }

  /* ---- hẹn giờ sang món kế (vạch vàng chạy đúng bằng thời gian này) ---- */
  function henGio(tre) {
    clearTimeout(hen); nut.forEach(function (b) { b.classList.add('dung'); });
    if (GIAM || N < 2 || !trongMan || !bay || vaoMan) return;
    var tg = THOI_GIAN + (tre || 0), b = nut[dang];
    so.style.setProperty('--tg', tg + 'ms'); if (b) { void b.offsetWidth; b.classList.remove('dung'); }
    hen = setTimeout(function () { if (!keo) toi(Math.round(p) + 1); }, tg);
  }

  /* ---- chạy tới một vị trí: tự chuyển thì lướt êm hai đầu, thả tay thì lò xo nối đúng đà vuốt ---- */
  function em3(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function xong() { raf = 0; phat(); }
  function toi(n, van) {
    cancelAnimationFrame(raf); doiChu(n);
    if (GIAM) { p = n; ve(); return xong(); }
    if (van != null) {
      var v = van, truoc = performance.now(); henGio(500);
      (function buoc(bay2) {
        var dt = kep((bay2 - truoc) / 1000, 0, .05); truoc = bay2;
        for (var k = 0; k < 4; k++) { v += (-150 * (p - n) - 24.5 * v) * dt / 4; p += v * dt / 4; }
        if (Math.abs(p - n) < .0008 && Math.abs(v) < .01) { p = n; ve(); return xong(); }
        ve(); raf = requestAnimationFrame(buoc);
      })(truoc);
      return;
    }
    var p0 = p, xa = Math.abs(n - p0), T = 1250 + Math.min(3, Math.max(0, xa - 1)) * 220, t0 = 0; henGio(T);
    raf = requestAnimationFrame(function buoc(b) {
      t0 = t0 || b; var t = Math.min(1, (b - t0) / T);
      p = p0 + (n - p0) * em3(t); ve();
      if (t < 1) raf = requestAnimationFrame(buoc); else { p = n; ve(); xong(); }
    });
  }
  function toiMon(i) {   // bấm số: đi đường gần nhất
    var n0 = Math.round(p), d = mod(i - n0, N); if (d > N / 2) d -= N;
    if (d) toi(n0 + d);
  }

  /* ---- vuốt / kéo: thẻ đi theo ngón tay ---- */
  var keo = null, vuaKeo = 0;
  san.addEventListener('pointerdown', function (ev) {
    if (!bay || vaoMan || N < 2 || ev.button) return;
    keo = {id: ev.pointerId, x: ev.clientX, y: ev.clientY, p: p, goc: Math.round(p), v: 0, lx: ev.clientX, lt: ev.timeStamp, di: false};
  });
  addEventListener('pointermove', function (ev) {
    if (!keo || ev.pointerId !== keo.id) return;
    var dx = ev.clientX - keo.x;
    if (!keo.di) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(ev.clientY - keo.y)) return;
      keo.di = true; keo.x = ev.clientX; keo.p = p; dx = 0; cancelAnimationFrame(raf); raf = 0; clearTimeout(hen);
      nut.forEach(function (b) { b.classList.add('dung'); }); san.classList.add('keo');
      try { san.setPointerCapture(ev.pointerId); } catch (er) {}
    }
    var dt = Math.max(1, ev.timeStamp - keo.lt); keo.v = keo.v * .6 + (ev.clientX - keo.lx) / dt * .4; keo.lx = ev.clientX; keo.lt = ev.timeStamp;
    p = kep(keo.p - dx / (W * .9), keo.goc - 1, keo.goc + 1); ve(); doiChu(Math.round(p));
  });
  function tha(ev) {
    if (!keo || ev.pointerId !== keo.id) return;
    var k = keo; keo = null; san.classList.remove('keo'); if (!k.di) return;
    vuaKeo = Date.now(); if (ev.timeStamp - k.lt > 90) k.v = 0;
    var v = -k.v * 1000 / (W * .9), n = kep(Math.round(p + kep(v, -4, 4) * .16), k.goc - 1, k.goc + 1);
    toi(n, kep(v, -7, 7));
  }
  addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
  san.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
  san.addEventListener('click', function (ev) {
    if (Date.now() - vuaKeo < 350 || !bay || vaoMan) return;
    var t = ev.target.closest('.ha-the'), i = the.indexOf(t); if (i < 0) return;
    var d = mod(i - Math.round(p), M);
    if (!d) mon[mod(i, N)].click(); else if (d <= 2) toi(Math.round(p) + d);
  });

  /* ---- màn xuất hiện ---- */
  dungBo(cac.map(function (x) { return {x: x}; })); doKich(); ve(); doiChu(0);
  the.forEach(function (t, i) { if (i) t.style.opacity = 0; });
  var anh0 = the[0].querySelector('img'), baoXong, vaoXong = new Promise(function (r) { baoXong = r; });   // vaoXong: lượt vào màn gần nhất đã chạy hết
  Promise.race([anh0.decode ? anh0.decode().catch(function () {}) : Promise.resolve(), new Promise(function (r) { setTimeout(r, 5000); })]).then(function () {
    var v = vid[0]; if (v) { v.preload = 'auto'; if (v.readyState === 0) v.load(); }   // ảnh bìa xong mới tải video, khỏi giành mạng của nhau
    xongBia();
  });
  Promise.all([moMan, biaDau]).then(function () {
    doKich(); ve(); bay = true;
    if (GIAM) { the.forEach(function (t) { t.style.opacity = ''; }); xoe = [1, 1, 1, 1]; hero.classList.add('ha-bay', 'ha-xong'); ve(); baoXong(); return; }
    requestAnimationFrame(function () {
      san.style.setProperty('--cho', getComputedStyle(san, '::before').opacity);
      hero.classList.add('ha-bay'); phat();
      var t0 = 0;
      requestAnimationFrame(function buoc(b) {
        t0 = t0 || b; var t = (b - t0) / 1000, r = function (tre) { var u = kep((t - tre) / 1.25, 0, 1); return u === 1 ? 1 : 1 - Math.pow(1 - u, 4); };
        xoe = [1, r(.92), r(1.04), 0];
        if (t > .85 && the[1] && the[1].style.opacity === '0') the.forEach(function (x) { x.style.opacity = ''; });
        if (t >= 2.35) { xoe = [1, 1, 1, 1]; hero.classList.add('ha-xong'); ve(); baoXong(); return; }
        ve(); requestAnimationFrame(buoc);
      });
      henGio(1800);
    });
  });
  var henDo; addEventListener('resize', function () { doKich(); ve(); clearTimeout(henDo); henDo = setTimeout(function () { doKich(); ve(); }, 200); });
  new IntersectionObserver(function (es) {
    var t = es[es.length - 1].isIntersecting; if (t === trongMan) return; trongMan = t;
    if (bay) { phat(); henGio(); }
  }).observe(hero);

  /* ---- chọn loại: chữ đổi ngay, bộ thẻ cũ thu sau lưng thẻ lớn, bộ mới chạy vào từ mép phải rồi trùm lên ---- */
  var hang2 = $('#heroLoai'), loaiDang = 'chuoi', luot = 0, voi = false, boDs = {chuoi: cac.map(function (x) { return {x: x}; })}, daTai = {};
  function boCua(l) {
    if (boDs[l]) return boDs[l];
    var con = conHang(l).filter(function (x) { return x.anh && x.anh.length; });
    var b = (HERO_LOAI[l].mon || []).map(function (m) { var x = con.filter(function (y) { return String(y.ma) === m[0]; })[0]; return x && x.anh[m[1]] ? {x: x, a: m[1]} : null; }).filter(Boolean);
    con.sort(function (x, y) { return ngaySo(y.ngay) - ngaySo(x.ngay); }).forEach(function (x) { if (b.length < 4 && !b.some(function (m) { return m.x === x; })) b.push({x: x, a: 0}); });
    return (boDs[l] = b);
  }
  function taiSan(l) {
    if (l === 'chuoi') return Promise.resolve();
    if (daTai[l]) return daTai[l];
    var m = boCua(l)[0], im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = anh(m.x.anh[m.a], COANH);
    return (daTai[l] = im.decode ? im.decode().catch(function () {}) : Promise.resolve());
  }
  function thayBo(b) {
    var W0 = W, cuThe = the.slice(), cuMon = mon.slice(), cuVid = vid.slice(), n0 = Math.ceil(p - .02), lon = cuThe[mod(n0, M)], lechLon = lon.firstChild;
    cancelAnimationFrame(raf); raf = 0; clearTimeout(hen); keo = null; san.classList.remove('keo'); clearTimeout(henTai);
    cuVid.forEach(function (v) { if (v && v.closest('.ha-the') !== lon) v.pause(); });
    var em = 'cubic-bezier(.6,0,.3,1)';
    cuThe.forEach(function (t) {
      if (t.style.visibility === 'hidden') return;
      if (t === lon) { t.style.zIndex = 4; t.animate([{transform: t.style.transform, clipPath: t.style.clipPath}, {transform: 'translate3d(0,0,0) scale(1)', clipPath: 'inset(0 0px round ' + bk + 'px)'}], {duration: 420, easing: em, fill: 'forwards'}); return; }
      t.style.zIndex = t.style.zIndex > 5 ? 3 : 1; if (!t.sv || t.sv[0] === 1) return;
      var s = t.sv[0], v = t.sv[1];   // thẻ nối sau rút về sau lưng thẻ lớn
      t.animate([{transform: t.style.transform}, {transform: 'translate3d(' + (W0 - W0 * s * v - (1 - v) / 2 * W0 * s).toFixed(2) + 'px,0,0) scale(' + s + ')'}], {duration: 560, easing: em, fill: 'forwards'});
    });
    cuMon.forEach(function (m) { if (m.classList.contains('on')) m.classList.add('di'); m.classList.remove('on'); m.tabIndex = -1; });
    vaoMan = true; dang = -1; p = -3; dungBo(b); ve();
    if (!GIAM) so.animate([{opacity: 0}, {opacity: 1}], {duration: 600, easing: 'ease'});
    var t = .06, truoc = 0, daChu = false; voi = false;
    vaoXong = new Promise(function (r) { baoXong = r; });
    function het() {
      raf = 0; vaoMan = false; p = 0; ve(); if (!daChu) doiChu(0);
      cuThe.concat(cuMon).forEach(function (n) { n.remove(); });
      phat(); henGio(); baoXong();
    }
    if (GIAM) return het();
    raf = requestAnimationFrame(function buoc(b2) {
      t += Math.min(.05, (b2 - (truoc || b2)) / 1000) / 1.75 * (voi ? 2.2 : 1); truoc = b2;   // khách bấm loại khác giữa chừng → chạy nhanh cho xong
      var u = kep(t, 0, 1), f = 1 - Math.pow(1 - Math.pow(u, 1.7), 3.1);
      p = -3 + 3 * f; ve(); lechLon.style.transform = 'scale(' + (1 + .18 * kep(p + 1, 0, 1)).toFixed(4) + ')';
      if (!daChu && p > -2.1) { daChu = true; doiChu(0); }
      if (u < 1) raf = requestAnimationFrame(buoc); else het();
    });
  }
  function datVach(dong) {   // vạch dưới: mép đi trước chạy trước, mép sau đuổi theo (lucianlabs #043 / #048)
    var b = hang2.querySelector('.on'), v = hang2.querySelector('.hl-vach'), l = b.offsetLeft, r = v.parentNode.clientWidth - l - b.offsetWidth;
    v.style.transition = dong ? (l > (parseFloat(v.style.left) || 0) ? 'right .34s cubic-bezier(.3,.8,.3,1),left .62s cubic-bezier(.3,.9,.2,1)' : 'left .34s cubic-bezier(.3,.8,.3,1),right .62s cubic-bezier(.3,.9,.2,1)') : 'none';
    v.style.left = l + 'px'; v.style.right = r + 'px';
  }
  function chonLoaiHero(l) {
    if (l === loaiDang || !boCua(l).length) return;
    loaiDang = l; var lan = ++luot; voi = true;
    $$('#heroLoai button').forEach(function (b) { var c = b.dataset.l === l; b.classList.toggle('on', c); b.setAttribute('aria-pressed', c); });
    datVach(true); chuHero(l); clearTimeout(hen); nut.forEach(function (b) { b.classList.add('dung'); });
    var cho1 = Promise.race([taiSan(l), new Promise(function (r) { setTimeout(r, 2500); })]);
    (function doi() {   // đợi lượt trước chạy hết rồi mới thay, không cắt ngang giữa chừng
      var v = vaoXong; Promise.all([v, cho1]).then(function () { if (lan !== luot) return; if (v !== vaoXong) return doi(); thayBo(boCua(l)); });
    })();
  }
  $$('#heroLoai button').forEach(function (b) {
    var l = b.dataset.l; if (!boCua(l).length) { b.hidden = true; return; }
    b.addEventListener('click', function () { chonLoaiHero(l); });
    b.addEventListener('pointerenter', function () { taiSan(l); });
  });
  datVach(false); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { datVach(false); });
  addEventListener('resize', function () { datVach(false); });
  /* rảnh thì tải sẵn ảnh đầu của từng loại, bấm là có ngay */
  vaoXong.then(function () { if (!TIET_KIEM) setTimeout(function () { Object.keys(HERO_LOAI).reduce(function (q, l) { return q.then(function () { return boCua(l).length ? taiSan(l) : 0; }); }, Promise.resolve()); }, 2500); });
}

/* chữ đầu trang đổi theo loại: dòng cũ trượt lên khỏi mặt nạ, dòng mới trồi lên theo (lucianlabs #237: ra .55s, vào .9s) */
var chuGoc = null;
function chuHero(l) {
  var h = $('.hero .tieu-de'), mo = $('.hero .noi>p'), nut = $('.hero .noi>.nut'), van = ND.van || {}, L = HERO_LOAI[l];
  var nutChu = (function tim(n) { for (var i = 0; i < n.childNodes.length; i++) { var c = n.childNodes[i]; if (c.nodeType === 3 && c.textContent.trim()) return c; var r = c.nodeType === 1 && tim(c); if (r) return r; } return null; })(nut);
  if (!chuGoc) chuGoc = {tieu: h.dataset.goc, moTa: mo.innerHTML, an: mo.hidden, nut: nutChu.textContent};
  var lay = function (k) { var v = van['hero.' + l + '.' + k]; return v && String(v).trim() ? v : L[k]; };
  var tieu = l === 'chuoi' ? chuGoc.tieu : String(lay('tieu')).split('\n').filter(function (d) { return d.trim(); }).map(function (d) { return '<span class="dong-chu"><span>' + ndHtml(d) + '</span></span>'; }).join('');
  var moTa = l === 'chuoi' ? chuGoc.moTa : ndHtml(lay('moTa')), chuNut = l === 'chuoi' ? chuGoc.nut : L.nut;
  /* tiêu đề */
  $$('.hero .tc-lop-cu').forEach(function (x) { x.remove(); });
  var cu = document.createElement('span'); cu.className = 'tc-lop-cu'; cu.setAttribute('aria-hidden', 'true');
  while (h.firstChild) cu.appendChild(h.firstChild);
  h.innerHTML = tieu; tachHero(h); h.style.fontSize = '';
  vuaHero();
  if (!GIAM) {
    h.appendChild(cu);
    [].forEach.call(cu.querySelectorAll('.tc-tu'), function (t, i) { t.animate([{translate: '0 0'}, {translate: '0 -145%'}], {duration: 550, delay: i * 32, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'both'}); });
    [].forEach.call(h.querySelectorAll(':scope>:not(.tc-lop-cu) .tc-tu'), function (t, i) { t.animate([{translate: '0 140%'}, {translate: '0 0'}], {duration: 950, delay: 260 + i * 62, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards'}); });
    setTimeout(function () { cu.remove(); }, 1000);
  }
  if (window.doiChuHero) window.doiChuHero();
  /* dòng phụ */
  mo.hidden = l === 'chuoi' && chuGoc.an;
  var cuMo = mo.querySelector('.hl-moi'), nd = cuMo ? cuMo.innerHTML : mo.innerHTML;
  mo.innerHTML = '<span class="hl-moi">' + moTa + '</span>' + (GIAM ? '' : '<span class="hl-cu" aria-hidden="true">' + nd + '</span>');
  if (!GIAM) {
    var a = mo.lastChild; a.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-14px)'}], {duration: 380, delay: 90, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'both'}).finished.then(function () { a.remove(); }, function () {});
    mo.firstChild.animate([{opacity: 0, transform: 'translateY(18px)'}, {opacity: 1, transform: 'none'}], {duration: 900, delay: 460, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards'});
  }
  /* nút: chữ đổi, bề rộng giãn theo; bấm thì lưới sản phẩm lọc sẵn đúng loại */
  var r0 = nut.offsetWidth; nutChu.textContent = chuNut; var r1 = nut.offsetWidth;
  if (!GIAM && r0 !== r1) nut.animate([{width: r0 + 'px'}, {width: r1 + 'px'}], {duration: 520, easing: 'cubic-bezier(.3,1,.3,1)'});
  nut.onclick = function () { chonLoai(l === 'chuoi' ? 'tat' : l); };
}

function dungNoiBat() {
  var c = conHang('chuoi'), chon = [c[1], conHang('nhan')[0], c[3], conHang('khuyen')[1] || conHang('matday')[0]].filter(Boolean);
  var tay = ((CH.trangChu || {}).noiBat || []).map(function (m) { return ds.filter(function (x) { return x.ma === String(m) || x.id === String(m); })[0]; }).filter(Boolean);
  if (tay.length) chon = tay.slice(0, 8);   // admin chọn tay thì dùng danh sách đó
  $('#noiBat').innerHTML = chon.map(the).join(''); theoDoi($('#noiBat'));
}

/* ---------- bộ sưu tập: chữ lớn + ảnh theo chuột ---------- */
function demLoai() { var d = {}; ds.forEach(function (x) { d[x.loai] = (d[x.loai] || 0) + 1; }); return d; }

/* 25/12 anh xin: ảnh đẹp nổi ở hai bên chữ (mỗi bên 3), trôi theo chuột; rê vào loại nào thì cả 6 ảnh đổi thành món của loại đó. Chỉ máy tính; điện thoại giữ ảnh nhỏ cạnh tên.
   · Đổi ảnh: sửa TAM — 'mã món/ảnh thứ mấy' (đếm từ 0), 6 món đầu còn hàng được dùng, thiếu thì lấy thêm món còn hàng của loại đó. Lúc chưa rê: mỗi ảnh một loại (DAU).
   · Mỗi ảnh một độ sâu (SAU, px): càng lớn càng trôi xa. Vị trí từng ảnh ở css/bo-suu-tap.css (.bst-o1 … .bst-o6). */
function noiBst(ls) {
  var o = $('#bstBen'), muc = $('#bo-suu-tap'), ds2 = $('#dsBst'), SAU = [34, 20, 48, 24, 40, 30], DAU = ['vong', 'chuoi', 'nhan', 'khuyen', 'charm', 'matday'];
  if (!o || !matchMedia('(min-width:1024px)').matches) return;
  var TAM = {
    vong: 'SP024866/1 SP022970/3 SP025240/0 SP024728/0 SP019731/0 SP024681/3 SP021868/0 SP024740/3',
    tron: 'SP026778/0 SP026772/2 SP026776/3 SP026774/0 SP026778/2 SP026777/3 SP026772/0 SP026776/1',
    chuoi: '25362-4/0 23680/0 23284-5/0 26139-4/0 M26127/0 23506-8/1 21490/0 17648/0',
    charm: '25811/0 23786/0 25375/0 23776/0 25789/0 25800/0 26418/0 23788/0',
    nhan: 'SP023192/0 SP026279/0 SP023161/0 SP023209/0 CT10BOH2/0 SP026689/0 SP019222/0 SP023253/0',
    lac: 'SP026905/1 SP026789/0 SP026902/0 SP026895/0 SP026904/0 SP026903/0 SP026787/1',
    khuyen: 'CT0ZJY8C/0 SP025901/0 24582/1 SP026781/0 SP024501/1 SP024569/0 SP026257/0',
    matday: 'SP026961/0 SP026960/1 CT10BZEX/0 26242/1 14689/0 SP026934/0 7648/0'
  };
  var kho = {};
  function bo(l) {   /* 6 tấm của một loại */
    if (kho[l]) return kho[l];
    var con = conHang(l), r = [], co = {};
    (TAM[l] || '').split(' ').forEach(function (s) { var p = s.split('/'), x = con.filter(function (y) { return y.ma === p[0]; })[0]; if (x && x.anh[+p[1]] && r.length < 6) { r.push({x: x, a: x.anh[+p[1]], l: l}); co[x.ma] = 1; } });
    con.forEach(function (x) { if (r.length < 6 && !co[x.ma] && x.anh && x.anh[0]) { co[x.ma] = 1; r.push({x: x, a: x.anh[0], l: l}); } });
    return (kho[l] = r);
  }
  var dau = DAU.map(function (l, i) { return bo(l)[0] || bo('vong')[i]; });
  o.innerHTML = dau.map(function (m, i) { return '<a class="bst-noi bst-o' + (i + 1) + '" data-o="' + i + '"><span></span></a>'; }).join('');
  var noi = $$('#bstBen .bst-noi'), ten = $$('#dsBst a'), dang = '', hen = 0, luot = 0, mx = 0, my = 0, x = 0, y = 0, chay = false;
  function dat(i, m, ngay) {   /* đổi ảnh ở ô i: tải xong mới trượt lên, đường dẫn đổi cùng lúc với ảnh */
    var a = noi[i], lan = luot, im = new Image(); if (!m || a.dangCo === m.a) return;
    im.alt = ''; im.decoding = 'async'; im.referrerPolicy = 'no-referrer';
    im.onload = function () {
      setTimeout(function () {
        if (lan !== luot) return;   /* đã rê sang loại khác */
        var h = a.firstChild, cu = [].slice.call(h.children); a.dangCo = m.a; a.href = linkSp(m.x); a.dataset.loai = m.l; a.setAttribute('aria-label', LOAI[m.l].ten + ': ' + m.x.ten); h.appendChild(im);
        function don() { cu.forEach(function (c) { c.remove(); }); }
        if (ngay || GIAM || !im.animate) { don(); return; }
        im.animate([{clipPath: 'inset(100% 0 0 0)', scale: '1.18'}, {clipPath: 'inset(0 0 0 0)', scale: '1'}], {duration: 760, easing: 'cubic-bezier(.16,1,.3,1)'}).onfinish = don;
      }, ngay ? 0 : [0, 90, 180, 40, 130, 220][i]);
    };
    im.src = anh(m.a, 500);
  }
  function doi(l) { if (l === dang) return; dang = l; luot++; var b = l ? bo(l) : dau; noi.forEach(function (a, i) { dat(i, b[i]); }); }
  function to(l) { ten.forEach(function (a) { a.classList.toggle('on', a.dataset.loai === l); }); ds2.classList.toggle('chon', !!l); }
  noi.forEach(function (a, i) { dat(i, dau[i], true); });
  function vao(ev) { var a = ev.target.closest('a'); if (!a) return; to(a.dataset.loai); clearTimeout(hen); hen = setTimeout(doi, 90, a.dataset.loai); }   /* 90ms: rê lướt qua thì không đổi loạn */
  ds2.addEventListener('mouseover', vao); ds2.addEventListener('focusin', function (ev) { if (ev.target.matches(':focus-visible')) vao(ev); });
  ds2.addEventListener('mouseleave', function () { clearTimeout(hen); to(dang); });   /* rời chữ vẫn giữ loại đó để còn rê sang bấm ảnh */
  o.addEventListener('mouseover', function (ev) { var a = ev.target.closest('a'); noi.forEach(function (n) { n.classList.toggle('on', n === a); }); if (a) to(a.dataset.loai); });
  o.addEventListener('mouseout', function (ev) { if (!ev.relatedTarget || !o.contains(ev.relatedTarget)) { noi.forEach(function (n) { n.classList.remove('on'); }); if (!ds2.contains(ev.relatedTarget)) to(dang); } });
  muc.addEventListener('mouseleave', function () { clearTimeout(hen); to(''); doi(''); });   /* ra khỏi mục: về lại mỗi ảnh một loại */
  new IntersectionObserver(function (es) {
    var h = es[es.length - 1].isIntersecting; muc.classList.toggle('bst-hien', h);
    if (h && !o.tai) { o.tai = 1; setTimeout(function () { ls.forEach(function (l) { bo(l).forEach(function (m) { var q = new Image(); q.referrerPolicy = 'no-referrer'; q.fetchPriority = 'low'; q.src = anh(m.a, 500); }); }); }, 900); }   /* tải sẵn để rê là đổi ngay */
  }, {threshold: .25}).observe(muc);
  if (GIAM || !matchMedia('(hover:hover)').matches) return;
  function buoc() {   /* chỉ chạy khi chuột vừa di, êm lại thì dừng hẳn */
    x += (mx - x) * .07; y += (my - y) * .07;
    noi.forEach(function (a, i) { a.style.transform = 'translate3d(' + (-x * SAU[i]).toFixed(1) + 'px,' + (-y * SAU[i]).toFixed(1) + 'px,0) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg)'; });
    if (Math.abs(mx - x) + Math.abs(my - y) > .002) requestAnimationFrame(buoc); else chay = false;
  }
  function di(nx, ny) { mx = nx; my = ny; if (!chay) { chay = true; requestAnimationFrame(buoc); } }
  muc.addEventListener('mousemove', function (ev) { var r = muc.getBoundingClientRect(); di((ev.clientX / r.width - .5) * 2, ((ev.clientY - r.top) / r.height - .5) * 2); }, {passive: true});
  muc.addEventListener('mouseleave', function () { di(0, 0); });
}

function dungBst() {
  var dem = demLoai(), ls = THU_TU.filter(function (l) { return dem[l]; });
  /* 13/12: anh chọn ảnh từng dòng trong app (Nội dung trang › Bộ sưu tập → van['bst.anh<loai>']); trống / đã bán → tự chọn */
  var con = conHang();
  var mon = ls.map(function (l) {
    var m = ((ND.van || {})['bst.anh' + l] || '').trim(), x = m && con.filter(function (y) { return y.ma === m || y.id === m; })[0];
    if (x && x.anh && x.anh[0]) return x;
    var c = conHang(l); return c[Math.min(1, c.length - 1)];
  });
  /* #276: mỗi dòng ngọc một ảnh thật của chính dòng đó — máy tính: ảnh nổi theo chuột; điện thoại: ảnh nhỏ cạnh tên */
  $('#dsBst').innerHTML = ls.map(function (l, i) {
    var a = mon[i];
    return '<li data-hien><a href="#san-pham" data-loai="' + l + '" data-i="' + i + '">' +
      (a ? '<img class="tc-bst-nho" src="' + anh(a.anh[0], 160) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : '') +
      LOAI[l].ten + '<sup>' + dem[l] + '</sup></a></li>';
  }).join('');
  theoDoi($('#dsBst')); noiBst(ls);
  var xem = $('#xemChuot'), mx = 0, my = 0, x = 0, y = 0, chay = false, dai = null;
  $('#dsBst').addEventListener('click', function (ev) { var a = ev.target.closest('a'); if (a) chonLoai(a.dataset.loai); });
  if (!matchMedia('(hover:hover)').matches || $('.bst-noi')) return;   /* đã có ảnh nổi hai bên: ảnh theo chuột che mất tên đang rê */
  $('#dsBst').addEventListener('mouseover', function (ev) {
    var a = ev.target.closest('a'); if (!a) return;
    mx = ev.clientX; my = ev.clientY;
    if (!dai) {   // một dải ảnh xếp dọc — đổi dòng thì dải trượt lên / xuống tới ảnh của dòng mới
      xem.innerHTML = '<div class="tc-dai">' + mon.map(function (m, i) {
        return '<img src="' + (m ? anh(m.anh[0], 500) : '') + '" alt="" style="--i:' + i + '" decoding="async" referrerpolicy="no-referrer">'; }).join('') + '</div>';
      dai = xem.firstChild;
    }
    var moi = !xem.classList.contains('on');
    if (moi) dai.style.transition = 'none';
    dai.style.translate = '0 ' + (-(+a.dataset.i || 0) * 100) + '%';
    if (moi) { void dai.offsetWidth; dai.style.transition = ''; }
    xem.classList.add('on');
    if (!chay) { chay = true; x = mx; y = my; buoc(); }
  });
  $('#dsBst').addEventListener('mouseleave', function () { xem.classList.remove('on'); });
  addEventListener('mousemove', function (ev) { mx = ev.clientX; my = ev.clientY; }, {passive: true});
  function buoc() {
    x += (mx - x) * .14; y += (my - y) * .14;
    xem.style.transform = 'translate(' + (x - 100) + 'px,' + (y - 125) + 'px) rotate(' + ((mx - x) * .04).toFixed(2) + 'deg)';
    if (xem.classList.contains('on') || Math.abs(mx - x) > .5) requestAnimationFrame(buoc); else chay = false;
  }
}

/* ---------- chữ chạy khổng lồ ---------- */
function dungChay() {
  var c = conHang(), anhs = [c[2], c[6], c[9], c[12]].filter(Boolean);
  var t = function (k) { var a = anhs[k % anhs.length]; return '<span class="tron">' + (a ? hinh(a.anh[0], '', 300).replace(' loading="lazy"', '') : '') + '</span>'; };
  var h1 = '', h2 = '';
  var cum = function (ds, lech) { return ds.map(function (p, i) { return '<span>' + ndHtml(p) + '</span>' + t(i + lech); }).join(''); };
  var d1 = (ND.chay1 && ND.chay1.length) ? ND.chay1 : ['Ngọc Trầm', '*Jade & Agarwood*'], d2 = (ND.chay2 && ND.chay2.length) ? ND.chay2 : ['*Phỉ thuý*', 'Trầm hương', '*Vàng 18K*'];
  for (var k = 0; k < 4; k++) { h1 += cum(d1, k); h2 += cum(d2, k + 2); }
  var r = $$('#chay .hang'); r[0].innerHTML = h1; r[1].innerHTML = h2;
}

/* ---------- vòng lặp cuộn: đầu trang, chữ chạy ---------- */
var cho = false;
function khiCuon() {
  cho = false;
  if (GIAM) return;
  var vh = innerHeight;
  var ch = $('#chay'), rc = ch.getBoundingClientRect();
  if (rc.bottom > 0 && rc.top < vh) $$('#chay .hang').forEach(function (h) {
    var p = (vh - rc.top) / (vh + rc.height), d = +h.dataset.huong;
    h.style.transform = 'translate3d(' + (d < 0 ? -p * 30 : -30 + p * 30) + '%,0,0)';
  });
}
addEventListener('scroll', function () { if (!cho) { cho = true; requestAnimationFrame(khiCuon); } }, {passive: true});
addEventListener('resize', khiCuon);
khiCuon();

/* ---------- lọc + lưới sản phẩm ---------- */
function dungTab() {
  var dem = demLoai();
  $('#tab').innerHTML = '<button data-loai="tat" class="on">Tất cả<span>' + ds.length + '</span></button>' +
    THU_TU.filter(function (l) { return dem[l]; }).map(function (l) { return '<button data-loai="' + l + '">' + LOAI[l].ngan + '<span>' + dem[l] + '</span></button>'; }).join('');
  $('#tab').onclick = function (ev) { var b = ev.target.closest('button'); if (b) chonLoai(b.dataset.loai); };
}
function chonLoai(l) {
  loc = l; $$('#tab button').forEach(function (b) { b.classList.toggle('on', b.dataset.loai === l); }); hienLuoi(true);
}
var hen; $('#o-tim').oninput = function () { clearTimeout(hen); var v = this.value; hen = setTimeout(function () { tu = boDau(v.trim()); hienLuoi(true); }, 180); };
$('#sapXep').onchange = function () { sx = this.value; hienLuoi(true); };
$('#xemThem').onclick = function () { hienLuoi(false); };
function danhSach() {
  var r = ds.filter(function (x) { return (loc === 'tat' || x.loai === loc) && (!tu || boDau(x.ten + ' ' + x.ma + ' ' + (x.mo_ta || '')).indexOf(tu) >= 0); });
  var uu = function (x) { return x.loai === 'charm' ? 1 : 0; };
  r.sort(function (a, b) {
    if (sx === 'tang') return a.gia - b.gia;
    if (sx === 'giam') return b.gia - a.gia;
    return (loc === 'tat' ? uu(a) - uu(b) : 0) || ngaySo(b.ngay) - ngaySo(a.ngay) || b.gia - a.gia;
  });
  return r;
}
function hienLuoi(lai) {
  var r = danhSach(), l = $('#luoi');
  if (lai) { soHien = 0; l.innerHTML = ''; }
  if (!r.length) { l.innerHTML = '<p class="rong">Không có món nào khớp “' + e($('#o-tim').value) + '”.</p>'; $('#xemThem').style.display = 'none'; return; }
  var moi = r.slice(soHien, soHien + MOI_LAN); soHien += moi.length;
  l.insertAdjacentHTML('beforeend', moi.map(the).join('')); theoDoi(l);
  $('#xemThem').style.display = soHien < r.length ? '' : 'none';
  $('#xemThem').textContent = 'Xem thêm · ' + (r.length - soHien) + ' món';
}
window.moSp = function (k) { location.hash = 'sp/' + encodeURIComponent(k); };   // trang chủ mở chi tiết ngay tại chỗ

/* ---------- chi tiết (trượt từ phải) ---------- */
function moTheoHash() {
  var m = /^#sp\/(.+)$/.exec(location.hash);
  if (!m) { dongCt(true); return; }
  var k = decodeURIComponent(m[1]), x = ds.filter(function (y) { return khoa(y) === k || y.ma === k; })[0];
  if (x) moCt(x);
}
addEventListener('hashchange', moTheoHash);
function moCt(x) {
  $('#bang').innerHTML = x.anh.map(function (id, i) { return hinh(id, x.ten + ' – ảnh ' + (i + 1), 1200); }).join('');
  $('#bang').scrollLeft = 0;
  $('#chamCt').innerHTML = x.anh.length > 1 ? x.anh.map(function (_, i) { return '<button' + (i ? '' : ' class="on"') + ' aria-label="Ảnh ' + (i + 1) + '"></button>'; }).join('') : '';
  $$('.ct .lat').forEach(function (b) { b.hidden = x.anh.length < 2; });   // một ảnh thì khỏi mũi tên
  var tt = x.tt || 'Còn hàng';
  $('#ttCt').innerHTML =
    '<span class="nho">' + LOAI[x.loai].ten + ' · ' + e(nhanSp(x)) + '</span>' +
    '<h3>' + e(x.ten) + '</h3>' +
    '<div class="ma-ct"><span>Mã ' + e(x.ma) + '</span><span class="chip' + (/bán/i.test(tt) ? ' ban' : '') + '">' + e(tt) + '</span></div>' +
    '<div class="gia-ct">' + gia(x.gia) + '</div><small>' + (!x.gia ? 'Nhắn shop để được báo giá' : x.toiDa > 1 ? 'Giá bán lẻ · có sẵn nhiều chiếc' : 'Giá bán lẻ') + '</small>' +
    (/bán/i.test(tt) || !x.gia ? '' : htmlChon(x).replace(' data-hien', '')) +   /* 13/12: chọn màu + số lượng ngay trong khung xem nhanh */
    (x.mo_ta ? '<p class="mt">' + e(x.mo_ta) + '</p>' : '') +
    '<div class="hang">' + (/bán/i.test(tt) ? '' : '<button class="nut dac" data-gio="' + e(khoa(x)) + '">Thêm vào giỏ</button>') +
    '<a class="nut zalo" href="' + linkZalo() + '" target="_blank" data-chep="' + e(x.ma) + '">Hỏi mua qua Zalo</a>' +
    '<a class="nut" href="' + linkFb() + '" target="_blank" data-chep="' + e(x.ma) + '">Nhắn Messenger</a></div>' +
    '<a class="sang-trang" href="' + linkSp(x) + '">Xem trang chi tiết <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
  veNutThem();
  noiChonCt(x);
  $('#ct').classList.add('mo'); document.body.style.overflow = 'hidden';
  document.title = x.ten + ' · Ngọc Trầm Store';
}
/* 13/12: màu + số lượng trong khung xem nhanh — giống trang chi tiết: chưa có trong giỏ thì gắn vào nút "Thêm vào giỏ"
   (data-mau-chon / data-sl-chon, chung.js đọc khi bấm); đã có trong giỏ thì đổi thẳng trong giỏ. */
var chonCtK = '';
function noiChonCt(x) {
  var ct = $('#chonThem'), k = String(khoa(x)); chonCtK = ct ? k : '';
  if (!ct) return;
  var coMau = !!(x.mau && x.mau.length > 1), mc = coMau ? mauDau(x, k) : '',
      n = x.toiDa > 1 ? (GIO.co(k) ? Math.min(GIO.sl(k), x.toiDa) : 1) : 1;
  function ganNut() {
    $$('#ttCt [data-gio]').forEach(function (b) { if (coMau) b.dataset.mauChon = mc; if (x.toiDa > 1) b.dataset.slChon = n; });
    var them = [mc ? 'màu ' + mc : '', n > 1 ? n + ' chiếc' : ''].filter(Boolean).join(', ');
    $$('#ttCt [data-chep]').forEach(function (a) { a.dataset.chep = x.ma + (them ? ' (' + them + ')' : ''); });
  }
  function veSo() {
    var so = ct.querySelector('[data-ct-so]'); if (!so) return;
    so.textContent = n;
    ct.querySelector('[data-ct-sl="-1"]').disabled = n <= 1; ct.querySelector('[data-ct-sl="1"]').disabled = n >= x.toiDa;
  }
  ct.onclick = function (ev) {
    var m = ev.target.closest('[data-ct-mau]'), s = ev.target.closest('[data-ct-sl]');
    if (m) {
      mc = m.dataset.ctMau;
      ct.querySelectorAll('[data-ct-mau]').forEach(function (b) { var on = b === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      lanChu(ct.querySelector('[data-ct-ten]'), mc);
      var bg = $('#bang'), ia = +m.dataset.anh || 0;   // lật tới ảnh của màu đó
      if (ia < bg.children.length) bg.scrollTo({left: ia * bg.clientWidth, behavior: GIAM ? 'auto' : 'smooth'});
      if (GIO.co(k)) GIO.datMau(k, mc);
    } else if (s && !s.disabled) {
      var cu = n; n = Math.max(1, Math.min(x.toiDa, n + +s.dataset.ctSl)); veSo();
      var so = ct.querySelector('[data-ct-so]'); so.classList.remove('nay'); void so.offsetWidth; so.classList.add('nay');
      if (GIO.co(k) && n !== cu) GIO.datSl(k, n);
    } else return;
    ganNut();
  };
  noiChonCt.dongBo = function () {   // đổi trong ngăn giỏ → khung xem nhanh hiện đúng như giỏ
    if (!GIO.co(k) || !$('#ct').classList.contains('mo')) return;
    if (coMau) {
      var m2 = mauDau(x, k);
      if (m2 !== mc) {
        mc = m2;
        ct.querySelectorAll('[data-ct-mau]').forEach(function (b) { var on = b.dataset.ctMau === mc; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        lanChu(ct.querySelector('[data-ct-ten]'), mc);
      }
    }
    if (x.toiDa > 1) { n = Math.min(GIO.sl(k), x.toiDa); veSo(); }
    ganNut();
  };
  ganNut();
}
document.addEventListener('gio-doi', function () { if (chonCtK && noiChonCt.dongBo) noiChonCt.dongBo(); });
function dongCt(im) {
  $('#ct').classList.remove('mo'); if (!$('#menu').classList.contains('mo')) document.body.style.overflow = '';
  document.title = 'Ngọc Trầm Store · Phỉ thuý & Trang sức vàng';
  if (!im && /^#sp\//.test(location.hash)) history.pushState('', '', location.pathname + location.search);
}
$('#ct').onclick = function (ev) {
  if (ev.target.closest('[data-dong]')) dongCt();
  var b = ev.target.closest('#chamCt button');
  if (b) { var bg = $('#bang'); bg.scrollTo({left: [].indexOf.call(b.parentNode.children, b) * bg.clientWidth, behavior: 'smooth'}); }
  var l = ev.target.closest('[data-lat]');
  if (l) {   // mũi tên lật ảnh, chạy vòng lại từ đầu
    var g = $('#bang'), so = g.children.length, i = Math.round(g.scrollLeft / g.clientWidth) + (+l.dataset.lat);
    g.scrollTo({left: ((i % so) + so) % so * g.clientWidth, behavior: 'smooth'});
  }
};
addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && $('#ct').classList.contains('mo')) dongCt(); });
$('#bang').addEventListener('scroll', function () {
  var i = Math.round(this.scrollLeft / this.clientWidth);
  $$('#chamCt button').forEach(function (x, j) { x.classList.toggle('on', j === i); });
}, {passive: true});


/* ---------- cảm nhận khách hàng (sửa trong app › Nội dung trang) ----------
   Trái: tiêu đề đè lên ảnh lớn · Phải: cột thẻ, một thẻ sáng lên và tự đổi mỗi 4,5 giây. */
(function () {
  var cn = (ND.camNhan || []).filter(function (x) { return x && x.noi; }).slice(0, 6);
  var muc = $('#cam-nhan'); if (!muc || !cn.length) return;
  muc.hidden = false;

  /* ảnh lớn bên trái: xếp chồng sẵn ảnh của từng cảm nhận, đổi thẻ nào thì ảnh đó mờ hiện lên */
  var hinh = $('#cnHinh'), lop = [], anhCua = [];
  cn.forEach(function (x) {
    if (!x.anh) { anhCua.push(-1); return; }
    anhCua.push(lop.length);
    lop.push('<img src="img/cam-nhan/' + encodeURIComponent(x.anh) + '" alt="Khách của Ngọc Trầm' + (x.ten ? ' — ' + e(x.ten) : '') +
      '"' + (lop.length ? ' loading="lazy"' : '') + ' decoding="async">');
  });
  if (lop.length) {
    hinh.innerHTML = lop.join('') + '<span class="cn-dau">Từ 2013<small>Jade &amp; Agarwood</small></span>';
    hinh.querySelector('img').classList.add('hien-anh');
  } else {
    hinh.remove();
    muc.querySelector('.cn-bo').classList.add('khong-hinh');
  }
  var dsAnh = hinh ? [].slice.call(hinh.querySelectorAll('img')) : [];

  $('#dsCamNhan').innerHTML = cn.map(function (x, i) {
    var sao = Math.max(1, Math.min(5, +x.sao || 5));
    var ten = x.ten || 'Khách của Ngọc Trầm';
    return '<article class="cn-the' + (i ? '' : ' sang') + '" data-cn="' + i + '" data-hien style="transition-delay:' + (i * 90) + 'ms">' +
      '<div class="sao" aria-label="' + sao + ' trên 5 sao">' + new Array(sao + 1).join('<span>★</span>') + '</div>' +
      '<blockquote>' + e(x.noi) + '</blockquote>' +
      '<footer><span class="ai">' + (x.anh
          ? '<img src="img/cam-nhan/' + encodeURIComponent(x.anh) + '" alt="" loading="lazy" decoding="async">'
          : e((ten.trim().split(/\s+/).pop() || 'K')[0].toUpperCase())) + '</span>' +
        '<span class="ten"><b>' + e(ten) + '</b>' + (x.tu ? '<small>Khách ở ' + e(x.tu) + '</small>' : '') + '</span></footer>' +
      (x.ma ? '<a class="cn-di" href="' + linkSp({ma: x.ma}) + '" hidden aria-label="Xem món khách đã chọn">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 17L17 7M9 7h8v8"/></svg></a>' : '') +
      '</article>';
  }).join('');

  /* món khách đã chọn: lấy tên thật từ kho, món đã ẩn / gõ sai mã thì giấu nút đi */
  taiDuLieu.then(function () {
    cn.forEach(function (x, i) {
      if (!x.ma) return;
      var mon = ds.filter(function (y) { return String(y.ma) === String(x.ma) || String(khoa(y)) === String(x.ma); })[0];
      var a = $('.cn-the[data-cn="' + i + '"] .cn-di'); if (!a || !mon) return;
      a.hidden = false;
      a.title = 'Món khách đã chọn: ' + mon.ten;
      a.setAttribute('aria-label', a.title);
    });
  }).catch(function () {});

  theoDoi(muc);

  /* thẻ sáng tự chạy vòng — rê chuột vào thì dừng lại */
  var the = $$('#dsCamNhan .cn-the'), dang = 0, hen = 0;
  /* điện thoại / máy tính bảng: các thẻ thành một hàng vuốt ngang, có chấm báo đang ở thẻ nào */
  var khay = $('#dsCamNhan'), laTruot = function () { return getComputedStyle(khay).overflowX === 'auto'; };
  var cham = document.createElement('div'); cham.className = 'cn-cham';
  cham.innerHTML = the.map(function (_, i) { return '<button type="button" aria-label="Cảm nhận ' + (i + 1) + '"></button>'; }).join('');
  khay.after(cham);
  /* tự trượt bằng tay mình (không dùng 'smooth' của trình duyệt — Safari điện thoại vừa trượt vừa hút thẻ nên giật):
     tắt hút thẻ trong lúc trượt, đường cong êm, xong bật lại */
  var dangTruot = 0, tayCham = false;
  function truotToi(i, muot) {
    if (!laTruot()) return;
    var t = the[i], den = Math.max(0, Math.min(khay.scrollWidth - khay.clientWidth, t.offsetLeft - (khay.clientWidth - t.offsetWidth) / 2));
    cancelAnimationFrame(dangTruot);
    if (!muot || GIAM) { khay.scrollLeft = den; return; }
    var tu = khay.scrollLeft, quang = den - tu; if (Math.abs(quang) < 2) return;
    var lau = Math.min(1100, 620 + Math.abs(quang) * .35), bd = performance.now();
    khay.classList.add('dang-truot');
    (function buoc(bay) {
      var p = Math.min(1, (bay - bd) / lau), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      khay.scrollLeft = tu + quang * e;
      if (p < 1 && !tayCham) dangTruot = requestAnimationFrame(buoc);
      else { dangTruot = 0; khay.classList.remove('dang-truot'); }
    })(bd);
  }
  khay.addEventListener('touchstart', function () { tayCham = true; dung(); cancelAnimationFrame(dangTruot); khay.classList.remove('dang-truot'); }, {passive: true});
  khay.addEventListener('touchend', function () { tayCham = false; dem_lai(); }, {passive: true});
  function sang(i, khongTruot) {
    dang = (i + the.length) % the.length;
    the.forEach(function (t, j) { t.classList.toggle('sang', j === dang); });
    [].forEach.call(cham.children, function (b, j) { b.classList.toggle('on', j === dang); });
    var k = anhCua[dang];                       // thẻ không có ảnh thì giữ nguyên ảnh đang hiện
    if (k >= 0) dsAnh.forEach(function (im, j) { im.classList.toggle('hien-anh', j === k); });
    if (!khongTruot) truotToi(dang, true);
  }
  var henCuon;
  khay.addEventListener('scroll', function () {    // khách tự vuốt: dừng tay rồi thì thẻ nằm giữa khung thành thẻ sáng
    clearTimeout(henCuon);
    if (dangTruot) return;   // đang tự trượt thì không tính lại thẻ giữa
    henCuon = setTimeout(function () {
      if (tayCham) return;
      var giua = khay.scrollLeft + khay.clientWidth / 2, gan = 0, kc = 1e9;
      the.forEach(function (t, j) { var d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - giua); if (d < kc) { kc = d; gan = j; } });
      if (gan !== dang) { sang(gan, true); dem_lai(); }
    }, 120);
  }, {passive: true});
  cham.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    sang([].indexOf.call(cham.children, b)); dem_lai();
  });
  [].forEach.call(cham.children, function (b, j) { b.classList.toggle('on', j === 0); });
  function chay() { if (the.length > 1 && !GIAM && !tayCham) hen = setInterval(function () { sang(dang + 1); }, 4500); }
  function dung() { clearInterval(hen); hen = 0; }
  function dem_lai() { dung(); chay(); }   // rê vào thẻ nào thì thẻ đó sáng và đếm lại từ đầu
  muc.addEventListener('mouseover', function (ev) {
    var t = ev.target.closest('.cn-the');
    if (t && +t.dataset.cn !== dang) { sang(+t.dataset.cn); dem_lai(); }
  });
  document.addEventListener('visibilitychange', function () { document.hidden ? dung() : (hen || chay()); });
  chay();
})();

/* mở trang kèm #loai-… (từ menu lớn hoặc chân trang ở trang khác) → lọc sẵn đúng loại rồi cuộn tới lưới */
(function () {
  var m = /^#loai-(\w+)$/.exec(location.hash); if (!m || !LOAI[m[1]]) return;
  taiDuLieu.then(function () {
    chonLoai(m[1]);
    setTimeout(function () { cuonToi($('#san-pham')); }, 260);
  });
})();

/* =====================================================================
   HIỆU ỨNG TRANG CHỦ — ý từ thư viện lucianlabs, viết lại theo kiểu giấy · mực · vàng (CSS: css/trang-chu-hu.css)
   ===================================================================== */
var CO_CHUOT = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- #216 + #357: tách tiêu đề hero thành từng từ (trồi lên lần lượt) và từng chữ (đậm lên gần chuột) ----------
   Chạy ngay lúc nạp trang, trước khi chung.js gắn .hien cho tiêu đề hero → không hiện hai lần. */
var tachHero = function (h) {
  if (!h) return;
  h.dataset.goc = h.dataset.goc || h.innerHTML;   // chữ gốc của Chuỗi, để quay lại
  var k = 0, chuCai;
  try { chuCai = new RegExp('\\P{M}\\p{M}*', 'gu'); } catch (er) { chuCai = null; }
  var tachChu = function (w) { return chuCai ? (w.match(chuCai) || [w]) : Array.from ? Array.from(w) : w.split(''); };
  h.setAttribute('aria-label', $$('.hero .tieu-de .dong-chu').map(function (d) { return d.textContent.trim(); }).join(' ').replace(/\s+/g, ' ') || h.textContent.trim());
  /* 23/12: dòng có dấu phẩy ("Sắc ngọc, ánh vàng") → máy tính xuống hai dòng, điện thoại vẫn một dòng (CSS .dong-cap) */
  $$('.hero .tieu-de>.dong-chu').forEach(function (d) {
    var s = d.firstElementChild; if (!s || s.children.length) return;
    var m = /^\s*([^,]+,)\s+([^,]+?)\s*$/.exec(s.textContent); if (!m) return;
    var c = document.createElement('span'); c.className = 'dong-cap';
    c.innerHTML = '<span class="dong-chu"><span>' + e(m[1]) + '</span></span><span class="dong-chu"><span>' + e(m[2]) + '</span></span>';
    d.parentNode.replaceChild(c, d);
  });
  /* 25/12: tiêu đề gõ ba dòng ("Kim ngọc / giao hòa, / *trọn vẹn một đời*") → hai dòng đầu gộp vào .dong-cap: máy tính ba dòng, điện thoại hai dòng */
  var D = [].slice.call(h.children); if (D.length === 3 && D.every(function (d) { return d.classList.contains('dong-chu'); }) && !D[0].querySelector('em') && !D[1].querySelector('em')) {
    var cap = document.createElement('span'); cap.className = 'dong-cap'; h.insertBefore(cap, D[0]); cap.appendChild(D[0]); cap.appendChild(D[1]);
  }
  function tach(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
          var t = document.createElement('span'); t.className = 'tc-tu'; t.style.setProperty('--k', k++);
          t.innerHTML = tachChu(w).map(function (c) { return '<span class="tc-c">' + e(c) + '</span>'; }).join('');
          f.appendChild(t);
        });
        node.replaceChild(f, n);
      } else if (n.nodeType === 1) tach(n);
    });
  }
  $$('.hero .tieu-de .dong-chu').forEach(function (d) { d.setAttribute('aria-hidden', 'true'); tach(d.firstElementChild || d); });
  h.classList.add('tc-tach');
};
tachHero($('.hero .tieu-de'));

/* #357: chữ gần con trỏ dày nét lên (viền chữ dày dần, bề rộng chữ giữ nguyên nên dòng không xô lệch) — chỉ máy có chuột */
(function dayChu() {
  var h = $('.hero .tieu-de'), hero = $('.hero'); if (!h || GIAM || !CO_CHUOT) return;
  var lay = function () { return $$('.hero .tieu-de>:not(.tc-lop-cu) .tc-c'); };
  window.doiChuHero = function () { chu = lay(); vt = []; cur = chu.map(function () { return 0; }); can = true; doiLuc = performance.now(); };   // đổi loại → chữ mới
  var doiLuc = 0, chu = lay(), vt = [], cur = chu.map(function () { return 0; }), ptr = null, raf = 0, R = 150, can = true;
  function doViTri() {
    var r0 = h.getBoundingClientRect();
    vt = chu.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2 - r0.left, r.top + r.height / 2 - r0.top]; });
    R = parseFloat(getComputedStyle(h).fontSize) * 1.6; can = false;
  }
  hero.addEventListener('pointerenter', function () { can = true; });
  addEventListener('resize', function () { can = true; });
  hero.addEventListener('pointermove', function (ev) {
    if (ev.pointerType && ev.pointerType !== 'mouse') return;
    if (can || performance.now() < 3500 || performance.now() - doiLuc < 1800) doViTri();      // lúc chữ còn đang trồi lên thì đo lại mỗi lần
    var r0 = h.getBoundingClientRect(); ptr = [ev.clientX - r0.left, ev.clientY - r0.top]; chay();
  });
  hero.addEventListener('pointerleave', function () { ptr = null; chay(); });
  function chay() { if (!raf) raf = requestAnimationFrame(buoc); }
  function buoc() {
    raf = 0; var con = false;
    for (var i = 0; i < chu.length; i++) {
      var f = 0;
      if (ptr && vt[i]) { var dx = vt[i][0] - ptr[0], dy = (vt[i][1] - ptr[1]) * 1.3, d = Math.sqrt(dx * dx + dy * dy); f = d < R ? .5 + .5 * Math.cos(d / R * Math.PI) : 0; }
      var m = cur[i] + (f - cur[i]) * (ptr ? .16 : .08);
      if (Math.abs(m - f) < .004) m = f; else con = true;
      if (m !== cur[i]) { cur[i] = m; chu[i].style.setProperty('--sw', m.toFixed(3)); }
    }
    if (con) chay();
  }
})();

/* ---------- #263: ánh vàng trong chữ nhấn chỉ chảy khi tiêu đề đang trên màn hình ---------- */
(function () {
  if (GIAM || !window.IntersectionObserver) return;
  var io2 = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('tc-thay', x.isIntersecting); }); });
  $$('.hero .tieu-de, .moi-tk h2').forEach(function (h) { io2.observe(h); });
})();

/* ---------- #338 một từ tự lăn (hộp 3D) giữa các dòng sản phẩm thật — số món đếm từ kho, bấm là lọc luôn ---------- */
function dungLap() {
  var p = $('#tcDong'); if (!p) return;
  var dem = demLoai(), cac = THU_TU.filter(function (l) { return dem[l]; })
    .sort(function (a, b) { return dem[b] - dem[a]; })
    .map(function (l) { return {l: l, chu: dem[l] + ' ' + LOAI[l].ten.toLowerCase()}; });
  if (cac.length < 2) return;
  p.innerHTML = 'Đang có <span class="tc-lap" role="button" tabindex="0"><span class="tc-hop"><span class="tc-mat tc-truoc"></span><span class="tc-mat tc-tren" aria-hidden="true"></span></span><span class="tc-vach"></span></span>' +
    '<span class="tc-di">· bấm để xem</span>';
  p.hidden = false;
  var nut = p.querySelector('.tc-lap'), hop = nut.querySelector('.tc-hop'), truoc = hop.querySelector('.tc-truoc'), tren = hop.querySelector('.tc-tren');
  var n = 0, hen = 0, trong = false, re = false, TG = 3200;
  nut.style.setProperty('--tg', TG + 'ms');
  function dat(i) { truoc.textContent = cac[i].chu; nut.style.setProperty('--w', Math.ceil(truoc.offsetWidth + 2) + 'px'); nut.setAttribute('aria-label', 'Xem ' + cac[i].chu); }
  dat(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dat(n); });
  function lan() {
    var k = (n + 1) % cac.length;
    tren.textContent = cac[k].chu;
    nut.style.setProperty('--w', Math.ceil(tren.offsetWidth + 2) + 'px');
    hop.classList.add('tc-lan');
    setTimeout(function () { n = k; dat(n); hop.classList.remove('tc-lan'); hen = 0; hen0(); }, 880);
  }
  function hen0() {
    clearTimeout(hen); nut.classList.remove('tc-chay');
    if (GIAM || !trong || re || document.hidden) return;
    void nut.offsetWidth; nut.classList.add('tc-chay');
    hen = setTimeout(lan, TG);
  }
  nut.addEventListener('click', function () { chonLoai(cac[n].l); cuonToi($('.loc') || $('#san-pham')); });
  nut.addEventListener('mouseenter', function () { re = true; clearTimeout(hen); });
  nut.addEventListener('mouseleave', function () { re = false; hen0(); });
  new IntersectionObserver(function (es) { trong = es[0].isIntersecting; if (trong) { if (!hen) hen0(); } else { clearTimeout(hen); hen = 0; } }).observe(p);
  document.addEventListener('visibilitychange', function () { clearTimeout(hen); hen = 0; hen0(); });
}

/* ---------- #310 video sản phẩm chạy bên trong dòng chữ nhấn của tiêu đề Liên hệ ("Nhắn cho Ngọc Trầm.") ----------
   Vẽ từng chữ lên canvas đúng vị trí chữ thật rồi đổ khung video vào trong nét chữ. Chữ thật vẫn nằm đó (trong suốt) để đọc / chọn được.
   Chỉ tải video khi cuộn gần tới; ra khỏi màn hình thì dừng. Video lỗi / không tự chạy được thì giữ nguyên chữ vàng. */
(function chuVideo() {
  var h2 = $('.lh .tren h2'), em = h2 && h2.querySelector('em');
  if (!em || GIAM || !window.IntersectionObserver || !document.createElement('canvas').getContext) return;
  Promise.all([dsVideo, taiDuLieu]).then(function (r) {
    var mon = (r[0] || []).map(function (v) { var m = String(v && typeof v === 'object' ? v.ma : v); return ds.filter(function (x) { return String(x.ma) === m; })[0]; }).filter(Boolean);
    var x = mon.filter(function (x) { return x.tt !== 'Đã bán' && /phi thuy/.test(boDau(x.ten)); })[0] || mon[0];
    if (!x) return;
    var io3 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io3.disconnect();
      (function cho() { h2.classList.contains('hien') ? setTimeout(function () { batDau(String(x.ma)); }, 1300) : setTimeout(cho, 300); })();
    }, {rootMargin: '300px 0px'});
    io3.observe(h2);
  }).catch(function () {});

  function batDau(ma) {
    var v = document.createElement('video');
    v.className = 'tc-nguon'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.src = 'video/sp/' + ma + '.mp4';
    h2.parentNode.appendChild(v);
    var cv = document.createElement('canvas'); cv.className = 'tc-chu-video'; cv.setAttribute('aria-hidden', 'true'); h2.appendChild(cv);
    var ctx = cv.getContext('2d'), dpr = 1, W = 0, H = 0, ky = [], font = '', hop = null, trong = true, raf = 0, last = 0, daBat = false;
    function doChu() {
      var r0 = h2.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r0.width; H = r0.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      var cs = getComputedStyle(em); font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = font;
      var m = ctx.measureText('Nh'), asc = m.fontBoundingBoxAscent;
      ky = []; hop = {l: 1e9, t: 1e9, r: -1e9, b: -1e9};
      var rg = document.createRange(), w = document.createTreeWalker(em, NodeFilter.SHOW_TEXT), nd;
      while ((nd = w.nextNode())) {
        var s = nd.textContent, i = 0;
        while (i < s.length) {
          var c = s.charAt(i), j = i + 1;
          if (/[\ud800-\udbff]/.test(c)) j++;
          while (j < s.length && /[̀-ͯ]/.test(s.charAt(j))) j++;
          c = s.slice(i, j);
          if (!/^\s+$/.test(c)) {
            rg.setStart(nd, i); rg.setEnd(nd, j);
            var rr = rg.getClientRects()[0];
            if (rr && rr.width) {
              var bx = rr.left - r0.left, by = rr.top - r0.top;
              ky.push([c, bx, by + (asc || rr.height * .78)]);
              hop.l = Math.min(hop.l, bx); hop.t = Math.min(hop.t, by); hop.r = Math.max(hop.r, rr.right - r0.left); hop.b = Math.max(hop.b, rr.bottom - r0.top);
            }
          }
          i = j;
        }
      }
    }
    function ve() {
      if (!ky.length || !v.videoWidth) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
      ctx.font = font; ctx.fillStyle = '#fff';
      for (var i = 0; i < ky.length; i++) ctx.fillText(ky[i][0], ky[i][1], ky[i][2]);
      ctx.globalCompositeOperation = 'source-in';
      var bw = hop.r - hop.l, bh = hop.b - hop.t, sc = Math.max(bw / v.videoWidth, bh / v.videoHeight) * 1.05;
      ctx.drawImage(v, hop.l + (bw - v.videoWidth * sc) / 2, hop.t + (bh - v.videoHeight * sc) / 2, v.videoWidth * sc, v.videoHeight * sc);
      ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(209,173,102,.2)'; ctx.fillRect(0, 0, W, H);   // ánh vàng nhẹ cho hợp tông
    }
    function buoc(now) {
      raf = 0; if (!trong || document.hidden) return;
      if (now - last > 33) { last = now; ve(); }
      raf = requestAnimationFrame(buoc);
    }
    function chay() {
      if (!trong || document.hidden) { v.pause(); return; }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      if (!raf) raf = requestAnimationFrame(buoc);
    }
    v.addEventListener('playing', function () {
      if (daBat) return; daBat = true;
      ve(); cv.classList.add('on'); em.classList.add('tc-trong'); requestAnimationFrame(function () { em.classList.add('on'); });
    });
    var henDo;
    addEventListener('resize', function () { clearTimeout(henDo); henDo = setTimeout(function () { doChu(); ve(); }, 150); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      doChu();
      new IntersectionObserver(function (es) { trong = es[0].isIntersecting; chay(); }).observe(h2);
      document.addEventListener('visibilitychange', chay);
    });
  }
})();

/* ---------- #256 màn chờ đếm % — số chạy theo việc nạp thật (chữ, dữ liệu, ảnh đầu trang, tải sẵn các trang khác), tối đa ~1,8 giây ---------- */
(function manCho() {
  var nap = $('#tcNap'), g = document.documentElement;
  if (!nap) return;
  if (nap.hidden || !g.classList.contains('tc-cho')) { nap.remove(); return; }
  var so = nap.querySelector('.tc-nap-so b span'), vach = nap.querySelector('.tc-nap-vach i'), xong = {dom: 10}, hien = 0, HAN = 3000, ket = false;   /* 13/12 tối: 1,5 → 3 giây để kịp chờ video đầu trang chạy được */
  function dich() { if (performance.now() > HAN) return 100; var t = 0; for (var k in xong) t += xong[k]; return Math.min(100, t); }
  var chuXong = function () { xong.chu = 18; };
  xong.trang = 20;   /* 13/12 tối: KHÔNG tải sẵn các trang khác lúc màn chờ nữa (giành băng thông với video / ảnh đầu trang) — chung.js tự tải sẵn sau khi trang hiện + lúc rảnh */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(chuXong, chuXong); else chuXong();
  taiDuLieu.then(function () { xong.dl = 32; }, function () { xong.dl = 32; });
  Promise.resolve(dsVideo).then(function () { return taiDuLieu; }).then(function () {
    setTimeout(function () {
      /* 23/12: chờ ảnh bìa món đầu nét + video món đầu chạy được (không quá HAN) rồi mới mở */
      var o = $('#chieu .ha-the'), v = o && o.querySelector('video'); if (!o) { xong.anh = 20; return; }
      biaDau.then(function () {
        if (!v) { xong.anh = 20; return; }
        xong.anh = 8; var du = function () { xong.anh = 20; };
        if (v.readyState >= 3) return du();
        v.addEventListener('canplay', du, {once: true}); v.addEventListener('error', du, {once: true});
        var s0 = v.querySelector('source'); if (s0) s0.addEventListener('error', du, {once: true});
      });
    }, 0);
  }).catch(function () { xong.anh = 20; });
  var truoc = performance.now();
  (function buoc() {
    if (ket) return;
    var bay = performance.now(), dt = Math.min(.1, (bay - truoc) / 1000), d = dich(), nhanh = bay > HAN; truoc = bay;
    if (hien < d) hien = Math.min(d, hien + (d - hien) * (1 - Math.exp(-dt * (nhanh ? 16 : 7))) + dt * (nhanh ? 70 : 18));   // theo thời gian thật, không theo số khung hình
    so.textContent = Math.floor(hien); vach.style.setProperty('--p', (hien / 100).toFixed(3));
    if (hien >= 99.5) { so.textContent = '100'; vach.style.setProperty('--p', 1); setTimeout(mo, 120); return; }
    requestAnimationFrame(buoc);
  })();
  function mo() {
    if (ket) return; ket = true;
    /* 23/12: vạch vàng của màn chờ bay về đúng vạch đếm giờ "01" (điện thoại không có vạch đó → thu về mép trái) */
    var l = nap.querySelector('.tc-nap-vach i'), r = l.getBoundingClientRect(), t = $('#tienTrinh button.on i'), q = t && t.getBoundingClientRect();
    void l.offsetWidth; l.classList.add('bay');
    l.style.transform = q && t.offsetParent && r.width ? 'translate(' + (q.left - r.left).toFixed(1) + 'px,' + (q.top - r.top).toFixed(1) + 'px) scaleX(' + (t.offsetWidth / r.width).toFixed(4) + ')' : 'scaleX(0)';
    g.classList.add('tc-mo'); g.classList.remove('tc-cho');
    setTimeout(function () { nap.remove(); }, 1600);
  }
})();

/* 13/12: tiêu đề đầu trang — mỗi dòng giữ trọn một dòng (CSS nowrap); máy hẹp mà dòng dài hơn khung thì thu nhỏ chữ vừa đủ */
/* 25/12: dòng nghiêng dài ("viền vàng nâng ngọc") thì chỉ dòng đó nhỏ lại, hai dòng đứng giữ cỡ: đổi loại không làm hàng nút phía trên nhảy chỗ */
function vuaHero() {
  var h = $('.hero h1'); if (!h) return; var em = h.querySelector(':scope>:not(.tc-lop-cu) em'), cho = h.clientWidth; if (!cho) return;
  h.style.fontSize = ''; if (em) em.style.fontSize = '';
  function rong(loc) {
    var dai = 0, trai = h.getBoundingClientRect().left;
    [].forEach.call(h.querySelectorAll(':scope>:not(.tc-lop-cu) .tc-tu'), function (t) { if (!!t.closest('em') === loc) dai = Math.max(dai, t.getBoundingClientRect().right - trai); });
    return dai;
  }
  function co(o, dai) { if (dai > cho + 2) o.style.fontSize = (parseFloat(getComputedStyle(o).fontSize) * cho / dai * .985).toFixed(2) + 'px'; }
  co(h, rong(false)); if (em) co(em, rong(true));
}
(function vuaTieuDe() {
  vuaHero();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vuaHero);
  var hen; addEventListener('resize', function () { clearTimeout(hen); hen = setTimeout(vuaHero, 120); });
})();

/* 17/12 mục TikTok trang chủ: 3 video mới nhất của kênh, đọc từ data/tiktok-moi.json (app trên máy Mac ghi, web tự đăng); tệp video nằm trên web.
   Giống ba thẻ ở trang Câu chuyện: cuộn tới thì tự phát tắt tiếng, lặp lại (máy tính cả ba, điện thoại chỉ thẻ giữa slide);
   bấm vào = bật tiếng + thanh điều khiển cho video đó, các video khác dừng; cuộn khuất thì dừng. Video mới nhất mang nhãn Mới. Không có dữ liệu thì mục vẫn ẩn. */
(function () {
  var muc = document.getElementById('tiktok'), luoi = document.getElementById('tcTtLuoi'); if (!muc || !luoi || !window.fetch) return;
  var L = (window.CAU_HINH && window.CAU_HINH.lienHe) || {}, lk = document.getElementById('tcTtKenh'); if (lk && L.tiktok) lk.href = L.tiktok;
  var MUI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var IT = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  fetch('data/tiktok-moi.json', {cache: 'no-cache'}).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var ds = ((d && d.video) || []).filter(function (v) { return /^\d{15,22}$/.test(v.id) && /^img\/tiktok\/moi\/\d+\.jpg$/.test(v.bia || '') && /^video\/tiktok\/\d+\.mp4$/.test(v.tep || ''); }).slice(0, 3);
    if (!ds.length) return;
    var kenh = /^[\w.\-]+$/.test(d.kenh || '') ? d.kenh : 'ngc.trm.store2025';
    luoi.innerHTML = ds.map(function (v, i) {
      var n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.ngay || ''), ngay = n ? n[3] + '/' + n[2] + '/' + n[1] : '';
      return '<article class="tc-tt-o"><div class="tc-tt-h">' + (i === 0 ? '<span class="tc-tt-moi">Mới</span>' : '') +
        '<video muted loop playsinline preload="none" poster="' + v.bia + '" data-src="' + v.tep + '" aria-label="Video TikTok của Ngọc Trầm' + (ngay ? ' đăng ngày ' + ngay : '') + '"></video>' +
        '<button type="button" class="tc-tt-bam" aria-label="Phát có tiếng video' + (ngay ? ' đăng ngày ' + ngay : '') + '"><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z" fill="currentColor"/></svg></span></button></div>' +
        '<div class="tc-tt-duoi"><span>' + ngay + '</span><a href="https://www.tiktok.com/@' + kenh + '/video/' + v.id + '" target="_blank" rel="noopener">Xem trên TikTok' + MUI + '</a></div></article>';
    }).join('');
    muc.hidden = false;
    var os = [].slice.call(luoi.querySelectorAll('.tc-tt-o')), vds = os.map(function (o) { return o.querySelector('video'); });
    var tieng = null, hep = window.matchMedia ? window.matchMedia('(max-width:900px)') : {matches: false};
    function tat(vd) { vd.pause(); vd.muted = true; vd.loop = true; vd.controls = false; vd.closest('.tc-tt-o').classList.remove('mo'); if (tieng === vd) tieng = null; }
    function cap() {
      if (tieng && !tieng._thay) tat(tieng);
      vds.forEach(function (vd, i) {
        if (vd === tieng) return;
        var muon = !IT && !tieng && vd._thay && (!hep.matches || os[i].classList.contains('giua'));
        if (muon) {
          if (!vd.getAttribute('src')) { vd.src = vd.getAttribute('data-src'); vd.preload = 'auto'; }
          vd.muted = true; vd.loop = true;
          if (vd.paused) { var q = vd.play(); if (q && q.catch) q.catch(function () {}); }
        } else if (!vd.paused) vd.pause();
      });
    }
    os.forEach(function (o, i) {
      var vd = vds[i];
      o.querySelector('.tc-tt-bam').addEventListener('click', function () {
        if (!vd.getAttribute('src')) { vd.src = vd.getAttribute('data-src'); vd.preload = 'auto'; }
        if (tieng && tieng !== vd) tat(tieng);
        tieng = vd; vd.muted = false; vd.loop = false; vd.controls = true; o.classList.add('mo');
        vds.forEach(function (x) { if (x !== vd && !x.paused) x.pause(); });
        var q = vd.play(); if (q && q.catch) q.catch(function () {});
      });
      vd.addEventListener('play', function () { o.classList.add('phat'); });
      vd.addEventListener('pause', function () { o.classList.remove('phat'); });
    });
    /* slide điện thoại: thẻ gần giữa nhất là thẻ đang xem, hàng chấm bên dưới */
    var hang = document.createElement('div'); hang.className = 'tc-tt-cham';
    var cham = os.map(function (o, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Tới video ' + (i + 1));
      b.addEventListener('click', function () {
        var dich = o.offsetLeft - luoi.offsetLeft - (luoi.clientWidth - o.offsetWidth) / 2;
        if (luoi.scrollTo && !IT) luoi.scrollTo({left: dich, behavior: 'smooth'}); else luoi.scrollLeft = dich;
      });
      hang.appendChild(b); return b;
    });
    luoi.parentNode.insertBefore(hang, luoi.nextSibling);
    var cho = 0;
    function xet() {
      cho = 0; var g = luoi.getBoundingClientRect(), tam = g.left + g.width / 2, gan = 0, kc = 1e9;
      os.forEach(function (o, i) { var r = o.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - tam); if (x < kc) { kc = x; gan = i; } });
      os.forEach(function (o, i) { o.classList.toggle('giua', i === gan); cham[i].classList.toggle('on', i === gan); });
      if (tieng && hep.matches && !tieng.closest('.tc-tt-o').classList.contains('giua')) tat(tieng);
      cap();
    }
    luoi.addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(xet); }, {passive: true});
    window.addEventListener('resize', xet); xet();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target._thay = x.intersectionRatio >= .4; }); cap(); }, {threshold: [0, .4]});
      vds.forEach(function (vd) { io.observe(vd); });
    }
  }).catch(function () {});
})();
