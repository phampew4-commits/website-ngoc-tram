/* cuộn cả trang với tốc độ đều, ghi thời gian từng khung, gom theo section */
window.DOGIAT = async function (tocDo) {
  tocDo = tocDo || 1400;
  const secs = [...document.querySelectorAll('main > section, main > div, section')].filter(s => s.offsetHeight > 200);
  const ten = y => { let t = '?'; for (const s of secs) { const top = s.getBoundingClientRect().top + scrollY; if (top <= y + innerHeight / 2) t = (s.id || s.className.split(' ')[0]); } return t; };
  const lt = []; let po;
  try { po = new PerformanceObserver(l => l.getEntries().forEach(e => lt.push([Math.round(e.startTime), Math.round(e.duration)]))); po.observe({ entryTypes: ['longtask'] }); } catch (e) {}
  scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 800));
  const max = document.documentElement.scrollHeight - innerHeight, kq = {};
  let t0 = performance.now(), tr = t0;
  await new Promise(xong => {
    function k(now) {
      const dt = now - tr; tr = now;
      const y = Math.min(max, (now - t0) / 1000 * tocDo);
      const n = ten(scrollY), o = kq[n] || (kq[n] = { n: 0, tong: 0, cham: 0, rat: 0, max: 0 });
      o.n++; o.tong += dt; if (dt > 25) o.cham++; if (dt > 50) o.rat++; if (dt > o.max) o.max = dt;
      scrollTo({ top: y, behavior: 'instant' });
      if (y >= max) xong(); else requestAnimationFrame(k);
    }
    requestAnimationFrame(k);
  });
  if (po) po.disconnect();
  const ra = {};
  for (const n in kq) { const o = kq[n]; ra[n] = 'fps ' + Math.round(1000 * o.n / o.tong) + ' | >25ms ' + o.cham + '/' + o.n + ' | >50ms ' + o.rat + ' | max ' + Math.round(o.max); }
  return { cao: max, khung: ra, longtask: lt.length, longtaskTong: lt.reduce((a, b) => a + b[1], 0), ltMax: Math.max(0, ...lt.map(x => x[1])) };
};
'ok'
