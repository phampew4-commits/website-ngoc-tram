/* ---------- dữ liệu ---------- */
/* món nào có video (video/sp/<mã>.mp4) — danh sách do app ghi lại mỗi lần đăng web */
var dsVideo = window.dsVideoSom || fetch('video/sp/ds.json', {cache: 'no-cache'}).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });

taiDuLieu.then(function () {
  if ($('#tongSp')) $('#tongSp').textContent = ds.filter(function (x) { return x.tt !== 'Đã bán'; }).length;   // 12/12: chỉ đếm món còn hàng (khớp trang Về Ngọc Trầm)
  dungHero(); dungNoiBat(); dungBst(); dungChay(); dungPhong(); dungTab(); hienLuoi(true); dungLap();
  moTheoHash();
  var h = location.hash.slice(1), lo = /^loai-(\w+)$/.exec(h), dh = /^hd-/.test(h) && document.getElementById(h);
  if (lo) { chonLoai(lo[1]); setTimeout(function () { cuonToi(document.getElementById('san-pham')); }, 300); }
  if (dh) { dh.open = true; setTimeout(function () { cuonToi(dh); }, 300); }
}).catch(function () { $('#luoi').innerHTML = '<p class="rong">Chưa tải được danh sách sản phẩm.</p>'; });

