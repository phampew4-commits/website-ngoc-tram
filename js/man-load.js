/* MÀN LOAD chung cho cả web (27/12, anh chọn kiểu 1): nền xanh mực, hoa sen tự vẽ bằng nét vàng, màn cong kéo lên.
   Dùng cho: mở web · sang trang khác (sangTrang) · về đầu trang chủ (lenDau) — hai hàm đó nằm ở js/chung.js, gọi window.MAN.
   Nạp ở CUỐI <head> (không để trong body: sẽ chớp trắng lúc sang trang). Kiểu dáng ở css/style.css mục "MÀN LOAD".
   html[data-ml]: che = đang kín · vao = đang dâng lên · mo = đang mở ra · không có = tắt. */
(function () {
  var g = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function lay(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function cat(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  var SEN = ["M516 984C458 961 414 909 374 862C327 870 277 890 229 881C194 824 186 752 184 686C117 642 48 590 15 515C41 457 91 416 136 374C127 327 107 276 116 227C176 192 246 185 314 182C358 117 409 51 482 16C539 39 582 90 621 135C669 126 719 107 768 115C806 174 811 247 814 315C881 358 949 411 982 484C957 542 906 584 862 626C873 671 887 718 882 766C828 804 752 810 686 813C642 881 590 947 516 984Z", "M570 156C552 125 518 97 485 81C399 117 314 245 342 337C363 324 382 310 405 298C432 283 436 269 456 247C491 210 532 185 570 156Z", "M762 292C769 253 755 204 736 170C710 163 674 169 651 180C663 210 675 243 688 273C712 280 738 287 762 292Z", "M635 319C640 282 625 231 601 202C568 210 527 244 509 274C555 281 596 294 635 319Z", "M271 312C278 287 289 258 290 233C252 230 205 242 171 261C166 286 170 324 182 346C211 336 241 322 271 312Z", "M325 500a175 175 0 1 1 350 0a175 175 0 1 1 -350 0Z", "M843 573C873 551 904 519 918 484C876 399 759 319 663 341C675 362 691 380 702 404C718 434 729 436 752 458C770 475 787 495 802 515C815 533 827 559 843 573Z", "M346 500a155 155 0 1 1 310 0a155 155 0 1 1 -310 0Z", "M274 486C282 443 297 403 317 366C283 363 231 378 203 399C215 431 244 469 274 486Z", "M575 397C540 361 460 362 425 398C450 453 551 453 575 397Z", "M603 576C639 540 640 458 601 424C548 454 548 550 603 576Z", "M400 576C452 546 452 448 397 425C363 463 361 543 400 576Z", "M336 656C322 635 308 617 297 593C282 563 272 562 249 540C212 505 186 466 157 426C126 446 92 481 80 517C101 563 144 603 188 628C225 649 298 678 336 656Z", "M537 538C536 513 535 488 537 462C513 464 488 466 463 462C465 487 465 513 463 538C488 536 512 535 537 538Z", "M797 601C786 568 757 532 728 512C718 554 707 596 683 634C715 638 772 624 797 601Z", "M575 604C553 548 452 548 425 601C458 639 538 638 575 604Z", "M828 733C832 708 828 675 816 653C787 664 755 676 726 688C720 712 709 740 709 763C747 765 796 754 828 733Z", "M658 664C637 675 619 692 596 703C562 719 564 724 539 750C504 787 464 812 424 841C444 873 480 906 515 920C601 877 677 761 658 664Z", "M398 796C430 781 466 756 485 727C443 720 403 703 365 683C365 718 376 769 398 796Z", "M344 815C333 786 323 755 310 727C286 721 259 711 235 709C230 746 243 797 265 827C289 829 324 829 344 815Z"];
  var m = document.createElement('div'); m.className = 'ml'; m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<div class="ml-vien"></div><div class="ml-to"><svg class="ml-nen" viewBox="0 0 1000 1000">' + SEN.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg><div class="ml-trong">' +
    '<svg class="ml-hoa" viewBox="0 0 1000 1000"><path class="d" fill-rule="evenodd" d="' + SEN.join('') + '"/>' + SEN.map(function (d, i) { return '<path class="n" pathLength="1" style="--i:' + i + '" d="' + d + '"/>'; }).join('') + '</svg>' +
    '<b class="ml-ten"><span></span></b><i class="ml-vach"></i></div></div>';
  var tenO = m.querySelector('.ml-ten'), nen = m.querySelector('.ml-nen'), chanMo = false, henLau, henKet;
  function dat(t) { tenO.firstChild.textContent = t; tenO.classList.toggle('dai', t.length > 22); nen.style.animationDelay = -(Date.now() % 60000) + 'ms'; }   // xoay theo giờ thật: sang trang mới vẫn liền mạch
  function chan(e) { if (g.dataset.ml && (g.dataset.ml !== 'mo' || chanMo) && e.cancelable) e.preventDefault(); }
  addEventListener('wheel', chan, {passive: false, capture: true}); addEventListener('touchmove', chan, {passive: false, capture: true});
  function tat() { clearTimeout(henLau); clearTimeout(henKet); delete g.dataset.ml; g.classList.remove('ml-noi', 'ml-ra', 'ml-lau', 'roi-trang'); chanMo = false; m.remove(); }
  /* Safari iPhone lấy màu tấm màn nhuộm dải giờ / pin và dải thanh địa chỉ, màn đi rồi vẫn giữ màu cũ. Bắt nó lấy lại:
     dải dưới = ghim một dải trong suốt ở mép dưới nửa giây; dải trên = nhích trang 1px rồi trả lại. */
  function laySac() {
    if (!(window.CSS && CSS.supports('-webkit-touch-callout', 'none'))) return;
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:12px;z-index:1200'; g.appendChild(d); setTimeout(function () { d.remove(); }, 500);
    var y = scrollY, k = y > 1 ? -1 : 1; scrollTo({top: y + k, behavior: 'instant'});
    setTimeout(function () { if (Math.abs(scrollY - y - k) < 1) scrollTo({top: y, behavior: 'instant'}); }, 120);
  }
  var MAN = window.MAN = {
    get dang() { return !!g.dataset.ml; },
    mo: function (giuYen) { clearTimeout(henLau); g.classList.remove('ml-lau'); chanMo = !!giuYen; g.dataset.ml = 'mo'; clearTimeout(henKet); henKet = setTimeout(function () { tat(); laySac(); }, 740); },
    vao: function (ten, cho, roi) { tat(); g.appendChild(m); g.classList.add('ml-ra'); dat(ten); void m.offsetWidth; g.dataset.ml = 'vao'; setTimeout(roi, cho); },
    di: function (ten, href) {   // sang trang khác
      g.classList.add('roi-trang');
      MAN.vao(ten, 760, function () { cat('mlNoi', JSON.stringify({ten: ten, t: Date.now()})); location.href = href; henKet = setTimeout(function () { cat('mlNoi'); MAN.mo(); }, 6000); });   // lỡ trang không chuyển thì mở màn lại
      g.classList.add('roi-trang');
    }
  };
  addEventListener('pageshow', function (e) { if (e.persisted) tat(); });   // bấm "quay lại"

  /* ---------- lúc mở trang ---------- */
  var noi = null; try { noi = JSON.parse(lay('mlNoi') || 'null'); } catch (e) {} cat('mlNoi');
  if (g.classList.contains('tu-the')) return;   // bấm từ ảnh món: đã có hiệu ứng ảnh bay sang trang món (#328), không che
  if (noi && Date.now() - noi.t > 8000) noi = null;
  var san = !!noi || !!lay('mlDa'), bd = performance.now(), xong = document.readyState !== 'loading'; cat('mlDa', '1');   // cả phiên chỉ vẽ sen một lần lúc mở; các lần sau sen có sẵn cho nhanh
  g.appendChild(m); dat(noi ? noi.ten : 'Ngọc Trầm'); if (san) g.classList.add('ml-noi'); g.dataset.ml = 'che';
  henLau = setTimeout(function () { g.classList.add('ml-lau'); }, 1500);
  function chu() { g.classList.add('ml-chu'); }   // chờ phông Lora rồi tên mới trồi lên, không nhảy phông
  setTimeout(chu, 600); try { document.fonts.load('400 40px Lora', 'Ngọc').then(chu, chu); } catch (e) { chu(); }
  document.addEventListener('DOMContentLoaded', function () { xong = true; });
  (function cho() {
    var t = performance.now() - bd, tc = g.classList.contains('tc-cho'), du = xong && (!tc || g.classList.contains('tc-du'));   // trang chủ: chờ thêm ảnh + video món đầu (js/trang-chu.js bật tc-du)
    if (t < (san ? 240 : 1200) || (!du && t < (tc ? 4000 : 2500))) { requestAnimationFrame(cho); return; }
    g.classList.remove('tc-cho', 'tc-du'); MAN.mo();
  })();
})();
