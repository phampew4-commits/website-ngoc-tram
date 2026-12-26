/* MỘT MÓN ĐI XUYÊN TRANG (26/12): món khách đang xem ở đầu trang → ô trong Bộ sưu tập → món đầu của Món nổi bật → ảnh lớn của lookbook.
   Lúc đứng ở mục nào thì ảnh thật của mục đó hiện (bấm, rê vẫn như cũ); chỉ khi đang cuộn giữa hai mục mới có ảnh bay thay. */
(function () {
  var GIAM_ = matchMedia('(prefers-reduced-motion: reduce)').matches, MA = '25345', LOOK = '25345 SP026773 26139 18117 SP016328'.split(' '), RW = 800, RH = 800, okL1 = false;
  var DI = window.DI = {la: function (x) { return String(x.ma) === MA; }, look: function (x) { return LOOK.indexOf(String(x.ma)) >= 0 ? 'img/lookbook/' + x.ma + '-1600.webp' : ''; }}, goi = null, toi = false;
  if (GIAM_) { DI.chon = function () {}; return; }
  /* ảnh chụp còn dính tem giá / tem mã (soi tay 26/12): không dùng cho ảnh bay và lookbook, lấy ảnh kế tiếp của món */
  var TEM = '1Ri3mcsMGLXjdaE03lGD8kcjqbUGIycwY 1oD1ewwHh40O_jMrPVm8xKvfRZGBtnU5f 1AOWcCrlW1jpa2n7xslm2jeU0YmY0_SGJ 12TxIWlh9pw3Wt9KX2_IYU9CZcfFcaJII 1E_lWiA-TQsPUSv8mZk1zz76RAc4fIaly 1YoVVEpgf1O0O6E_kIiuPcG2u-22IMV0N 1uVvB7Nfn0MXmZCmE2y1G_n7w1x7pe9YO 1G_NZkHMVemLU05ypafplrw_34I71rYna 1Z6GxRfoVXcE9LahamPqKGzE8CDk5JomA 1SjMuL3ij0mtp6F3Y87z9t3-QMg9hj-ze 1fpqVQUHfC-NvFJ8m6szaTgD-vRAwY_J6 10bIxYW3j2qBoHinvOe9kCrrHVYfUu5Mx 1m1AtvrOiiEnJjM49PPRb3pkC2fil-n4L 1Tn39ADHMufoRLvCymudFR5hJHGC8dXR9 1GVdXWt7RwI3cyGeW9phElluTsbEjyznz'.split(' ');
  DI.sach = function (x) { var a = x.anh.filter(function (i) { return TEM.indexOf(i) < 0; }); return a.length ? a : x.anh; };
  DI.Doi = function (cb) { this.observe = function () { goi = cb; if (toi) bao(); }; this.disconnect = function () { goi = null; }; };
  function bao() { toi = true; if (goi) goi([{isIntersecting: true}]); }
  /* ---- món đang đi = món khách đang xem ở đầu trang ---- */
  DI.p = function (x) { return String(x.ma) === MA ? [.4, .35, .5, .5] : [.5, .5, .5, .5]; };
  var ROI = innerWidth <= 900 ? 900 : 1200, NOI = {charm: 'từng charm nhỏ', nhan: 'nơi ngón tay', khuyen: 'bên vành tai', matday: 'trước ngực'}, chuGoc = null, henDoi = 0;
  DI.chon = function (m) {
    if (!m || !m.x || !(m.x.anh || []).length) return;
    var x = m.x, l = m.a == null && DI.look(x), id = m.a != null ? x.anh[m.a] : DI.sach(x)[0];
    if (DI.cur && DI.cur.x === x && DI.cur.url === (l || anh(id, ROI))) return;
    var c = DI.cur = {x: x, id: id, url: l || anh(id, ROI), lon: l || anh(id, 1600), p: DI.p(x), khoa: l ? '/lookbook/' + x.ma + '-' : id};
    okL1 = false; var im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = c.url;
    im.decode().catch(function () {}).then(function () {
      if (DI.cur !== c || !im.naturalWidth) return;
      var f = 800 / Math.max(im.naturalWidth, im.naturalHeight); RW = im.naturalWidth * f; RH = im.naturalHeight * f;
      im.className = 'di-lop'; im.alt = ''; im.style.width = RW + 'px'; im.style.height = RH + 'px'; L1.replaceWith(im); L1 = im; okL1 = true; ve();
    });
    clearTimeout(henDoi); if (scrollY > 8) capNhat(); else henDoi = setTimeout(capNhat, 350);
  };
  function anhO(c, k) { return '<img class="di-anh" src="' + c.url + '" alt="' + e(c.x.ten) + '" referrerpolicy="no-referrer" style="object-position:' + c.p[k] * 100 + '% 50%">'; }
  function dien(a, c) { if (a.dataset.url === c.url) return; a.dataset.url = c.url; a.href = linkSp(c.x); a.dataset.loai = c.x.loai; a.setAttribute('aria-label', c.x.ten); a.firstChild.innerHTML = anhO(c, 1); }
  function capNhat() {
    clearTimeout(henDoi); henDoi = 0; var c = DI.cur; if (!c) return;
    var a = $1('.bst-noi.di-o'); if (a) dien(a, c); dien(kh, c);
    if (DI.goc) {
      var ds1 = [c.x].concat(DI.goc.filter(function (x) { return x !== c.x; })).slice(0, DI.goc.length), nb_ = $1('#noiBat'), cu = [].map.call(nb_.children, function (n) { return n.dataset.k; });
      if (ds1.slice(1).every(function (x, n) { return cu[n + 1] === String(khoa(x)); })) { if (cu[0] !== String(khoa(c.x)) || nb_.dataset.url !== c.url) { var t = document.createElement('div'); t.innerHTML = the(c.x, 0); nb_.replaceChild(t.firstChild, nb_.firstChild); } }
      else nb_.innerHTML = ds1.map(the).join('');
      nb_.dataset.url = c.url; var sp = nb_.firstChild, h = sp.querySelector('.h'), im = h.querySelector('img'), o = document.createElement('div');
      sp.classList.add('di-sp'); h.classList.add('di-o'); if (!im.classList.contains('di-anh')) { o.innerHTML = anhO(c, 2); im.replaceWith(o.firstChild); }
      theoDoi(nb_);
    }
    if (DI.lbDat) DI.lbDat(c);
    ve.o = -1; do_();
  }
  DI.capNhat = capNhat;
  DI.o = function (a) { a.classList.add('di-o'); if (DI.cur) dien(a, DI.cur); return true; };   /* ô nổi thứ 5 của Bộ sưu tập dành cho món đang đi */
  DI.nb = function (chon) { DI.goc = chon; if (DI.cur) capNhat(); };
  DI.chuLb = function (k) {   /* chữ lookbook theo đúng loại món */
    var t = lb.querySelectorAll('.tieu-de .dong-chu>span'), mo = $1('.lb-mota'), n = $1('.lb-xem'), nc = n.querySelectorAll('nt-chu'); if (t.length < 2) return;
    chuGoc = chuGoc || [t[1].textContent, mo.textContent];
    t[1].textContent = k.tam && NOI[k.x.loai] || chuGoc[0]; mo.textContent = k.tam ? 'Bấm từng ảnh bên dưới để xem kỹ món này.' : chuGoc[1]; var cn = k.x.loai === 'chuoi' ? 'Xem chuỗi này' : 'Xem món này'; if (nc.length) nc.forEach(function (q) { q.textContent = cn; if (q.dataset.chu) q.dataset.chu = cn; }); else n.firstChild.nodeValue = cn;
    lb.classList.toggle('lb-tam', !!k.tam);
  };

  var $1 = function (s) { return document.querySelector(s); }, goc = document.documentElement;
  var hero = $1('#dauTrang'), bst = $1('#bo-suu-tap'), nb = $1('#noi-bat'), lb = $1('#lookbook'), nhan = $1('#haNhan'), chieu = $1('#chieu');
  var K = $1('.bst .khung'), kh = document.createElement('a'); kh.className = 'di-khay di-o'; kh.innerHTML = '<span></span>'; K.classList.add('di-co'); K.insertBefore(kh, K.firstChild);
  var bong = document.createElement('div'); bong.className = 'di-bong';
  var L1 = new Image(); L1.className = 'di-lop'; L1.alt = ''; 
  var L2 = document.createElement('canvas'); L2.className = 'di-lop'; L2.hidden = true;
  document.body.append(bong, L1, L2);

  var tram = [], doan = -1, coL2 = false, raf = 0;
  function kep(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function em(t) { return t * t * t * (t * (6 * t - 15) + 10); }
  function tron(a, b, t) { return a + (b - a) * t; }
  function do_() {
    var y = scrollY, H = goc.clientHeight, rong = innerWidth >= 1024;
    var oB = rong ? $1('.bst-noi.di-o') : kh, oN = $1('#noiBat .di-o'), oL = $1('.lb-khung');
    if (!oB || !oN || lb.hidden || !chieu.firstChild || !DI.cur) { tram = []; return; }
    var a = innerWidth > 900 ? 4 : 40, dinh = getComputedStyle(bst).position === 'sticky';
    function o(el, sec, p, dau, ghim, bk) {
      var r = el.getBoundingClientRect(), s = sec.getBoundingClientRect(), q = r.top - s.top;
      return {el: el, x: r.left, y: dau + q, w: r.width, h: r.height, p: p, dau: dau, vao: dau - Math.max(a, 80), ra: dau + a, ghim: ghim, r: parseFloat(getComputedStyle(bk || el).borderTopLeftRadius) || 0};
    }
    var dB = Math.round(hero.getBoundingClientRect().bottom + y);
    tram = [o(chieu, hero, DI.cur.p[0], 0, false, $1('.ha-the')), o(oB, bst, DI.cur.p[1], dB, dinh, oB.firstChild), o(oN, nb, DI.cur.p[2], Math.round(nb.getBoundingClientRect().top + y)), o(oL, lb, DI.cur.p[3], Math.round(lb.getBoundingClientRect().top + y))];
    tram[0].vao = -1e9; tram[0].ra = 36; tram[3].ra = 1e9; moi = true;
    ve();
  }
  function tai(k, y) { var s = tram[k]; return {x: s.x, y: s.y - (s.ghim ? Math.min(y, s.dau) : y), w: s.w, h: s.h, r: s.r, p: s.p}; }
  function dat(el, R, W, H, p, z, goc_, cat) {
    var s0 = Math.max(R.w / W, R.h / H), s = s0 * z, ix = ((W * s0 - R.w) * p + R.w / 2) * z - R.w / 2, iy = ((H * s0 - R.h) * .5 + R.h / 2) * z - R.h / 2;
    el.style.transform = 'translate3d(' + (R.x + R.w / 2).toFixed(2) + 'px,' + (R.y + R.h / 2).toFixed(2) + 'px,0) rotate(' + goc_.toFixed(3) + 'deg) translate(' + (-R.w / 2 - ix).toFixed(2) + 'px,' + (-R.h / 2 - iy).toFixed(2) + 'px) scale(' + s.toFixed(5) + ')';
    el.style.clipPath = 'inset(' + (iy / s).toFixed(2) + 'px ' + (W - (ix + R.w) / s).toFixed(2) + 'px ' + (H - (iy + R.h * (1 - cat)) / s).toFixed(2) + 'px ' + (ix / s).toFixed(2) + 'px round ' + (R.r / s).toFixed(2) + 'px)';
    el.style.visibility = 'visible';
  }
  function theDau() { return $1('.ha-the.ha-truoc'); }
  function chup(k) {   /* đầu trang đang ở món khác, hoặc lookbook đang ở chuỗi khác: chụp ảnh đó làm lớp phủ rồi cuốn dần đi */
    coL2 = false; var n = null;
    if (k === 0) { var t = theDau(); if (t && (t.querySelector('video') || !okL1)) n = t.querySelector('video.ha-phat') || t.querySelector('img'); }
    if (k === 2) { var im = $1('.lb-khung').lastElementChild; if (im && (im.currentSrc || im.src).indexOf(DI.cur.khoa) < 0) n = im; }
    if (n) { var w = n.videoWidth || n.naturalWidth, h = n.videoHeight || n.naturalHeight; if (w && h) { var f = Math.min(1, 1200 / Math.max(w, h)); L2.width = w * f; L2.height = h * f; L2.style.width = w * f + 'px'; L2.style.height = h * f + 'px'; try { L2.getContext('2d').drawImage(n, 0, 0, L2.width, L2.height); coL2 = true; } catch (er) {} } }
    L2.hidden = !coL2;
  }
  function vang(k) { for (var i = 0; i < 4; i++) tram[i].el.classList.toggle('di-vang', i !== k); }
  function san(k) { if (k === 3) { var im = tram[3].el.lastElementChild; return !lb.classList.contains('lb-cho') && im && im.complete && im.naturalWidth > 0; } if (k === 0) return true; var a = tram[k].el.querySelector('.di-anh'); return a && a.complete; }
  function zoomDau() { var t = theDau(), c = t && !t.querySelector('video') && t.querySelector('.ha-trong'); return c ? c.getBoundingClientRect().width / Math.max(1, t.offsetWidth) : 1; }
  var cho = 0, truocY = 0, moi = false;
  function ve() {
    raf = 0; if (!tram.length) return;
    var y = scrollY, k = -1, i;
    kh.classList.toggle('di-khuat', y < 20);   /* đứng ở đầu trang: khay trống phía dưới chưa ló ra */
    nhan.style.opacity = y > 0 ? kep(1 - y / 30) : ''; nhan.style.transition = y > 0 ? 'none' : truocY > 0 ? 'opacity .35s' : nhan.style.transition; nhan.style.pointerEvents = y > 30 ? 'none' : '';
    if ((y > 8) !== (truocY > 8) && DI.hen) DI.hen(); truocY = y;   /* rời đầu trang: ngừng tự đổi món; về lại thì chạy tiếp */
    for (i = 0; i < 4; i++) if (y >= tram[i].vao && y <= tram[i].ra) k = i;
    if (k === 3) bao();
    if (y > 8 && !DI.cur.tai) { DI.cur.tai = new Image(); DI.cur.tai.referrerPolicy = 'no-referrer'; DI.cur.tai.src = DI.cur.lon; }   /* bản lớn cho lookbook: bắt đầu cuộn mới tải, khỏi tốn mạng */
    if (y > 8 && henDoi) { capNhat(); return; }
    if (k >= 0) {
      if (san(k)) { if (ve.o !== k) { var cu = ve.o; ve.o = k; vang(k); if (k === 3 && cu !== 3 && DI.lbToi) DI.lbToi(); if (k < 3 && DI.lbDat) DI.lbDat(DI.cur); L1.style.visibility = L2.style.visibility = bong.style.visibility = 'hidden'; goc.classList.remove('di-di'); } doan = -1; return; }
      vang(-1); ve.o = -1; doan = -2; if (okL1) dat(L1, tai(k, y), RW, RH, tram[k].p, 1, 0, 0); if (!okL1 && coL2) L2.style.opacity = 1; if (!okL1 && coL2) dat(L2, tai(k, y), parseFloat(L2.style.width), parseFloat(L2.style.height), .5, 1, 0, 0); else L2.style.visibility = 'hidden'; bong.style.visibility = 'hidden';
      cancelAnimationFrame(cho); cho = requestAnimationFrame(ve); return;   /* ảnh thật chưa sẵn: ảnh bay đứng thay tới khi xong */
    }
    for (i = 0; i < 3; i++) if (y > tram[i].ra && y < tram[i + 1].vao) k = i;
    if (k < 0) return;
    if (doan !== k) { doan = k; ve.o = -1; chup(k); moi = true; goc.classList.add('di-di'); }
    if (moi) { moi = false; vang(-1); }   /* thẻ vừa dựng lại cho món mới: ô vẫn phải để trống khi ảnh đang bay */
    var A = tai(k, tram[k].ra), B = tai(k + 1, tram[k + 1].vao), t = kep((y - tram[k].ra) / (tram[k + 1].vao - tram[k].ra)), e = em(t), z = k === 0 ? tron(zoomDau(), 1, e) : 1;
    var cung = Math.sin(Math.PI * e), nghieng = cung * (B.x + B.w / 2 > A.x + A.w / 2 ? 2.4 : -2.4);
    var R = {x: tron(A.x, B.x, e), y: tron(A.y - (tram[k].ghim ? 0 : y - tram[k].ra), B.y + tram[k + 1].vao - y, e), w: tron(A.w, B.w, e), h: tron(A.h, B.h, e), r: tron(A.r, B.r, e)};
    if (okL1) dat(L1, R, RW, RH, tron(A.p, B.p, e), z, nghieng, 0);
    if (coL2) {
      var cung1 = k === 0 || k === 2 && DI.lbCo && DI.lbCo() && DI.lbCo().x === DI.cur.x, c = !okL1 ? 0 : k === 0 ? kep((e - .04) / .4) : cung1 ? kep((.96 - e) / .4) : kep((1 - e) / .75);
      L2.style.opacity = cung1 ? (1 - c * c * (3 - 2 * c)).toFixed(3) : 1;   /* cùng món khác góc chụp thì tan dần, khác món thì cuốn đi */
      if (c < 1) dat(L2, R, parseFloat(L2.style.width), parseFloat(L2.style.height), .5, cung1 ? z : 1, nghieng, cung1 ? 0 : c); else L2.style.visibility = 'hidden';
    }
    bong.style.visibility = 'visible'; bong.style.opacity = cung.toFixed(3);
    bong.style.transform = 'translate3d(' + (R.x + R.w / 2).toFixed(2) + 'px,' + (R.y + R.h / 2).toFixed(2) + 'px,0) rotate(' + nghieng.toFixed(3) + 'deg) scale(' + (R.w / 300).toFixed(4) + ',' + (R.h / 300).toFixed(4) + ') translate(-150px,-150px)';
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(ve); }, {passive: true});
  var hen = 0; function lai() { clearTimeout(hen); hen = setTimeout(function () { ve.o = -1; do_(); }, 120); }
  addEventListener('resize', lai); addEventListener('load', lai);
  new ResizeObserver(lai).observe($1('main')); new MutationObserver(lai).observe($1('#noiBat'), {childList: true});
  if (document.fonts) document.fonts.ready.then(lai);
})();
