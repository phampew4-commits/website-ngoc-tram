/* Trang Trầm hương — hiệu ứng lucianlabs đợt 2. CSS: css/tram-dong.css
   Chạy sau js/tram-huong.js. Thẻ sản phẩm dựng xong trong taiTramDot.then() của tram-huong.js → hàm then() ở đây đăng ký sau nên chạy sau.
   #349 ảnh thẻ vỡ ô vuông sang ảnh thật kế tiếp · #461 thẻ nghiêng + vệt sáng · #251 thẻ nổi lên so le theo cột
   #260 câu "Khoảnh khắc" tô màu theo cuộn · #426 dải số thật đếm lên · #211 khối kết: lưới mờ + viền sáng quanh nút
   #231 các bước "Nhà làm" dựng từ nghiêng về phẳng · #424 hỏi đáp mở/đóng mượt · #281 bút dạ quang lướt qua lưu ý an toàn
   Không đụng figure .th-gt-anh (mô hình 3D dùng). */
(function () {
  var html = document.documentElement;
  var CHUP = /[?&]chup=1/.test(location.search);
  var GIAM = CHUP || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CHUOT = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var R = Math.random;
  function trong(g, s) { return [].slice.call((g || document).querySelectorAll(s)); }
  function kep(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  var coIO = 'IntersectionObserver' in window;

  /* ================= #426 DẢI SỐ THẬT (lấy từ data/tram-dot.json) =================
     Dựng khung ngay (chiều cao cố định, khỏi xô trang khi số về), điền số khi dữ liệu tải xong. */
  var gtri = null /* 13/12: bỏ dải số (dấu hiệu kiểu AI theo Taste Skill) */, dai = null;
  if (gtri) {
    dai = document.createElement('section');
    dai.className = 'td-so';
    dai.setAttribute('aria-label', 'Trầm hương nhà làm hiện có trên trang');
    dai.innerHTML = '<div class="khung"><ul class="td-so-ds"></ul></div>';
    gtri.parentNode.insertBefore(dai, gtri.nextSibling);
  }
  function dungSo(ds) {
    var ul = dai.querySelector('ul');
    ul.innerHTML = ds.map(function (o, j) {
      var k = 0, so = String(o.so).split('').map(function (c) {
        if (!/\d/.test(c)) return '<span class="td-ky">' + e(c) + '</span>';
        var d = ''; for (var i = 0; i < 20; i++) d += '<i>' + (i % 10) + '</i>';
        return '<span class="td-cot" style="--d:' + c + ';--k:' + (k++) + '"><span class="td-dai">' + d + '</span></span>';
      }).join('');
      return '<li style="--o:' + j + '"><b class="td-so-so" aria-hidden="true">' + so + (o.don ? '<small>' + e(o.don) + '</small>' : '') + '</b>' +
        '<span class="td-so-nhan" aria-hidden="true">' + e(o.nhan) + '</span><span class="td-an">' + e(o.doc) + '</span></li>';
    }).join('');
    if (GIAM || !coIO) { dai.classList.add('hien'); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { dai.classList.add('hien'); io.disconnect(); }
    }, {threshold: .35});
    io.observe(dai);
  }

  /* ================= #424 HỎI ĐÁP: bọc câu trả lời vào .tl để chung.js mở/đóng mượt cả hai chiều ================= */
  trong(document, '.th-hd details').forEach(function (d) {
    if (d.querySelector(':scope > .tl')) return;
    var tl = document.createElement('div'), vo = document.createElement('div');
    tl.className = 'tl'; tl.appendChild(vo);
    [].slice.call(d.childNodes).forEach(function (c) { if (c.nodeName !== 'SUMMARY') vo.appendChild(c); });
    d.appendChild(tl);
  });

  /* ================= #281 BÚT DẠ QUANG: lướt qua vài lưu ý an toàn (chữ có sẵn trên trang) ================= */
  var CAN_TO = ['Không để trầm cháy khi không có người trông', 'để xa tầm tay trẻ nhỏ và thú cưng', 'đợi nguội hẳn'];
  var toS = [];
  trong(document, '.th-dung-ds li').forEach(function (li) {
    if (!CAN_TO.some(function (cau) { return li.textContent.indexOf(cau) >= 0; })) return;
    /* li là lưới (số thứ tự + chữ): gom chữ vào một span để phần tô màu không bị tách thành ô lưới riêng */
    var bo = document.createElement('span'); bo.className = 'td-to-dong';
    while (li.firstChild) bo.appendChild(li.firstChild);
    li.appendChild(bo);
    CAN_TO.forEach(function (cau) {
      trong(li, '*').concat([li]).some(function (el) {
        return [].slice.call(el.childNodes).some(function (n) {
          if (n.nodeType !== 3) return false;
          var i = n.textContent.indexOf(cau); if (i < 0) return false;
          var sau = n.splitText(i); sau.splitText(cau.length);
          var m = document.createElement('mark'); m.className = 'td-to'; m.style.setProperty('--k', toS.length);
          sau.parentNode.replaceChild(m, sau); m.appendChild(sau); toS.push(m); return true;
        });
      });
    });
  });
  if (toS.length) {
    if (GIAM || !coIO) toS.forEach(function (m) { m.classList.add('hien'); });
    else {
      var ioTo = new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('hien'); ioTo.unobserve(x.target); } });
      }, {rootMargin: '0px 0px -22% 0px'});
      toS.forEach(function (m) { ioTo.observe(m); });
    }
  }

  /* ================= #260 CÂU "KHOẢNH KHẮC" TÔ MÀU DẦN THEO CUỘN ================= */
  var keH = document.querySelector('.th-ke .th-ke-chu'), tuK = [];
  if (keH && !GIAM) {
    (function tach(nut) {
      [].slice.call(nut.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'td-tu'; s.textContent = w;
            if (c.parentNode.closest('em')) s.classList.add('td-nhan');
            f.appendChild(s); tuK.push({el: s, on: false});
          });
          nut.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.namespaceURI !== 'http://www.w3.org/2000/svg') tach(c);
      });
    })(keH);
    keH.classList.add('td-to-mau');
  }

  /* ================= #231 CÁC BƯỚC "NHÀ LÀM" DỰNG TỪ NGHIÊNG VỀ PHẲNG ================= */
  var buoc = document.querySelector('.th-nha .th-buoc'), dungCu = -1;
  if (buoc && !GIAM) buoc.classList.add('td-dung');

  /* một vòng rAF chung cho #260 + #231, chỉ chạy khi một trong hai đang gần màn hình */
  var gan = {ke: false, buoc: false}, cho = 0;
  function khung() {
    cho = 0;
    var vh = innerHeight;
    if (gan.ke && tuK.length) {
      var r = keH.getBoundingClientRect(), p = kep((vh * .85 - r.top) / Math.max(1, vh * .47 + r.height * .5)), N = tuK.length;
      tuK.forEach(function (t, i) {
        var on = p * (N + 1) > i + .5;
        if (on !== t.on) { t.on = on; t.el.classList.toggle('td-do', on); }
      });
    }
    if (gan.buoc) {
      var rb = buoc.getBoundingClientRect(), q = kep((vh * 1.02 - rb.top) / Math.max(60, Math.min(vh * .55, rb.height + vh * .12)));   /* 14/12: dựng phẳng xong khi đáy hàng thẻ chạm 90% màn */
      q = Math.round(q * q * (3 - 2 * q) * 400) / 400;
      if (q !== dungCu) { dungCu = q; buoc.style.setProperty('--dung', q); }
    }
  }
  function hen() { if (!cho && (gan.ke || gan.buoc)) cho = requestAnimationFrame(khung); }
  if (!GIAM) {
    addEventListener('scroll', hen, {passive: true});
    addEventListener('resize', hen);
    if (coIO) {
      var ioG = new IntersectionObserver(function (es) {
        es.forEach(function (x) { gan[x.target === keH ? 'ke' : 'buoc'] = x.isIntersecting; });
        hen();
      }, {rootMargin: '120px 0px'});
      if (tuK.length) ioG.observe(keH);
      if (buoc) ioG.observe(buoc);
    } else { gan.ke = !!tuK.length; gan.buoc = !!buoc; hen(); }
  }

  /* ================= THẺ SẢN PHẨM (sau khi tram-huong.js dựng xong) ================= */
  if (typeof taiTramDot === 'undefined') return;
  taiTramDot.then(function () {
    var loai = (window.TD && TD.loai) || [], sp = {}, nSp = 0, nAnh = 0, giaTu = 0;
    loai.forEach(function (l) {
      (l.sp || []).forEach(function (s) {
        if (!s || !s.id || !s.ten) return;
        nSp++;
        var ds = [s.anh].concat(s.anhThem || []).filter(Boolean);
        nAnh += ds.length; sp[s.id] = ds;
        (s.quyCach || []).forEach(function (q) { var g = +(q && q.gia); if (g > 0 && (!giaTu || g < giaTu)) giaTu = g; });
      });
    });
    /* #426: chỉ số đếm được từ dữ liệu */
    if (dai) {
      var so = [];
      if (loai.length) so.push({so: loai.length, nhan: 'dòng trầm nhà làm', doc: loai.length + ' dòng trầm nhà làm'});
      if (nSp) so.push({so: nSp, nhan: 'sản phẩm đang có', doc: nSp + ' sản phẩm đang có'});
      if (nAnh) so.push({so: nAnh, nhan: 'ảnh chụp sản phẩm thật', doc: nAnh + ' ảnh chụp sản phẩm thật'});
      if (giaTu) so.push({so: giaTu.toLocaleString('vi-VN'), don: 'đ', nhan: 'giá từ', doc: 'Giá từ ' + giaTu.toLocaleString('vi-VN') + ' đồng'});
      if (so.length >= 2) { dai.style.setProperty('--n', so.length); dungSo(so); } else dai.remove();
    }
    var the = trong(document, '.th-sp');
    xepCot(); addEventListener('resize', function () { clearTimeout(xepCot._h); xepCot._h = setTimeout(xepCot, 150); });
    if (!CHUP) the.forEach(function (t) { ganAnh(t, sp[t.dataset.sp] || []); });
    if (CHUOT && !GIAM) the.forEach(ganNghieng);
  });

  /* ---------- #251: thẻ trong cùng một hàng nổi lên lần lượt từ cột trái (đặt --i theo cột thật, không theo số thứ tự) ---------- */
  function xepCot() {
    trong(document, '[data-ds]').forEach(function (ds) {
      var cs = trong(ds, ':scope > .th-sp'), ngang = ds.classList.contains('th-hang');
      var hang = {};
      cs.forEach(function (c) { var k = Math.round(c.offsetTop / 8); (hang[k] = hang[k] || []).push(c); });
      Object.keys(hang).forEach(function (k) {
        hang[k].sort(function (a, b) { return a.offsetLeft - b.offsetLeft; }).forEach(function (c, i) {
          if (!c.classList.contains('hien')) c.style.setProperty('--i', ngang ? Math.min(i, 3) : i);
        });
      });
    });
  }

  /* ---------- #461: nghiêng nhẹ theo chuột (chỉ máy có chuột). 28/11: user chê vệt sáng lướt → đã bỏ, chỉ còn nghiêng ---------- */
  function ganNghieng(t) {
    var cho = 0, ev = null, r = null;
    function ve() {
      cho = 0; if (!ev || !r) return;
      var nx = kep((ev.clientX - r.left) / r.width), ny = kep((ev.clientY - r.top) / r.height);
      var max = Math.max(1.2, Math.min(5, 1500 / r.width));   // thẻ càng rộng càng nghiêng ít
      t.style.setProperty('--ry', ((nx - .5) * 2 * max).toFixed(2) + 'deg');
      t.style.setProperty('--rx', ((.5 - ny) * 2 * max * .8).toFixed(2) + 'deg');
      t.style.setProperty('--gx', (nx * 100).toFixed(1) + '%');
      t.style.setProperty('--gy', (ny * 100).toFixed(1) + '%');
    }
    t.addEventListener('pointerenter', function (e2) { if (e2.pointerType !== 'mouse') return; r = t.getBoundingClientRect(); t.classList.add('td-ng'); });
    t.addEventListener('pointermove', function (e2) {
      if (e2.pointerType !== 'mouse') return;
      ev = e2; if (!r) r = t.getBoundingClientRect();
      if (!cho) cho = requestAnimationFrame(ve);
    });
    t.addEventListener('pointerleave', function () {
      r = null; ev = null; t.classList.remove('td-ng');
      t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg');
    });
    addEventListener('scroll', function () { r = null; }, {passive: true});
  }

  /* ---------- #349: ảnh thẻ vỡ thành ô vuông nhỏ, từng ô bật ra thành ảnh thật kế tiếp ----------
     Máy tính: rê chuột vào thẻ → ảnh kế tiếp (vỡ từ chỗ con trỏ), giữ chuột trên ảnh thì cứ ~3 giây đổi tiếp.
     Điện thoại: thẻ nằm ở giữa màn hình hơn 1,2 giây → đổi, rồi cứ ~3,4 giây đổi tiếp khi thẻ còn ở đó.
     Ảnh tải lười: chỉ tải ảnh kế tiếp khi thẻ đã lên màn hình; vẽ bằng một canvas chỉ sống trong ~1 giây chuyển ảnh.
     Giảm chuyển động: rê chuột vẫn đổi ảnh nhưng đổi thẳng, điện thoại không tự đổi. */
  function ganAnh(t, ds) {
    var f = t.querySelector('.th-sp-anh'), img = f && f.querySelector('img');
    if (!img || ds.length < 2) return;
    var n = ds.length, dang = 0, ban = false, kho = {}, henT = 0;
    var cham = document.createElement('span'); cham.className = 'td-cham'; cham.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) cham.appendChild(document.createElement('i'));
    cham.firstChild.classList.add('on');
    f.appendChild(cham); f.classList.add('td-nhieu');
    function url(i) { return anh(ds[i], 600); }
    function tai(i) {
      if (kho[i]) return kho[i];
      return (kho[i] = new Promise(function (ok, hong) {
        var im = new Image();
        im.referrerPolicy = 'no-referrer'; im.decoding = 'async';
        im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { ok(im); }); };
        im.onerror = function () { delete kho[i]; hong(); };
        im.src = url(i);
      }));
    }
    function danhDau(i) { [].forEach.call(cham.children, function (c, j) { c.classList.toggle('on', j === i); }); }
    function doi(ox, oy) {
      if (ban) return;
      var toi = (dang + 1) % n;
      ban = true;
      tai(toi).then(function (im) {
        if (!t.isConnected) return;
        danhDau(toi);
        var xong = function () {
          img.src = url(toi); img.alt = t.dataset.ten + ' — ảnh ' + (toi + 1) + '/' + n;
          var bo = function () { var c = f.querySelector('.td-vo'); if (c) c.remove(); dang = toi; ban = false; tai((toi + 1) % n).catch(function () {}); };
          (img.decode ? img.decode() : Promise.resolve()).then(bo, bo);
        };
        if (GIAM) xong(); else mo(f, img, im, xong);
      }, function () { ban = false; });
    }
    if (CHUOT) {
      var lap = function () { clearTimeout(henT); henT = setTimeout(function () { doi(f.clientWidth / 2, f.clientHeight / 2); lap(); }, 3000); };
      t.addEventListener('pointerenter', function (ev) {
        if (ev.pointerType === 'touch') return;
        var r = f.getBoundingClientRect();
        doi(Math.max(0, Math.min(r.width, ev.clientX - r.left)), Math.max(0, Math.min(r.height, ev.clientY - r.top)));
      });
      f.addEventListener('pointerenter', function (ev) { if (ev.pointerType !== 'touch' && !GIAM) lap(); });
      f.addEventListener('pointerleave', function () { clearTimeout(henT); });
    }
    if (coIO) {
      /* tải trước đúng một ảnh kế tiếp khi thẻ đã lên màn hình (sau khi trang tải xong) */
      var ioT = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        ioT.disconnect();
        var di = function () { tai(1).catch(function () {}); };
        if (document.readyState === 'complete') setTimeout(di, 400); else addEventListener('load', function () { setTimeout(di, 400); });
      }, {rootMargin: '100px'});
      ioT.observe(f);
      if (!CHUOT && !GIAM) {
        var giua = false;
        var tuDoi = function (lan) {
          clearTimeout(henT);
          henT = setTimeout(function () {
            if (!giua || document.hidden) return;
            var r = f.getBoundingClientRect();
            var cy = (r.top + r.bottom) / 2;   // tâm ảnh ở quãng giữa màn hình; thẻ trong hàng vuốt ngang phải nằm trọn bề ngang
            if (cy > innerHeight * .2 && cy < innerHeight * .72 && r.left >= -8 && r.right <= innerWidth + 8) doi(r.width / 2, r.height / 2);
            tuDoi(3400);
          }, lan);
        };
        new IntersectionObserver(function (es) {
          giua = es[0].isIntersecting;
          if (giua) tuDoi(1200); else clearTimeout(henT);
        }, {rootMargin: '-36% 0px -36% 0px'}).observe(f);
      }
    }
  }
  /* chuyển ảnh: ảnh mới mờ dần hiện lên đè ảnh cũ (28/11: user chê kiểu vỡ ô vuông #349 → thay bằng mờ dần) */
  function mo(f, img, im, xong) {
    var o = document.createElement('img');
    o.className = 'td-vo'; o.alt = ''; o.setAttribute('aria-hidden', 'true'); o.referrerPolicy = 'no-referrer'; o.src = im.src;
    img.parentNode.insertBefore(o, img.nextSibling);
    if (!o.animate) { xong(); return; }
    o.animate([{opacity: 0}, {opacity: 1}], {duration: 700, easing: 'ease-in-out'}).onfinish = xong;
  }
  /* (cũ, không dùng) vẽ chuyển ảnh: lưới ô vuông ~30px, mỗi ô bật ra (to dần + hơi vượt) theo khoảng cách tới điểm bắt đầu, viền vàng mảnh lúc đang bật */
  function vo(f, img, im, ox, oy, xong) {
    var W = f.clientWidth, H = f.clientHeight;
    if (!W || !H || !im.naturalWidth) { xong(); return; }
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    if (!ctx) { xong(); return; }
    var dpr = Math.min(2, devicePixelRatio || 1);
    cv.className = 'td-vo'; cv.setAttribute('aria-hidden', 'true');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    img.parentNode.insertBefore(cv, img.nextSibling);
    var nw = im.naturalWidth, nh = im.naturalHeight, k = Math.max(W / nw, H / nh), bx = (W - nw * k) / 2, by = (H - nh * k) / 2;
    var C = Math.max(5, Math.min(16, Math.round(W / 30))), Rw = Math.max(4, Math.min(16, Math.round(H / 30))), cw = W / C, ch = H / Rw;
    var o = [], xa = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy)) || 1;
    for (var y = 0; y < Rw; y++) for (var x = 0; x < C; x++) {
      var d = Math.hypot((x + .5) * cw - ox, (y + .5) * ch - oy);
      o.push({x: x * cw, y: y * ch, t: d / xa * 520 + R() * 170});
    }
    var DUR = 380, t0 = performance.now();
    var nay = function (p) { var c = 1.6, q = p - 1; return 1 + (c + 1) * q * q * q + c * q * q; };   // bật ra hơi quá rồi về đúng cỡ
    function buoc(now) {
      if (!cv.isConnected) return;
      var t = now - t0, het = true;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (var i = 0; i < o.length; i++) {
        var c = o[i], p = (t - c.t) / DUR;
        if (p < 1) het = false;
        if (p <= 0) continue;
        if (p > 1) p = 1;
        var s = nay(p), dw = cw * s + .7, dh = ch * s + .7, dx = c.x + (cw - dw) / 2, dy = c.y + (ch - dh) / 2;
        ctx.globalAlpha = Math.min(1, p * 2.2);
        ctx.drawImage(im, (c.x - bx) / k, (c.y - by) / k, (cw + .7) / k, (ch + .7) / k, dx, dy, dw, dh);
        if (p < 1) { ctx.globalAlpha = (1 - p) * .7; ctx.strokeStyle = '#d1ad66'; ctx.strokeRect(dx + .5, dy + .5, dw - 1, dh - 1); }
      }
      ctx.globalAlpha = 1;
      if (het) xong(); else requestAnimationFrame(buoc);
    }
    requestAnimationFrame(buoc);
  }
})();

