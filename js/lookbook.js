/* =====================================================================
   MỤC TINH HOA (trang chủ) — 26/12 anh chọn kiểu 3 "chữ tách, ảnh lớn dần", thay lookbook kính lúp.
   Món khách đang xem ở đầu trang bay xuống nằm giữa dòng chữ (js/di-xuyen.js). Mỗi cú cuộn một nấc:
   0 chữ hai bên ảnh nhỏ · 1 ảnh lớn dần, chữ dạt ra, hiện tên + giá · 2, 3 ảnh thật kế tiếp của món trải lên từ dưới.
   · Giữ lại khi cuộn: data-khop="ghim" (js/cuon-khop.js), số nấc = --n đặt ở dưới theo số ảnh của món.
   · Chuỗi có ảnh chụp cận (LOOK): dùng ảnh cận của từng charm kèm tên thật; charm không còn trong thành phần thì bỏ.
     Thêm chuỗi: cắt ảnh vuông vào img/lookbook/ (<mã>-1600.webp và <mã>-<điểm>.webp) rồi thêm một dòng dưới đây + mã vào LOOK của js/di-xuyen.js.
   · Món khác: lấy ảnh thật trong kho, bỏ ảnh dính tem (DI.sach) và ảnh ghép dọc 9:16. Không ghi nhãn đánh số cho ảnh.
   ===================================================================== */
