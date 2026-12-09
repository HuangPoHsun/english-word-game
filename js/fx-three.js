/* ════════════════════════════════════════════
   fx-three.js — Three.js WebGL 精緻特效圖層
   （GLSL 水底焦散 + 冰霜氣場 + 暴擊邊框 + 閃電電弧 + 護盾光球 + 折射氣泡 + 慶祝彩帶 + 粒子池 + 衝擊波）
   ════════════════════════════════════════════ */

const FX3D = (() => {
  const LOGICAL_W = 1280;
  const LOGICAL_H = 720;
  const MAX_PARTICLES = 600;
  const AMBIENT_COUNT = 90;
  const BUBBLE_COUNT = 36;
  const MAX_RINGS = 16;
  const MAX_ORBS = 12;
  const MAX_BOLTS = 18;

  let enabled = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let fxCanvas = null;

  // GLSL Caustics & Volumetric Light Shader
  let causticsUniforms = null;
  let causticsMesh = null;

  // GLSL Crit Border Energy Shader
  let critUniforms = null;
  let critMesh = null;
  let critActive = false;

  // GLSL Frost Slow Aura Shader
  let auraUniforms = null;
  let auraMesh = null;

  // Ambient bokeh plankton
  let ambientGeo = null;
  let ambientBase = [];
  let bossMode = false;
  let totalTime = 0;

  // Refractive 3D Bubbles
  let bubbleGeo = null;
  let bubbleBase = [];

  // Dynamic particle pool (zero-GC preallocated TypedArrays)
  let pGeo = null;
  let pPos = null;
  let pCol = null;
  let pSize = null;
  let pAlpha = null;
  const pPool = [];
  let pCursor = 0;

  // Shockwave ring pool
  const ringPool = [];

  // Orbit orbs pool
  const orbPool = [];

  // Lightning bolt pool (outer glow line + white core line)
  const boltPool = [];

  const CAUSTICS_VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const CAUSTICS_FRAG = `
    uniform float uTime;
    uniform float uBoss;
    varying vec2 vUv;

    float causticPattern(vec2 uv, float t) {
      vec2 p = uv * 5.2;
      float c = 0.0;
      float inten = 0.055;
      for (int n = 0; n < 3; n++) {
        float ft = t * (0.35 + float(n) * 0.12);
        vec2 i = p + vec2(
          cos(ft - p.x) + sin(ft + p.y),
          sin(ft - p.y) + cos(ft + p.x)
        );
        c += 1.0 / max(0.08, length(vec2(p.x / (sin(i.x + ft) / inten), p.y / (cos(i.y + ft) / inten))));
        p *= 1.32;
      }
      c /= 3.0;
      c = 1.15 - pow(c, 1.35);
      return clamp(pow(abs(c), 6.0), 0.0, 1.0);
    }

    void main() {
      vec2 uv = vUv;
      float depthFade = smoothstep(0.05, 0.95, uv.y) * 0.72 + 0.18;
      float c1 = causticPattern(uv + vec2(uTime * 0.012, 0.0), uTime);
      float c2 = causticPattern(uv * 1.15 - vec2(uTime * 0.008, uTime * 0.005), uTime * 0.85);
      float caustic = (c1 * 0.6 + c2 * 0.4) * depthFade;

      float rayCoord = uv.x * 9.0 + (1.0 - uv.y) * 2.4;
      float rays = sin(rayCoord + uTime * 0.45) * 0.5 + 0.5;
      rays *= sin(rayCoord * 1.7 - uTime * 0.32) * 0.5 + 0.5;
      rays = pow(rays, 2.2) * smoothstep(0.12, 0.98, uv.y) * 0.16;

      vec3 normalCol = vec3(0.22, 0.78, 0.98) * (caustic * 0.22 + rays);
      vec3 bossCol   = vec3(0.95, 0.24, 0.42) * (caustic * 0.18 + rays * 0.85);
      vec3 col = mix(normalCol, bossCol, uBoss);

      float alpha = clamp(caustic * 0.24 + rays, 0.0, 0.32);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // 寒流冰霜氣場 Shader
  const AURA_FRAG = `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float r = length(p);
      if (r > 1.0) discard;
      float ang = atan(p.y, p.x);
      float ripple = sin(r * 18.0 - uTime * 3.5 + sin(ang * 6.0 + uTime * 1.4) * 1.2) * 0.5 + 0.5;
      float edge = smoothstep(0.75, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));
      float inner = (1.0 - r) * 0.16 + ripple * 0.14 * (1.0 - r);
      float alpha = clamp(edge * 0.65 + inner, 0.0, 0.6);
      vec3 col = mix(vec3(0.35, 0.82, 1.0), vec3(0.85, 0.96, 1.0), edge + ripple * 0.3);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // 暴擊爆發邊框能量 Shader
  const CRIT_FRAG = `
    uniform float uTime;
    uniform float uStrength;
    varying vec2 vUv;
    void main() {
      if (uStrength <= 0.01) discard;
      vec2 d = min(vUv, 1.0 - vUv);
      float edgeDist = min(d.x * 1.77, d.y);
      float border = smoothstep(0.055, 0.0, edgeDist);
      float wave = 0.65 + 0.35 * sin(vUv.x * 26.0 + vUv.y * 18.0 - uTime * 9.0);
      float alpha = border * wave * 0.72 * uStrength;
      vec3 col = mix(vec3(1.0, 0.65, 0.05), vec3(1.0, 0.95, 0.45), border);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  const POINTS_VERT = `
    attribute float aSize;
    attribute float aAlpha;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vColor = color;
      vAlpha = aAlpha;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize;
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const POINTS_FRAG = `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec2 d = gl_PointCoord - vec2(0.5);
      float dist = length(d) * 2.0;
      if (dist > 1.0) discard;
      float core = exp(-dist * dist * 4.5);
      float halo = pow(max(0.0, 1.0 - dist), 2.2) * 0.65;
      float glow = clamp(core + halo, 0.0, 1.0);
      gl_FragColor = vec4(vColor, glow * vAlpha);
    }
  `;

  // 折射氣泡 Fragment Shader（空心透明氣泡 + 高光弧）
  const BUBBLE_FRAG = `
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec2 d = gl_PointCoord - vec2(0.5);
      float dist = length(d) * 2.0;
      if (dist > 1.0) discard;
      float rim = smoothstep(0.55, 0.92, dist) * (1.0 - smoothstep(0.92, 1.0, dist));
      float spec = exp(-dot(d - vec2(-0.18, -0.18), d - vec2(-0.18, -0.18)) * 42.0);
      float alpha = clamp(rim * 0.75 + spec * 0.85 + 0.08, 0.0, 1.0) * vAlpha;
      vec3 col = mix(vColor, vec3(1.0), spec * 0.85);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  function init(canvasEl) {
    fxCanvas = canvasEl;
    if (!fxCanvas || typeof THREE === 'undefined') return false;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: fxCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(0, LOGICAL_W, LOGICAL_H, 0, -400, 400);
      camera.position.z = 200;

      // 1. GLSL Underwater Caustics & God-Rays Plane
      causticsUniforms = { uTime: { value: 0 }, uBoss: { value: 0 } };
      causticsMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(LOGICAL_W, LOGICAL_H),
        new THREE.ShaderMaterial({
          uniforms: causticsUniforms,
          vertexShader: CAUSTICS_VERT,
          fragmentShader: CAUSTICS_FRAG,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      causticsMesh.position.set(LOGICAL_W / 2, LOGICAL_H / 2, -50);
      scene.add(causticsMesh);

      // 2. GLSL Frost Slow Aura Plane
      auraUniforms = { uTime: { value: 0 } };
      auraMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms: auraUniforms,
          vertexShader: CAUSTICS_VERT,
          fragmentShader: AURA_FRAG,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      auraMesh.visible = false;
      scene.add(auraMesh);

      // 3. GLSL Crit Buff Border Plane
      critUniforms = { uTime: { value: 0 }, uStrength: { value: 0 } };
      critMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(LOGICAL_W, LOGICAL_H),
        new THREE.ShaderMaterial({
          uniforms: critUniforms,
          vertexShader: CAUSTICS_VERT,
          fragmentShader: CRIT_FRAG,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      critMesh.position.set(LOGICAL_W / 2, LOGICAL_H / 2, 80);
      critMesh.visible = false;
      scene.add(critMesh);

      // 4. Ambient bokeh plankton
      ambientGeo = new THREE.BufferGeometry();
      const ambPos = new Float32Array(AMBIENT_COUNT * 3);
      const ambCol = new Float32Array(AMBIENT_COUNT * 3);
      const ambSize = new Float32Array(AMBIENT_COUNT);
      const ambAlpha = new Float32Array(AMBIENT_COUNT);
      ambientBase = [];
      const palette = [
        new THREE.Color(0x67e8f9),
        new THREE.Color(0x38bdf8),
        new THREE.Color(0x5eead4),
        new THREE.Color(0xa5f3fc),
      ];
      for (let i = 0; i < AMBIENT_COUNT; i++) {
        const x = Math.random() * LOGICAL_W;
        const y = Math.random() * LOGICAL_H;
        const z = (Math.random() - 0.5) * 180;
        const depthNorm = (z + 90) / 180;
        ambPos[i * 3] = x; ambPos[i * 3 + 1] = y; ambPos[i * 3 + 2] = z;
        const col = palette[i % palette.length];
        ambCol[i * 3] = col.r; ambCol[i * 3 + 1] = col.g; ambCol[i * 3 + 2] = col.b;
        ambSize[i] = 8 + depthNorm * 22;
        ambAlpha[i] = 0.22 + depthNorm * 0.34;
        ambientBase.push({
          x, y, z,
          vx: (Math.random() - 0.5) * 14,
          vy: 10 + depthNorm * 20,
          phase: Math.random() * Math.PI * 2,
          amp: 8 + Math.random() * 18,
          baseAlpha: 0.22 + depthNorm * 0.34,
          baseColor: col.clone(),
        });
      }
      ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
      ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambCol, 3));
      ambientGeo.setAttribute('aSize', new THREE.BufferAttribute(ambSize, 1));
      ambientGeo.setAttribute('aAlpha', new THREE.BufferAttribute(ambAlpha, 1));
      scene.add(new THREE.Points(ambientGeo, new THREE.ShaderMaterial({
        vertexShader: POINTS_VERT,
        fragmentShader: POINTS_FRAG,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })));

      // 5. Refractive Underwater Bubbles
      bubbleGeo = new THREE.BufferGeometry();
      const bPos = new Float32Array(BUBBLE_COUNT * 3);
      const bCol = new Float32Array(BUBBLE_COUNT * 3);
      const bSize = new Float32Array(BUBBLE_COUNT);
      const bAlpha = new Float32Array(BUBBLE_COUNT);
      bubbleBase = [];
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const x = Math.random() * LOGICAL_W;
        const y = Math.random() * LOGICAL_H;
        const z = (Math.random() - 0.5) * 120;
        const dn = (z + 60) / 120;
        bPos[i * 3] = x; bPos[i * 3 + 1] = y; bPos[i * 3 + 2] = z;
        bCol[i * 3] = 0.72; bCol[i * 3 + 1] = 0.94; bCol[i * 3 + 2] = 1.0;
        bSize[i] = 7 + dn * 14;
        bAlpha[i] = 0.24 + dn * 0.28;
        bubbleBase.push({
          x, y, z,
          vy: 22 + dn * 32,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: bAlpha[i],
        });
      }
      bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
      bubbleGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
      bubbleGeo.setAttribute('aSize', new THREE.BufferAttribute(bSize, 1));
      bubbleGeo.setAttribute('aAlpha', new THREE.BufferAttribute(bAlpha, 1));
      scene.add(new THREE.Points(bubbleGeo, new THREE.ShaderMaterial({
        vertexShader: POINTS_VERT,
        fragmentShader: BUBBLE_FRAG,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })));

      // 6. Dynamic particle pool
      pGeo = new THREE.BufferGeometry();
      pPos = new Float32Array(MAX_PARTICLES * 3);
      pCol = new Float32Array(MAX_PARTICLES * 3);
      pSize = new Float32Array(MAX_PARTICLES);
      pAlpha = new Float32Array(MAX_PARTICLES);
      for (let i = 0; i < MAX_PARTICLES; i++) {
        pPos[i * 3 + 2] = -9999;
        pSize[i] = 18;
        pAlpha[i] = 0;
        pPool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, maxAge: 1, r: 1, g: 1, b: 1, baseSize: 20, gravity: 0 });
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
      pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
      pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlpha, 1));
      scene.add(new THREE.Points(pGeo, new THREE.ShaderMaterial({
        vertexShader: POINTS_VERT,
        fragmentShader: POINTS_FRAG,
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })));

      // 7. Shockwave ring pool
      const ringGeo = new THREE.RingGeometry(0.84, 1.0, 48);
      for (let i = 0; i < MAX_RINGS; i++) {
        const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        }));
        mesh.visible = false;
        scene.add(mesh);
        ringPool.push({ active: false, mesh, age: 0, duration: 0.45, maxRadius: 80 });
      }

      // 8. Orbit orbs pool (glowing energy spheres)
      const orbGeo = new THREE.CircleGeometry(1, 24);
      for (let i = 0; i < MAX_ORBS; i++) {
        const outer = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({
          color: 0xff9f1c,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }));
        const core = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({
          color: 0xfff8d6,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }));
        core.scale.set(0.52, 0.52, 1);
        outer.add(core);
        outer.visible = false;
        scene.add(outer);
        orbPool.push(outer);
      }

      // 9. Lightning bolt pool (each bolt has 9 vertices)
      for (let i = 0; i < MAX_BOLTS; i++) {
        const lGeo = new THREE.BufferGeometry();
        const verts = new Float32Array(9 * 3);
        lGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        const outerMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const coreMat = new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const outerLine = new THREE.Line(lGeo, outerMat);
        const coreLine = new THREE.Line(lGeo, coreMat);
        outerLine.visible = false;
        coreLine.visible = false;
        scene.add(outerLine);
        scene.add(coreLine);
        boltPool.push({ active: false, geo: lGeo, outerLine, coreLine, outerMat, coreMat, age: 0, duration: 0.22 });
      }

      enabled = true;
      return true;
    } catch (err) {
      enabled = false;
      return false;
    }
  }

  function resize(cssLeft, cssTop, cssW, cssH, dpr) {
    if (!enabled || !renderer || !fxCanvas) return;
    fxCanvas.style.left = cssLeft + 'px';
    fxCanvas.style.top = cssTop + 'px';
    fxCanvas.style.width = cssW + 'px';
    fxCanvas.style.height = cssH + 'px';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(cssW, cssH, false);
  }

  function spawnParticle(x, y, colorObj, vx, vy, maxAge, size = 22, gravity = 0) {
    if (!enabled) return;
    const p = pPool[pCursor];
    pCursor = (pCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = LOGICAL_H - y;
    p.vx = vx;
    p.vy = -vy;
    p.age = 0;
    p.maxAge = maxAge;
    p.r = colorObj.r;
    p.g = colorObj.g;
    p.b = colorObj.b;
    p.baseSize = size;
    p.gravity = gravity;
  }

  const _tmpColor = typeof THREE !== 'undefined' ? new THREE.Color() : { r: 1, g: 1, b: 1, set() {} };

  function burst(x, y, hexColor = '#38bdf8', count = 14, speed = 180, maxAge = 0.5) {
    if (!enabled) return;
    _tmpColor.set(hexColor);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const sz = 14 + Math.random() * 18;
      spawnParticle(x, y, _tmpColor, Math.cos(ang) * spd, Math.sin(ang) * spd, maxAge * (0.7 + Math.random() * 0.5), sz);
    }
  }

  function spark(x, y, hexColor = '#fde047', count = 6) {
    if (!enabled) return;
    _tmpColor.set(hexColor);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 115;
      spawnParticle(x, y, _tmpColor, Math.cos(ang) * spd, Math.sin(ang) * spd, 0.24 + Math.random() * 0.16, 14 + Math.random() * 10);
    }
  }

  function trail(x, y, hexColor = '#38bdf8', size = 14) {
    if (!enabled) return;
    _tmpColor.set(hexColor);
    spawnParticle(
      x + (Math.random() - 0.5) * 5,
      y + (Math.random() - 0.5) * 5,
      _tmpColor,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18,
      0.24,
      size
    );
  }

  function ring(x, y, hexColor = '#38bdf8', maxRadius = 90, duration = 0.45) {
    if (!enabled) return;
    const item = ringPool.find(r => !r.active) || ringPool[0];
    item.active = true;
    item.age = 0;
    item.duration = duration;
    item.maxRadius = maxRadius;
    item.mesh.position.set(x, LOGICAL_H - y, 10);
    item.mesh.scale.set(4, 4, 1);
    item.mesh.material.color.set(hexColor);
    item.mesh.material.opacity = 0.85;
    item.mesh.visible = true;
  }

  function lightning(fromX, fromY, targets) {
    if (!enabled || !targets || !targets.length) return;
    ring(fromX, fromY, '#7dd3fc', 36, 0.2);
    for (const tgt of targets) {
      const b = boltPool.find(x => !x.active) || boltPool[0];
      b.active = true;
      b.age = 0;
      b.duration = 0.22;
      const arr = b.geo.attributes.position.array;
      const dx = tgt.x - fromX, dy = tgt.y - fromY;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let s = 0; s <= 8; s++) {
        const f = s / 8;
        const jit = (s === 0 || s === 8) ? 0 : (Math.random() - 0.5) * Math.min(34, len * 0.14);
        const px = fromX + dx * f + nx * jit;
        const py = fromY + dy * f + ny * jit;
        arr[s * 3] = px;
        arr[s * 3 + 1] = LOGICAL_H - py;
        arr[s * 3 + 2] = 45;
      }
      b.geo.attributes.position.needsUpdate = true;
      b.outerLine.visible = true;
      b.coreLine.visible = true;
      b.outerMat.opacity = 0.9;
      b.coreMat.opacity = 1.0;
      spark(tgt.x, tgt.y, '#7dd3fc', 8);
      ring(tgt.x, tgt.y, '#38bdf8', 42, 0.24);
    }
  }

  function evolutionSwirl(cx, cy, t) {
    if (!enabled) return;
    const cols = ['#fde047', '#38bdf8', '#f472b6', '#a78bfa'];
    for (let i = 0; i < 3; i++) {
      const ang = t * 8.5 + (i * Math.PI * 2) / 3;
      const rad = 75 + Math.sin(t * 5) * 28;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad * 0.72;
      _tmpColor.set(cols[i % cols.length]);
      spawnParticle(px, py, _tmpColor, Math.cos(ang + 1.4) * 55, Math.sin(ang + 1.4) * 55, 0.45, 22);
    }
  }

  function confettiShower() {
    if (!enabled) return;
    const cols = ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#c084fc'];
    for (let i = 0; i < 42; i++) {
      _tmpColor.set(cols[i % cols.length]);
      const x = Math.random() * LOGICAL_W;
      const y = -10 - Math.random() * 80;
      const vx = (Math.random() - 0.5) * 140;
      const vy = 110 + Math.random() * 140;
      spawnParticle(x, y, _tmpColor, vx, vy, 2.2, 20 + Math.random() * 12, -90);
    }
  }

  function setSlowAura(x, y, radius) {
    if (!enabled || !auraMesh) return;
    if (radius > 0) {
      auraMesh.visible = true;
      auraMesh.position.set(x, LOGICAL_H - y, -10);
      auraMesh.scale.set(radius, radius, 1);
    } else {
      auraMesh.visible = false;
    }
  }

  function setOrbitOrbs(orbs, orbRadius = 11) {
    if (!enabled) return;
    for (let i = 0; i < MAX_ORBS; i++) {
      if (orbs && i < orbs.length) {
        const o = orbs[i];
        const mesh = orbPool[i];
        mesh.visible = true;
        mesh.position.set(o.x, LOGICAL_H - o.y, 30);
        const s = orbRadius * 1.45;
        mesh.scale.set(s, s, 1);
      } else {
        orbPool[i].visible = false;
      }
    }
  }

  function setCritBuff(active) {
    critActive = !!active;
  }

  function levelUpBurst(x, y) {
    if (!enabled) return;
    burst(x, y, '#fde047', 26, 250, 0.78);
    burst(x, y, '#38bdf8', 18, 175, 0.65);
    ring(x, y, '#fde047', 165, 0.55);
    ring(x, y, '#38bdf8', 110, 0.42);
  }

  function bossBurst(x, y) {
    if (!enabled) return;
    burst(x, y, '#ff3b5c', 36, 290, 0.88);
    burst(x, y, '#f59e0b', 24, 210, 0.78);
    ring(x, y, '#ff3b5c', 230, 0.68);
    ring(x, y, '#fbbf24', 150, 0.52);
  }

  function setBossMode(active) {
    bossMode = !!active;
  }

  function clearEffects() {
    if (!enabled) return;
    critActive = false;
    if (auraMesh) auraMesh.visible = false;
    if (critMesh) critMesh.visible = false;
    for (const o of orbPool) o.visible = false;
    for (const b of boltPool) {
      b.active = false;
      b.outerLine.visible = false;
      b.coreLine.visible = false;
    }
    for (let i = 0; i < MAX_PARTICLES; i++) {
      pPool[i].active = false;
      pPos[i * 3 + 2] = -9999;
      pAlpha[i] = 0;
    }
    if (pGeo) {
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.aAlpha.needsUpdate = true;
    }
    for (const r of ringPool) {
      r.active = false;
      r.mesh.visible = false;
    }
  }

  function update(dt, lowPerf = false) {
    if (!enabled || !renderer) return;
    const clampedDt = Math.min(dt, 0.05);
    totalTime += clampedDt;

    if (causticsUniforms) {
      causticsUniforms.uTime.value = totalTime;
      const targetBoss = bossMode ? 1.0 : 0.0;
      causticsUniforms.uBoss.value += (targetBoss - causticsUniforms.uBoss.value) * Math.min(1, clampedDt * 2.5);
    }
    if (causticsMesh) causticsMesh.visible = !lowPerf;
    if (auraUniforms) auraUniforms.uTime.value = totalTime;
    if (critUniforms && critMesh) {
      critUniforms.uTime.value = totalTime;
      const targetCrit = critActive ? 1.0 : 0.0;
      critUniforms.uStrength.value += (targetCrit - critUniforms.uStrength.value) * Math.min(1, clampedDt * 6);
      critMesh.visible = critUniforms.uStrength.value > 0.02;
    }

    // Update ambient bokeh plankton
    const ambPosArr = ambientGeo.attributes.position.array;
    const ambColArr = ambientGeo.attributes.color.array;
    const ambAlphaArr = ambientGeo.attributes.aAlpha.array;
    const activeAmb = lowPerf ? Math.floor(AMBIENT_COUNT * 0.45) : AMBIENT_COUNT;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      if (i >= activeAmb) {
        ambPosArr[i * 3 + 2] = -9999;
        ambAlphaArr[i] = 0;
        continue;
      }
      const b = ambientBase[i];
      b.y += b.vy * clampedDt;
      b.x += (b.vx + Math.sin(totalTime * 1.1 + b.phase) * b.amp) * clampedDt;
      if (b.y > LOGICAL_H + 20) { b.y = -20; b.x = Math.random() * LOGICAL_W; }
      if (b.x < -20) b.x = LOGICAL_W + 20;
      if (b.x > LOGICAL_W + 20) b.x = -20;

      const pulse = 0.55 + 0.45 * Math.sin(totalTime * 2.2 + b.phase);
      ambPosArr[i * 3] = b.x;
      ambPosArr[i * 3 + 1] = b.y;
      ambPosArr[i * 3 + 2] = b.z;
      ambAlphaArr[i] = b.baseAlpha * pulse;
      if (bossMode) {
        ambColArr[i * 3] = Math.min(1, b.baseColor.r * 0.55 + 0.48);
        ambColArr[i * 3 + 1] = b.baseColor.g * 0.35;
        ambColArr[i * 3 + 2] = Math.min(1, b.baseColor.b * 0.48 + 0.25);
      } else {
        ambColArr[i * 3] = b.baseColor.r;
        ambColArr[i * 3 + 1] = b.baseColor.g;
        ambColArr[i * 3 + 2] = b.baseColor.b;
      }
    }
    ambientGeo.attributes.position.needsUpdate = true;
    ambientGeo.attributes.color.needsUpdate = true;
    ambientGeo.attributes.aAlpha.needsUpdate = true;

    // Update refractive bubbles
    const bPosArr = bubbleGeo.attributes.position.array;
    const bAlphaArr = bubbleGeo.attributes.aAlpha.array;
    const activeBub = lowPerf ? Math.floor(BUBBLE_COUNT * 0.5) : BUBBLE_COUNT;
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      if (i >= activeBub) {
        bPosArr[i * 3 + 2] = -9999;
        bAlphaArr[i] = 0;
        continue;
      }
      const bb = bubbleBase[i];
      bb.y += bb.vy * clampedDt;
      if (bb.y > LOGICAL_H + 16) { bb.y = -16; bb.x = Math.random() * LOGICAL_W; }
      bPosArr[i * 3] = bb.x + Math.sin(totalTime * 1.8 + bb.phase) * 7;
      bPosArr[i * 3 + 1] = bb.y;
      bPosArr[i * 3 + 2] = bb.z;
      bAlphaArr[i] = bb.baseAlpha;
    }
    bubbleGeo.attributes.position.needsUpdate = true;
    bubbleGeo.attributes.aAlpha.needsUpdate = true;

    // Update dynamic particles
    const dragPow = Math.pow(0.92, clampedDt * 60);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = pPool[i];
      if (!p.active) continue;
      p.age += clampedDt;
      if (p.age >= p.maxAge) {
        p.active = false;
        pPos[i * 3 + 2] = -9999;
        pAlpha[i] = 0;
        continue;
      }
      p.vx *= dragPow;
      p.vy = p.vy * dragPow + p.gravity * clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      const life = 1 - p.age / p.maxAge;
      const fade = life * life;
      pPos[i * 3] = p.x;
      pPos[i * 3 + 1] = p.y;
      pPos[i * 3 + 2] = 20;
      pCol[i * 3] = p.r;
      pCol[i * 3 + 1] = p.g;
      pCol[i * 3 + 2] = p.b;
      pSize[i] = p.baseSize * (0.55 + 0.45 * life);
      pAlpha[i] = fade;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
    pGeo.attributes.aSize.needsUpdate = true;
    pGeo.attributes.aAlpha.needsUpdate = true;

    // Update shockwave rings
    for (const r of ringPool) {
      if (!r.active) continue;
      r.age += clampedDt;
      if (r.age >= r.duration) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const t = r.age / r.duration;
      const ease = 1 - Math.pow(1 - t, 3);
      const rad = Math.max(4, r.maxRadius * ease);
      r.mesh.scale.set(rad, rad, 1);
      r.mesh.material.opacity = (1 - t) * 0.78;
    }

    // Update lightning bolts
    for (const b of boltPool) {
      if (!b.active) continue;
      b.age += clampedDt;
      if (b.age >= b.duration) {
        b.active = false;
        b.outerLine.visible = false;
        b.coreLine.visible = false;
        continue;
      }
      const a = 1 - b.age / b.duration;
      b.outerMat.opacity = a * 0.85;
      b.coreMat.opacity = a;
    }

    renderer.render(scene, camera);
  }

  return {
    init,
    resize,
    burst,
    spark,
    trail,
    ring,
    lightning,
    evolutionSwirl,
    confettiShower,
    setSlowAura,
    setOrbitOrbs,
    setCritBuff,
    levelUpBurst,
    bossBurst,
    setBossMode,
    clearEffects,
    update,
  };
})();