/* ================= CẢNH BÀN TRÀ TRẢI KÍN MÀN HÌNH (30/12) =================
   Ảnh dựng ở thu-tram-moi/dung-3d (canh.py, sum-vay.py). Mỗi ảnh có một "cửa sổ nhìn" [trái, phải, dưới, trên] tính theo đơn vị F0 = tan 13°, gốc ở tâm món.
   cua(): phần cửa sổ vừa với khung hiện tại, món nằm lệch một bên (máy tính) hay ở dưới (điện thoại). js/tram-3d.js dùng cùng hàm này nên mô hình trùng khít ảnh. */
window.CANH_TRA = (function () {
  var HEP = matchMedia('(max-width:900px)'), KHO = { trai: [-1.95, 4.55, -1.12, 1.38], phai: [-4.55, 1.95, -1.12, 1.38], sum: [-4.4, 2, -1.12, 1.38] };
  function kho(loai) { return HEP.matches ? [-.83, .83, -1.12, loai === 'sum' ? 3.7 : 3.1] : KHO[loai]; }
  function cua(w, h, loai) {
    var A = w / h, W, H, b, l;
    if (HEP.matches) return { l: -.83, r: .83, b: -1.12, t: -1.12 + 1.66 / A, fx: .5 };
    H = 2.4; b = -1.08; W = H * A; var m = loai === 'sum' ? 5.8 : 6.4; if (W > m) { H *= m / W; b *= m / W; W = m; }
    if (loai === 'sum') l = 1.42 - W; else { var x = Math.max(.3 * W, .9); l = loai === 'trai' ? -x : x - W; }
    return { l: l, r: l + W, b: b, t: b + H, fx: -l / W };
  }
  function dat(img, w, h, loai) { if (!w || !h) return; var c = cua(w, h, loai), k = kho(loai), s = h / (c.t - c.b), y = img.style; y.objectFit = 'fill'; y.left = (k[0] - c.l) * s + 'px'; y.top = (c.t - k[3]) * s + 'px'; y.width = (k[1] - k[0]) * s + 'px'; y.height = (k[3] - k[2]) * s + 'px'; }
  [].forEach.call(document.querySelectorAll('.th-canh'), function (p) {
    var f = p.parentNode, g = f.closest('.canh'), loai = !f.closest('.th-dong') ? 'sum' : g.classList.contains('phai') ? 'phai' : 'trai', img = p.querySelector('img');
    f._loai = loai; var lam = function () { dat(img, f.clientWidth, f.clientHeight, loai); }; lam(); if ('ResizeObserver' in window) new ResizeObserver(lam).observe(f); else addEventListener('resize', lam);
  });
  return { cua: cua, kho: kho, hep: HEP };
})();