(function tinhHoa() {
  var muc = $('#lookbook'); if (!muc) return;
  var LOOK = [
    {ma: '25345', diem: [
      {k: 'co', ten: 'Cỏ bốn lá rơi', phu: 'Vàng 10K', tp: 'Cỏ bốn lá rơi vàng 10K'},
      {k: 'cua', ten: 'Cua phỉ thuý trắng', phu: 'Vàng 14K', tp: 'Charm xuyên cua phỉ thuý trắng vàng 14K'},
      {k: 'hat', ten: 'Hạt ngọc bích xanh táo', phu: '6 ly'}]},
    {ma: 'SP026773', diem: [
      {k: 'holo', ten: 'Hồ lô phỉ thuý', phu: 'Phỉ thuý băng trắng xanh', tp: 'Charm hồ lô phỉ thuý băng trắng xanh'},
      {k: 'dieu', ten: 'Điếu phỉ thuý', phu: 'Vàng 14K', tp: 'Charm xuyên điếu phỉ thuý vàng 14K'},
      {k: 'dzi', ten: 'Dzi mini', phu: 'Vàng 18K', tp: 'Charm dzi mini 18K'},
      {k: 'hat', ten: 'Hạt phỉ thuý băng hoa bay', phu: '6 ly'}]},
    {ma: '26139', diem: [
      {k: 'matna', ten: 'Mặt nạ rơi', phu: 'Vàng 18K', tp: 'Charm rơi mặt nạ vàng 18K'},
      {k: 'binh', ten: 'Bình hoa', phu: 'Vàng 18K', tp: 'Bình hoa 18K'},
      {k: 'chan', ten: 'Lu quan tiền đá trắng', phu: 'Vàng 18K', tp: 'Chặn lu quan tiền đá trắng 18K'},
      {k: 'hat', ten: 'Hạt ngọc hồng lựu', phu: '6 ly'}]},
    {ma: '18117', diem: [
      {k: 'holo', ten: 'Hồ lô tour đính đá', phu: 'Vàng 18K', tp: 'Charm full đá hồ lô tour vàng 18K'},
      {k: 'hoa', ten: 'Hoa 4 cánh', phu: 'Vàng 18K', tp: 'Charm 18K hoa 4 cánh'},
      {k: 'roi', ten: 'Charm rơi đính đá trắng', phu: 'Vàng 18K', tp: 'Charm rơi 1v đá trắng vàng 18K'},
      {k: 'hat', ten: 'Hạt phỉ thuý tím', phu: '6 ly'}]},
    {ma: 'SP016328', diem: [
      {k: 'holo', ten: 'Hồ lô đính đá', phu: 'Vàng 18K', tp: 'Charm rơi hồ lô đính đá xanh đỏ vàng 18K'},
      {k: 'banhxe', ten: 'Bánh xe hoa văn', phu: 'Vàng 18K', tp: 'Charm xuyên bánh xe hoa văn vàng 18K'},
      {k: 'hat', ten: 'Hạt thạch anh tóc vàng', phu: '5,5 ly'}]}
  ];
  var G = 'img/lookbook/', BAN = '?v=2',   /* cắt lại ảnh cận thì tăng số này để máy khách lấy ảnh mới */
      NOI = {charm: 'từng charm nhỏ', nhan: 'nơi ngón tay', khuyen: 'bên vành tai', matday: 'trước ngực'},
      NUT = {chuoi: 'Xem chuỗi này', nhan: 'Xem nhẫn này', khuyen: 'Xem khuyên này', charm: 'Xem charm này', lac: 'Xem lắc này', matday: 'Xem mặt này', vong: 'Xem vòng này'};
  var ghim = $('.lb-ghim', muc), khung = $('.lb-khung', muc), tuT = $('.lb-tu-t', muc), tuP = $('.lb-tu-p', muc), mon = $('.lb-mon', muc), phu = $('.lb-phu', muc), nut = $('.lb-xem', muc), chi = $('.lb-chi', muc);
  var k = null, buoc = 0, O = null, A = null, luot = 0;
  var TIEU = String((ND.van || {})['lb.tieu'] || '').split('\n').map(function (t) { return t.replace(/\*/g, '').trim(); }).filter(Boolean);   /* ô "Tiêu đề" trong app */

  /* ---- thông tin món: chỉ lấy điều có sẵn trong kho ---- */
  function ten(x) { return x.ten.replace(/ mix charm.*/i, '').replace(/(\d)viên/i, '$1 viên').replace(/ovoan/gi, 'ovan').replace(/ v(\d+)k\d*f\d*$/i, '').replace(/\s*vàng \d+K\s*$/i, '').replace(/(\d) (ly|li|mm|cm)\b/gi, '$1\u00a0$2'); }
  /* mọi charm rồi tới mọi loại bi của chuỗi (28/12 anh: bi vàng cũng phải hiện); chỉ bỏ công, đá / hạt thêm, phần vàng làm móc. .bi = số loại bi. Món có trong LOOK thì dùng tên đã viết gọn ở đó */
  function charm(x) {
    var look = LOOK.filter(function (y) { return y.ma === String(x.ma); })[0], r = [], bi = [];
    (x.tp || []).forEach(function (t) {
      t = String(t); var sl = (t.match(/\(×(\d+)\)\s*$/) || [])[1], g = t.replace(/\s*\(×\d+\)\s*$/, '').trim();
      if (/^(bi$|công(\s|$)|vàng charm(\s|$))/i.test(g) || /(^đá| )thêm$/i.test(g)) return;
      var d = look && look.diem.filter(function (q) { return q.tp === g && /^Vàng/.test(q.phu); })[0];
      if (d) g = d.ten + ', ' + d.phu.charAt(0).toLowerCase() + d.phu.slice(1);
      else g = g.replace(/ · kho .*$/i, '').replace(/ – charm .*?(vàng \d+K)?$/i, function (m, v) { return v ? ', ' + v : ''; }).replace(/\s*\(\d+v\)$/i, '').replace(/ v(\d+)k[\dfli. ]*(ly)?$/i, ' vàng $1K').replace(/vàng vàng (\d+K)/i, 'vàng, vàng $1').replace(/^Chamr/, 'Charm').replace(/(\d) (ly|li|mm|cm)\b/gi, '$1\u00a0$2');
      g = g.replace(/^các loại bi /i, 'Bi ').replace(/^phay /i, 'Bi phay ');
      var cho = /^bi /i.test(g) ? bi : r, cu = cho.filter(function (q) { return q.g === g; })[0];
      if (cu) cu.n += +(sl || 1); else cho.push({g: g, n: +(sl || 1)});
    });
    var kq = r.concat(bi).map(function (q) { return q.g + (q.n > 1 ? '\u00a0(×' + q.n + ')' : ''); }); kq.bi = bi.length;
    return kq;
  }
  function dong(x) {
    var r = [], m = x.moTaWeb || '', v = x.ten.match(/vàng (\d+)\s*K/i) || x.ten.match(/ v(\d+)k\d*f\d*$/i) || m.match(/vàng (\d+)K\./i) || m.match(/vàng (\d+)K/i), s = m.match(/có sẵn (\d+) chiếc/i);
    if (x.loai !== 'chuoi' && v) r.push('Vàng ' + v[1] + 'K');
    if (/chưa kèm dây chuyền/i.test(m)) r.push('Giá chưa kèm dây chuyền');
    if (/chỉ có một chiếc/i.test(m)) r.push('Chỉ có một chiếc'); else if (s && +s[1] > 1 && +s[1] < 20) r.push('Có sẵn ' + s[1] + ' chiếc cùng mẫu');
    return r;
  }

  /* ---- dropdown charm (chỉ điện thoại): khối thông tin bám đáy nên mở ra thì cao dần lên, phủ nhẹ lên chân ảnh ---- */
  var duoi = $('.lb-duoi', muc);
  function dongMo(mo) { duoi.classList.toggle('mo', mo); var b = phu.querySelector('.lb-mo'); if (b) b.setAttribute('aria-expanded', mo); }
  phu.addEventListener('click', function (ev) { if (ev.target.closest('.lb-mo')) dongMo(!duoi.classList.contains('mo')); });
  muc.addEventListener('click', function (ev) { if (!duoi.contains(ev.target)) dongMo(false); });
  muc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && duoi.classList.contains('mo')) { dongMo(false); phu.querySelector('.lb-mo').focus(); } });

  /* ---- khung ảnh: O = chỗ ảnh nhỏ nằm giữa dòng chữ (nơi món bay tới), A = khung ảnh lớn ---- */
  function do_() {
    var W = ghim.clientWidth, H = ghim.clientHeight, doc = W <= 900, s, a, kh = Math.min(44, W * .03); if (!W) return;
    if (doc) { s = Math.min(W * .72, H * .5); var hop = phu.querySelector('.lb-cuon'), le = Math.min(24, H * .026), chu = duoi.offsetHeight - (hop ? hop.offsetHeight : 0); a = [0, 0, W, Math.max(H * .42, Math.min(W * 1.32, H - chu - le - 28))]; ghim.style.setProperty('--day', H - a[3] - le - chu + 'px'); }
    else { s = Math.min(H * .56, W * .3); var q = Math.min(H, W * (W < 1200 ? .46 : .56)); a = [(W - q) / 2, (H - q) / 2, q, q]; }
    A = a; O = {x: (W - s) / 2, y: (H - s) / 2, w: s, h: s, r: 6};
    var z = s / a[2], cat = (a[3] - s / z) / 2;   /* ảnh nhỏ là ảnh lớn thu lại rồi xén cho vuông: chỉ dùng transform + clip-path cho nhẹ máy */
    ghim.style.setProperty('--ax', a[0] + 'px'); ghim.style.setProperty('--ay', a[1] + 'px'); ghim.style.setProperty('--aw', a[2] + 'px'); ghim.style.setProperty('--ah', a[3] + 'px');
    khung.style.setProperty('--z0', z); khung.style.setProperty('--cat', Math.max(0, cat) + 'px'); khung.style.setProperty('--bo', 6 / z + 'px'); khung.style.setProperty('--dy', O.y + s / 2 - (a[1] + a[3] / 2) + 'px');
    coAnh();
    /* chữ dài thì tự co cho vừa chỗ, hai vế cùng một cỡ */
    ghim.style.removeProperty('--co'); var f = parseFloat(getComputedStyle(tuP).fontSize), rong = doc ? W - 40 : O.x - kh - 24, w = Math.max(tuP.offsetWidth, tuT.offsetWidth);
    if (w > rong) ghim.style.setProperty('--co', (f * rong / w).toFixed(1) + 'px');
    var ht = tuT.offsetHeight;
    function dat(el, x, y) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
    if (doc) { dat(tuT, 20, O.y - ht - 18); dat(tuP, W - 20 - tuP.offsetWidth, O.y + s + 14); }
    else { dat(tuT, O.x - kh - tuT.offsetWidth, (H - ht) / 2); dat(tuP, O.x + s + kh, (H - ht) / 2); }
  }
  function coAnh() {   /* ảnh trong khung dọc (điện thoại) phủ rộng hơn trong ô vuông: thu lại đúng tỉ lệ để món bay đáp xuống không giật */
    var im = khung.firstElementChild; if (!im || !im.naturalWidth || !A) return;
    var w = im.naturalWidth, h = im.naturalHeight, c = Math.max(A[2] / w, A[3] / h); im.style.width = w * c + 'px'; im.style.height = h * c + 'px'; im.style.left = (A[2] - w * c) / 2 + 'px'; im.style.top = (A[3] - h * c) / 2 + 'px';   /* cả tấm ảnh, phần dư nằm ngoài khung */
    khung.style.setProperty('--zi', Math.max(A[2] / w, A[2] / h) / c);
  }

  /* ---- nạp món ---- */
  function anhMoi(url, alt) { var im = new Image(); im.alt = alt || ''; im.decoding = 'async'; im.draggable = false; im.referrerPolicy = 'no-referrer'; im.src = url; return im; }
  function nap(m) {
    if (k && k.x === m.x && k.lon === m.lon) return;
    var x = m.x, l = ++luot, look = LOOK.filter(function (y) { return y.ma === String(x.ma); })[0], diem = [], ds_ = [];
    if (look) {
      var tp = (x.tp || []).map(function (t) { return String(t).replace(/\s*\(×\d+\)\s*$/, ''); });
      diem = look.diem.filter(function (d) { return !d.tp || tp.indexOf(d.tp) >= 0; }).slice(0, 2);
      ds_ = diem.map(function (d) { return G + look.ma + '-' + d.k + '.webp' + BAN; });
    }
    var khoAnh = window.DI && DI.sach ? DI.sach(x) : x.anh;
    if (!ds_.length) {   /* 30/12: ảnh cận tách từ ảnh ghép 2 tầng lên trước (đúng ý "từng charm nhỏ"), tách từ 3 tầng nhỏ hơn nên để cuối */
      var bac = function (a) { return /~\d2$/.test(a) ? 0 : /~\d3$/.test(a) ? 2 : 1; };
      diem = []; ds_ = khoAnh.filter(function (a) { return a !== m.id; }).map(function (a, i) { return [bac(a), i, a]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (a) { return a[2]; });
    }
    k = {x: x, lon: m.lon, diem: diem, so: Math.min(2, ds_.length)};
    var dau = anhMoi(m.lon, x.ten); khung.replaceChildren(dau); dau.addEventListener('load', coAnh);
    for (var n = 0; n < k.so; n++) khung.appendChild(anhMoi('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', ''));
    k.nap = function () {   /* ảnh kế chỉ tải khi khách lướt gần tới: khỏi tốn mạng cho mọi món ở đầu trang */
      k.nap = null; var cho = ds_.slice(), dat = 0, dt = [];
      (function ke() {
        if (l !== luot || dat >= Math.min(2, ds_.length)) return;
        var u = cho.shift() || dt.shift(); if (!u) return;
        var url = diem.length ? u : anh(u, 1600), t = anhMoi(url, x.ten);
        t.decode().catch(function () {}).then(function () {
          if (l !== luot) return;
          if (t.naturalWidth && t.naturalWidth / t.naturalHeight < .62 && cho.length) { dt.push(u); return ke(); }   /* ảnh ghép dọc: để cuối, hết ảnh mới dùng */
          if (t.naturalWidth) { var cu = khung.children[++dat]; t.className = cu.className; cu.replaceWith(t); } ke();
        });
      })();
    };
    tuT.textContent = x.loai === 'chuoi' && TIEU[0] || 'Tinh hoa'; tuP.textContent = NOI[x.loai] || TIEU[1] || 'nơi cổ tay';
    mon.innerHTML = '<b>' + e(ten(x)) + '</b><span>' + gia(x.gia) + '</span>';
    var li = function (t) { return '<li>' + e(t) + '</li>'; }, cr = x.loai === 'chuoi' ? charm(x) : [], dg = dong(x);   /* 27/12 anh: hiện ĐỦ các charm; máy tính liệt kê hết, điện thoại gom vào một dòng bấm mở */
    phu.classList.toggle('nhieu', cr.length + dg.length > 3); dongMo(false);
    phu.innerHTML = (cr.length > 1 ? '<li class="lb-hop"><button type="button" class="lb-mo" aria-expanded="false" aria-controls="lbCharm">' + [cr.length - cr.bi ? cr.length - cr.bi + ' charm' : '', cr.bi ? cr.bi + ' loại bi' : ''].filter(Boolean).join(', ') + ' đi kèm<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="lb-cuon" id="lbCharm"><ul>' + cr.map(li).join('') + '</ul></div></li>' : cr.map(li).join('')) + dg.map(li).join('');
    var nc = nut.querySelectorAll('nt-chu'), c = NUT[x.loai] || 'Xem món này'; nut.href = linkSp(x);
    if (nc.length) nc.forEach(function (q) { q.textContent = c; if (q.dataset.chu) q.dataset.chu = c; }); else nut.firstChild.nodeValue = c;
    muc.style.setProperty('--n', k.so + 2); buoc = -1; do_(); xem(); if (gan) k.nap();
  }

  /* ---- nấc cuộn ---- */
  function xem() {
    if (!k) return;
    var r = muc.getBoundingClientRect(), n = k.so + 1, b = Math.max(0, Math.min(n, Math.round(-r.top / Math.max(1, r.height - ghim.clientHeight) * n)));
    if (b === buoc) return; buoc = b; muc.dataset.b = b; dongMo(false);
    [].forEach.call(khung.children, function (im, i) { im.classList.toggle('ra', i > 0 && b > i); });
    var d = b > 1 && k.diem[b - 2]; chi.classList.toggle('ra', !!d); if (d) chi.innerHTML = '<b>' + e(d.ten) + '</b><small>' + e(d.phu) + '</small>';
  }
  var raf = 0, gan = false;
  addEventListener('scroll', function () { if (gan && !raf) raf = requestAnimationFrame(function () { raf = 0; xem(); }); }, {passive: true});
  /* máy bàn phím: Tab vào nút xem lúc còn ở nấc chữ thì sang nấc có thông tin */
  nut.addEventListener('focus', function () { if (buoc < 1) { var r = muc.getBoundingClientRect(); scrollTo({top: Math.round(scrollY + r.top + (r.height - ghim.clientHeight) / (k.so + 1)), behavior: 'instant'}); } });

  taiDuLieu.then(function () {
    var dau = null; LOOK.some(function (l) { return dau = ds.filter(function (y) { return String(y.ma) === l.ma && (!y.tt || y.tt === 'Còn hàng'); })[0]; });
    if (!dau && !(window.DI && DI.cur)) return;
    muc.hidden = false;
    if (window.DI) { DI.lbDat = nap; DI.lbO = function () { return O; }; }
    nap(window.DI && DI.cur || {x: dau, id: null, lon: G + dau.ma + '-1600.webp'});
    new IntersectionObserver(function (es) { gan = es[es.length - 1].isIntersecting; if (gan) { if (k.nap) k.nap(); xem(); } }, {rootMargin: '120% 0px'}).observe(muc);
    if (window.ResizeObserver) new ResizeObserver(do_).observe(ghim); else addEventListener('resize', do_);
    if (document.fonts) document.fonts.ready.then(do_);
  });
})();