/* ---------- HERO kiểu A (23/12): một món một màn ---------- */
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

  var hero = $('.hero'), san = $('#chieu'), nhan = $('#haNhan'), so = $('#tienTrinh'), N = cac.length;
  var M = N === 1 ? 1 : N < 4 ? N * (N === 2 ? 2 : 2) : N;   // ít món thì lặp lại cho đủ thẻ xoay vòng, khỏi hụt chỗ
  var kep = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  san.innerHTML = Array.apply(null, Array(M)).map(function (_, k) {
    var x = cac[k % N], v = TIET_KIEM || GIAM ? '' : vidCua(x), uu = k === 0 ? ' fetchpriority="high"' : '', nen;
    if (v) {
      nen = '<img src="video/' + v.replace(/\.\w+$/, '') + '.jpg" alt="' + e(x.ten) + '" decoding="async"' + (k < 3 ? '' : ' loading="lazy"') + uu + '>' +
        '<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"><source src="video/' + v + '" type="video/mp4"></video>';
    } else nen = hinh(x.anh[0], x.ten, 1200, uu || ' data-x').replace(k < 3 ? 'loading="lazy"' : '\n', '').replace(' data-x', '');
    return '<div class="ha-the"><div class="ha-lech"><div class="ha-mo"><div class="ha-trong">' + nen + '</div></div></div></div>';
  }).join('');
  nhan.innerHTML = cac.map(function (x) {
    var d = function (lop, chu, j) { return '<span class="ha-d ' + lop + '" style="--j:' + j + '"><i>' + chu + '</i></span>'; };
    return '<a class="ha-mon" href="' + linkSp(x) + '" tabindex="-1">' + d('ha-ten', e(x.ten.replace(/ mix charm.*/i, '')).replace(/(\d) (ly|li|mm|cm)\b/gi, '$1\u00a0$2'), 0) + d('ha-gia', gia(x.gia), 1) + d('ha-ma', 'Mã ' + e(x.ma), 2) + '</a>';
  }).join('');
  so.innerHTML = N > 1 ? cac.map(function (x, i) { return '<button class="dung" aria-label="Món ' + (i + 1) + ': ' + e(x.ten) + '">0' + (i + 1) + '<i></i></button>'; }).join('') : '';

  var the = $$('#chieu .ha-the'), lech = $$('#chieu .ha-lech'), vid = the.map(function (t) { return t.querySelector('video'); });
  var mon = $$('#haNhan .ha-mon'), nut = $$('#tienTrinh button');
  /* p = vị trí đang đứng (số thực, chạy mãi không quay đầu); d = i - p: 0 là thẻ lớn, 1 và 2 là hai thẻ sau, âm là đang bị thẻ mới trùm lên */
  var p = 0, xoe = [1, 0, 0, 0], bay = false, trongMan = true, dang = -1, raf = 0, hen = 0, W = 1, H = 1, bk = 12, cho = [], RONG = 1;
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
      var c = (1 - v) / 2 * W;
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
    dang = n;
  }
  /* ---- video: chỉ món đang đứng ở thẻ lớn chạy; món kế tải sẵn ---- */
  var henTai = 0;
  function phat() {
    clearTimeout(henTai);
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
  vid.forEach(function (v) {
    if (!v) return;
    v.addEventListener('loadedmetadata', function () { veDau(v); });
    v.addEventListener('timeupdate', function () { if (!v.paused && !v.seeking && v.readyState >= 2 && the.indexOf(v.closest('.ha-the')) === mod(Math.round(p), M)) v.classList.add('ha-phat'); });
  });

  /* ---- hẹn giờ sang món kế (vạch vàng chạy đúng bằng thời gian này) ---- */
  function henGio(tre) {
    clearTimeout(hen); nut.forEach(function (b) { b.classList.add('dung'); });
    if (GIAM || N < 2 || !trongMan || !bay) return;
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
  nut.forEach(function (b, i) { b.onclick = function () { if (bay) toiMon(i); }; });

  /* ---- vuốt / kéo: thẻ đi theo ngón tay ---- */
  var keo = null, vuaKeo = 0;
  san.addEventListener('pointerdown', function (ev) {
    if (!bay || N < 2 || ev.button) return;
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
    if (Date.now() - vuaKeo < 350 || !bay) return;
    var t = ev.target.closest('.ha-the'), i = the.indexOf(t); if (i < 0) return;
    var d = mod(i - Math.round(p), M);
    if (!d) mon[mod(i, N)].click(); else if (d <= 2) toi(Math.round(p) + d);
  });

  /* ---- màn xuất hiện ---- */
  doKich(); ve(); doiChu(0);
  the.forEach(function (t, i) { if (i) t.style.opacity = 0; });
  var anh0 = the[0].querySelector('img');
  Promise.race([anh0.decode ? anh0.decode().catch(function () {}) : Promise.resolve(), new Promise(function (r) { setTimeout(r, 5000); })]).then(function () {
    var v = vid[0]; if (v) { v.preload = 'auto'; if (v.readyState === 0) v.load(); }   // ảnh bìa xong mới tải video, khỏi giành mạng của nhau
    xongBia();
  });
  Promise.all([moMan, biaDau]).then(function () {
    doKich(); ve(); bay = true;
    if (GIAM) { the.forEach(function (t) { t.style.opacity = ''; }); xoe = [1, 1, 1, 1]; hero.classList.add('ha-bay', 'ha-xong'); ve(); return; }
    requestAnimationFrame(function () {
      san.style.setProperty('--cho', getComputedStyle(san, '::before').opacity);
      hero.classList.add('ha-bay'); phat();
      var t0 = 0;
      requestAnimationFrame(function buoc(b) {
        t0 = t0 || b; var t = (b - t0) / 1000, r = function (tre) { var u = kep((t - tre) / 1.25, 0, 1); return u === 1 ? 1 : 1 - Math.pow(1 - u, 4); };
        xoe = [1, r(.92), r(1.04), 0];
        if (t > .85 && the[1] && the[1].style.opacity === '0') the.forEach(function (x) { x.style.opacity = ''; });
        if (t >= 2.35) { xoe = [1, 1, 1, 1]; hero.classList.add('ha-xong'); ve(); return; }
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
}

function dungNoiBat() {
  var c = conHang('chuoi'), chon = [c[1], conHang('nhan')[0], c[3], conHang('khuyen')[1] || conHang('matday')[0]].filter(Boolean);
  var tay = ((CH.trangChu || {}).noiBat || []).map(function (m) { return ds.filter(function (x) { return x.ma === String(m) || x.id === String(m); })[0]; }).filter(Boolean);
  if (tay.length) chon = tay.slice(0, 8);   // admin chọn tay thì dùng danh sách đó
  $('#noiBat').innerHTML = chon.map(the).join(''); theoDoi($('#noiBat'));
}

/* ---------- bộ sưu tập: chữ lớn + ảnh theo chuột ---------- */
function demLoai() { var d = {}; ds.forEach(function (x) { d[x.loai] = (d[x.loai] || 0) + 1; }); return d; }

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
  theoDoi($('#dsBst'));
  var xem = $('#xemChuot'), mx = 0, my = 0, x = 0, y = 0, chay = false, dai = null;
  $('#dsBst').addEventListener('click', function (ev) { var a = ev.target.closest('a'); if (a) chonLoai(a.dataset.loai); });
  if (!matchMedia('(hover:hover)').matches) return;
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

/* ---------- câu chuyện: ảnh trôi + chữ sáng dần theo cuộn ---------- */
function dungPhong() {
  /* 28/11: nền = video sản phẩm (video/nen-cau-chuyen.mp4) chạy chậm, chỉ tải + chạy khi phần này gần / trên màn hình; ảnh hạt ngọc làm ảnh chờ.
     Giảm chuyển động: chỉ hiện ảnh chờ. Bụi vàng phủ phía trên (js/bui-vang.js). */
  var v = $('#phong .phong-anh');
  if (v && v.tagName === 'VIDEO' && !GIAM && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.load(); }
      v.defaultPlaybackRate = v.playbackRate = .8; var p = v.play(); if (p && p.catch) p.catch(function () {});
    } else if (!v.paused) v.pause();
  }, {rootMargin: '200px 0px'}).observe(v);
  var q = $('#chuQuet');
  q.innerHTML = q.textContent.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) ? w : '<span>' + e(w) + '</span>'; }).join('');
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

/* ---------- vòng lặp cuộn: đầu trang, ảnh trôi, chữ chạy, chữ sáng ---------- */
var cho = false;
function khiCuon() {
  cho = false;
  if (GIAM) return;
  var vh = innerHeight;
  var ph = $('#phong'), img = ph && ph.querySelector('.phong-anh');
  if (img) { var r = ph.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) img.style.transform = 'translate3d(0,' + ((r.top / vh) * -8).toFixed(2) + '%,0) scale(1.05)'; }
  var ch = $('#chay'), rc = ch.getBoundingClientRect();
  if (rc.bottom > 0 && rc.top < vh) $$('#chay .hang').forEach(function (h) {
    var p = (vh - rc.top) / (vh + rc.height), d = +h.dataset.huong;
    h.style.transform = 'translate3d(' + (d < 0 ? -p * 30 : -30 + p * 30) + '%,0,0)';
  });
  var q = $('#chuQuet'), rq = q.getBoundingClientRect();
  if (rq.top < vh && rq.bottom > 0) {
    var tl = Math.min(1, Math.max(0, (vh * .85 - rq.top) / (rq.height + vh * .35))), sp = q.children, n = Math.round(tl * sp.length);
    for (var i = 0; i < sp.length; i++) sp[i].classList.toggle('sang', i < n);
  }
  /* #247 video "Cách Ngọc Trầm chọn từng món" nở rộng hai bên khi cuộn tới */
  var qv = $('#quyVideo');
  if (qv && !qv.hidden) {
    var rv = qv.getBoundingClientRect();
    if (rv.bottom > 0 && rv.top < vh) {
      var pv = Math.min(1, Math.max(0, (vh - rv.top) / (vh * .8))), ev2 = 1 - Math.pow(1 - pv, 3);
      qv.classList.toggle('tc-no', ev2 < 1);
      qv.style.clipPath = ev2 < 1 ? 'inset(0 ' + ((1 - ev2) * 12).toFixed(2) + '% round calc(' + (22 + (1 - ev2) * 60).toFixed(1) + 'px*var(--z)))' : '';
      qv.style.scale = ev2 < 1 ? (.9 + ev2 * .1).toFixed(4) : '';
    }
  }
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

/* ---------- video mục "Cách Ngọc Trầm chọn từng món" (chọn trong app › Nội dung trang) ----------
   Tự chạy lặp, không tiếng (autoplay để chắc chắn chạy); cuộn ra khỏi màn hình thì tạm dừng cho nhẹ máy. */
function dungQuy(ten, maChon) {
  ten = String(ten || '').replace(/[^\w.\/-]/g, '').replace(/\.\.+/g, '.').replace(/^\/+/, '');
  var o = $('#quyVideo'); if (!o) return;
  /* 17/12 anh muốn ô bên trái là ẢNH thay cho video: quy.kieu = 'anh' → hiện ảnh đầu của món gắn (quy.ma, hoặc mã trong tên video), khung theo đúng khổ ảnh, nhãn món giữ nguyên.
     Bỏ quy.kieu (hoặc đặt 'video') là quay về video như cũ. */
  /* 17/12 anh gửi 4 ảnh cửa hàng: quy.anhs = danh sách ảnh (img/quy/….jpg, cách nhau dấu phẩy) → ô bên trái lần lượt hiện từng ảnh, mỗi ảnh 4 giây, mờ dần sang ảnh kế.
     Ảnh là cảnh cửa hàng chứ không phải một món nên không gắn nhãn mã / giá. Khuất màn hình thì ngừng chuyển. */
  var dsA = String((ND.van || {})['quy.anhs'] || '').split(',').map(function (s) { return s.trim(); }).filter(function (s) { return /^img\/quy\/[\w-]+\.jpg$/.test(s); });
  if (dsA.length) {
    o.hidden = false; o.classList.add('la-anh', 'nhieu-anh');
    o.innerHTML = dsA.map(function (s, i) { return '<img src="' + s + '" alt="' + (i ? '' : 'Ngọc Trầm Store') + '"' + (i ? ' loading="lazy"' : '') + ' decoding="async"' + (i ? '' : ' class="on"') + '>'; }).join('');
    var ims = $$('#quyVideo img'), dang = 0, thay = false, henA;
    ims.forEach(function (im) { im.addEventListener('error', function () { im.remove(); ims = $$('#quyVideo img'); if (!ims.length) { o.remove(); $('#quyLuoi').classList.add('khong-video'); } }); });
    function ke() {
      if (ims.length < 2) return;
      var sau = (dang + 1) % ims.length, im = ims[sau];
      if (!im.complete || !im.naturalWidth) return;   /* ảnh kế chưa tải xong thì chờ lượt sau, không chuyển sang khung trống */
      ims[dang].classList.remove('on'); im.classList.add('on'); dang = sau;
    }
    new IntersectionObserver(function (es) {
      thay = es[0].isIntersecting; clearInterval(henA);
      if (thay) { ims.forEach(function (im) { im.loading = 'eager'; }); henA = setInterval(ke, 4000); }
    }, {threshold: .25}).observe(o);
    return;
  }
  if (String((ND.van || {})['quy.kieu'] || '') === 'anh') {
    var maA = String((ND.van || {})['quy.ma'] || ((/^sp\/(.+)\.mp4$/.exec(ten) || [])[1]) || '').trim();
    if (!maA) { o.remove(); $('#quyLuoi').classList.add('khong-video'); return; }
    taiDuLieu.then(function () {
      var x = ds.filter(function (y) { return String(y.ma) === maA || String(khoa(y)) === maA; })[0];
      if (!x || !(x.anh || []).length) { o.remove(); $('#quyLuoi').classList.add('khong-video'); return; }
      o.hidden = false; o.classList.add('la-anh');
      o.innerHTML = '<img src="' + anh(x.anh[0], 1000) + '" alt="' + e(x.ten) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
        '<a class="quy-mon" href="' + linkSp(x) + '"><small>Mã ' + e(x.ma) + ' · ' + LOAI[x.loai].ngan + '</small><b>' + e(x.ten.replace(/ mix charm.*/i, '')) + '</b>' +
        '<span>' + gia(x.gia) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>';
      var im = o.querySelector('img');
      function kho() { if (im.naturalWidth) { o.style.aspectRatio = im.naturalWidth + ' / ' + im.naturalHeight; o.classList.toggle('vuong-k', im.naturalWidth / im.naturalHeight > .7); } }
      if (im.complete) kho(); else im.addEventListener('load', kho);
      im.addEventListener('error', function () { o.remove(); $('#quyLuoi').classList.add('khong-video'); });
    });
    return;
  }
  if (!ten) { o.remove(); $('#quyLuoi').classList.add('khong-video'); return; }
  var bia = 'video/' + ten.replace(/\.\w+$/, '') + '.jpg';
  o.hidden = false;
  o.innerHTML = '<video muted loop playsinline preload="none" poster="' + bia + '" aria-label="Video cửa hàng Ngọc Trầm">' +
    '<source src="video/' + ten + '" type="video/mp4"></video>';
  var v = o.querySelector('video');
  /* khung theo đúng khổ video: video vuông mà nhét vào khung dọc 9:16 thì bị cắt dải giữa rồi phóng gần gấp đôi → mềm */
  function datKhuon(w, h) { if (w && h) { o.style.aspectRatio = w + ' / ' + h; o.classList.toggle('vuong-k', w / h > .7); } }
  var maV = (/^sp\/(.+)\.mp4$/.exec(ten) || [])[1];
  if (maV) dsVideo.then(function (dsv) { (dsv || []).forEach(function (k) { if (k && String(k.ma) === maV) datKhuon(k.w, k.h); }); });
  v.addEventListener('loadedmetadata', function () { datKhuon(v.videoWidth, v.videoHeight); });
  /* món gắn với video: admin chọn (quy.ma) > mã lấy từ tên video sản phẩm sp/<mã>.mp4 */
  var maMon = String(maChon || ((/^sp\/(.+)\.mp4$/.exec(ten) || [])[1]) || '').trim();
  if (maMon) taiDuLieu.then(function () {
    var x = ds.filter(function (y) { return String(y.ma) === maMon || String(khoa(y)) === maMon; })[0]; if (!x) return;
    var a = document.createElement('a');
    a.className = 'quy-mon'; a.href = linkSp(x);
    a.innerHTML = '<small>Mã ' + e(x.ma) + ' · ' + LOAI[x.loai].ngan + '</small><b>' + e(x.ten.replace(/ mix charm.*/i, '')) + '</b>' +
      '<span>' + gia(x.gia) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
    o.appendChild(a);
  });
  if (GIAM) { v.removeAttribute('loop'); v.controls = true; return; }   // giảm chuyển động: khách tự bấm xem
  new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (x.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, {threshold: .01, rootMargin: '300px 0px'}).observe(o);   /* 13/12: bắt đầu tải trước khi cuộn tới ~300px */
}
/* 17/12 anh chốt giữ video, mỗi lần mở trang hiện một video khác: quy.ngau = '1' → bốc ngẫu nhiên trong các video DỌC của món còn hàng
   (video vuông không lấy, khung 9:16 mới đẹp); nhãn mã / giá đi theo đúng món của video đó. Không bốc được thì dùng video đã chọn trong app. */
(function () {
  var v0 = (ND.van || {})['quy.video'], m0 = (ND.van || {})['quy.ma'];
  if (String((ND.van || {})['quy.ngau'] || '') !== '1') { dungQuy(v0, m0); return; }
  Promise.all([dsVideo, taiDuLieu]).then(function (r) {
    var ung = (r[0] || []).filter(function (k) {
      return k && k.h / k.w > 1.5 && ds.some(function (y) { return (String(y.ma) === String(k.ma) || String(khoa(y)) === String(k.ma)) && (!y.tt || y.tt === 'Còn hàng'); });
    });
    if (!ung.length) { dungQuy(v0, m0); return; }
    for (var i = ung.length - 1; i > 0; i--) { var r2 = Math.floor(Math.random() * (i + 1)), t = ung[i]; ung[i] = ung[r2]; ung[r2] = t; }
    if (GIAM || ung.length < 2) { dungQuy('sp/' + ung[0].ma + '.mp4', String(ung[0].ma)); return; }
    xoayQuy(ung);
  }, function () { dungQuy(v0, m0); });
})();
/* 17/12 anh muốn ô này tự đổi món: hết một video (5–8 giây) thì mờ sang video món kế (thứ tự đã xáo), nhãn mã / tên / giá đổi theo.
   Hai lớp video chồng nhau: lớp đang chiếu + lớp tải sẵn món kế; món kế chưa tải kịp thì chiếu lại món đang có, không để khung trống.
   Ô khuất màn hình thì dừng hẳn, không tải thêm. */
function xoayQuy(ung) {
  var o = $('#quyVideo'); if (!o) return;
  function mon(ma) { return ds.filter(function (y) { return String(y.ma) === String(ma) || String(khoa(y)) === String(ma); })[0]; }
  o.hidden = false; o.classList.add('xoay');
  o.innerHTML = '<video muted playsinline preload="none" aria-label="Video sản phẩm Ngọc Trầm"></video><video muted playsinline preload="none" aria-hidden="true"></video><a class="quy-mon"></a>';
  var L = [].slice.call(o.querySelectorAll('video')), nhan = o.querySelector('.quy-mon'), dang = 0, so = 0, thay = false, sanSang = false;
  function nap(vd, k) { vd.poster = 'video/sp/' + k.ma + '.jpg'; vd.src = 'video/sp/' + k.ma + '.mp4'; vd.dataset.ma = k.ma; sanSang = false; vd.preload = 'auto'; vd.load(); }
  function ghiNhan(ma) {
    var x = mon(ma); if (!x) { nhan.hidden = true; return; }
    nhan.hidden = false; nhan.href = linkSp(x);
    nhan.innerHTML = '<small>Mã ' + e(x.ma) + ' · ' + LOAI[x.loai].ngan + '</small><b>' + e(x.ten.replace(/ mix charm.*/i, '')) + '</b>' +
      '<span>' + gia(x.gia) + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
    nhan.classList.remove('moi-vao'); void nhan.offsetWidth; nhan.classList.add('moi-vao');
  }
  function chay(vd) { var q = vd.play(); if (q && q.catch) q.catch(function () {}); }
  L.forEach(function (vd, i) {
    vd.addEventListener('canplaythrough', function () { if (i !== dang) sanSang = true; });
    vd.addEventListener('playing', function () { if (i === dang) { var ke = L[1 - dang]; if (ke.dataset.ma !== ung[(so + 1) % ung.length].ma) nap(ke, ung[(so + 1) % ung.length]); } });
    vd.addEventListener('ended', function () {
      if (i !== dang) return;
      if (!sanSang || !thay) { vd.currentTime = 0; if (thay) chay(vd); return; }   /* món kế chưa tải xong: chiếu lại món này một lượt */
      var ke = L[1 - dang]; ke.currentTime = 0; chay(ke);
      ke.classList.add('on'); vd.classList.remove('on'); ke.removeAttribute('aria-hidden'); vd.setAttribute('aria-hidden', 'true');
      dang = 1 - dang; so = (so + 1) % ung.length; ghiNhan(ung[so].ma);
    });
  });
  nap(L[0], ung[0]); L[0].classList.add('on'); ghiNhan(ung[0].ma);
  new IntersectionObserver(function (es) {
    thay = es[0].isIntersecting;
    if (thay) chay(L[dang]); else L.forEach(function (vd) { vd.pause(); });
  }, {threshold: .01, rootMargin: '300px 0px'}).observe(o);
}

/* =====================================================================
   HIỆU ỨNG TRANG CHỦ — ý từ thư viện lucianlabs, viết lại theo kiểu giấy · mực · vàng (CSS: css/trang-chu-hu.css)
   ===================================================================== */
var CO_CHUOT = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- #216 + #357: tách tiêu đề hero thành từng từ (trồi lên lần lượt) và từng chữ (đậm lên gần chuột) ----------
   Chạy ngay lúc nạp trang, trước khi chung.js gắn .hien cho tiêu đề hero → không hiện hai lần. */
(function tachTieuDe() {
  var h = $('.hero .tieu-de'); if (!h) return;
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
})();

/* #357: chữ gần con trỏ dày nét lên (viền chữ dày dần, bề rộng chữ giữ nguyên nên dòng không xô lệch) — chỉ máy có chuột */
(function dayChu() {
  var h = $('.hero .tieu-de'), hero = $('.hero'); if (!h || GIAM || !CO_CHUOT) return;
  var chu = $$('.hero .tieu-de .tc-c'), vt = [], cur = chu.map(function () { return 0; }), ptr = null, raf = 0, R = 150, can = true;
  function doViTri() {
    var r0 = h.getBoundingClientRect();
    vt = chu.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2 - r0.left, r.top + r.height / 2 - r0.top]; });
    R = parseFloat(getComputedStyle(h).fontSize) * 1.6; can = false;
  }
  hero.addEventListener('pointerenter', function () { can = true; });
  addEventListener('resize', function () { can = true; });
  hero.addEventListener('pointermove', function (ev) {
    if (ev.pointerType && ev.pointerType !== 'mouse') return;
    if (can || performance.now() < 3500) doViTri();      // lúc chữ còn đang trồi lên thì đo lại mỗi lần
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
  $$('.hero .tieu-de, .quy h2, .moi-tk h2, .chuyen .phong h2').forEach(function (h) { io2.observe(h); });
})();

/* ---------- #252 nhãn thông báo ở đầu trang: miễn ship (ngưỡng thật NGUONG_SHIP trong chung.js), có vệt sáng lướt ---------- */
(function nhanTin() {
  var a = $('#tcTin'); if (!a || typeof NGUONG_SHIP === 'undefined' || !NGUONG_SHIP) return;
  a.innerHTML = '<span class="tc-tin-cham"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg></span>' +
    '<span>Miễn ship đơn từ <b>' + gia(NGUONG_SHIP) + '</b></span>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  a.setAttribute('aria-label', 'Miễn ship đơn từ ' + gia(NGUONG_SHIP) + ' — xem chính sách giao hàng');
  a.hidden = false;
  a.addEventListener('click', function () { var d = document.getElementById('hd-giao'); if (d) d.open = true; });   // cuộn tới do chung.js lo
})();

/* ---------- #348 huy hiệu chữ chạy vòng tròn — rê chuột quay nhanh, rời ra chậm dần theo quán tính ---------- */
(function huyHieu() {
  var a = $('#tcHuy'); if (!a || GIAM) return;
  var s = a.querySelector('svg'), goc = 0, v = 14, dich = 14, trong = false, raf = 0, last = 0;
  a.addEventListener('pointerenter', function () { dich = 80; });
  a.addEventListener('pointerleave', function () { dich = 14; });
  function buoc(now) {
    raf = 0; if (!trong || document.hidden) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    v += (dich - v) * Math.min(1, dt * (dich > v ? 4 : 1.4));
    goc = (goc + v * dt) % 360; s.style.transform = 'rotate(' + goc.toFixed(2) + 'deg)';
    raf = requestAnimationFrame(buoc);
  }
  function batLai() { if (trong && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(buoc); } }
  new IntersectionObserver(function (es) { trong = es[0].isIntersecting; batLai(); }).observe(a);
  document.addEventListener('visibilitychange', batLai);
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
(function vuaTieuDe() {
  var h = $('.hero h1'); if (!h) return;
  function vua() {
    h.style.fontSize = '';
    var khung = h.clientWidth, dai = 0;   /* 23/12: đo theo khung chữ của kiểu A */
    [].forEach.call(h.children, function (s) { dai = Math.max(dai, s.classList.contains('dong-cap') ? [].reduce.call(s.children, function (a, x) { var w = x.firstElementChild.scrollWidth; return getComputedStyle(s).display === 'block' ? Math.max(a, w) : a + w + parseFloat(getComputedStyle(h).fontSize) * .25; }, 0) : (s.firstElementChild || s).scrollWidth); });
    if (dai > khung && khung > 0) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * khung / dai * .98).toFixed(1) + 'px';
  }
  vua();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vua);
  var hen; addEventListener('resize', function () { clearTimeout(hen); hen = setTimeout(vua, 120); });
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
