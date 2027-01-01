/* Trang Trầm hương — mô hình 3D sản phẩm theo ảnh thật (three.js). CSS: css/tram-3d.css
   30/12: 7 mô hình dựng mới bằng Blender (thu-tram-moi/dung-3d/dung.py), ánh sáng + bóng đổ tính sẵn vào từng đỉnh → đẹp mà không cần đổ bóng lúc chạy.
   Tệp: mo-hinh/tram/<mã>.bin (lưới nén, tự giải bằng DecompressionStream) + <mã>-bong.webp (bóng dưới đất) + ảnh hoạ tiết .webp.
   - TIẾT KIỆM: một WebGLRenderer + một canvas dùng chung, canvas dời vào khung đang nằm trong màn hình nhiều nhất; mô hình tải lười rồi giữ lại;
     chỉ vẽ khi khung trong màn hình và tab đang hiện; lâu không ai chạm thì dừng hẳn. Rời khung thì để lại ảnh chụp khung cuối.
   - Không WebGL / tải lỗi / máy cũ → ảnh tĩnh có sẵn món (tinh-<mã>-<khổ>.webp). Giảm chuyển động → vẽ khung tĩnh, không khói bay, không tự xoay.
   - Đơn vị 1 = 1 cm. */
(function () {
  'use strict';
  var IDS = ['co-tam', 'khong-tam', 'nu-tram', 'tram-thien', 'nhang-vong', 'ram-tram', 'lu-xong'];
  var DS = [];
  IDS.forEach(function (id) {
    var s = document.getElementById(id), f = s && s.querySelector('.th-gt-anh');
    if (f) DS.push({ id: id, sec: s, fig: f, toi: s.classList.contains('toi'), tl: 0 });
  });
  var CT = window.CANH_TRA;
  function anhTinh(o) { var p = o.fig.querySelector('.th-canh'); if (!p || p._tinh) return; p._tinh = 1; [p.querySelector('source'), p.querySelector('img')].forEach(function (x, i) { x[i ? 'src' : 'srcset'] = x.getAttribute(i ? 'src' : 'srcset').replace('/nen-', '/tinh-'); }); }
  if (!DS.length || !CT) return;
  if (!('IntersectionObserver' in window) || !('DecompressionStream' in window)) { DS.forEach(anhTinh); return; }
  try { var thu = document.createElement('canvas'), gl = thu.getContext('webgl2') || thu.getContext('webgl'); if (!gl) { DS.forEach(anhTinh); return; } var mat = gl.getExtension('WEBGL_lose_context'); if (mat) mat.loseContext(); } catch (er) { DS.forEach(anhTinh); return; }   // thử xong trả ngữ cảnh ngay
  var GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CHUP = /[?&]chup=1/.test(location.search);
  var DT = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;

  /* chỉ tải three khi khung đầu tiên sắp cuộn tới */
  var daTai = false;
  function taiThree() {
    if (daTai) return;
    daTai = true; ioTai.disconnect();
    import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js').then(batDau).catch(function (er) { console.warn('tram-3d: không tải được three', er); });
  }
  var ioTai = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) taiThree(); }, { rootMargin: CHUP ? '100000px 0px' : '60% 0px' });
  DS.forEach(function (o) { ioTai.observe(o.fig); });
  /* 21/12: tải three sớm lúc máy rảnh sau khi trang mở xong (không chờ cuộn tới), để kịp dựng sẵn mô hình trước khi khách cuộn xuống */
  function taiSom() { setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(taiThree, { timeout: 2000 }); }, 100); }   /* sớm ngay sau khi trang nạp xong: việc khởi tạo (~70ms) rơi vào lúc trang còn đang hiện dần, không chen vào lúc hình đầu trang đã chạy */
  if (document.readyState === 'complete') taiSom(); else addEventListener('load', taiSom);

  function batDau(THREE) {
    var PI = Math.PI, V3 = THREE.Vector3;
    var R;
    try {
      R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: DT ? 'low-power' : 'default' });
    } catch (er) { console.warn('tram-3d: không tạo được WebGL', er); DS.forEach(anhTinh); return; }
    R.setPixelRatio(Math.min(devicePixelRatio || 1, DT ? 1.75 : 2));
    R.outputColorSpace = THREE.SRGBColorSpace;
    /* giữ đúng màu vỏ hộp: chỉ nén vùng quá sáng (Khronos Neutral), không ngả màu như ACES */
    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^}]*}/, 'vec3 CustomToneMapping( vec3 c ) { c *= toneMappingExposure; float x = min( c.r, min( c.g, c.b ) ); float o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max( c.r, max( c.g, c.b ) ); if ( p < .76 ) return c; float n = 1. - .0576 / ( p + .24 - .76 ); c *= n / p; float g = 1. - 1. / ( .15 * ( p - n ) + 1. ); return mix( c, vec3( n ), g ); }');
    R.toneMapping = THREE.CustomToneMapping; R.toneMappingExposure = 1.06;
    R.setClearColor(0x000000, 0);
    var cv = R.domElement; cv.className = 'tram-3d-cv';
    cv.setAttribute('role', 'img');
    var goi = document.createElement('span'); goi.className = 'tram-3d-goi'; goi.setAttribute('aria-hidden', 'true');
    goi.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/></svg>Kéo để xoay';

    /* ---------- phòng chụp: hộp đèn ấm → kim loại, men sứ bóng thật ---------- */
    var envTex = (function () {
      var env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x9a8c7a, side: THREE.BackSide })));
      function den(w, h, mau, x, y, z) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(2.1), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); }
      den(14, 7, 0xfff0d8, -7, 11, 6); den(8, 11, 0xfff8ee, 12, 3, 5); den(20, 3, 0xffd9a8, 0, -9, -10); den(7, 7, 0xd8e6f0, -12, -1, -5);
      den(10, 10, 0xfff3e0, 0, 15, -2); den(9, 5, 0xffffff, 3, 6, 14); den(26, 14, 0xb8a080, 0, -15, 4); den(4, 16, 0xffffff, -13, 4, 3); den(3, 14, 0xfff6e6, 9, 5, 10);
      var pm = new THREE.PMREMGenerator(R), t = pm.fromScene(env, .04).texture; pm.dispose(); return t;
    })();

    /* số ngẫu nhiên cố định */
    function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
    var R0 = rnd(20261128);
    /* ---------- vật liệu: màu nền × ánh sáng tính sẵn (thuộc tính 'anh') + phản chiếu thật từ phòng chụp ---------- */
    var DUONG = 'mo-hinh/tram/', PB = '?v=6', khoAnh = {}, napAnh = new THREE.TextureLoader();
    function tep(t, mau, lap) {
      var k = t + (mau ? 1 : 0); if (khoAnh[k]) return khoAnh[k];
      return (khoAnh[k] = new Promise(function (ok) { napAnh.load(DUONG + t + '.webp' + PB, function (x) { x.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (lap) x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; ok(x); }, undefined, function () { delete khoAnh[k]; ok(null); }); }));
    }
    function lapLai(t, x, y) { if (!t) return t; var u = t.clone(); u.repeat.set(x, y === undefined ? x : y); u.needsUpdate = true; return u; }
    var uDen = { value: new V3() };
    /* c: màu · r: nhám · m: kim loại · a: ảnh màu · hat: hạt bột (độ mạnh) · go: vân gỗ · nm/mr: bản đồ nổi, bản đồ kim loại-nhám · p: lớp bóng phủ · e: phản chiếu */
    var VL = {
      'tram': { c: 0xcbb083, r: .95, hat: 1, e: .5 }, 'tram-nau': { c: 0xb28d5b, r: .95, hat: 1, e: .5 }, 'tram-hong': { c: 0xc59d76, r: .95, hat: 1, e: .5 },
      'tam-do': { c: 0xb8202c, r: .6 }, 'dong': { c: 0xf0cd84, r: .2, m: 1, e: 1.25 }, 'dong-xuoc': { c: 0xdcb878, r: .32, m: 1, e: 1.1, hat: .5, xuoc: 1 }, 'dong-co': { c: 0xd2ad6c, r: .34, m: 1, e: 1.1, hat: .2 },
      'vanh-lu': { c: 0xf2cf8e, r: .36, m: 1, e: 1.2, a: 'vanh-mau', nm: 'vanh-nm', nk: 1.1, lap: 1 }, 'nap-lu': { c: 0xffffff, r: 1, m: 1, e: 1.15, a: 'nap-mau', nm: 'nap-nm', nk: 1, mr: 'nap-mr' },
      'den-xi': { c: 0x101011, r: .5 }, 'chi-vang': { c: 0xf2cf78, r: .3, m: 1, e: 1.2 }, 'vang-nap': { c: 0xeec066, r: .28, m: 1, e: 1.25 },
      'go': { c: 0xffffff, r: .42, go: 1, p: .25 }, 'go-bong': { c: 0xb09a94, r: .34, go: 1, p: .4 }, 'lo-go': { c: 0x120907, r: .9, e: .2 }, 'lo-toi': { c: 0x0d0706, r: .9, e: .1 }, 'ni': { c: 0x1b1b1e, r: 1, hat: 1.2, e: .1 }, 'cat-den': { c: 0x26262a, r: 1, hat: 1.3, e: .15 },
      'giay-xanh': { c: 0x147a35, r: .5, hat: .16 }, 'giay-xanh2': { c: 0x1f8f36, r: .5, hat: .16 }, 'giay-do': { c: 0xb3161b, r: .5, hat: .16 }, 'giay-trang': { c: 0xf5f1e7, r: .8 }, 'giay-com': { c: 0xcbe78f, r: .5 }, 'soc-xanh': { c: 0x1d7a55, r: .3 },
      'hop-dai': { c: 0xffffff, r: .46, a: 'hop-dai' }, 'hop-dai-canh': { c: 0xffffff, r: .46, a: 'hop-dai-canh' }, 'hop-do': { c: 0xffffff, r: .42, a: 'hop-do' }, 'hop-vong': { c: 0xffffff, r: .42, a: 'hop-vong' }, 'nhan-hu': { c: 0xffffff, r: .45, a: 'nhan-hu', tl: 1 }, 'ong-giay': { c: 0xffffff, r: .5, a: 'ong-giay', tl: 1 },
      'su': { c: 0xf6f3ec, r: .12, p: .6, e: 1 }, 'men-ngoc': { c: 0xa2b4a2, r: .12, p: .8, e: 1.05 }, 'dat': { c: 0x8a5b51, r: .62, hat: .45, e: .7 }, 'inox': { c: 0xd2d5d7, r: .2, m: 1, e: 1.2 }, 'dam': { c: 0x9a7145, r: .8, hat: 1.5, e: .5 }, 'loi-hu': { c: 0x3a2413, r: 1, e: .1 }, 'tro': { c: 0x9a948c, r: 1, hat: 1, e: .2 }
    };
    var khoVL = {}, THAN = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, .95, .22) }), LONG = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, .5, .17) });
    var NHUA = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .13, roughness: .03, clearcoat: 1, envMapIntensity: 1.7, side: THREE.DoubleSide, depthWrite: false });
    function vatLieu(t) {
      if (t === 'than') return Promise.resolve(THAN); if (t === 'long-lo') return Promise.resolve(LONG); if (t === 'nhua') return Promise.resolve(NHUA);
      if (khoVL[t]) return khoVL[t]; var q = VL[t] || { c: 0xff00ff, r: 1 };
      return (khoVL[t] = Promise.all([q.a ? tep(q.a, true, true) : q.go ? tep('go', true, true) : null, q.hat ? tep('hat', false, true) : null, q.nm ? tep(q.nm, false, true) : null, q.mr ? tep(q.mr, false) : null]).then(function (x) {
        var o = { color: q.c, roughness: q.r, metalness: q.m || 0, envMapIntensity: q.e === undefined ? .75 : q.e };
        if (x[0]) o.map = q.go ? lapLai(x[0], 1 / 13) : x[0];
        if (x[1]) { o.bumpMap = q.xuoc ? lapLai(x[1], .012, .9) : lapLai(x[1], .42); o.bumpScale = 1.6 * q.hat; }
        if (x[2]) { o.normalMap = x[2]; o.normalScale = new THREE.Vector2(q.nk, q.nk); }
        if (x[3]) { o.roughnessMap = o.metalnessMap = x[3]; }
        if (q.p) { o.clearcoat = q.p; o.clearcoatRoughness = .08; }
        var m = new THREE[q.p ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](o), hk = q.hat ? (q.m ? .25 : .95) * Math.min(1.2, q.hat) : 0;
        if (q.tl) m.userData.tl = 1;
        m.onBeforeCompile = function (s) {
          s.uniforms.uDen = uDen; s.uniforms.uHat = { value: hk };
          s.vertexShader = 'attribute vec4 anh; varying vec3 vAnh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAnh = anh.rgb * anh.rgb * 2.0;');
          s.fragmentShader = 'varying vec3 vAnh; uniform vec3 uDen; uniform float uHat;\n' + s.fragmentShader
            .replace('#include <map_fragment>', '#include <map_fragment>\n #ifdef USE_BUMPMAP\n diffuseColor.rgb *= max( .15, 1.0 + ( texture2D( bumpMap, vBumpMapUv ).r - .59 ) * uHat * 1.7 );\n #endif')
            .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n float nk = dot( normal, uDen ) - dot( normalize( vNormal ), uDen );\n float oc = clamp( dot( vAnh, vec3( .333 ) ) * 1.35, 0.0, 1.0 );\n reflectedLight.indirectDiffuse = material.diffuseColor * vAnh * max( .2, 1.0 + nk * .9 );\n reflectedLight.directDiffuse = vec3( 0.0 );\n reflectedLight.directSpecular *= oc * oc;\n reflectedLight.indirectSpecular *= mix( .06, 1.0, oc );\n #ifdef USE_CLEARCOAT\n clearcoatSpecularIndirect *= mix( .1, 1.0, oc );\n clearcoatSpecularDirect *= oc;\n #endif');
        };
        m.customProgramCacheKey = function () { return 'tram' + (q.p ? 1 : 0); };
        return m;
      }));
    }
    /* ---------- đọc tệp mô hình ---------- */
    var khoDL = {};
    function taiDL(id) {
      if (khoDL[id]) return khoDL[id];
      return (khoDL[id] = fetch(DUONG + id + '.bin' + PB).then(function (r) { if (!r.ok) throw new Error('mô hình ' + id + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }).then(function (b) {
        var n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
        function lay(T, k) { var a = new T(b, o, k); o += (a.byteLength + 3) & ~3; return a; }
        h.manh.forEach(function (m) {
          var v = m.v, P = lay(Uint16Array, v * 3), U = lay(Uint16Array, v * 2), N = lay(Int8Array, v * 3), L = lay(Uint8Array, v * 3), I = lay(m.b ? Uint32Array : Uint16Array, m.f * 3), g = new THREE.BufferGeometry();
          var p = new Float32Array(v * 3), u = new Float32Array(v * 2), nn = new Int8Array(v * 4), l = new Uint8Array(v * 4), c = h.nhom[m.n] || [0, 0, 0];
          for (var i = 0; i < v; i++) {
            for (var k = 0; k < 3; k++) { p[i * 3 + k] = m.lo[k] + P[k * v + i] / 65535 * m.kt[k] - c[k]; nn[i * 4 + k] = N[k * v + i]; l[i * 4 + k] = L[k * v + i]; }
            u[i * 2] = m.u0[0] + U[i] / 65535 * m.ku[0]; u[i * 2 + 1] = m.u0[1] + U[v + i] / 65535 * m.ku[1];
          }
          if ((VL[m.m] || {}).tl) for (i = 0; i < v; i++) u[i * 2 + 1] = (u[i * 2 + 1] - m.u0[1]) / m.ku[1];   /* nhãn cuộn quanh hũ, ống: chiều đứng về 0..1 */
          g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
          var nb = new THREE.InterleavedBuffer(nn, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('anh', new THREE.BufferAttribute(l, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); m.geo = g;
        });
        return Promise.all(h.manh.map(function (m) { return vatLieu(m.m).then(function (x) { m.vl = x; }); }).concat([tep(id + '-bong', false).then(function (t) { h.bong = t; })])).then(function () { return h; });
      }).catch(function (er) { delete khoDL[id]; throw er; }));
    }
    /* dựng nhóm: N[tên] = { g: nhóm xoay/đẩy được quanh tâm của nó, c: vị trí tâm } */
    function dungNhom(h) {
      var g = new THREE.Group(), N = {};
      function lay(n) { if (!N[n]) { var c = h.nhom[n] || [0, 0, 0], o = new THREE.Group(); o.position.fromArray(c); g.add(o); N[n] = { g: o, c: new V3().fromArray(c) }; } return N[n]; }
      h.manh.forEach(function (m) { var x = new THREE.Mesh(m.geo, m.vl); if (m.m === 'nhua') x.renderOrder = 3; lay(m.n).g.add(x); lay(m.n)[m.m] = x; });
      var khoi = h.khoi.map(function (k) { var n = lay(k.nhom), o = new THREE.Object3D(); o.position.set(k.p[0] - n.c.x, k.p[1] - n.c.y, k.p[2] - n.c.z); n.g.add(o); return { o: o, cao: k.cao, rong: k.rong, a: k.a }; });
      return { g: g, N: N, khoi: khoi, h: h };
    }
    function dich(n, x, y, z) { n.g.position.set(n.c.x + x, n.c.y + y, n.c.z + z); }

/* ---------- khói: dải mảnh uốn lượn (shader), luôn quay mặt về máy ảnh quanh trục đứng ---------- */
    var KHOI_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    var KHOI_F = [
      'uniform float t; uniform float a; uniform float s; uniform vec3 mau; varying vec2 vUv;',
      'void main(){',
      '  float y = vUv.y;',
      '  float amp = 0.025 + 0.36 * y * y;',
      '  float x = 0.5 + amp * (0.55 * sin(y * 6.5 - t * 0.85 + s) + 0.3 * sin(y * 14.0 - t * 1.6 + s * 1.7) + 0.15 * sin(y * 27.0 - t * 2.5 + s * 0.6));',
      '  float w = 0.006 + 0.012 * y + 0.06 * y * y;',
      '  float aa = fwidth(vUv.x) * 1.2;',
      '  float d = abs(vUv.x - x);',
      '  float al = 1.0 - smoothstep(w * 0.25, w + aa, d);',
      '  al *= min(1.0, (w + aa) / (aa * 2.0 + 1e-5));',
      '  al *= smoothstep(0.0, 0.05, y) * (1.0 - smoothstep(0.3, 1.0, y));',
      '  al *= 0.7 + 0.3 * sin(y * 19.0 - t * 2.0 + s * 3.0);',
      '  gl_FragColor = vec4(mau, al * a);',
      '  #include <colorspace_fragment>',
      '}'].join('\n');
    function taoKhoi(c, toi, cao, rong, a) {
      var ms = [];
      [[0, 1], [2.7, .55]].forEach(function (k, i) {
        var m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, a: { value: (a || 1) * (toi ? .5 : .62) * k[1] }, s: { value: k[0] + R0() * 6 }, mau: { value: new THREE.Color(toi ? 0xe9e2d4 : 0x8a7f74) } },
          vertexShader: KHOI_V, fragmentShader: KHOI_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, extensions: { derivatives: true } });
        var g = new THREE.PlaneGeometry(rong, cao, 1, 1); g.translate(0, cao / 2, 0);
        var me = new THREE.Mesh(g, m); me.renderOrder = 5 + i; me.frustumCulled = false; c.scene.add(me); ms.push(me);
      });
      return ms;
    }

    /* ---------- 30/12: MÔ HÌNH TỰ BÀY RA ----------
       Mỗi dung…() trả thêm lap(p): p = 0 lúc chưa bày, p = 1 đúng như cũ. nhin: các chỗ để máy ảnh ghé sát khi khách chạm một dòng đặc điểm
       (khớp theo chữ của dòng đặc điểm; chữ đổi mà không khớp thì dòng đó thành dòng chữ thường). */
    function doan(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
    function ra(x) { return 1 - Math.pow(1 - x, 3); }                    // vào nhanh, đậu êm
    function vr(x) { return x * x * (3 - 2 * x); }
    function roi(x) {                                                     // rơi xuống rồi nảy nhẹ một lần: 1 → 0
      if (x < .72) { var u = x / .72; return 1 - u * u; }
      var w = (x - .72) / .28; return .06 * 4 * w * (1 - w);
    }
    function nay(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.2 * x) * Math.cos(x * 11) * (1 - x); }   // lò xo

    /* ================= CÁCH TỪNG MÓN TỰ BÀY RA (p: 0 → 1) + CHỖ GHÉ SÁT ================= */
    var QD = function (x, y, z) { return new THREE.Quaternion().setFromEuler(new THREE.Euler(x || 0, y || 0, z || 0, 'YXZ')); };
    var CACH = {
      'co-tam': function (m) {   // hộp đặt xuống, bó nhang ngả tựa vào hộp, ba que cắm vào đế
        var N = m.N;
        return { cao: .17, goc0: 0, lap: function (p) {
          var h = doan(p, 0, .3); dich(N.hop, 0, roi(h) * 26, 0); N.hop.g.visible = h > 0;
          var b = doan(p, .16, .62); N.bo.g.visible = b > 0; N.bo.g.rotation.set(0, 0, -.62 * (1 - nay(b))); dich(N.bo, 7 * (1 - ra(b)), 0, 0);
          var d = doan(p, .24, .5); N.de.g.visible = d > 0; dich(N.de, 0, roi(d) * 8, 0);
          [0, 1, 2].forEach(function (i) { var x = doan(p, .46 + i * .13, .72 + i * .13), n = N['que' + i]; n.g.visible = x > 0; dich(n, 0, roi(x) * 24, 0); });
        }, nhin: [[/lõi|tăm tre/i, { p: [-.4, 9.2, 4.2], goc: -.12, gan: .36, el: .1 }], [/đế|lư/i, { p: [-.4, 1.9, 4.2], goc: .15, gan: .3, el: .5 }]] };
      },
      'khong-tam': function (m) {   // nắp nhấc khỏi khay rồi gác sang bên, que rơi vào lòng khay, nắp ống bật ra
        var N = m.N, dong = new THREE.Quaternion().fromArray(m.h.nghieng).invert(), yen = new THREE.Quaternion(), dau = new THREE.Object3D(); dau.position.set(0, 19.5, 0); N.ong.g.add(dau);
        return { cao: .56, goc0: 0, lap: function (p) {
          var n = vr(doan(p, .06, .56)); N.nap.g.quaternion.slerpQuaternions(dong, yen, n); N.nap.g.position.set(.6 + (N.nap.c.x - .6) * n, 2.24 + (N.nap.c.y - 2.24) * n + Math.sin(n * PI) * 6.5, 2.6 + (N.nap.c.z - 2.6) * n);
          var q = doan(p, .5, .82); N.que.g.visible = q > 0; dich(N.que, 0, roi(q) * 12, 0);
          var c = vr(doan(p, .3, .88)), k = N.nut; dich(k, (N.ong.c.x - k.c.x) * (1 - c), 17.2 * (1 - c) + Math.sin(c * PI) * 7, (N.ong.c.z - k.c.z) * (1 - c)); k.g.rotation.z = Math.sin(c * PI) * .9;
        }, nhin: [[/không lõi|lõi tre/i, { o: dau, goc: -.2, gan: .26, el: .55 }], [/máng|đế/i, { p: [.6, 1, 2.6], goc: -.4, gan: .5, el: .7 }]] };
      },
      'nu-tram': function (m) {   // nắp hộp đỏ mở ra, hộp vẽ trượt tới, đĩa trượt vào, một nụ đáp xuống đĩa
        var N = m.N, truc = new V3(Math.cos(.16), 0, -Math.sin(.16)), goc = -m.h.goc_nap;
        return { cao: .62, goc0: 0, lap: function (p) {
          N.nap.g.quaternion.setFromAxisAngle(truc, goc * (1 - nay(doan(p, .1, .62))));
          var k = ra(doan(p, .02, .46)); dich(N.kin, -14 * (1 - k), 0, 7 * (1 - k));
          var d = ra(doan(p, .22, .58)); dich(N.dia, 13 * (1 - d), 0, 5 * (1 - d));
          var x = doan(p, .55, .86); N.nu1.g.visible = x > 0; dich(N.nu1, 0, roi(x) * 15, 0);
          var l = doan(p, .5, .84); N.nu2.g.visible = l > 0; dich(N.nu2, 0, roi(l) * 11, 0);
        }, nhin: [[/búp sen|dáng/i, { p: [3.6, .8, 8.9], goc: .1, gan: .32, el: .62 }], [/đĩa/i, { p: [6.6, 1.9, 5.2], goc: -.3, gan: .36, el: .42 }]] };
      },
      'tram-thien': function (m) {   // sợi trầm tự uốn thành dáng người ngồi, một nét liền
        var N = m.N, so = N.soi.tram, nI = so.geometry.index.count, D = m.h.duong, K = D.length - 1;
        return { cao: 1.14, goc0: 0, thap: true, lap: function (p) {
          var x = vr(doan(p, .14, .95)); so.geometry.setDrawRange(0, x >= 1 ? nI : Math.floor(nI * x / 3) * 3); so.visible = x > 0;
          var t = x * K, i = Math.min(K - 1, Math.floor(t)), f = t - i, a = D[i], b = D[i + 1]; N.than.g.position.set(a[0] + (b[0] - a[0]) * f, a[1], a[2] + (b[2] - a[2]) * f); N.than.g.visible = x > 0;
        }, nhin: [[/ngồi thiền|dáng/i, { p: [0, 3.5, 0], goc: 0, gan: .5, el: 1.3 }]] };
      },
      'nhang-vong': function (m) {   // vòng nhang phẳng buông xuống thành tháp, hộp trượt tới sau lưng
        var N = m.N, top = N.cuon.c.y, c = N.dau.g.children[0].geometry; c.computeBoundingSphere(); var e = c.boundingSphere.center.clone();
        N.dau.g.children.concat(m.khoi[0].o).forEach(function (o) { o.position.y -= e.y; });   /* đầu cháy: giữ nguyên cỡ, chỉ đi theo độ xoè */
        return { cao: .2, goc0: 0, lap: function (p) {
          var h = ra(doan(p, 0, .42)); dich(N.hop, 16 * (1 - h), 0, -4 * (1 - h)); N.hop.g.rotation.y = -.9 * (1 - h);
          var x = .035 + .965 * nay(doan(p, .16, .95)); N.cuon.g.scale.y = x; N.dau.g.position.y = top + e.y * x;
        }, nhin: [[/móc|đế|xoắn/i, { p: [0, top - 1, 0], goc: .3, gan: .34, el: .24 }], [/cháy|giờ/i, { p: [e.x * .85, top + e.y + .5, e.z * .85], goc: -1.2, gan: .34, el: .3 }]] };
      },
      'ram-tram': function (m) {   // nắp lò ngả ra bên, hũ trượt tới, đĩa đặt xuống, từng miếng dăm rơi vào đĩa
        var N = m.N, r = rnd(5), D = []; for (var i = 0; i < 14; i++) D.push([r() - .5, r(), r() - .5]);
        return { cao: .5, goc0: 0, thap: true, lap: function (p) {
          var h = ra(doan(p, 0, .4)); dich(N.hu, 14 * (1 - h), 0, -5 * (1 - h));
          var n = doan(p, .05, .5); dich(N.naplo, 5 * (1 - ra(n)), 0, 4 * (1 - ra(n))); N.naplo.g.rotation.x = .5 * (1 - nay(n));
          var d = doan(p, .12, .42); dich(N.dia, 0, roi(d) * 9, 0); N.dia.g.visible = d > 0;
          D.forEach(function (d, i) { var a = .4 + i / 14 * .34, x = doan(p, a, a + .24), k = roi(x), n = N['dam' + i]; n.g.visible = x > 0; dich(n, k * d[0] * 3, k * 9, k * d[2] * 2); n.g.rotation.set(k * 5 * (d[1] + .3), k * 3, k * 4 * d[1]); });
        }, nhin: [[/vụn|miếng/i, { p: [-1.7, 5.6, .6], goc: -.1, gan: .3, el: .85 }], [/lò/i, { p: [-1.7, 3.4, .6], goc: .1, gan: .55, el: .26 }]] };
      },
      'lu-xong': function (m) {   // nụ trầm đặt vào lòng lư, nắp hoa sen vừa xoay vừa hạ xuống khít miệng lư, khói luồn qua cánh hoa
        var N = m.N;
        return { cao: .56, goc0: 0, lap: function (p) {
          var u = doan(p, .06, .36); N.nu.g.visible = u > 0; dich(N.nu, 0, roi(u) * 13, 0);
          var x = vr(doan(p, .3, .92)); dich(N.nap, 1.6 * (1 - x), 8.6 * (1 - x), -1.2 * (1 - x)); N.nap.g.rotation.set(-.3 * (1 - x), -2.2 * (1 - x), -.16 * (1 - x));
        }, nhin: [[/nụ|nhang/i, { p: [0, 6.3, .6], goc: .2, gan: .5, el: .95 }], [/đồng|đất|sứ|thuỷ tinh|chất liệu/i, { p: [0, 3.8, 3], goc: -.2, gan: .5, el: .28 }]] };
      }
    };
    var TEN = { 'co-tam': 'Trầm có tăm: bó que nhang chân tăm đỏ tựa vào hộp giấy xanh, ba que cắm trên đế đồng', 'khong-tam': 'Trầm không tăm: que trầm mảnh nằm trong khay gỗ lót nỉ, nắp chạm sen và ống giấy đựng que',
      'nu-tram': 'Nụ trầm búp sen xếp trong hộp đỏ, một nụ đang cháy trên đĩa sứ', 'tram-thien': 'Trầm thiền hình người ngồi thiền nằm trong lư men ngọc',
      'nhang-vong': 'Nhang vòng treo xoè thành tháp trên giá dây vàng', 'ram-tram': 'Dăm trầm trong đĩa inox trên lò xông đất nung, cạnh hũ nắp vàng', 'lu-xong': 'Lư đồng nắp hoa sen men xanh đỏ, khói luồn qua cánh hoa' };

    /* ---------- 30/12 cảnh bàn trà trải kín phía sau (dựng ở dung-3d/canh.py, cùng chỗ đặt mắt): ảnh chiếu lên mặt bàn + tường thật,
       nên máy ảnh ghé sát thì mặt bàn, tường lùi xa đúng phối cảnh. [ty, D, cao, mép bàn sau] ---------- */
    var BC = { 'co-tam': [15.602, 97.533, 0.17, -40], 'khong-tam': [10.016, 92.378, 0.56, -44], 'nu-tram': [5.958, 94.606, 0.62, -46], 'tram-thien': [4.982, 31.833, 1.14, -60], 'nhang-vong': [7.055, 67.738, 0.2, -34], 'ram-tram': [5.298, 62.551, 0.5, -40], 'lu-xong': [4.781, 43.703, 0.56, -26] }, F0 = Math.tan(13 * PI / 180);
    function chieu4(cam, q, near, far) { cam.near = near; cam.far = far; cam.projectionMatrix.makePerspective(q.l * F0 * near, q.r * F0 * near, q.t * F0 * near, q.b * F0 * near, near, far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    function datMat(cam, b) { cam.position.set(0, b[0] + Math.sin(b[2]) * b[1], Math.cos(b[2]) * b[1]); cam.lookAt(0, b[0], 0); cam.updateMatrixWorld(); }
    function taoNen(c, id) {
      var b = BC[id], k = c.mat0 = new THREE.PerspectiveCamera(); datMat(k, b);
      var L = 420, z0 = k.position.z - 4, zb = b[3], g = new THREE.BufferGeometry(), y = -.06;   /* tường đặt ngay mép bàn: ấm chén cao quá mép không bị gãy khi máy ảnh ghé sát */
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-L, y, z0, L, y, z0, L, y, zb, -L, y, zb, -L, -260, zb, L, -260, zb, L, 420, zb, -L, 420, zb]), 3)); g.setIndex([4, 5, 6, 4, 6, 7, 0, 1, 2, 0, 2, 3]);
      var m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, vp: { value: new THREE.Matrix4() } }, depthWrite: false, depthTest: false, toneMapped: false,
        vertexShader: 'uniform mat4 vp; varying vec4 q; void main(){ q = vp * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D t; varying vec4 q; void main(){ gl_FragColor = vec4(texture2D(t, clamp(q.xy / q.w * .5 + .5, .001, .999)).rgb, 1.0);\n#include <colorspace_fragment>\n }' });
      var x = new THREE.Mesh(g, m); x.renderOrder = -5; x.frustumCulled = false; x.visible = false; c.scene.add(x); return x;
    }
    /* ảnh nền đúng khổ đang xem (ngang / dọc), lấy đúng đường dẫn trong thẻ <picture> để không tải hai lần */
    var khoNen = {};
    function layNen(o) {
      var h = CT.hep.matches, p = o.fig.querySelector('.th-canh'), u = h ? p.querySelector('source').getAttribute('srcset') : p.querySelector('img').getAttribute('src');
      return khoNen[u] || (khoNen[u] = new Promise(function (ok, loi) { napAnh.load(u, function (x) { x.colorSpace = THREE.SRGBColorSpace; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; (x.image.decode ? x.image.decode() : Promise.resolve()).catch(function () {}).then(function () { R.initTexture(x); ok({ t: x, h: h }); }); }, undefined, function (er) { delete khoNen[u]; loi(er); }); }));
    }
    function ganNen(o) { return layNen(o).then(function (n) { var c = CANH[o.id]; if (!c || n.h !== CT.hep.matches) return; var q = CT.kho(o.fig._loai), m = c.bc.material.uniforms; chieu4(c.mat0, { l: q[0], r: q[1], b: q[2], t: q[3] }, 1, 1200); m.vp.value.multiplyMatrices(c.mat0.projectionMatrix, c.mat0.matrixWorldInverse); m.t.value = n.t; c.bc.visible = true; c.nenKho = n.h; }); }

    /* ---------- dựng cảnh (lười, có cache) ---------- */
    var CANH = {}, TRUC_Y = new V3(0, 1, 0);
    function layCanh(o) {
      if (CANH[o.id]) return CANH[o.id];
      var c = { id: o.id, toi: o.toi, loai: o.fig._loai, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(26, .8, .5, 400) };
      c.scene.environment = envTex;
      var m = dungNhom(o.dl), k0 = CACH[o.id](m); m.cao = k0.cao; m.goc0 = k0.goc0; m.lap = k0.lap; m.nhin = k0.nhin; m.thap = k0.thap; c.mx = k0.mx;
      c.xoay = new THREE.Group(); c.xoay.add(m.g); c.scene.add(c.xoay);
      c.goc = c.goc0 = m.goc0 || 0; c.v = 0; c.cao = m.cao || .4; c.lap = m.lap; c.nhinDs = m.nhin || []; c.p = 1; c.nk = 0; c.nTu = null; c.nDen = null;
      var d = new THREE.DirectionalLight(0xffecd2, 1.5); c.scene.add(d, d.target); d.position.set(-6, 9, 7);   /* chỉ để có điểm lấp lánh trên kim loại, men sứ */
      /* bóng dưới đất tính sẵn, quay theo mô hình */
      var S = o.dl.s * 2, nen = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshBasicMaterial({ color: 0x2b1c10, alphaMap: o.dl.bong, transparent: true, opacity: 0, depthWrite: false })); nen.rotation.x = -PI / 2; nen.position.y = -.02; nen.renderOrder = -1; c.xoay.add(nen); c.nen = nen;
      c.bc = taoNen(c, o.id); c.nenA = .86;
      /* bao: bán kính quanh trục xoay + chiều cao, để máy ảnh ôm vừa khi quay đủ vòng */
      c.xoay.updateMatrixWorld(true);
      var Rm = 0, ymin = 1e9, ymax = -1e9, v = new V3(), m4 = new THREE.Matrix4(), sp = new THREE.Sphere();
      c.xoay.traverse(function (x) {
        if (!x.isMesh || x.material.isMeshBasicMaterial || x.material.isShaderMaterial) return;
        var p = x.geometry.attributes.position;
        if (x.isInstancedMesh) {
          if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere();
          for (var i = 0; i < x.count; i++) { x.getMatrixAt(i, m4); sp.copy(x.geometry.boundingSphere).applyMatrix4(m4).applyMatrix4(x.matrixWorld); Rm = Math.max(Rm, Math.hypot(sp.center.x, sp.center.z) + sp.radius); ymin = Math.min(ymin, sp.center.y - sp.radius); ymax = Math.max(ymax, sp.center.y + sp.radius); }
          return;
        }
        var buoc = Math.max(1, Math.floor(p.count / 1500));
        for (var j = 0; j < p.count; j += buoc) { v.fromBufferAttribute(p, j).applyMatrix4(x.matrixWorld); Rm = Math.max(Rm, Math.hypot(v.x, v.z)); ymin = Math.min(ymin, v.y); ymax = Math.max(ymax, v.y); }
      });
      c.R = Rm; c.y0 = Math.max(0, ymin); c.y1 = ymax; c.thap = m.thap;
      /* khói */
      c.khoi = [];
      if (!GIAM) m.khoi.forEach(function (k) { c.khoi.push({ o: k.o, ms: taoKhoi(c, o.toi, k.cao, k.rong, k.a) }); });
      if (c.lap && !GIAM && !CHUP) { c.p = 0; c.lap(0); }   /* đo cỡ xong (lúc p = 1) mới xếp về lúc chưa bày */
      CANH[o.id] = c; return c;
    }

    /* máy ảnh: chỗ đặt mắt cố định theo BC (trùng lúc dựng cảnh), cửa sổ nhìn tính theo khung */
    function vuaKhung(c, w, h) { c.asp = w + 'x' + h; c.q = CT.cua(w, h, c.loai); var b = BC[c.id]; c.ty = b[0]; c.D = b[1]; datMat(c.cam, b); chieu4(c.cam, c.q, Math.max(.5, c.D - c.R * 3), 1200); }
    /* máy ảnh ghé sát một chỗ (nk: 0 = nhìn cả mô hình, 1 = nhìn sát). Chỗ nhìn quay theo mô hình nên vẫn kéo xoay được */
    var nA = new V3(), nB = new V3(), nD = new V3();
    function diemNhin(c, n, v) { if (n.o) { n.o.getWorldPosition(v); return v; } v.set(n.p[0], n.p[1], n.p[2]); return c.xoay.localToWorld(v); }
    function mayAnh(c) {
      var k = vr(c.nk), n = c.nDen; if (!n) return;
      diemNhin(c, n, nA); if (c.nTu && c.nd < 1) { diemNhin(c, c.nTu, nB); nA.lerp(nB, 1 - vr(c.nd)); }
      var tr = c.nTu && c.nd < 1 ? c.nTu : n, u = c.nTu && c.nd < 1 ? vr(c.nd) : 1, gan = tr.gan + (n.gan - tr.gan) * u, el2 = tr.el + (n.el - tr.el) * u;
      nB.set(0, c.ty, 0).lerp(nA, k);
      var el = c.cao + (el2 - c.cao) * k, D = c.D * (1 + (gan - 1) * k);
      nD.set(0, Math.sin(el), Math.cos(el)); c.cam.position.copy(nB).addScaledVector(nD, D); c.cam.lookAt(nB);
      chieu4(c.cam, c.q, Math.max(.3, D - c.R * 3), 1200);
    }
    function nhin(c, i) {   // i = -1: lùi ra nhìn cả mô hình
      var n = i >= 0 && c.nhinDs[i] ? c.nhinDs[i][1] : null;
      if (n) {
        c.nTu = c.nk > .02 && c.nDen && c.nDen !== n ? c.nDen : null; c.nd = 0; c.nDen = n; c.nMuon = 1;
        var g = n.goc, t2 = 2 * PI; c.gDich = g + Math.round((c.goc - g) / t2) * t2;
      } else { c.nMuon = 0; c.gDich = null; }
    }

    /* ---------- vòng vẽ ---------- */
    var dang = null, hienTab = !document.hidden, chay = false, raf = 0, tTruoc = 0, tCham = 0, tKhoi = 0, keo = null, lanDau = {};
    var W = 0, H = 0, soVe = 0, khungT = 0, tb = 12, yeu = false;
    /* khung giờ trải kín màn hình: giới hạn số điểm ảnh để vẫn mượt trên màn lớn */
    function tiLe(w, h) { return Math.min(devicePixelRatio || 1, DT ? 1.75 : 2, Math.sqrt((yeu ? 2.6e6 : 5.2e6) / (w * h))); }
    function doCo() {
      if (!dang) return;
      var w = dang.fig.clientWidth, h = dang.fig.clientHeight; if (!w || !h) return;
      if (w !== W || h !== H) { W = w; H = h; R.setPixelRatio(tiLe(w, h)); R.setSize(w, h, false); }
      var c = layCanh(dang); if (c.asp !== w + 'x' + h) vuaKhung(c, w, h);
      if (c.nenKho !== CT.hep.matches) { var o = dang; ganNen(o).then(function () { if (dang === o && !chay) ve(0, performance.now()); }, function () {}); }
      goi.style.left = c.q.fx * 100 + '%';
    }
    function ve(dt, now) {
      var c = layCanh(dang);
      if (c.lap && c.dangLap) {
        c.pt = Math.min(1, c.pt + dt / (c.nguoc ? .75 : 2.9));
        if (c.nguoc) { c.p = 1 - vr(c.pt); if (c.pt >= 1) { c.nguoc = false; c.pt = 0; c.p = 0; } } else { c.p = c.pt; if (c.pt >= 1) c.dangLap = false; }
        c.lap(c.p); tCham = now;
      }
      if (c.nMuon || c.nk > 0) {
        c.nk = GIAM ? c.nMuon : c.nMuon ? Math.min(1, c.nk + dt / 1.15) : Math.max(0, c.nk - dt / .95);
        if (c.nd < 1) c.nd = GIAM ? 1 : Math.min(1, c.nd + dt / 1.15);
        if (!c.nMuon && !c.nk) { c.nDen = c.nTu = null; vuaKhung(c, W, H); }
        if (c.gDich != null && !keo) { c.goc += (c.gDich - c.goc) * (GIAM ? 1 : 1 - Math.exp(-dt * 3.6)); c.v = 0; }
      }
      if (!keo && c.gDich == null) {
        var ranh = now - tCham, cham = GIAM ? 0 : Math.max(0, Math.min(1, (30000 - ranh) / 2500));
        c.dd = (c.dd || 0) + dt * cham; c.goc += c.v * dt; c.v *= Math.exp(-dt * 3.2); if (Math.abs(c.v) < 1e-3) c.v = 0;
      }
      c.xoay.rotation.y = c.goc + (GIAM ? 0 : Math.sin((c.dd || 0) * .42) * .3 * (1 - vr(c.nk))) - (c.lap ? (1 - ra(c.p)) * 1.5 : 0);
      if (c.nDen) { c.xoay.updateMatrixWorld(true); mayAnh(c); }
      c.cam.updateMatrixWorld();
      c.nen.material.opacity = c.nenA * vr(doan(c.p, .12, .72)); uDen.value.set(-.46, .72, .5).normalize().applyAxisAngle(TRUC_Y, c.xoay.rotation.y).transformDirection(c.cam.matrixWorldInverse.copy(c.cam.matrixWorld).invert());
      if (!GIAM) tKhoi += dt;
      var p = new V3();
      c.khoi.forEach(function (k) {
        k.o.getWorldPosition(p);
        var ya = Math.atan2(c.cam.position.x - p.x, c.cam.position.z - p.z);
        k.ms.forEach(function (m) { m.position.copy(p); m.rotation.set(0, ya, 0); m.material.uniforms.t.value = tKhoi; var u = m.material.uniforms.a; if (m.a0 === undefined) m.a0 = u.value; u.value = m.a0 * doan(c.p, .8, 1); });
      });
      R.render(c.scene, c.cam); soVe++;
      if (!lanDau[dang.id]) { lanDau[dang.id] = 1; document.dispatchEvent(new CustomEvent('tram3d-co', { detail: dang.id })); dang.fig.classList.add('tram-3d-co'); void cv.offsetWidth; cv.classList.add('hien'); }
    }
    function vong(now) {
      raf = 0;
      if (!dang || !hienTab || !dang.thay) { chay = false; return; }
      if (khungT) tb += (Math.min(100, now - khungT) - tb) * .04; khungT = now; if (tb > 24 && !yeu) { yeu = true; W = 0; doCo(); }   /* 25/12: vẽ mọi khung; chỉ máy yếu mới vẽ thưa lúc không ai chạm */
      var ranh = now - tCham, nhanh = ranh < 8000 || keo || Math.abs(layCanh(dang).v) > .01;
      if (!nhanh && yeu && now - tTruoc < 31) { raf = requestAnimationFrame(vong); return; }
      var dt = Math.min(.05, Math.max(0, (now - tTruoc) / 1000)); tTruoc = now;
      ve(dt, now);
      if (GIAM || (ranh > 32500 && !keo && layCanh(dang).v === 0)) { chay = false; return; }   // nghỉ hẳn: máy mát
      batBay();
      raf = requestAnimationFrame(vong);
    }
    /* món lên tới trong màn hình mới bắt đầu bày (một lần). 30/12: bỏ chạm để bày lại theo ý anh */
    function batBay() { var c = CANH[dang.id]; if (!c || !c.lap || c.daBay || GIAM) return; var r = dang.fig.getBoundingClientRect(), y = r.top + r.height * c.q.t / (c.q.t - c.q.b); if (y > innerHeight * .84 || y < 0) return;   /* chỗ đặt món đã lên trong màn hình */ c.daBay = 1; bay(c, false); }
    function bay(c, lai) { if (GIAM || !c.lap || c.dangLap) return; c.dangLap = true; c.pt = 0; c.nguoc = !!lai; }
    function danhThuc(chamMoi) {
      if (chamMoi) tCham = performance.now();
      if (chay || !dang || !hienTab || !dang.thay) return;
      chay = true; khungT = 0; tTruoc = performance.now(); raf = requestAnimationFrame(vong);
    }

    /* chụp khung cuối để lại trong khung cũ (không nháy về nét vẽ khi canvas dời đi) */
    function deLaiAnh(o) {
      if (!lanDau[o.id]) return;
      var c = CANH[o.id]; if (!c) return;
      if (c.lap && c.daBay && c.p < 1) { c.dangLap = c.nguoc = false; c.p = 1; c.lap(1); }
      c.nen.material.opacity = c.nenA * vr(doan(c.p, .12, .72));
      if (c.nMuon || c.nk) { c.nMuon = c.nk = 0; c.gDich = c.nDen = c.nTu = null; vuaKhung(c, W, H); bao(o.id, -1); }
      R.render(c.scene, c.cam);
      var an = o.anh || (o.anh = document.createElement('canvas'));   // chép canvas 2D (GPU → GPU, không đọc điểm ảnh về CPU)
      an.className = 'tram-3d-anh'; an.setAttribute('aria-hidden', 'true');
      var kt = Math.min(1, 1500 / cv.width), aw = Math.round(cv.width * kt), ah = Math.round(cv.height * kt); if (an.width !== aw || an.height !== ah) { an.width = aw; an.height = ah; }
      var g2 = an.getContext('2d'); g2.clearRect(0, 0, an.width, an.height); g2.drawImage(cv, 0, 0, aw, ah);
      if (!an.parentNode) o.fig.appendChild(an);
    }
    function chuyenToi(o) {
      if (dang === o) return;
      if (dang) deLaiAnh(dang);
      dang = o; W = H = 0;
      if (typeof amSan === 'function') amSan(DS[DS.indexOf(o) + 1], 700);
      if (raf) { cancelAnimationFrame(raf); raf = 0; } chay = false;
      cv.classList.toggle('hien', !!lanDau[o.id]);
      cv.setAttribute('aria-label', TEN[o.id] + ' (mô hình 3D, kéo ngang để xoay)');
      o.fig.appendChild(cv); o.fig.appendChild(goi);
      goi.classList.remove('an');
      doCo(); ro.disconnect(); ro.observe(o.fig);
      if (o.thay) ve(0, performance.now());   // vẽ ngay khung đầu (không lộ khung cũ của dòng trước)
      danhThuc(true);
    }
    var ro = new ResizeObserver(function () { doCo(); if (!chay && dang) { if (GIAM) ve(0, performance.now()); else danhThuc(false); } });

    /* 25/12 (anh muốn 120 khung/giây): mô hình chưa dựng thì KHÔNG dựng ngay lúc đang cuộn (khựng 60–400ms).
       Đợi trang đứng yên rồi mới dựng và biên dịch vật liệu ở nền; trong lúc chờ khách vẫn thấy nét vẽ của dòng đó. */
    var dich3 = null, henT = 0;
    function choToi(o) {
      if (lanDau[o.id]) { dich3 = null; chuyenToi(o); return; }
      dich3 = o; if (!henT) henT = setTimeout(thuToi, 0);
    }
    function taiMon(o) { return o.tai || (o.tai = taiDL(o.id).then(function (h) { o.dl = h; }).catch(function (er) { console.warn('tram-3d: không tải được mô hình', o.id, er); o.tai = null; o.loi = (o.loi || 0) + 1; if (o.loi > 2) { o.tai = new Promise(function () {}); anhTinh(o); } throw er; })); }
    function thuToi() {
      henT = 0; var o = dich3; if (!o) return;
      if (!o.thay) { dich3 = null; return; }
      if (performance.now() - cuonLuc < 140 || keo) { henT = setTimeout(thuToi, 80); return; }
      if (!o.dl) { taiMon(o).then(function () { if (dich3 === o && !henT) henT = setTimeout(thuToi, 30); }, function () { if (dich3 === o && !henT && o.loi < 3) henT = setTimeout(thuToi, 1500); }); return; }
      if (!CANH[o.id]) { var c = layCanh(o), w = o.fig.clientWidth, h = o.fig.clientHeight; vuaKhung(c, w || 400, h || 500); henT = setTimeout(thuToi, 30); return; }
      bien(o).then(function () {
        if (dich3 !== o) return;
        if (performance.now() - cuonLuc < 140) { if (!henT) henT = setTimeout(thuToi, 80); return; }
        dich3 = null; if (o.thay) chuyenToi(o);
      });
    }
    function bien(o) {   // biên dịch vật liệu ở nền, mỗi mô hình một lần
      if (!o.bien) o.bien = ganNen(o).then(function () { return R.compileAsync(CANH[o.id].scene, CANH[o.id].cam); }).catch(function (er) { console.warn('tram-3d: biên dịch lỗi', o.id, er); });
      return o.bien;
    }

    /* chọn khung đang nằm trong màn hình nhiều nhất */
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var o = DS.find(function (x) { return x.fig === e.target; }); if (!o) return; o.tl = e.isIntersecting ? e.intersectionRatio : 0; o.thay = e.isIntersecting; });
      var tot = null; DS.forEach(function (o) { if (o.thay && (!tot || o.tl > tot.tl)) tot = o; });
      if (tot && tot !== dang) choToi(tot);
      else if (dang && dang.thay) danhThuc(false);
    }, { threshold: [0, .1, .25, .4, .55, .7, .85, 1] });
    DS.forEach(function (o) { io.observe(o.fig); });
    /* 21/12 (anh báo trang lag): trước đây cuộn tới dòng nào mới dựng mô hình dòng đó → khựng 50–250ms ngay lúc đang cuộn.
       Nay dựng sẵn từng mô hình + biên dịch sẵn vật liệu trong lúc máy rảnh và trang đang đứng yên (đang cuộn / đang kéo xoay thì chờ). */
    /* 21/12 lần 2 (anh: mục đầu trang giật lúc mới mở): dựng sẵn cả 6 mô hình liền nhau làm hình nét đầu trang khựng.
       Nay chỉ dựng sẵn MỘT dòng kế tiếp: lúc mở trang là dòng đầu (chờ 3 giây cho đầu trang hiện xong), tới dòng nào thì dựng sẵn dòng sau nó.
       Dựng và biên dịch vật liệu tách thành 2 việc riêng để mỗi lần chiếm máy ngắn hơn. */
    var cuonLuc = 0, choAm = [], dangAm = false;
    addEventListener('scroll', function () { cuonLuc = performance.now(); }, { passive: true });
    function ranhGoi(f, ms) { setTimeout(function () { (window.requestIdleCallback || function (g) { setTimeout(g, 1); })(f, { timeout: 2000 }); }, ms); }
    function amTiep() {
      if (!choAm.length) { dangAm = false; return; }
      if (document.hidden || keo || performance.now() - cuonLuc < 300) { ranhGoi(amTiep, 500); return; }
      var v = choAm.shift();
      try {
        if (!v.o.dl) { taiMon(v.o).then(function () { choAm.unshift(v); ranhGoi(amTiep, 60); }, function () { ranhGoi(amTiep, 300); }); return; }
        if (v.buoc === 0) { if (!CANH[v.o.id]) { var c = layCanh(v.o); if (!c.asp) vuaKhung(c, v.o.fig.clientWidth || 400, v.o.fig.clientHeight || 500); choAm.unshift({ o: v.o, buoc: 1 }); } }
        else if (CANH[v.o.id] && !lanDau[v.o.id]) bien(v.o);
      } catch (er) { console.warn('tram-3d: dựng sẵn lỗi', v.o.id, er); }
      ranhGoi(amTiep, 300);
    }
    function amSan(o, ms) { if (!o || CANH[o.id]) return; choAm.push({ o: o, buoc: 0 }); if (!dangAm) { dangAm = true; ranhGoi(amTiep, ms); } }
    amSan(DS[0], 3000); amSan(DS[1], 3000);   /* 30/12: bàn trà trống trơn lúc chưa có món nên dựng sẵn 2 dòng kế tiếp */
    document.addEventListener('visibilitychange', function () { hienTab = !document.hidden; if (hienTab) danhThuc(true); });

    /* ---------- kéo ngang để xoay (chuột: kéo ngay; cảm ứng: chỉ khi kéo ngang, kéo dọc để trang cuộn) ---------- */
    var x0, y0, xTr, tTr, quyet;
    cv.addEventListener('pointerdown', function (ev) {
      if (!dang || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      x0 = xTr = ev.clientX; y0 = ev.clientY; tTr = performance.now(); quyet = ev.pointerType === 'mouse' ? 1 : 0;
      keo = { id: ev.pointerId }; layCanh(dang).v = 0;
      if (quyet) { cv.setPointerCapture(ev.pointerId); cv.classList.add('dang-keo'); }
      goi.classList.add('an'); danhThuc(true);
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!quyet) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) { keo = null; return; }   // kéo dọc → để trang cuộn
        if (Math.abs(dx) > 7) { quyet = 1; try { cv.setPointerCapture(ev.pointerId); } catch (er) {} cv.classList.add('dang-keo'); }
        else return;
      }
      var c = layCanh(dang), now = performance.now(); c.gDich = null; var b = (ev.clientX - xTr) * (3.6 / Math.max(260, Math.min(W, 560)));
      c.goc += b; var dtt = Math.max(8, now - tTr); c.v = c.v * .4 + b / (dtt / 1000) * .6; xTr = ev.clientX; tTr = now;
      tCham = now; if (GIAM) ve(0, now); else danhThuc(false);
    });
    function tha(ev) {
      if (!keo || ev.pointerId !== keo.id) return;
      var cham1 = ev.type === 'pointerup' && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6;
      keo = null; cv.classList.remove('dang-keo');
      if (cham1 && dang && (CT.hep.matches || Math.abs((ev.clientX - cv.getBoundingClientRect().left) / W - layCanh(dang).q.fx) < .26)) { var c1 = layCanh(dang); if (c1.nMuon) { nhin(c1, -1); bao(dang.id, -1); } }
      var c = dang && layCanh(dang); if (c) { if (performance.now() - tTr > 90) c.v = 0; c.v = Math.max(-4, Math.min(4, c.v)); if (GIAM) c.v = 0; }
      danhThuc(true);
    }
    cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);

    /* ?chup=1: vẽ sẵn ảnh tĩnh mọi khung (chụp toàn trang) */
    if (CHUP) Promise.all(DS.map(function (o) { return taiMon(o).then(function () { layCanh(o); return ganNen(o); }).catch(function () {}); })).then(function () {
      DS.forEach(function (o) {
        if (!o.dl) return;
        var w = o.fig.clientWidth, h = o.fig.clientHeight; if (!w || !h) return;
        dang = o; R.setPixelRatio(tiLe(w, h)); R.setSize(w, h, false); W = w; H = h; var c = layCanh(o); vuaKhung(c, w, h); c.xoay.rotation.y = c.goc; lanDau[o.id] = 1; o.fig.classList.add('tram-3d-co');
        deLaiAnh(o);
      });
      dang = null;
    });

    function bao(id, i) { document.dispatchEvent(new CustomEvent('tram3d-nhin', { detail: { id: id, i: i } })); }
    /* cuộn trang: mô hình đang xem xoay nhẹ theo đà cuộn */
    var cuonY = scrollY;
    addEventListener('scroll', function () {
      var d = scrollY - cuonY; cuonY = scrollY; if (GIAM || !dang || !dang.thay || keo) return;
      var c = CANH[dang.id]; if (!c || c.gDich != null) return; c.v = Math.max(-.7, Math.min(.7, c.v + d * .0008)); danhThuc(true);
    }, { passive: true });
    document.dispatchEvent(new Event('tram3d-san'));
    window.__tram3d = {
      /* dòng đặc điểm nào có chỗ để nhìn: trả số thứ tự trong nhin, không có thì -1 */
      tim: function (id, chu) { var c = CANH[id]; return !c ? -1 : c.nhinDs.findIndex(function (n) { return n[0].test(chu); }); },
      nhin: function (id, i) { var c = CANH[id]; if (!c || !dang || dang.id !== id) return false; nhin(c, i); goi.classList.add('an'); if (GIAM) { ve(.016, performance.now()); } else danhThuc(true); return true; },
      bay: function (id) { var c = CANH[id]; if (c && dang && dang.id === id) { bay(c, true); danhThuc(true); } },
      canh: CANH, THREE: THREE,
      cao: function (id, el) { var c = CANH[id]; if (c) { c.cao = el; vuaKhung(c, W, H); if (dang && dang.id === id) ve(0, performance.now()); } },
      trangThai: function () { return { dang: dang && dang.id, chay: chay, soVe: soVe, dung: Object.keys(CANH), pr: R.getPixelRatio(), co: [W, H], giam: GIAM }; },
      goc: function (id, a, dungLai) { var c = CANH[id]; if (c) { c.goc = a == null ? c.goc0 : c.goc0 + a; c.v = 0; if (dungLai) tCham = -1e9; if (dang && dang.id === id) ve(0, performance.now()); } }
    };
  }
})();
