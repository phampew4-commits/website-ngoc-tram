/* Dải tên trầm chảy theo đường sóng, hoa sen của tiệm nằm giữa các tên (30/12, anh đưa mẫu).
   Vẽ trên một canvas: mỗi chữ đặt theo độ dài cung nên không giãn, tự nghiêng theo dốc sóng. Cuộn nhanh thì chữ chảy nhanh và sóng dâng cao; rê chuột thì sóng nhô lên quanh con trỏ.
   Chỉ chạy khi dải đang trên màn hình; giảm chuyển động thì đứng yên. Tắt JS: còn hàng chữ thường trong HTML. */
(function () {
  var dai = document.querySelector('.th-chay'); if (!dai) return;
  var cv = document.createElement('canvas'), x = cv.getContext && cv.getContext('2d'); if (!x || !window.Path2D) return;
  var TEN = [].map.call(dai.querySelectorAll('span'), function (s) { return s.textContent.trim().normalize('NFC'); });
  var GIAM = /[?&]chup=1/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* hoa sen: nét của logo (cùng hình với màn load, khung 1000×1000) */
  var SEN = new Path2D('M516 984C458 961 414 909 374 862C327 870 277 890 229 881C194 824 186 752 184 686C117 642 48 590 15 515C41 457 91 416 136 374C127 327 107 276 116 227C176 192 246 185 314 182C358 117 409 51 482 16C539 39 582 90 621 135C669 126 719 107 768 115C806 174 811 247 814 315C881 358 949 411 982 484C957 542 906 584 862 626C873 671 887 718 882 766C828 804 752 810 686 813C642 881 590 947 516 984ZM570 156C552 125 518 97 485 81C399 117 314 245 342 337C363 324 382 310 405 298C432 283 436 269 456 247C491 210 532 185 570 156ZM762 292C769 253 755 204 736 170C710 163 674 169 651 180C663 210 675 243 688 273C712 280 738 287 762 292ZM635 319C640 282 625 231 601 202C568 210 527 244 509 274C555 281 596 294 635 319ZM271 312C278 287 289 258 290 233C252 230 205 242 171 261C166 286 170 324 182 346C211 336 241 322 271 312ZM325 500a175 175 0 1 1 350 0a175 175 0 1 1 -350 0ZM843 573C873 551 904 519 918 484C876 399 759 319 663 341C675 362 691 380 702 404C718 434 729 436 752 458C770 475 787 495 802 515C815 533 827 559 843 573ZM346 500a155 155 0 1 1 310 0a155 155 0 1 1 -310 0ZM274 486C282 443 297 403 317 366C283 363 231 378 203 399C215 431 244 469 274 486ZM575 397C540 361 460 362 425 398C450 453 551 453 575 397ZM603 576C639 540 640 458 601 424C548 454 548 550 603 576ZM400 576C452 546 452 448 397 425C363 463 361 543 400 576ZM336 656C322 635 308 617 297 593C282 563 272 562 249 540C212 505 186 466 157 426C126 446 92 481 80 517C101 563 144 603 188 628C225 649 298 678 336 656ZM537 538C536 513 535 488 537 462C513 464 488 466 463 462C465 487 465 513 463 538C488 536 512 535 537 538ZM797 601C786 568 757 532 728 512C718 554 707 596 683 634C715 638 772 624 797 601ZM575 604C553 548 452 548 425 601C458 639 538 638 575 604ZM828 733C832 708 828 675 816 653C787 664 755 676 726 688C720 712 709 740 709 763C747 765 796 754 828 733ZM658 664C637 675 619 692 596 703C562 719 564 724 539 750C504 787 464 812 424 841C444 873 480 906 515 920C601 877 677 761 658 664ZM398 796C430 781 466 756 485 727C443 720 403 703 365 683C365 718 376 769 398 796ZM344 815C333 786 323 755 310 727C286 721 259 711 235 709C230 746 243 797 265 827C289 829 324 829 344 815Z');
  var W = 0, H = 0, F = 0, pr = 1, kieu = [], ds = [], tong = 1, s0 = 0, pha = 0, v = 0, dang = 0, hien = GIAM ? 1 : 0, huong = 1, cu = scrollY, truoc = 0, thay = false, chay = false, cx = -1, nho = 0;
  function mau(b) { return getComputedStyle(document.documentElement).getPropertyValue(b).trim(); }
  var MUC = mau('--muc') || '#1d3a46', VANG = mau('--vang') || '#a8823a';
  function do_() {
    W = dai.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    F = parseFloat(getComputedStyle(dai).fontSize); pr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * pr); cv.height = Math.round(H * pr);
    kieu = ['300 ' + F * .93 + 'px "Be Vietnam Pro",system-ui,sans-serif', 'italic 400 ' + F * 1.04 + 'px Lora,Georgia,serif'];
    var g = F * .46, r = F * .82; ds = []; tong = 0;
    for (var l = 0; l < (TEN.length % 2 ? 2 : 1); l++) TEN.forEach(function (t, i) {   /* số tên lẻ thì đi hai lượt để hai kiểu chữ luôn xen kẽ */
      var k = (i + l * TEN.length) % 2; x.font = kieu[k]; var c = Array.from(t), a = 0;
      c.forEach(function (_, j) { var b = x.measureText(c.slice(0, j + 1).join('')).width; if (c[j] !== ' ') ds.push({ c: c[j], k: k, s: tong + (a + b) / 2, w: b - a }); a = b; });
      tong += a + g; ds.push({ s: tong + r / 2, r: r }); tong += r + g;
    });
    ve(0);
  }
  function ve(dt) {
    pha += dt * .32; s0 += dt * huong * (F * .62 + v); if (s0 < 0) s0 += tong; s0 %= tong;
    var dai_ = F * 15.5, A = F * (.62 + Math.min(.34, dang)) * (.25 + .75 * hien), q = Math.PI * 2 / dai_, y0 = H / 2, rong = F * 2.6;
    function y(a) { var d = (a - cx) / rong; return y0 + A * Math.sin(a * q - pha) + A * .22 * Math.sin(a * q * 2.3 + pha * 1.7) - nho * F * .5 * Math.exp(-d * d); }
    x.setTransform(pr, 0, 0, pr, 0, 0); x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    /* đi dọc đường sóng từng đoạn ngắn, gặp chỗ của chữ nào thì vẽ chữ đó */
    var B = 5, a = -F * 2, ya = y(a), s = 0, i = 0, n = ds.length, lap = 0, kc = -1;
    while (i < n && ds[i].s < s0) i++;
    while (a < W + F * 2) {
      if (i >= n) { i = 0; lap++; }
      var o = ds[i], dich = o.s + lap * tong - s0, yb = y(a + B), L = Math.sqrt(B * B + (yb - ya) * (yb - ya));
      if (dich > s + L) { s += L; a += B; ya = yb; continue; }
      var u = (dich - s) / L, px = a + B * u, py = ya + (yb - ya) * u, h = (o.r || o.w) / 2 + 2, goc = Math.atan2(y(px + h) - y(px - h), 2 * h), e = Math.max(0, Math.min(1, hien * 1.7 - px / W * .7)); e = 1 - Math.pow(1 - e, 3);
      if (e > 0) {
        x.save(); x.globalAlpha = e; x.translate(px, py + (1 - e) * F * .9); x.rotate(goc);
        if (o.r) { var z = o.r / 1000; x.rotate(px / F * .16); x.scale(z, z); x.translate(-500, -500); x.fillStyle = VANG; x.fill(SEN, 'evenodd'); }
        else { if (kc !== o.k) kc = o.k; x.font = kieu[o.k]; x.fillStyle = MUC; x.fillText(o.c, 0, F * .33); }
        x.restore();
      }
      i++;
    }
  }
  function vong(now) {
    if (!thay || document.hidden) { chay = false; return; }
    var dt = Math.min(.05, (now - (truoc || now)) / 1000), d = scrollY - cu, k = dt || .016; truoc = now; cu = scrollY;
    if (d) huong = d > 0 ? 1 : -1;
    var tay = Math.min(2600, Math.abs(d) / k); v += (tay * .28 - v) * (1 - Math.exp(-k * 6)); dang += (tay / 2600 * .4 - dang) * (1 - Math.exp(-k * 4));
    nho += ((cx >= 0 && over ? 1 : 0) - nho) * (1 - Math.exp(-k * 5)); if (hien < 1) hien = Math.min(1, hien + dt / 1.6);
    ve(dt); requestAnimationFrame(vong);
  }
  var over = false;
  function bat() { if (GIAM || chay || !thay || document.hidden) return; chay = true; truoc = 0; cu = scrollY; requestAnimationFrame(vong); }
  cv.className = 'th-chay-song'; dai.appendChild(cv); dai.classList.add('co-song'); do_();
  if (document.fonts && document.fonts.load) { var het = TEN.join(' '); Promise.all([document.fonts.load('300 40px "Be Vietnam Pro"', het), document.fonts.load('italic 400 40px Lora', het)]).then(do_, do_); }
  if ('ResizeObserver' in window) new ResizeObserver(function () { if (dai.clientWidth !== W || cv.clientHeight !== H) do_(); }).observe(dai); else addEventListener('resize', do_);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { thay = e[e.length - 1].isIntersecting; bat(); }).observe(dai); else { thay = true; bat(); }
  document.addEventListener('visibilitychange', bat);
  dai.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var p = e.clientX - dai.getBoundingClientRect().left; cx = over ? cx + (p - cx) * .35 : p; over = true; });
  dai.addEventListener('pointerleave', function () { over = false; });
})();