/* ================= KHÓI + TÊN TỪNG MÓN TRÊN CẢNH ĐẦU TRANG, KHÓI Ở MỤC NHÀ LÀM =================
   Vị trí món và đầu nhang lấy từ canh.json (đo ngay lúc dựng cảnh). Đầu trang: tên từng món lần lượt mở ra, rê / chạm vào chấm thì mở món đó, bấm thì tới dòng trầm. */
(function () {
  if (!window.fetch) return;
  var CHUP = /[?&]chup=1/.test(location.search), GIAM = CHUP || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEN = { 'co-tam': 'Trầm có tăm', 'khong-tam': 'Trầm không tăm', 'nu-tram': 'Nụ trầm', 'tram-thien': 'Trầm thiền', 'nhang-vong': 'Nhang vòng', 'ram-tram': 'Dăm trầm', 'lu-xong': 'Lư xông trầm' };
  var C = window.CANH_TRA;
  function khoi(f, ds0, vung, mau, dam) {   /* ds0: đầu nhang trên ảnh (0..1) + độ cao cột khói; vung(W, H): ảnh nằm ở đâu trong khung */
    var cv = document.createElement('canvas'), x = cv.getContext('2d'); if (!x) return; cv.className = 'canh-khoi'; cv.setAttribute('aria-hidden', 'true'); f.appendChild(cv);
    var W = 0, H = 0, pr = 1, ds = [], t = 0, truoc = 0, thay = false, chay = false;
    function co() {
      W = f.clientWidth; H = f.clientHeight; pr = Math.min(1.5, devicePixelRatio || 1); cv.width = W * pr; cv.height = H * pr;
      var v = vung(W, H); ds = ds0().map(function (p, i) { return { x: v[0] + p[0] * v[2], y: v[1] + p[1] * v[3], cao: p[2] * v[3], h: i * 2.3 }; });
    }
    function ve() {
      x.setTransform(pr, 0, 0, pr, 0, 0); x.clearRect(0, 0, W, H); 
      ds.forEach(function (p) {   /* mỗi sợi là một nét liền, đậm ở đầu nhang rồi tan dần lên cao: lớp rộng mờ + lõi mảnh */
        var r = p.cao / 120, g = x.createLinearGradient(0, p.y, 0, p.y - p.cao);
        [[0, 0], [.08, .75], [.35, .62], [.7, .22], [1, 0]].forEach(function (k) { g.addColorStop(k[0], mau + Math.round(k[1] * 255).toString(16).padStart(2, '0')); }); x.strokeStyle = g; x.lineJoin = 'round';
        for (var s = 0; s < 2; s++) {
          var cao = p.cao * (s ? .72 : 1), xa = p.x, ya = p.y; x.beginPath(); x.moveTo(xa, ya);
          for (var i = 1; i <= 26; i++) {
            var u = i / 26, nx = p.x + (Math.sin(u * 6.2 - t * .95 + s * 2.1 + p.h) * 10 + Math.sin(u * 12.5 - t * 1.6 + s + p.h) * 3) * r * Math.pow(u, .9), ny = p.y - cao * u;
            x.quadraticCurveTo(xa, ya, (xa + nx) / 2, (ya + ny) / 2); xa = nx; ya = ny;
          }
          x.globalAlpha = dam * (s ? .22 : .3); x.lineWidth = 6.5 * Math.max(.7, r); x.stroke();
          x.globalAlpha = dam * (s ? .55 : .9); x.lineWidth = 1.5 * Math.max(.8, r); x.stroke();
        }
      });
      x.globalAlpha = 1;
    }
    function lap(n) { if (!thay || document.hidden) { chay = false; return; } t += Math.min(.05, (n - (truoc || n)) / 1000); truoc = n; ve(); requestAnimationFrame(lap); }
    function bat() { if (chay || !thay || GIAM) return; chay = true; truoc = 0; requestAnimationFrame(lap); }
    co(); ve(); new ResizeObserver(function () { if (f.clientWidth === W && f.clientHeight === H) return; co(); ve(); }).observe(f);
    new IntersectionObserver(function (e) { thay = e[e.length - 1].isIntersecting; bat(); }).observe(f); document.addEventListener('visibilitychange', bat);
  }
  function vungSum(W, H) { var c = C.cua(W, H, 'sum'), k = C.kho('sum'), s = H / (c.t - c.b); return [(k[0] - c.l) * s, (c.t - k[3]) * s, (k[1] - k[0]) * s, (k[3] - k[2]) * s]; }
  /* câu trích + kết trang: ảnh phủ kín khung (object-fit:cover, neo đáy giữa) */
  function vungPhu(ten) { return function (W, H) { var a = C.hep.matches ? KHO_PHU.doc : KHO_PHU.ngang, w = Math.max(W, H * a), h = w / a; return [(W - w) / 2, H - h, w, h]; }; }
  var KHO_PHU = { ngang: 6.6 / 3.55, doc: 2 / 4 };
  function tenMon(f, d) {
    var hop = document.createElement('div'); hop.className = 'canh-ten'; f.appendChild(hop); var ids = ['co-tam', 'khong-tam', 'nu-tram', 'tram-thien', 'nhang-vong', 'ram-tram', 'lu-xong'], i0 = -1, giu = 0, thay = true;
    var nut = ids.map(function (id) { var a = document.createElement('a'); a.href = '#' + id; a.innerHTML = '<i></i><b>' + TEN[id] + '</b>'; a.setAttribute('aria-label', 'Xem ' + TEN[id]); hop.appendChild(a); return a; });
    function co() {
      var W = f.clientWidth, H = f.clientHeight, c = C.cua(W, H, 'sum'), k = C.kho('sum'), s = H / (c.t - c.b), m = d['dau' + (C.hep.matches ? '-doc' : '-ngang')].mon;
      ids.forEach(function (id, i) { var x = (k[0] - c.l + m[id][0] * (k[1] - k[0])) * s, y = (c.t - k[3] + m[id][1] * (k[3] - k[2])) * s; nut[i].style.left = x + 'px'; nut[i].style.top = y + 'px'; nut[i].classList.toggle('trai', x > W * .66); });
    }
    function mo(i) { if (i === i0) return; i0 = i; nut.forEach(function (a, j) { a.classList.toggle('mo', j === i); }); }
    nut.forEach(function (a, i) { a.addEventListener('pointerenter', function () { giu = 1; mo(i); }); a.addEventListener('pointerleave', function () { giu = 0; }); a.addEventListener('focus', function () { mo(i); }); });
    co(); new ResizeObserver(co).observe(f); new IntersectionObserver(function (e) { thay = e[e.length - 1].isIntersecting; }).observe(f);
    if (GIAM) { mo(0); return; }
    setTimeout(function () { mo(0); setInterval(function () { if (!giu && thay && !document.hidden) mo((i0 + 1) % ids.length); }, 2600); }, 1800);
  }
  fetch('mo-hinh/tram/canh.json?v=7').then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) {
    var a = document.querySelector('.th-hero-ve'), b = document.querySelector('.th-nha .th-gt-anh');
    function ds(ten) { return function () { return d[ten + (C.hep.matches ? '-doc' : '-ngang')].khoi; }; }
    if (a) { khoi(a, ds('dau'), vungSum, '#efe6d3', .5); tenMon(a, d); }
    if (b) khoi(b, ds('nha'), vungSum, '#8b7f73', .42);
    [].forEach.call(document.querySelectorAll('.canh-rong'), function (s) { var ten = s.getAttribute('data-canh'); khoi(s.querySelector('.canh-nen') || s, ds(ten), vungPhu(ten), '#efe6d3', .62); });
  }).catch(function (er) { console.warn('cảnh bàn trà: không tải được vị trí khói', er); });
})();

