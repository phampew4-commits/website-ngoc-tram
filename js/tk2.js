/* TỰ THIẾT KẾ – bản nháp 26/12. Chạy sau thiet-ke.js: giữ nguyên bộ máy phối chuỗi, chỉ đổi cách bày và chuyển động.
   Mẫu lucianlabs: #389 dải ảnh nở ngang · #003 giữ để xoá + hoàn tác · #208 thanh công cụ phóng theo chuột · #039 gạch trượt theo bước ·
   #020 số lăn · (tk-dong.js sẵn có: #442 charm bay lên chuỗi, #018 tổng lăn số, #251 thẻ nổi so le, vệt loang) */
(function () {
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches, CHUOT = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var EM = 'cubic-bezier(.2,.8,.2,1)', LX = 'cubic-bezier(.34,1.45,.64,1)', html = document.documentElement;
  /* mới vào hay tải lại trang → luôn hiện kệ dây trước; chỉ vào thẳng bàn phối khi mở link người khác gửi hoặc bấm từ trang khác trong web (thiết kế đã lưu, chọn size) */
  var vaoThang = /(^|&)d=/.test(LUC_VAO.link), coLuu = false;
  if (vaoThang) try {
    var kieu = (performance.getEntriesByType('navigation')[0] || {}).type, tuWeb = document.referrer.indexOf(location.origin + '/') === 0;
    if (kieu === 'reload' || kieu === 'back_forward' || (!tuWeb && LUC_VAO.link === LUC_VAO.luu)) vaoThang = false;
  } catch (er) {}
  try { coLuu = /&c=./.test(localStorage.getItem('nt-thiet-ke') || ''); } catch (er) {}
  if (!GIAM) html.classList.add('js-tk2');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var ke = $('#ke'), keDai = $('#keDai'), keChu = $('.ke-chu'), san = $('.tk-san'), sanTrong = $('.san-trong'), bang = $('#bang'), ray = $('#ray'), xuong = $('#xuong'), thanh = $('#thanhTk');
  function hep() { return innerWidth <= 900; }
  function kep(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tenGon(d) { var t = d.ten.replace(/^chuỗi\s+/i, '').replace(/\s*\d+([.,]\d+)?\s*ly/i, '').replace(/\s*Q\d+\s*$/i, '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- cuộn có nhịp, khách chạm vào là nhường ngay ---------- */
  var henCuon = 0;
  function thoiCuon() { cancelAnimationFrame(henCuon); henCuon = 0; }
  ['wheel', 'touchstart', 'keydown'].forEach(function (n) { addEventListener(n, thoiCuon, {passive: true}); });
  function cuonToi(y, ms) {
    thoiCuon(); var y0 = scrollY, d = y - y0, t0 = 0;
    if (GIAM || !ms || Math.abs(d) < 2) { scrollTo({top: y, behavior: 'instant'}); return; }
    henCuon = requestAnimationFrame(function b(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms), e1 = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo({top: y0 + d * e1, behavior: 'instant'});
      henCuon = k < 1 ? requestAnimationFrame(b) : 0;
    });
  }

  /* ---------- khoảnh khắc cuộn: rèm vén, vòng từ giữa màn lướt sang trái, bảng dâng lên ---------- */
  var dich = 1, dais = [], pCu = -1, trongCu = null, cho = 0, rong = 0;
  function dauTrang() { return xuong.getBoundingClientRect().top + scrollY; }
  /* ô tìm + loại charm bám dưới thanh bước khi kéo; điện thoại chật nên chỉ giữ ô tìm, hàng loại trượt khuất sau thanh bước */
  var loc = $('.loc-charm'), dinh = 0, loHang = false, yCu = 0, khoaH = 0;   /* loHang: điện thoại kéo ngược lên thì hàng loại lộ lại */
  function doDinh() { var c = $('#chipNhom'); if (!loc.offsetHeight) return; dinh = ray.offsetHeight + (hep() ? san.offsetHeight - (loHang ? 0 : c.offsetHeight + 8) : 0); loc.style.top = dinh + 'px'; }
  function bam() {
    var d = scrollY - yCu; if (Math.abs(d) > 5) { yCu = scrollY; if (hep() && performance.now() > khoaH && loHang !== d < 0) { loHang = d < 0; doDinh(); } }
    if (loc.offsetHeight) loc.classList.toggle('bam', loc.getBoundingClientRect().top <= dinh + 1 && $('#dsCharm').getBoundingClientRect().top < dinh + loc.offsetHeight - 2); }
  var hienCu = window.hienCharm;
  window.hienCharm = function (lai) {
    hienCu(lai); if (!lai || !loc.offsetHeight) return;
    var y = $('#dsCharm').getBoundingClientRect().top - dinh - loc.offsetHeight - parseFloat(getComputedStyle(loc).marginBottom) + 1;   /* đang ở sâu mà tìm hoặc đổi loại: về đầu kết quả mới */
    if (y < 0) { khoaH = performance.now() + 250; cuonToi(scrollY + y, 0); }
  };
  function do_() { doDinh(); rong = san.offsetWidth; dich = dauTrang() + (hep() ? innerHeight : innerHeight + bang.offsetTop - innerHeight) - (hep() ? san.offsetHeight : 0); if (hep()) dich = dauTrang() + bang.offsetTop - san.offsetHeight; pCu = -1; canh(); }
  function em(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function canh() {
    cho = 0;
    var p = kep(scrollY / dich), h = hep();
    if (p > .015 && pCu >= 0 && pCu <= .015 && !coLuu && !chon.gan.length && dais[moDai]) { var dm = TK.day[+dais[moDai].dataset.i]; if (dm !== chon.day) { chon.day = dm; dungDay(); dungVong(); ve(true); } }   /* cuộn thẳng xuống mà chưa bấm: lấy dây đang mở */
    if (Math.abs(p - pCu) > 1e-4) {
      pCu = p;
      var het = p > .84;
      ke.classList.toggle('het', het); ke.classList.toggle('dang-mo', p > .3); ke.classList.toggle('ven', p > .002);
      if (!het) {
        if (GIAM) ke.style.opacity = 1 - kep(p / .7);
        else {
          keChu.style.transform = h ? 'translate3d(0,' + (-102 * em(kep(p / .55))) + '%,0)' : 'translate3d(' + (-102 * em(kep(p / .6))) + '%,0,0)';
          dais.forEach(function (d, i) {
            var k = em(kep((p - .04 - i * .045) / .58)) * 102 * (i % 2 ? 1 : -1);
            d.style.transform = k ? (h ? 'translate3d(' + k + '%,0,0)' : 'translate3d(0,' + k + '%,0)') : '';
          });
        }
      }
      if (!GIAM) { var q = 1 - em(kep((p - .3) / .7)); sanTrong.style.transform = p >= 1 ? '' : 'translate3d(' + (h ? 0 : q * (innerWidth - rong) / 2) + 'px,0,0) scale(' + (1 - .16 * (1 - em(kep((p - .1) / .7)))) + ')'; }
    }
    bam();
    /* thanh giá chỉ hiện khi đang ở trong bàn phối, nhường chỗ khi tới chân trang */
    var day = xuong.getBoundingClientRect().bottom, trong = p > .9 && day > innerHeight * .75;
    if (trong !== trongCu) { trongCu = trong; html.classList.toggle('trong-xuong', trong); }
  }
  addEventListener('scroll', function () { if (!cho) cho = requestAnimationFrame(canh); }, {passive: true});
  addEventListener('resize', function () { do_(); datGach(true); });
  function vaoXuong(ms) { do_(); cuonToi(dich, ms === undefined ? 1250 : ms); }

  /* ---------- #389 kệ dây ---------- */
  var moDai = 0, chayTay = false;
  function moKe(i) { moDai = i; dais.forEach(function (d, k) { d.classList.toggle('on', k === i); d.setAttribute('aria-expanded', k === i); }); }
  function dungKe() {
    var ds = TK.day.filter(function (d) { return d.anh; }).slice(0, 5);
    if (chon.day && ds.indexOf(chon.day) < 0) ds[Math.max(0, ds.length - 1)] = chon.day;
    keDai.innerHTML = ds.map(function (d, i) {
      return '<button type="button" class="dai" style="--i:' + i + ';--mau:' + d.mau[1] + '" data-i="' + TK.day.indexOf(d) + '"><img src="' + anh(d.anh, 1600) + '" alt="' + e(tenGon(d)) + '" referrerpolicy="no-referrer" draggable="false">' +
        '<span class="dai-ten">' + e(tenGon(d)) + '</span><span class="dai-tt"><i>Chọn dây này</i><span>Hạt ' + coChu(d.co) + '<br>' + gia(giaDay(d, 1)) + ' một vòng</span></span></button>';
    }).join('');
    dais = $$('#keDai .dai');
    moKe(Math.max(0, ds.indexOf(chon.day)));
    dais.forEach(function (b, i) {
      if (CHUOT) b.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse' && (ev.movementX || ev.movementY) && moDai !== i) { chayTay = true; moKe(i); } });
      b.addEventListener('focus', function () { if (b.matches(':focus-visible')) { chayTay = true; moKe(i); } });
      b.addEventListener('click', function () {
        chayTay = true;
        if (!b.classList.contains('on')) { moKe(i); return; }
        chonDay(TK.day[+b.dataset.i], b.querySelector('img'));
      });
      b.addEventListener('keydown', function (ev) { var k = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[ev.key]; if (k) { ev.preventDefault(); dais[(i + k + dais.length) % dais.length].focus(); } });
    });
    /* chưa ai chạm thì các dải tự lần lượt mở, mỗi dây 3,4 giây */
    if (!GIAM) setInterval(function () { if (!chayTay && scrollY < 8 && !document.hidden) moKe((moDai + 1) % dais.length); }, 3400);
  }
  function chonDay(d, img) {
    chon.day = d; dungDay(); dungVong(); ve(true);
    if (img && !GIAM) bayAnh(img, $('.at-hinh'));
    vaoXuong(); }
  /* ảnh của dải vừa chọn thu lại, bay về ô "Ảnh thật của dây" ở góc bàn phối */
  function bayAnh(img, toi) {
    var a = img.closest('.dai').getBoundingClientRect(), s = san.getBoundingClientRect(), t = toi.getBoundingClientRect();
    var x = t.left - s.left, y = t.top - s.top, o = document.createElement('div'); o.className = 'bay-anh';
    o.style.cssText = 'left:0;top:0;width:' + a.width + 'px;height:' + a.height + 'px';
    o.innerHTML = '<img alt="" referrerpolicy="no-referrer" src="' + img.currentSrc + '">'; document.body.appendChild(o);
    toi.style.visibility = 'hidden';
    var kx = t.width / a.width, ky = t.height / a.height, k = Math.max(kx, ky), cw = (1 - kx / k) * 50, ch = (1 - ky / k) * 50;
    var x1 = x - a.width * k * cw / 100, y1 = y - a.height * k * ch / 100;
    o.animate([{transform: 'translate(' + a.left + 'px,' + a.top + 'px) scale(1)', clipPath: 'inset(0 0 0 0 round 0px)'},
      {transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(' + k + ')', clipPath: 'inset(' + ch + '% ' + cw + '% ' + ch + '% ' + cw + '% round ' + 14 / k + 'px)'}], {duration: 1150, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards'})
      .onfinish = function () { toi.style.visibility = ''; o.remove(); };
  }
  $('#keVao').onclick = function () { chayTay = true; var d = TK.day[+(dais[moDai] || {dataset: {i: 0}}).dataset.i]; if (!coLuu && d) chonDay(d, dais[moDai].querySelector('img')); else vaoXuong(); };

  /* điện thoại: ô số vòng hẹp nên ghi giá gọn (1,8tr) */
  var vongCu = window.dungVong;
  window.dungVong = function () { vongCu(); if (hep() && chon.day) $$('#soVong button').forEach(function (b) { b.querySelector('small').textContent = String(Math.round(giaDay(chon.day, +b.dataset.v) / 1e4) / 100).replace('.', ',') + 'tr'; }); };

  /* ---------- thẻ dây: ảnh thật nguyên khung ---------- */
  var khoaDay = '';
  window.dungDay = function () {
    dungLocDay();
    var ds = TK.day.filter(function (d) { return (locDay.loai === 'tat' || loaiDay(d) === locDay.loai) && (locDay.co === 'tat' || String(d.co) === String(locDay.co)); });
    var khoa = ds.map(function (d) { return d.ma; }).join();
    if (khoa !== khoaDay) {   /* chỉ dựng lại khi đổi lọc; chọn dây thì vá lớp .on để ảnh và dấu tích chuyển mượt */
      khoaDay = khoa;
      $('#dsDay').innerHTML = ds.map(function (d) {
        return '<button class="the-day" data-i="' + TK.day.indexOf(d) + '"><span class="day-h">' + hinh(d.anh, tenGon(d), 800) + '<i class="day-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6 12.5l4 4 8-9"/></svg></i></span>' +
          '<span class="day-c"><b>' + e(tenGon(d)) + '</b><em></em><small>Hạt ' + coChu(d.co) + ' · #' + e(d.ma) + '</small><small class="mv"></small></span></button>';
      }).join('');
      noiLen($$('#dsDay .the-day'));
    }
    $$('#dsDay .the-day').forEach(function (b) {
      var d = TK.day[+b.dataset.i], on = d === chon.day; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      lanChu(b.querySelector('em'), gia(giaDay(d))); b.querySelector('.mv').textContent = chon.vong + ' vòng';
    });
  };
  function noiLen(ds) { if (GIAM) return; ds.slice(0, 12).forEach(function (n, i) { n.animate([{opacity: 0, translate: '0 22px'}, {opacity: 1, translate: '0 0'}], {duration: 620, delay: i * 45, easing: EM, fill: 'backwards'}); }); }

  /* ---------- #020 chữ số lăn: bản mới trồi lên ---------- */
  function lanChu(o, s) {
    if (!o || o.textContent === s) return; var cu = o.textContent; o.textContent = s;
    if (cu && !GIAM) o.animate([{opacity: 0, transform: 'translateY(.5em)'}, {opacity: 1, transform: 'none'}], {duration: 500, easing: LX});
  }

  /* ---------- bốn bước: gạch trượt + nội dung lướt đúng chiều ---------- */
  var buoc = 0, gach = document.createElement('i'), gX = null; gach.className = 'gach'; ray.appendChild(gach);
  var TIEP = ['Cỡ tay', 'Gắn charm', 'Hoàn tất'];
  function datGach(ngay) {
    var b = $$('#ray button')[buoc]; if (!b || !b.offsetWidth) return; var c = b, x = c.offsetLeft, w = c.offsetWidth, m = 'translateX(' + x + 'px) scaleX(' + w / 100 + ')';
    if (gX && !ngay && !GIAM) {   /* dãn dài về phía mới rồi co lại (#039) */
      var l = Math.min(gX.x, x), r = Math.max(gX.x + gX.w, x + w);
      gach.animate([{transform: 'translateX(' + gX.x + 'px) scaleX(' + gX.w / 100 + ')'}, {transform: 'translateX(' + l + 'px) scaleX(' + (r - l) / 100 + ')', offset: .4}, {transform: m}], {duration: 520, easing: EM});
    }
    gach.style.transform = m; gX = {x: x, w: w};
  }
  function sangBuoc(b, ngay) {
    b = Math.max(0, Math.min(3, b)); if (b === buoc && !ngay) { veDau(); return; }
    var huong = b > buoc ? 1 : -1; buoc = b;
    $$('#ray button').forEach(function (x, i) { x.classList.toggle('on', i === b); x.setAttribute('aria-selected', i === b); });
    $$('#cacBuoc .buoc-tk').forEach(function (s, i) { s.classList.toggle('mo', i === b); });
    datGach(ngay); if (!ngay) veDau();
    var s = $$('#cacBuoc .buoc-tk')[b];
    if (!GIAM && !ngay) [].forEach.call(s.children, function (n, i) { n.animate([{opacity: 0, transform: 'translate3d(' + 34 * huong + 'px,0,0)'}, {opacity: 1, transform: 'none'}], {duration: 560, delay: Math.min(i, 5) * 45, easing: EM, fill: 'backwards'}); });
    if (b === 1) dispatchEvent(new Event('resize'));   /* khung chọn trượt của tk-dong.js đo lại khi vừa hiện */
    if (b === 2) $('#chipNhom').scrollLeft = 0, dispatchEvent(new Event('resize'));
    vaThanh(); doDinh(); bam();
  }
  function veDau() { if (scrollY > dich) cuonToi(dich, 0); }
  ray.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) sangBuoc(+b.dataset.b); });
  ray.addEventListener('keydown', function (ev) { var k = {ArrowRight: 1, ArrowLeft: -1}[ev.key]; if (k) { sangBuoc(buoc + k); $$('#ray button')[buoc].focus(); } });
  thanh.addEventListener('click', function (ev) { if (ev.target.closest('.tiep')) sangBuoc(buoc + 1); });
  function vaThanh() {   /* nút bên phải thanh giá = bước kế tiếp; bước cuối giữ nút gốc của trang */
    var t = thanh.querySelector('.tiep'), goc = thanh.lastElementChild && thanh.children.length > 1 ? [].filter.call(thanh.children, function (x, i) { return i > 0 && !x.classList.contains('tiep'); }) : [];
    if (buoc < 3) {
      if (!t) { thanh.insertAdjacentHTML('beforeend', '<button type="button" class="tiep"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>'); t = thanh.querySelector('.tiep'); }
      if (t.dataset.b !== String(buoc)) { t.dataset.b = buoc; t.firstChild.textContent = TIEP[buoc]; }
    } else if (t) t.remove();
    goc.forEach(function (x) { x.style.display = buoc < 3 ? 'none' : ''; });
  }

  /* màn hẹp mà quấn từ 3 vòng: tab rút còn V1 V2 V3 (trùng nhãn ở khay charm), khỏi phải vuốt mới thấy */
  var tabCu = window.dungTabVong;
  window.dungTabVong = function () {
    tabCu(); var gon = innerWidth <= 1180 && chon.vong > 2; $('#tabVong').classList.toggle('gon', gon); if (!gon) return;
    $$('#tabVong button').forEach(function (b) { var t = b.querySelector('svg').nextSibling; if (b.dataset.k) { b.setAttribute('aria-label', 'Vòng ' + (+b.dataset.k + 1)); t.nodeValue = 'V' + (+b.dataset.k + 1); } else t.nodeValue = 'Đeo thử'; });
  };

  /* ---------- vá sau mỗi lần thiet-ke.js vẽ lại ---------- */
  var veCu = window.ve, matCu = null, sang = $$('.san-sang i'), luot = 0, cuGan = '';
  window.ve = function (l) { veCu(l); sauVe(); };
  function sauVe() {
    var d = chon.day; if (!d) return;
    if (d !== matCu) {   /* đổi dây: ánh nền đổi theo sắc ngọc, ảnh thật trượt lên thay ảnh cũ */
      matCu = d; luot ^= 1; sang[luot].style.setProperty('--sac', d.mau[1]); sang[luot].classList.add('on'); sang[luot ^ 1].classList.remove('on');
      var h = $('.at-hinh'), im = new Image(); im.referrerPolicy = 'no-referrer'; im.alt = ''; im.src = anh(d.anh, 400);
      var cu = [].slice.call(h.children); h.appendChild(im);
      if (cu.length && !GIAM) { im.animate([{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.16,1,.3,1)'}); setTimeout(function () { cu.forEach(function (x) { x.remove(); }); }, 720); } else cu.forEach(function (x) { x.remove(); });
      lanChu($('.at-chu strong'), tenGon(d));
    }
    var n = soHat(); $('.at-chu small').textContent = 'Hạt ' + coChu(d.co) + ' · ' + n + ' hạt mỗi vòng';
    var dv = {hat: n, tong: n * chon.vong, dai: (Math.round((chon.tay + .2 + .2 * d.co) * 10) / 10).toString().replace('.', ',') + ' cm'};
    $$('#soDo dd').forEach(function (x) { lanChu(x, String(dv[x.dataset.k])); });
    $$('#thuoc i').forEach(function (x) { var c = Math.abs(+x.dataset.v - chon.tay); x.style.setProperty('--k', c < 2 ? (1 + (2 - c) * .5).toFixed(2) : 1); x.classList.toggle('gan', c < .01); });
    $$('#ray button').forEach(function (b, i) { b.classList.toggle('xong', i < buoc && i !== 2 || i === 2 && chon.gan.length > 0 && buoc === 3); });
    var x = $('[data-lam=xoa]'); $$('.cong-cu .tkd-gon-hop').forEach(function (q) { q.textContent = ''; });
    if (x && !x.classList.contains('hoan')) x.querySelector('.nh').textContent = 'Giữ để bỏ';
    khay(); vaThanh(); anhTom();
  }
  /* khay charm đã gắn: bấm để tìm nó trên vòng */
  function khay() {
    var ds = thuTu(), k = ds.map(function (g) { return g.c.id + '@' + g.k + '.' + g.j; }).join() + (dangChon ? '!' + ds.indexOf(dangChon) : ''); if (k === cuGan) return;
    var cu = $$('#khay button').length; cuGan = k;
    $('#khay').innerHTML = ds.map(function (g, i) { return '<button type="button" data-i="' + i + '" class="' + (g === dangChon ? 'on' : '') + '" aria-label="' + e(g.c.ten) + ', vòng ' + (g.k + 1) + '"><img src="' + anh(g.c.anh, 200) + '" alt="" referrerpolicy="no-referrer">' + (chon.vong > 1 ? '<small>V' + (g.k + 1) + '</small>' : '') + '</button>'; }).join('');
    if (ds.length > cu && !GIAM) { var b = $$('#khay button'); (cu ? b.slice(-1) : b).forEach(function (x, i) { x.animate([{transform: 'scale(0)'}, {transform: 'none'}], {duration: 560, delay: i * 45, easing: LX, fill: 'backwards'}); }); }
  }
  $('#khay').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var g = thuTu()[+b.dataset.i], bo = dangChon === g;
    cheDo = 'sua'; vongDang = g.k; dangChon = bo ? null : g; ve(); if (!bo && window.V3D && V3D.giua) V3D.giua(g);
  });
  /* bảng kê: mỗi dòng kèm ảnh thật */
  function anhTom() {
    var li = $$('#tomTat .dong-tt li'); if (!li.length || li[0].querySelector('.tt-h')) return;
    li[0].querySelector('span').firstChild.nodeValue = 'Chuỗi ' + tenGon(chon.day).replace(/^./, function (c) { return c.toLowerCase(); });
    [chon.day].concat(thuTu().map(function (g) { return g.c; })).forEach(function (m, i) { if (li[i]) li[i].insertAdjacentHTML('afterbegin', '<span class="tt-h"><img src="' + anh(m.anh, 200) + '" alt="" loading="lazy" referrerpolicy="no-referrer"></span>'); });
  }

  /* ---------- #003 giữ để bỏ charm, có hoàn tác ---------- */
  (function () {
    var b = $('[data-lam=xoa]'), GIU = 1200, p = 0, raf = 0, truoc = 0, giu = false, thuc = false, luu_ = null, hen = 0, vuaBo = false;
    function dat(v) { p = v; b.style.setProperty('--p', v.toFixed(4)); }
    function buocGiu(t) {
      var dt = t - (truoc || t); truoc = t;
      dat(giu ? Math.min(1, p + dt / GIU) : Math.max(0, p - dt / (GIU / 2.4)));
      b.classList.toggle('rung', giu && p > .55 && !GIAM);
      if (p >= 1 && giu) { xong(); return; }
      if (giu || p > 0) raf = requestAnimationFrame(buocGiu); else { raf = 0; truoc = 0; }
    }
    function bat() { if (b.classList.contains('hoan')) return; if (!cuaVong(vongDang).length) { baoTin('Vòng này chưa có charm'); return; } giu = true; b.classList.add('giu'); if (!raf) { truoc = 0; raf = requestAnimationFrame(buocGiu); } }
    function tha() { giu = false; b.classList.remove('giu', 'rung'); }
    function xong() {
      tha(); raf = 0; truoc = 0; dat(0); luu_ = chon.gan.map(function (g) { return Object.assign({}, g); });
      thuc = true; b.click(); thuc = false; vuaBo = true;
      b.classList.add('hoan'); b.querySelector('.nh').textContent = 'Hoàn tác'; clearTimeout(hen); hen = setTimeout(thoi, 6000);
    }
    function thoi() { b.classList.remove('hoan'); b.querySelector('.nh').textContent = 'Giữ để bỏ'; luu_ = null; }
    b.addEventListener('pointerdown', function (ev) { vuaBo = false; if (ev.button) return; try { b.setPointerCapture(ev.pointerId); } catch (er) {} bat(); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (n) { b.addEventListener(n, tha); });
    b.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    b.addEventListener('keydown', function (ev) { if (ev.key !== ' ' && ev.key !== 'Enter') return; if (ev.repeat || !b.classList.contains('hoan')) ev.preventDefault(); if (!ev.repeat) { vuaBo = false; bat(); } });
    b.addEventListener('keyup', tha);
    $('.cong-cu').addEventListener('click', function (ev) {   /* pha bắt: bấm nhanh thì không xoá gì */
      if (!ev.target.closest('[data-lam=xoa]') || thuc) return;
      ev.stopPropagation(); if (vuaBo) { vuaBo = false; return; }   /* cú nhả tay sau khi giữ đủ lâu, không phải bấm Hoàn tác */
      if (b.classList.contains('hoan')) { chon.gan = luu_.filter(function (g) { return g.k < chon.vong; }).map(function (g) { g.moi = true; return g; }); clearTimeout(hen); thoi(); danhDauDa(); ve(); }
      else if (cuaVong(vongDang).length && !giu && p < .9) baoTin('Giữ nút này một chút để bỏ charm');
    }, true);
  })();

  /* ---------- #208 thanh công cụ phóng nhẹ theo chuột ---------- */
  if (CHUOT && !GIAM) (function () {
    var o = $('.cong-cu'), ics = $$('.cong-cu .ic'), s = ics.map(function () { return 1; }), tam = [], mx = null, raf = 0, tr = 0;
    function khung(t) {
      var dt = Math.min(.05, (t - (tr || t)) / 1000), dong = false; tr = t;
      ics.forEach(function (x, i) { var d = mx === null ? 999 : Math.abs(mx - tam[i]), toi = 1 + .3 * Math.max(0, 1 - d / 116); s[i] += (toi - s[i]) * (1 - Math.exp(-dt * 16)); if (Math.abs(toi - s[i]) > .002) dong = true; else s[i] = toi; x.style.setProperty('--s', s[i].toFixed(3)); });
      raf = dong ? requestAnimationFrame(khung) : 0; if (!raf) tr = 0;
    }
    o.addEventListener('pointerenter', function () { tam = $$('.cong-cu button').map(function (x) { var r = x.getBoundingClientRect(); return r.left + r.width / 2; }); });
    o.addEventListener('pointermove', function (ev) { mx = ev.clientX; if (!raf) raf = requestAnimationFrame(khung); });
    o.addEventListener('pointerleave', function () { mx = null; if (!raf) raf = requestAnimationFrame(khung); });
  })();

  /* ---------- bấm ảnh thật: phóng từ góc ra giữa màn ---------- */
  (function () {
    var hop = $('#xemThat'), im = hop.querySelector('img'), nut = hop.querySelector('button'), tu = null;
    function chay(nguoc) {
      var a = tu.getBoundingClientRect(), b = im.getBoundingClientRect(), k = Math.max(a.width / b.width, a.height / b.height);
      var m = 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + k + ')', f = [{transform: m, opacity: .4}, {transform: 'none', opacity: 1}];
      hop.animate([{backgroundColor: 'rgba(10,20,26,0)'}, {backgroundColor: 'rgba(10,20,26,.93)'}], {duration: 380, direction: nguoc ? 'reverse' : 'normal'});
      return im.animate(nguoc ? f.reverse() : f, {duration: nguoc ? 340 : 620, easing: nguoc ? 'cubic-bezier(.65,0,.35,1)' : 'cubic-bezier(.16,1,.3,1)'});
    }
    $('#anhThat').onclick = function () { if (!chon.day) return; tu = $('.at-hinh'); im.src = (tu.querySelector('img:last-child') || im).src; var to = new Image(); to.referrerPolicy = 'no-referrer'; to.src = anh(chon.day.anh, 1600); to.onload = function () { if (!hop.hidden) im.src = to.src; };   /* ảnh nhỏ hiện ngay, ảnh nét thay vào khi tải xong */ im.alt = tenGon(chon.day); hop.hidden = false; nut.focus({preventScroll: true}); (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { if (!GIAM && !hop.hidden) chay(); }); };
    function dong() { if (hop.hidden) return; if (GIAM) { hop.hidden = true; return; } chay(true).onfinish = function () { hop.hidden = true; $('#anhThat').focus({preventScroll: true}); }; }
    hop.onclick = dong; addEventListener('keydown', function (ev) { if (ev.key === 'Escape') dong(); });
  })();

  /* thước dưới thanh cỡ tay */
  (function () { var h = ''; for (var v = 12; v <= 20; v += .5) h += '<i data-v="' + v + '"' + (v % 1 ? '' : ' class="to" data-s="' + v + '"') + '></i>'; $('#thuoc').innerHTML = h; })();

  /* ---------- khởi động ---------- */
  (function cho3() {
    if (!TK.day.length) { setTimeout(cho3, 25); return; }
    if (!chon.day) chon.day = TK.day[0];
    khoaDay = ''; dungKe(); dungDay(); dungVong(); sangBuoc(0, true); ve(true);
    if (coLuu && chon.gan.length) $('#keVao span').textContent = 'Làm tiếp chuỗi đang dở';
    do_(); if (vaoThang) vaoXuong(0); canh();
    if (document.fonts) document.fonts.ready.then(function () { do_(); datGach(true); if (vaoThang && scrollY < dich) vaoXuong(0); });
  })();
})();
