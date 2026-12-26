/* =========================================================
   NGỌC 3D: hạt ngọc, vàng và phòng chụp dựng trong Blender, đưa lên web dưới dạng ảnh nướng sẵn.
   - than-a / than-b: hạt 6 ly chụp bằng Cycles (ánh sáng đi xuyên trong lòng ngọc) ở 6 độ sáng của đá;
     mỗi kênh màu tra theo độ sáng của nó nên pha ra được mọi màu ngọc.
   - bong: phần phản chiếu trên mặt đánh bóng · van: vân mây, bông hoa, bông tuyết trong đá · phong: phòng chụp cho vàng.
   - Charm: _AO là độ khuất sáng từng khe chạm, tính sẵn từ mô hình.
   ========================================================= */
window.NGOC3D = function (THREE) {
  var V3 = THREE.Vector3, O = 'img/ngoc-bl/', nap = new THREE.TextureLoader(), choVe = null;
  function anh(t, lap) { var x = nap.load(O + t, function () { if (choVe) choVe(); }); x.colorSpace = THREE.NoColorSpace; if (lap) x.wrapS = THREE.RepeatWrapping; return x; }
  var U = { tA: { value: anh('than-a.webp') }, tB: { value: anh('than-b.webp') }, tS: { value: anh('bong.webp') }, tV: { value: anh('van.webp', true) }, uHoa: { value: .3 }, uMay: { value: .5 }, uTuyet: { value: .2 } };
  /* độ sáng trung bình của cả hạt ứng với từng độ sáng đá (số đo từ ảnh Blender) → đi ngược từ màu nhìn thấy ra màu đá */
  var AL = [0, .05, .16, .34, .55, .76, .95], TB = [0.0, 0.5147, 0.6525, 0.7913, 0.8704, 0.909, 0.92];
  function nguoc(v) { for (var i = 1; i < TB.length; i++) if (v <= TB[i]) return AL[i - 1] + (AL[i] - AL[i - 1]) * (v - TB[i - 1]) / (TB[i] - TB[i - 1]); return .95; }
  function da(hex) { var c = new THREE.Color(hex); c.setRGB(nguoc(c.r), nguoc(c.g), nguoc(c.b), THREE.LinearSRGBColorSpace); return c; }

  var CHUNG = [
    'uniform sampler2D tA, tB, tS, tV; uniform float uHoa, uMay, uTuyet;',
    'float bac(float x, vec3 a, vec3 b) {',
    '  if (x < .05) return a.r * x / .05; if (x < .16) return mix(a.r, a.g, (x - .05) / .11); if (x < .34) return mix(a.g, a.b, (x - .16) / .18);',
    '  if (x < .55) return mix(a.b, b.r, (x - .34) / .21); if (x < .76) return mix(b.r, b.g, (x - .55) / .21); return mix(b.g, b.b, min(1., (x - .76) / .19)); }',
    'vec3 thanNgoc(vec2 u, vec3 al) { vec3 a = texture2D(tA, u).rgb, b = texture2D(tB, u).rgb; a *= a * 2.; b *= b * 2.; return vec3(bac(al.r, a, b), bac(al.g, a, b), bac(al.b, a, b)); }',
    'vec3 van(vec3 d, float lod) { return textureLod(tV, vec2(atan(d.z, -d.x) / 6.2831853, acos(clamp(d.y, -1., 1.)) / 3.14159265 * -1. + 1.), lod).rgb; }',
    'vec2 uvNhin(vec3 N, vec3 V) { vec3 x = normalize(cross(vec3(0., 1., 0.), V)), y = cross(V, x); return vec2(dot(N, x), dot(N, y)) * .972 * .5 + .5; }',
    'vec3 vaiMem(vec3 c) { vec3 q = max(c - .72, 0.); return min(c, .72) + .28 * (1. - exp(-q / .28)); }'
  ].join('\n');

  /* ---------- hạt ngọc ---------- */
  var hatM = null, aSau, aT, MAUHAT = [], BANG = null;
  function hat(n) {
    var g = new THREE.SphereGeometry(1, 48, 32);
    aSau = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); aT = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); aT.setUsage(THREE.DynamicDrawUsage);
    var aM = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('aSau', aSau); g.setAttribute('aT', aT); g.setAttribute('aM', aM); hatM = aM;
    var m = new THREE.ShaderMaterial({ uniforms: U, toneMapped: false,
      vertexShader: [
        'attribute vec3 aSau, aT, aM; varying vec3 vN, vP, vO, vNh, vS, vM; varying float vD;',
        'void main() { mat3 q = mat3(instanceMatrix); float r2 = dot(q[0], q[0]); vec3 n = q * normal / sqrt(r2); vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.);',
        '  vN = normalMatrix * n; vP = p.xyz; vO = position; vS = aSau; vM = aM; vD = dot(n, aT);',
        '  vec3 nhinV = (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz - (instanceMatrix * vec4(position, 1.)).xyz; vNh = transpose(q) * nhinV; gl_Position = projectionMatrix * p; }'].join('\n'),
      fragmentShader: CHUNG + '\n' + [
        'varying vec3 vN, vP, vO, vNh, vS, vM; varying float vD;',
        'void main() {',
        '  vec3 N = normalize(vN), V = normalize(-vP), no = normalize(vO), vo = normalize(vNh); vec2 u = uvNhin(N, V);',
        '  vec3 kx = refract(-vo, no, .64), v0 = van(no, 2.2), v1 = van(normalize(no + kx * .5), 2.8), v2 = van(normalize(no + kx * .95), 3.2);',   /* vân nằm ở ba lớp sâu trong hạt, lệch nhau khi vòng xoay */
        '  vec3 v = v0 * .22 + v1 * .42 + v2 * .36;',
        '  vec3 mv = mix(vec3(1.), vS, clamp((v.r - .42) * 1.1 * uMay + smoothstep(.1, .62, v.g) * uHoa, 0., 1.)); mv = mix(mv, vec3(1.13, 1.12, 1.11), v.b * uTuyet);',   /* vS = màu vân chia màu nền: nhân thẳng vào ánh sáng trong hạt nên không ngả màu */
        '  float d = abs(vD), cham = smoothstep(.62, .985, d);',
        '  vec3 c = thanNgoc(u, vM * (1. - .25 * cham)) * mv * mix(1., .5, cham); float s = texture2D(tS, u).g; s *= s;',
        '  c *= mix(.8, 1., smoothstep(0., .55, dot(N, V))); c = vaiMem(c * .96) + s * 1.05 * (1. - .75 * cham); c = mix(c, vec3(.035, .022, .014), smoothstep(.9925, .9945, d));',   /* lỗ khoan: chỉ lộ ra khi cạnh hạt là charm nhỏ hoặc sợi dây */
        '  gl_FragColor = vec4(min(c, 1.), 1.);',
        '  #include <colorspace_fragment>', '}'].join('\n') });
    hatM.mesh = new THREE.InstancedMesh(g, m, n); hatM.mesh.count = 0; hatM.mesh.frustumCulled = false; return hatM.mesh;
  }

  /* màu từng dây lấy từ ảnh chụp thật: nen = màu hạt (sáng → đậm), sau = màu vân, hoa/may/tuyet = độ rõ của bông, mây, bông tuyết, lech = các hạt khác nhau nhiều hay ít */
  var DAY = {
    '#62a499,#325851': { nen: ['#a3c6c1', '#5f978f'], sau: '#2e655d', hoa: .12, may: .75, tuyet: .22, lech: .8 },
    '#d5ede4,#75827d': { nen: ['#dbe5e2', '#b4d1cc'], sau: '#4d9d9a', hoa: .62, may: .3, tuyet: .3, lech: 1 },
    '#61a5b0,#31595f': { nen: ['#6fa3a8', '#467f80'], sau: '#1f5a5e', hoa: .1, may: .6, tuyet: .16, lech: .6 },
    '#87b3bb,#486165': { nen: ['#9fb9c0', '#718f97'], sau: '#4a6569', hoa: .1, may: .65, tuyet: .4, lech: .6 },
    '#81cbb4,#446f61': { nen: ['#a9cbbf', '#78a89c'], sau: '#3f7d70', hoa: .1, may: .6, tuyet: .2, lech: .7 }
  };
  function mau(m) {
    var d = DAY[m.join()] || { nen: [m[0], '#' + new THREE.Color(m[0]).lerp(new THREE.Color(m[1]), .55).getHexString()], sau: m[1], hoa: .2, may: .6, tuyet: .2, lech: .7 };
    BANG = { a: new THREE.Color(d.nen[0]), b: new THREE.Color(d.nen[1]), s: new THREE.Color(d.sau), l: d.lech }; MAUHAT = []; U.uHoa.value = d.hoa; U.uMay.value = d.may; U.uTuyet.value = d.tuyet;
  }
  function dat(i, h) {
    var c = MAUHAT[h.i];
    if (!c) { var r = .5 + (h.r - .5) * BANG.l, r2 = (h.r * 7.31) % 1, q = BANG.a.clone().lerp(BANG.b, r).offsetHSL((r2 - .5) * .025, (r2 - .5) * .06, (r2 - .5) * .03), n = da(q), sx = BANG.s.clone().lerp(q, r2 * r2 * .8), s = { r: sx.r / q.r, g: sx.g / q.g, b: sx.b / q.b }; c = MAUHAT[h.i] = { n: n, s: s }; }
    hatM.setXYZ(i, c.n.r, c.n.g, c.n.b); aSau.setXYZ(i, c.s.r, c.s.g, c.s.b); aT.setXYZ(i, h.T.x, h.T.y, h.T.z);
  }
  function xong() { hatM.needsUpdate = aSau.needsUpdate = aT.needsUpdate = true; }

  /* ---------- phòng chụp ---------- */
  function phong(R, canh, ve) {
    choVe = ve;
    nap.load(O + 'phong.webp', function (t) {
      t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
      var e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, uniforms: { t: { value: t } },
        vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform sampler2D t; varying vec3 d; void main() { vec3 n = normalize(d); vec3 c = textureLod(t, vec2(.5 + atan(n.x, -n.z) / 6.2831853, .5 + asin(n.y) / 3.14159265), 0.).rgb; gl_FragColor = vec4(c * c * c * 18., 1.); }' })));
      canh.environment = new THREE.PMREMGenerator(R).fromScene(e, 0).texture; ve();
      /* dịch sẵn chất liệu lúc máy rảnh: lần đầu gắn charm không bị khựng */
      (window.requestIdleCallback || setTimeout)(function () {
        var g = new THREE.BufferGeometry(), n = new THREE.Group(), cam = new THREE.PerspectiveCamera(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('_ao', new THREE.BufferAttribute(new Float32Array(3), 1)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12), 4));
        ['vang', 'bac', 'men-mau', 'ngoc-0f9a2c'].forEach(function (t) { n.add(new THREE.Mesh(g, window.NT_CHAT(t))); }); n.children.forEach(function (x) { x.frustumCulled = false; }); canh.add(n); R.compile(canh, cam); ve(); setTimeout(function () { canh.remove(n); }, 700);   /* tam giác rỗng: không hiện gì nhưng card hình đã dựng xong đường vẽ */
      });
    });
  }

  /* ---------- chất liệu charm ---------- */
  function khuat(m, day, mu) {   /* khe chạm tối dần và ngả màu đồng như vàng thật */
    m.onBeforeCompile = function (s) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _ao; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = _ao;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;').replace('#include <aomap_fragment>',
        '#include <aomap_fragment>\nfloat aoN = pow(clamp(vAo, 0., 1.), ' + mu.toFixed(2) + '); vec3 aoM = mix(vec3(' + day + ') * .35, vec3(1.), aoN); reflectedLight.indirectSpecular *= aoM; reflectedLight.indirectDiffuse *= aoM; reflectedLight.directSpecular *= aoM; reflectedLight.directDiffuse *= aoM;');
    };
    m.customProgramCacheKey = function () { return 'ao' + day + mu; }; return m;
  }
  function kim(r, g, b, nham, day, mu) { var m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: nham, envMapIntensity: 1 }); m.color.setRGB(r, g, b, THREE.LinearSRGBColorSpace); return khuat(m, day, mu); }
  function ngoc(hex) {   /* đá chạm trong charm dùng chung ánh sáng xuyên của hạt ngọc */
    var al = da(hex), sau = al.clone().multiplyScalar(.55);
    return new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: Object.assign({ al: { value: al }, sau: { value: sau } }, U),
      vertexShader: 'attribute float _ao; varying vec3 vN, vP, vO; varying float vAo; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vP = p.xyz; vO = (modelMatrix * vec4(position, 0.)).xyz; vAo = _ao; gl_Position = projectionMatrix * p; }',
      fragmentShader: CHUNG + '\n' + ['uniform vec3 al, sau; varying vec3 vN, vP, vO; varying float vAo;',
        'void main() { vec3 V = normalize(-vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; vec2 u = uvNhin(N, V); vec3 v = van(normalize(vO + .0001), 2.); float a = clamp(vAo, 0., 1.);',
        '  vec3 k = mix(al, sau, clamp((v.r - .4) * .5, 0., .5)); k *= mix(.55, 1., a); vec3 c = thanNgoc(u, k) * mix(.45, 1., a); float s = texture2D(tS, u).g; s *= s;',
        '  gl_FragColor = vec4(min(vaiMem(c * .96) + s * mix(.2, 1., a), 1.), 1.);', '  #include <colorspace_fragment>', '}'].join('\n') });
  }
  var KHO = {}, VANG = '1., .52, .2', BAC = '.8, .8, .85';
  window.NT_CHAT = function (ten, doiMau, toc) {
    var kh = ten + (doiMau || ''); if (KHO[kh]) return KHO[kh];
    var n = /^(ngoc|bang)-([0-9a-f]{6})/.exec(ten);
    if (n) return toc ? null : (KHO[kh] = ngoc('#' + (doiMau || n[2])));
    var m = ten === 'vang' ? kim(1, .55, .125, .3, VANG, 1.5) : ten === 'vang-bong' ? kim(1, .6, .16, .18, VANG, 1.3) : ten === 'vang-toi' ? kim(.36, .19, .05, .42, VANG, 1.3)
      : ten === 'bac' ? kim(.88, .88, .9, .28, BAC, 1.4) : ten === 'bac-bong' ? kim(.92, .92, .94, .15, BAC, 1.2)
      : ten === 'men-mau' ? khuat(new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }), '1., 1., 1.', 1) : null;
    if (m) KHO[kh] = m; return m;
  };

  /* ---------- cỡ thật ----------
     Món có số đo (tên ghi "ly" hoặc cân đo ở cửa hàng) giữ nguyên. Món còn lại trước đây ước hơi nhỏ:
     đo 8 món trên ảnh chuỗi thật, lấy hạt 6 ly làm thước, thì lớn hơn cỡ ước trung bình 1,12 lần. */
  var DO = { '23919': 1.24, '26446': 1.22, '26447': 1.25, '26443': 1.17, '23877': 1.15, '25379': 1.09, '23971': 1, '26457': 1 };
  function heSo(id, m, ten) {
    if (DO[id]) return DO[id]; if (m.doThat || m.rong >= 14 || /\d\s*ly/i.test(ten.replace(/(lỗ|xuyên|cáp)\s*\d+\s*ly/gi, ''))) return 1;
    return /chặn/i.test(ten) ? 1.2 : 1.12;
  }
  function boc(X) {
    var tao = X.tao;
    X.tao = function (id, o) {
      var m = tao(id, o); if (!m) return m; var k = heSo(id, m, (o && o.ten) || '');
      if (k !== 1) { m.g.scale.multiplyScalar(k); m.rong *= k; m.cao *= k; ['x', 'y', 'z'].forEach(function (t) { m.kt[t] *= k; }); }
      if (m.xo === 'treo' && id !== '24201') m.rong = Math.min(m.rong, 1.3);   /* charm rơi chỉ có chiếc khoen xen giữa hai hạt (24201 có ống xỏ dây riêng) */
      return m;
    };
    return X;
  }
  return { hat: hat, mau: mau, dat: dat, xong: xong, phong: phong, boc: boc };
};