/* ================= DANH SÁCH SẢN PHẨM MỖI DÒNG → SLIDE VÒNG LẶP (28/11: user muốn "làm dạng slide hết, dạng loop") =================
   Mọi kiểu cũ (lưới / hàng vuốt / nổi bật / danh sách) đổi thành một băng trượt: máy tính 3 thẻ, máy vừa 2, điện thoại 1 thẻ + hé thẻ sau.
   Vòng lặp bằng cách ĐỔI THỨ TỰ thẻ thật sau mỗi lần trượt (không nhân bản thẻ) → nút giỏ, số lượng, quy cách, ảnh đổi… vẫn chạy.
   Tự trượt ~4,5 giây/lần khi băng đang trên màn hình; rê chuột / chạm / bấm → tạm dừng 7 giây. Mũi tên hai bên, chấm vị trí, vuốt/kéo được.
   Ít thẻ hơn số chỗ thì đứng yên, canh giữa. Giảm chuyển động: không tự trượt, trượt bằng tay vẫn được (không hoạt ảnh). */
(function () {
  if (typeof taiTramDot === 'undefined') return;
  var GIAM = /[?&]chup=1/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MUI_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  var MUI_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  taiTramDot.then(function () {
    [].forEach.call(document.querySelectorAll('.th-dong [data-ds]'), function (ds) {
      var the = [].slice.call(ds.querySelectorAll(':scope > .th-sp')); if (!the.length) return;
      var sec = ds.closest('.th-dong');
      ds.className = 'tdc'; the.forEach(function (t) { t.classList.remove('lon'); });
      var noiBat = sec.querySelector('.th-noi-bat'); if (noiBat) noiBat.remove();
      var ray = document.createElement('div'); ray.className = 'tdc-ray';
      var ke = document.createElement('div'); ke.className = 'tdc-ke';
      the.forEach(function (t) { t.dataset.tdcI = the.indexOf(t); ke.appendChild(t); });
      ray.appendChild(ke); ds.appendChild(ray);
      var luiN = document.createElement('button'), toiN = document.createElement('button');
      luiN.type = toiN.type = 'button'; luiN.className = 'tdc-mui tdc-lui'; toiN.className = 'tdc-mui tdc-toi';
      luiN.setAttribute('aria-label', 'Sản phẩm trước'); toiN.setAttribute('aria-label', 'Sản phẩm sau'); luiN.innerHTML = MUI_L; toiN.innerHTML = MUI_R;
      ds.appendChild(luiN); ds.appendChild(toiN);
      var cham = document.createElement('div'); cham.className = 'tdc-cham'; cham.setAttribute('aria-hidden', 'true');
      cham.innerHTML = the.map(function () { return '<i></i>'; }).join(''); ds.appendChild(cham);
      [].forEach.call(sec.querySelectorAll('.th-mui,.th-vuot-goi'), function (x) { x.hidden = true; x.style.display = 'none'; });

      var n = the.length, hien = 3, buocPx = 0, ban = false, dung = 0, thay = false, hen = 0;
      function doKich() {
        var w = ray.clientWidth, gap = parseFloat(getComputedStyle(ke).columnGap) || 20;
        hien = w < 640 ? 1.3 : w < 980 ? 2 : 3;
        var cw = (w - gap * (Math.ceil(hien) - 1)) / hien;
        if (hien === 1.3) cw = (w - gap) / hien;
        ke.style.setProperty('--tdc-w', cw + 'px'); buocPx = cw + gap;
        var loop = n > Math.floor(hien);
        ds.classList.toggle('tdc-tinh', !loop);
        return loop;
      }
      var loop = doKich();
      function chamOn() { var dau = +ke.firstElementChild.dataset.tdcI; [].forEach.call(cham.children, function (c, i) { c.classList.toggle('on', i === dau); }); }
      chamOn();
      function toi() {
        if (ban || !loop) return; ban = true;
        var xong = function () { ke.style.transition = 'none'; ke.appendChild(ke.firstElementChild); ke.style.transform = 'translate3d(0,0,0)'; void ke.offsetWidth; ke.style.transition = ''; ban = false; chamOn(); };
        if (GIAM) { xong(); return; }
        ke.style.transform = 'translate3d(' + (-buocPx) + 'px,0,0)';
        hen = setTimeout(xong, 640);
      }
      function lui() {
        if (ban || !loop) return; ban = true;
        ke.style.transition = 'none'; ke.insertBefore(ke.lastElementChild, ke.firstElementChild); ke.style.transform = 'translate3d(' + (-buocPx) + 'px,0,0)'; void ke.offsetWidth; ke.style.transition = '';
        chamOn();
        if (GIAM) { ke.style.transition = 'none'; ke.style.transform = 'translate3d(0,0,0)'; ban = false; return; }
        requestAnimationFrame(function () { ke.style.transform = 'translate3d(0,0,0)'; });
        setTimeout(function () { ban = false; }, 640);
      }
      function nghi() { dung = Date.now() + 7000; }
      toiN.onclick = function () { nghi(); toi(); };
      luiN.onclick = function () { nghi(); lui(); };
      ray.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') dung = Infinity; });
      ray.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') dung = Date.now() + 1500; });
      ray.addEventListener('focusin', function () { dung = Infinity; });
      ray.addEventListener('focusout', function () { nghi(); });
      /* vuốt / kéo ngang */
      var x0 = null, y0 = 0, keo = false, dx = 0;
      ray.addEventListener('pointerdown', function (ev) { if (ev.button || ban || !loop) return; x0 = ev.clientX; y0 = ev.clientY; keo = false; dx = 0; });
      ray.addEventListener('pointermove', function (ev) {
        if (x0 === null) return; dx = ev.clientX - x0;
        if (!keo && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(ev.clientY - y0)) { keo = true; nghi(); ke.style.transition = 'none'; }
        if (keo) ke.style.transform = 'translate3d(' + dx * .9 + 'px,0,0)';
      });
      function tha() {
        if (x0 === null) return; x0 = null; if (!keo) return;
        ke.style.transition = ''; ke.style.transform = 'translate3d(0,0,0)';
        if (dx < -50) setTimeout(toi, 10); else if (dx > 50) setTimeout(lui, 10);
        setTimeout(function () { keo = false; }, 30);
      }
      ray.addEventListener('pointerup', tha); ray.addEventListener('pointercancel', tha);
      ray.addEventListener('click', function (ev) { if (keo) { ev.preventDefault(); ev.stopPropagation(); } }, true);
      var ngang = innerWidth;   // 12/12: bỏ qua đổi cao (thanh địa chỉ iPhone khi cuộn), chỉ tính lại khi đổi ngang
      addEventListener('resize', function () { if (innerWidth === ngang) return; ngang = innerWidth; clearTimeout(ray._h); ray._h = setTimeout(function () { loop = doKich(); }, 150); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { thay = es[0].isIntersecting; }, {threshold: .35}).observe(ray);
      if (!GIAM) setInterval(function () { if (thay && loop && !document.hidden && Date.now() > dung && x0 === null) toi(); }, 4500);
    });
  });
})();

/* ================= BẤM ẢNH / TÊN THẺ TRẦM → TRANG CHI TIẾT (san-pham.html?tram=<id>) — 28/11 ================= */
document.addEventListener('click', function (ev) {
  if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey) return;
  var vung = ev.target.closest && ev.target.closest('.th-sp .th-sp-anh, .th-sp .th-sp-ten'); if (!vung) return;
  var the = vung.closest('.th-sp'); if (!the || !the.dataset.sp) return;
  var url = 'san-pham.html?tram=' + encodeURIComponent(the.dataset.sp);
  if (typeof sangTrang === 'function') sangTrang(url, the.dataset.ten); else location.href = url;
});
