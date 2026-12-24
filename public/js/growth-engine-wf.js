/* Apex 90-degree cross-plane V8 wireframe engine for <canvas data-wf="engine">.
   Transparent two-pass depth-only hidden-line WebGL renderer with exact slider-crank
   kinematics, 720-degree 4-stroke firing pulses, timing belt front drive, twin overhead
   camshafts, rear flywheel, and tier-linked cadence. Automatically uses a crisp Canvas 2D
   front-elevation V-cutaway LOD below 160px (and as a WebGL fallback). */
(function () {
  'use strict';

  window.ApexGrowthEngine = true;

  const canvases = document.querySelectorAll('canvas[data-wf="engine"]');
  if (!canvases.length) return;

  const TAU = Math.PI * 2;
  const FOUR_PI = Math.PI * 4;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tier cadence profiles ---------- */
  const TIERS = {
    foundation: { speed: 0.65, pulse: 0.78 },
    velocity: { speed: 1.0, pulse: 1.0 },
    partner: { speed: 1.45, pulse: 1.32 },
  };
  const getTierProfile = (name) => TIERS[name] || TIERS.velocity;

  /* ---------- theme color helpers ---------- */
  function parseColor(raw, fallback) {
    if (!raw) return fallback;
    const s = raw.trim();
    if (s.startsWith('#')) {
      let hex = s.slice(1);
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      if (hex.length === 6) {
        const n = parseInt(hex, 16);
        if (!Number.isNaN(n)) {
          return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
        }
      }
    }
    const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
    return fallback;
  }

  const theme = {
    isLight: false,
    line: [0.96, 0.95, 0.94],
    gold: [223 / 255, 195 / 255, 138 / 255],
    lineCss: 'rgba(245,243,239,0.68)',
    lineMutedCss: 'rgba(245,243,239,0.34)',
    goldCss: '#DFC38A',
  };

  const themeListeners = new Set();
  function readTheme() {
    const root = document.documentElement;
    const css = getComputedStyle(root);
    const isLight = root.getAttribute('data-theme') === 'light';
    theme.isLight = isLight;
    const rawGold = css.getPropertyValue('--champagne').trim() || (isLight ? '#B89655' : '#DFC38A');
    const rawText = css.getPropertyValue(isLight ? '--text-white' : '--text-ivory').trim();
    theme.goldCss = rawGold;
    theme.gold = parseColor(rawGold, isLight ? [0.72, 0.59, 0.33] : [0.875, 0.765, 0.54]);
    theme.line = parseColor(rawText, isLight ? [0.04, 0.04, 0.07] : [0.96, 0.95, 0.94]);
    theme.lineCss = isLight ? 'rgba(12,12,18,0.82)' : 'rgba(245,243,239,0.76)';
    theme.lineMutedCss = isLight ? 'rgba(12,12,18,0.38)' : 'rgba(245,243,239,0.34)';
    themeListeners.forEach((fn) => fn());
  }
  readTheme();
  new MutationObserver(readTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  /* ---------- exact 90-degree cross-plane V8 geometry constants ---------- */
  const CY0 = -0.34;
  const CRANK_R = 0.20;
  const L_ROD = 0.68;
  const PISTON_R = 0.175;
  const BORE_R = 0.204;
  const PISTON_TOP = 0.15;
  const PISTON_BOT = -0.12;
  const S_TDC = CRANK_R + L_ROD; // 0.88
  const S_BOT = 0.42;
  const S_TOP = 1.15;
  const S_FIRE = 1.09;
  const S_CAM = 1.29;
  const Z_THROWS = [0.84, 0.28, -0.28, -0.84];
  const Z_MAINS = [1.12, 0.56, 0.0, -0.56, -1.12];
  const CRANK_PHASES = [0, Math.PI / 2, (3 * Math.PI) / 2, Math.PI];
  const Z_FLYWHEEL = -1.28;
  const Z_PULLEY = 1.28;
  const BASE_OMEGA = 0.0044; // rad/ms -> crisp ~42 RPM display cadence at velocity

  // Verified 720-degree 4-stroke TDC firing phases (90-degree even intervals across both banks)
  const CYLINDERS = [
    { throwIdx: 0, side: 1, beta: Math.PI / 4, z: Z_THROWS[0] - 0.075, fire: (1 * Math.PI) / 4 },
    { throwIdx: 3, side: -1, beta: -Math.PI / 4, z: Z_THROWS[3] + 0.075, fire: (3 * Math.PI) / 4 },
    { throwIdx: 1, side: -1, beta: -Math.PI / 4, z: Z_THROWS[1] + 0.075, fire: (5 * Math.PI) / 4 },
    { throwIdx: 1, side: 1, beta: Math.PI / 4, z: Z_THROWS[1] - 0.075, fire: (7 * Math.PI) / 4 },
    { throwIdx: 2, side: -1, beta: -Math.PI / 4, z: Z_THROWS[2] + 0.075, fire: (9 * Math.PI) / 4 },
    { throwIdx: 2, side: 1, beta: Math.PI / 4, z: Z_THROWS[2] - 0.075, fire: (11 * Math.PI) / 4 },
    { throwIdx: 3, side: 1, beta: Math.PI / 4, z: Z_THROWS[3] - 0.075, fire: (13 * Math.PI) / 4 },
    { throwIdx: 0, side: -1, beta: -Math.PI / 4, z: Z_THROWS[0] + 0.075, fire: (15 * Math.PI) / 4 },
  ];

  function solveCylinder(cyl, theta) {
    const phi = theta + CRANK_PHASES[cyl.throwIdx];
    const cx = CRANK_R * Math.sin(phi);
    const cy = CY0 + CRANK_R * Math.cos(phi);
    const ux = Math.sin(cyl.beta);
    const uy = Math.cos(cyl.beta);
    const rel = phi - cyl.beta;
    const sinRel = Math.sin(rel);
    const s = CRANK_R * Math.cos(rel) + Math.sqrt(Math.max(0.0001, L_ROD * L_ROD - CRANK_R * CRANK_R * sinRel * sinRel));
    const wx = ux * s;
    const wy = CY0 + uy * s;
    const tMod = ((theta % FOUR_PI) + FOUR_PI) % FOUR_PI;
    const fireDelta = ((tMod - cyl.fire) + FOUR_PI) % FOUR_PI;
    const fireWindow = 1.18;
    const fireIntensity = fireDelta < fireWindow ? Math.pow(1 - fireDelta / fireWindow, 1.75) : 0;
    return { phi, cx, cy, wx, wy, ux, uy, s, fireDelta, fireIntensity };
  }

  /* ---------- matrix helpers (column-major Float32Array) ---------- */
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    const out = new Float32Array(16);
    out[0] = f / Math.max(0.01, aspect);
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0];
    let zy = eye[1] - target[1];
    let zz = eye[2] - target[2];
    const zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    const xLen = Math.hypot(xx, xy, xz) || 1;
    xx /= xLen; xy /= xLen; xz /= xLen;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    const out = new Float32Array(16);
    out[0] = xx; out[4] = xy; out[8] = xz; out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[1] = yx; out[5] = yy; out[9] = yz; out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[2] = zx; out[6] = zy; out[10] = zz; out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  /* ---------- geometry writer helpers ---------- */
  function createLineWriter(maxVerts) {
    const pos = new Float32Array(maxVerts * 3);
    const role = new Float32Array(maxVerts * 3); // [kind, alpha, fireAmt]
    let count = 0;
    return {
      pos,
      role,
      reset() { count = 0; },
      get count() { return count; },
      seg(x0, y0, z0, x1, y1, z1, kind, alpha, fire) {
        if (count + 2 > maxVerts) return;
        const p = count * 3;
        pos[p] = x0; pos[p + 1] = y0; pos[p + 2] = z0;
        pos[p + 3] = x1; pos[p + 4] = y1; pos[p + 5] = z1;
        const f = fire || 0;
        role[p] = kind; role[p + 1] = alpha; role[p + 2] = f;
        role[p + 3] = kind; role[p + 4] = alpha; role[p + 5] = f;
        count += 2;
      },
      poly(pts, kind, alpha, fire) {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          this.seg(a[0], a[1], a[2], b[0], b[1], b[2], kind, alpha, fire);
        }
      },
      ringZ(cx, cy, z, r, n, kind, alpha, fire) {
        let px = cx + r, py = cy;
        for (let i = 1; i <= n; i++) {
          const a = (i / n) * TAU;
          const nx = cx + Math.cos(a) * r;
          const ny = cy + Math.sin(a) * r;
          this.seg(px, py, z, nx, ny, z, kind, alpha, fire);
          px = nx; py = ny;
        }
      },
      ringAxis(cx, cy, cz, ux, uy, r, n, kind, alpha, fire, startA, endA) {
        const rx = uy, ry = -ux;
        const a0 = startA === undefined ? 0 : startA;
        const a1 = endA === undefined ? TAU : endA;
        let px = 0, py = 0, pz = 0;
        for (let i = 0; i <= n; i++) {
          const a = a0 + (i / n) * (a1 - a0);
          const ca = Math.cos(a) * r;
          const sa = Math.sin(a) * r;
          const nx = cx + rx * ca;
          const ny = cy + ry * ca;
          const nz = cz + sa;
          if (i > 0) this.seg(px, py, pz, nx, ny, nz, kind, alpha, fire);
          px = nx; py = ny; pz = nz;
        }
      },
    };
  }

  function createTriWriter(maxVerts) {
    const pos = new Float32Array(maxVerts * 3);
    let count = 0;
    return {
      pos,
      reset() { count = 0; },
      get count() { return count; },
      tri(x0, y0, z0, x1, y1, z1, x2, y2, z2) {
        if (count + 3 > maxVerts) return;
        const p = count * 3;
        pos[p] = x0; pos[p + 1] = y0; pos[p + 2] = z0;
        pos[p + 3] = x1; pos[p + 4] = y1; pos[p + 5] = z1;
        pos[p + 6] = x2; pos[p + 7] = y2; pos[p + 8] = z2;
        count += 3;
      },
      quad(p0, p1, p2, p3) {
        this.tri(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
        this.tri(p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]);
      },
      box(x0, y0, z0, x1, y1, z1) {
        const c = [
          [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
          [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
        ];
        this.quad(c[0], c[1], c[2], c[3]);
        this.quad(c[5], c[4], c[7], c[6]);
        this.quad(c[4], c[0], c[3], c[7]);
        this.quad(c[1], c[5], c[6], c[2]);
        this.quad(c[3], c[2], c[6], c[7]);
        this.quad(c[4], c[5], c[1], c[0]);
      },
      prismZ(pts2d, z0, z1) {
        const n = pts2d.length;
        for (let i = 0; i < n; i++) {
          const a = pts2d[i];
          const b = pts2d[(i + 1) % n];
          this.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]);
        }
        let cx = 0, cy = 0;
        for (let i = 0; i < n; i++) { cx += pts2d[i][0]; cy += pts2d[i][1]; }
        cx /= n; cy /= n;
        for (let i = 0; i < n; i++) {
          const a = pts2d[i];
          const b = pts2d[(i + 1) % n];
          this.tri(cx, cy, z0, b[0], b[1], z0, a[0], a[1], z0);
          this.tri(cx, cy, z1, a[0], a[1], z1, b[0], b[1], z1);
        }
      },
      cylAxis(cx, cy, cz, ux, uy, r, h0, h1, n) {
        const rx = uy, ry = -ux;
        const b0x = cx + ux * h0, b0y = cy + uy * h0;
        const b1x = cx + ux * h1, b1y = cy + uy * h1;
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * TAU;
          const a1 = ((i + 1) / n) * TAU;
          const c0 = Math.cos(a0) * r, s0 = Math.sin(a0) * r;
          const c1 = Math.cos(a1) * r, s1 = Math.sin(a1) * r;
          const p00 = [b0x + rx * c0, b0y + ry * c0, cz + s0];
          const p01 = [b0x + rx * c1, b0y + ry * c1, cz + s1];
          const p10 = [b1x + rx * c0, b1y + ry * c0, cz + s0];
          const p11 = [b1x + rx * c1, b1y + ry * c1, cz + s1];
          this.quad(p00, p01, p11, p10);
          this.tri(b1x, b1y, cz, p10[0], p10[1], p10[2], p11[0], p11[1], p11[2]);
          this.tri(b0x, b0y, cz, p01[0], p01[1], p01[2], p00[0], p00[1], p00[2]);
        }
      },
      cylZ(cx, cy, z0, z1, r, n) {
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * TAU;
          const a1 = ((i + 1) / n) * TAU;
          const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
          const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
          this.quad([x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]);
          this.tri(cx, cy, z1, x0, y0, z1, x1, y1, z1);
          this.tri(cx, cy, z0, x1, y1, z0, x0, y0, z0);
        }
      },
    };
  }

  /* ---------- build static cutaway block, sleeves, headers, and saddle ---------- */
  function buildStaticGeometry() {
    const lines = createLineWriter(6200);
    const tris = createTriWriter(2400);

    // Lower oil sump rails & subtle crankcase floor frame
    const sumpY = CY0 - 0.36;
    const sumpHalfW = 0.44;
    const zFront = 1.14;
    const zBack = -1.14;
    lines.seg(-sumpHalfW, sumpY, zBack, sumpHalfW, sumpY, zBack, 0, 0.34);
    lines.seg(-sumpHalfW, sumpY, zFront, sumpHalfW, sumpY, zFront, 0, 0.34);
    lines.seg(-sumpHalfW, sumpY, zBack, -sumpHalfW, sumpY, zFront, 0, 0.34);
    lines.seg(sumpHalfW, sumpY, zBack, sumpHalfW, sumpY, zFront, 0, 0.34);
    // Angled crankcase side skirts meeting sump
    const skX = 0.56, skY = CY0 - 0.04;
    lines.seg(-skX, skY, zBack, -skX, skY, zFront, 0, 0.28);
    lines.seg(skX, skY, zBack, skX, skY, zFront, 0, 0.28);
    lines.seg(-sumpHalfW, sumpY, zBack, -skX, skY, zBack, 0, 0.28);
    lines.seg(sumpHalfW, sumpY, zBack, skX, skY, zBack, 0, 0.28);
    lines.seg(-sumpHalfW, sumpY, zFront, -skX, skY, zFront, 0, 0.28);
    lines.seg(sumpHalfW, sumpY, zFront, skX, skY, zFront, 0, 0.28);
    // Lower sump cross-ribs and 5 main bearing bulkheads
    Z_MAINS.forEach((zm) => {
      const saddle = [
        [-sumpHalfW, sumpY], [sumpHalfW, sumpY], [skX, skY],
        [0.14, CY0 + 0.14], [-0.14, CY0 + 0.14], [-skX, skY],
      ];
      lines.poly(saddle.map(([x, y]) => [x, y, zm]).concat([[saddle[0][0], saddle[0][1], zm]]), 0, 0.30);
      // Small lower cross-bar occlusion under crank centerline so sump feels grounded
      tris.box(-0.34, sumpY - 0.02, zm - 0.028, 0.34, sumpY + 0.03, zm + 0.028);
      // Main bearing cap arch
      lines.ringZ(0, CY0, zm, 0.135, 16, 0, 0.34);
    });

    // Cutaway cylinder sleeves (never occlusion-filled so pistons remain fully readable)
    CYLINDERS.forEach((cyl) => {
      const ux = Math.sin(cyl.beta);
      const uy = Math.cos(cyl.beta);
      const rx = uy, ry = -ux;
      // Top deck ring, mid cutaway collar, and bottom skirt ring
      lines.ringAxis(ux * S_TOP, CY0 + uy * S_TOP, cyl.z, ux, uy, BORE_R, 20, 0, 0.50);
      lines.ringAxis(ux * 0.78, CY0 + uy * 0.78, cyl.z, ux, uy, BORE_R, 20, 0, 0.28);
      lines.ringAxis(ux * S_BOT, CY0 + uy * S_BOT, cyl.z, ux, uy, BORE_R, 20, 0, 0.42);
      // Subtle vertical cutaway rails (4 spaced rails around the bore)
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU + (cyl.side > 0 ? 0.55 : -0.55);
        const ox = rx * Math.cos(a) * BORE_R;
        const oy = ry * Math.cos(a) * BORE_R;
        const oz = Math.sin(a) * BORE_R;
        lines.seg(
          ux * S_BOT + ox, CY0 + uy * S_BOT + oy, cyl.z + oz,
          ux * S_TOP + ox, CY0 + uy * S_TOP + oy, cyl.z + oz,
          0, 0.30
        );
      }
      // Subtle intake port bridge pointing inward into the V-valley
      const portS = 1.04;
      const inX = -cyl.side * 0.22;
      lines.seg(
        ux * portS - rx * cyl.side * BORE_R, CY0 + uy * portS - ry * cyl.side * BORE_R, cyl.z,
        inX, CY0 + portS * uy + 0.08, cyl.z,
        0, 0.22
      );
      // Outer exhaust header primary tube sweeping down and slightly back to collector
      const exS = 1.00;
      const ex0x = ux * exS + rx * cyl.side * BORE_R;
      const ex0y = CY0 + uy * exS + ry * cyl.side * BORE_R;
      const ex1x = ex0x + cyl.side * 0.22;
      const ex1y = ex0y - 0.04;
      const ex2x = cyl.side * 0.96;
      const ex2y = CY0 + 0.22;
      const ex3x = cyl.side * 0.88;
      const ex3y = CY0 - 0.04;
      const exZ3 = cyl.z - 0.14;
      const pts = [];
      for (let t = 0; t <= 8; t++) {
        const u = t / 8;
        const m = 1 - u;
        pts.push([
          m * m * m * ex0x + 3 * m * m * u * ex1x + 3 * m * u * u * ex2x + u * u * u * ex3x,
          m * m * m * ex0y + 3 * m * m * u * ex1y + 3 * m * u * u * ex2y + u * u * u * ex3y,
          m * cyl.z + u * exZ3,
        ]);
      }
      lines.poly(pts, 0, 0.30);
    });

    // Deck longitudinal frame rails, valley plenum rail & outer exhaust collectors
    [-1, 1].forEach((side) => {
      const beta = side * (Math.PI / 4);
      const ux = Math.sin(beta), uy = Math.cos(beta);
      const rx = uy, ry = -ux;
      const z0 = Z_THROWS[3] - 0.30;
      const z1 = Z_THROWS[0] + 0.30;
      // Inner & outer top deck rails
      [-BORE_R * 1.06, BORE_R * 1.06].forEach((off) => {
        const dx = ux * S_TOP + rx * off;
        const dy = CY0 + uy * S_TOP + ry * off;
        lines.seg(dx, dy, z0, dx, dy, z1, 0, 0.40);
      });
      // Deck end-plates connecting the rails
      [z0, z1].forEach((ze) => {
        const p0x = ux * S_TOP - rx * BORE_R * 1.06;
        const p0y = CY0 + uy * S_TOP - ry * BORE_R * 1.06;
        const p1x = ux * S_TOP + rx * BORE_R * 1.06;
        const p1y = CY0 + uy * S_TOP + ry * BORE_R * 1.06;
        lines.seg(p0x, p0y, ze, p1x, p1y, ze, 0, 0.38);
      });
      // Front serpentine timing belt segments + rear timing-cover struts linking crank to cam sprockets
      const camX = ux * S_CAM, camY = CY0 + uy * S_CAM;
      const beltZ = Z_PULLEY + 0.01;
      const camR = 0.16;
      const crankR = 0.215;
      const dx = camX, dy = camY - CY0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const outerSign = side;
      // Outer belt run
      lines.seg(
        nx * outerSign * crankR, CY0 + ny * outerSign * crankR, beltZ,
        camX + nx * outerSign * camR, camY + ny * outerSign * camR, beltZ,
        0, 0.50
      );
      // Inner return belt run toward central idler
      lines.seg(
        -nx * outerSign * crankR * 0.65, CY0 - ny * outerSign * crankR * 0.65, beltZ - 0.015,
        camX - nx * outerSign * camR * 0.92, camY - ny * outerSign * camR * 0.92, beltZ - 0.015,
        0, 0.34
      );
      // Front bank truss linking top deck front end-plate to cam sprocket bearing
      lines.seg(
        ux * S_TOP, CY0 + uy * S_TOP, Z_THROWS[0] + 0.30,
        camX, camY, beltZ - 0.04,
        0, 0.38
      );
      // Outer exhaust collector tube
      const colX = side * 0.88;
      const colY = CY0 - 0.04;
      lines.seg(colX, colY, Z_THROWS[3] - 0.38, colX, colY, Z_THROWS[0] - 0.14, 0, 0.44);
      lines.ringZ(colX, colY, Z_THROWS[3] - 0.38, 0.062, 12, 0, 0.46);
    });
    // Upper timing belt bridge + inner idler guide linking both cam sprockets across the V-valley
    const lCamX = Math.sin(-Math.PI / 4) * S_CAM;
    const lCamY = CY0 + Math.cos(-Math.PI / 4) * S_CAM;
    const rCamX = -lCamX;
    lines.seg(lCamX, lCamY + 0.16, Z_PULLEY + 0.01, rCamX, lCamY + 0.16, Z_PULLEY + 0.01, 0, 0.48);
    lines.ringZ(0, CY0 + 0.56, Z_PULLEY + 0.01, 0.072, 14, 0, 0.42);

    // Subtle central intake valley plenum rail
    lines.seg(-0.18, CY0 + 0.86, Z_THROWS[3] - 0.18, -0.18, CY0 + 0.86, Z_THROWS[0] + 0.18, 0, 0.22);
    lines.seg(0.18, CY0 + 0.86, Z_THROWS[3] - 0.18, 0.18, CY0 + 0.86, Z_THROWS[0] + 0.18, 0, 0.22);
    lines.seg(-0.18, CY0 + 0.86, Z_THROWS[0] + 0.18, 0.18, CY0 + 0.86, Z_THROWS[0] + 0.18, 0, 0.22);
    lines.seg(-0.18, CY0 + 0.86, Z_THROWS[3] - 0.18, 0.18, CY0 + 0.86, Z_THROWS[3] - 0.18, 0, 0.22);

    return {
      linePos: lines.pos.subarray(0, lines.count * 3),
      lineRole: lines.role.subarray(0, lines.count * 3),
      lineCount: lines.count,
      triPos: tris.pos.subarray(0, tris.count * 3),
      triCount: tris.count,
    };
  }

  /* ---------- update dynamic reciprocating + rotating geometry ---------- */
  function updateDynamicGeometry(theta, pulseGain, dynLines, dynTris, sparkPos, sparkMeta) {
    dynLines.reset();
    dynTris.reset();
    let sparkCount = 0;

    function pushSpark(x, y, z, size, alpha) {
      if (sparkCount >= 24) return;
      const p = sparkCount * 3;
      const m = sparkCount * 2;
      sparkPos[p] = x; sparkPos[p + 1] = y; sparkPos[p + 2] = z;
      sparkMeta[m] = size; sparkMeta[m + 1] = alpha;
      sparkCount++;
    }

    // 1. Champagne central crankshaft axis spine + axis end nodes
    dynLines.seg(0, CY0, Z_FLYWHEEL - 0.06, 0, CY0, Z_PULLEY + 0.08, 2, 0.92, 0);
    pushSpark(0, CY0, Z_PULLEY + 0.08, 7.0, 0.95);
    pushSpark(0, CY0, Z_FLYWHEEL - 0.04, 6.0, 0.72);

    // 2. Main bearing journals (solid occlusion + crisp wireframe)
    Z_MAINS.forEach((zm) => {
      dynTris.cylZ(0, CY0, zm - 0.052, zm + 0.052, 0.074, 12);
      dynLines.ringZ(0, CY0, zm - 0.052, 0.076, 12, 1, 0.70, 0);
      dynLines.ringZ(0, CY0, zm + 0.052, 0.076, 12, 1, 0.70, 0);
    });

    // 3. Cross-plane crankpins & sculpted teardrop counterweight webs
    for (let i = 0; i < 4; i++) {
      const zc = Z_THROWS[i];
      const phi = theta + CRANK_PHASES[i];
      const sx = Math.sin(phi), sy = Math.cos(phi);
      const px = -sy, py = sx;
      const cx = CRANK_R * sx, cy = CY0 + CRANK_R * sy;

      // Crankpin journal (solid occlusion + champagne accent rings)
      dynTris.cylZ(cx, cy, zc - 0.135, zc + 0.135, 0.064, 10);
      dynLines.ringZ(cx, cy, zc - 0.132, 0.066, 10, 2, 0.88, 0);
      dynLines.ringZ(cx, cy, zc + 0.132, 0.066, 10, 2, 0.88, 0);
      dynLines.seg(cx, cy, zc - 0.132, cx, cy, zc + 0.132, 2, 0.78, 0);

      // Teardrop counterweight shape in local throw plane
      const cwPts = [];
      // Pin end tip
      for (let k = -2; k <= 2; k++) {
        const a = (k / 2) * (Math.PI / 2);
        const lx = Math.sin(a) * 0.088;
        const ly = CRANK_R + Math.cos(a) * 0.088;
        cwPts.push([lx * sy + ly * sx, CY0 - lx * sx + ly * sy]);
      }
      // Broad counterweight arc opposite the crankpin
      for (let k = 0; k <= 6; k++) {
        const a = Math.PI / 2 + (k / 6) * Math.PI;
        const lx = Math.sin(a) * 0.21;
        const ly = Math.cos(a) * 0.255;
        cwPts.push([lx * sy + ly * sx, CY0 - lx * sx + ly * sy]);
      }

      [zc - 0.17, zc + 0.17].forEach((zw) => {
        dynTris.prismZ(cwPts, zw - 0.024, zw + 0.024);
        const ringF = cwPts.map(([x, y]) => [x, y, zw + 0.025]);
        ringF.push(ringF[0]);
        const ringB = cwPts.map(([x, y]) => [x, y, zw - 0.025]);
        ringB.push(ringB[0]);
        dynLines.poly(ringF, 1, 0.74, 0);
        dynLines.poly(ringB, 1, 0.56, 0);
        // Connect arm outline
        [0, 2, 4, 6, 8, 10].forEach((idx) => {
          const pt = cwPts[idx];
          if (pt) dynLines.seg(pt[0], pt[1], zw - 0.025, pt[0], pt[1], zw + 0.025, 1, 0.50, 0);
        });
      });
      // Throw arm reference line from crank center to pin center
      dynLines.seg(0, CY0, zc + 0.17, cx, cy, zc + 0.17, 1, 0.45, 0);
    }

    // 4. Rear Flywheel (double-concentric champagne drive ring + radial starter gear ticks)
    const fwR = 0.56;
    const fwInner = 0.48;
    const fwHub = 0.14;
    dynTris.cylZ(0, CY0, Z_FLYWHEEL - 0.04, Z_FLYWHEEL + 0.04, fwR * 0.99, 32);
    dynLines.ringZ(0, CY0, Z_FLYWHEEL + 0.042, fwR, 36, 2, 0.96, 0);
    dynLines.ringZ(0, CY0, Z_FLYWHEEL + 0.042, fwInner, 32, 2, 0.74, 0);
    dynLines.ringZ(0, CY0, Z_FLYWHEEL - 0.042, fwR, 36, 2, 0.65, 0);
    dynLines.ringZ(0, CY0, Z_FLYWHEEL + 0.042, fwHub, 18, 2, 0.85, 0);
    // Rotating flywheel teeth & 6 spoke/lightening rings
    for (let i = 0; i < 36; i++) {
      const a = theta + (i / 36) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      dynLines.seg(
        ca * fwR, CY0 + sa * fwR, Z_FLYWHEEL - 0.036,
        ca * fwR, CY0 + sa * fwR, Z_FLYWHEEL + 0.036,
        2, i % 3 === 0 ? 0.85 : 0.42, 0
      );
      if (i % 6 === 0) {
        const mx = ca * 0.31, my = CY0 + sa * 0.31;
        dynLines.ringZ(mx, my, Z_FLYWHEEL + 0.043, 0.072, 12, 1, 0.52, 0);
        dynLines.seg(ca * fwHub, CY0 + sa * fwHub, Z_FLYWHEEL + 0.043, ca * (fwInner - 0.02), CY0 + sa * (fwInner - 0.02), Z_FLYWHEEL + 0.043, 1, 0.62, 0);
      }
    }

    // 5. Front harmonic damper pulley + rotating spokes
    const puR = 0.215;
    dynTris.cylZ(0, CY0, Z_PULLEY - 0.032, Z_PULLEY + 0.032, puR, 20);
    dynLines.ringZ(0, CY0, Z_PULLEY + 0.034, puR, 24, 2, 0.92, 0);
    dynLines.ringZ(0, CY0, Z_PULLEY - 0.034, puR, 24, 1, 0.68, 0);
    dynLines.ringZ(0, CY0, Z_PULLEY + 0.034, 0.072, 14, 2, 0.84, 0);
    for (let i = 0; i < 6; i++) {
      const a = theta + (i / 6) * TAU;
      dynLines.seg(
        Math.cos(a) * 0.072, CY0 + Math.sin(a) * 0.072, Z_PULLEY + 0.035,
        Math.cos(a) * puR, CY0 + Math.sin(a) * puR, Z_PULLEY + 0.035,
        1, 0.72, 0
      );
    }

    // 6. Twin overhead camshafts + cam sprockets + rotating cam lobes (theta * 0.5)
    [-1, 1].forEach((side) => {
      const beta = side * (Math.PI / 4);
      const ux = Math.sin(beta), uy = Math.cos(beta);
      const camX = ux * S_CAM, camY = CY0 + uy * S_CAM;
      const zBack = Z_THROWS[3] - 0.24;
      const zFront = Z_PULLEY;
      dynLines.seg(camX, camY, zBack, camX, camY, zFront, 1, 0.56, 0);
      // Front cam sprocket
      const spR = 0.16;
      dynTris.cylZ(camX, camY, zFront - 0.02, zFront + 0.02, spR * 0.96, 18);
      dynLines.ringZ(camX, camY, zFront + 0.022, spR, 20, 1, 0.74, 0);
      dynLines.ringZ(camX, camY, zFront + 0.022, 0.045, 10, 2, 0.78, 0);
      for (let i = 0; i < 4; i++) {
        const a = theta * 0.5 + (i / 4) * TAU;
        dynLines.seg(
          camX + Math.cos(a) * 0.045, camY + Math.sin(a) * 0.045, zFront + 0.023,
          camX + Math.cos(a) * spR, camY + Math.sin(a) * spR, zFront + 0.023,
          1, 0.64, 0
        );
      }
      // Subtle cam lobes rotating at half crank speed over each cylinder
      CYLINDERS.filter((c) => c.side === side).forEach((cyl) => {
        const lobeA = theta * 0.5 - cyl.fire * 0.5;
        const lx = camX + Math.sin(lobeA) * 0.068;
        const ly = camY + Math.cos(lobeA) * 0.068;
        dynLines.ringZ(lx, ly, cyl.z, 0.036, 10, 1, 0.58, 0);
      });
    });

    // 7. Eight articulated connecting rods, pistons, and 720-degree ignition pulses
    CYLINDERS.forEach((cyl) => {
      const k = solveCylinder(cyl, theta);
      const fire = Math.min(1, k.fireIntensity * pulseGain);
      const zc = cyl.z;
      const rx = k.uy, ry = -k.ux;

      // Connecting rod vector (crankpin -> wrist pin)
      const dx = k.wx - k.cx;
      const dy = k.wy - k.cy;
      const rodLen = Math.hypot(dx, dy) || 1;
      const rux = dx / rodLen, ruy = dy / rodLen;
      const rpx = ruy, rpy = -rux;

      // Solid tapered rod occlusion prism
      const wBig = 0.056, wSmall = 0.030;
      const rodPts = [
        [k.cx - rpx * wBig, k.cy - rpy * wBig],
        [k.cx + rpx * wBig, k.cy + rpy * wBig],
        [k.wx + rpx * wSmall, k.wy + rpy * wSmall],
        [k.wx - rpx * wSmall, k.wy - rpy * wSmall],
      ];
      dynTris.prismZ(rodPts, zc - 0.024, zc + 0.024);

      // Connecting rod I-beam wireframe
      const rodF = rodPts.map(([x, y]) => [x, y, zc + 0.026]);
      rodF.push(rodF[0]);
      const rodB = rodPts.map(([x, y]) => [x, y, zc - 0.026]);
      rodB.push(rodB[0]);
      dynLines.poly(rodF, 1, 0.86, fire * 0.25);
      dynLines.poly(rodB, 1, 0.62, fire * 0.15);
      // Center I-beam spine
      dynLines.seg(
        k.cx + rux * 0.07, k.cy + ruy * 0.07, zc + 0.026,
        k.wx - rux * 0.04, k.wy - ruy * 0.04, zc + 0.026,
        1, 0.54, fire * 0.25
      );
      // Big-end cap & small-end wrist-pin collar
      dynLines.ringZ(k.cx, k.cy, zc + 0.028, 0.082, 12, 1, 0.82, 0);
      dynLines.ringZ(k.wx, k.wy, zc + 0.028, 0.044, 10, 1, 0.80, 0);

      // Piston solid occlusion cylinder
      dynTris.cylAxis(k.wx, k.wy, zc, k.ux, k.uy, PISTON_R * 0.99, PISTON_BOT, PISTON_TOP, 16);

      // Piston wireframe: crown, dual compression rings, oil ring, skirt, vertical ribs
      const crownS = k.s + PISTON_TOP;
      const ring1S = k.s + PISTON_TOP - 0.036;
      const ring2S = k.s + PISTON_TOP - 0.072;
      const skirtS = k.s + PISTON_BOT;
      dynLines.ringAxis(k.ux * crownS, CY0 + k.uy * crownS, zc, k.ux, k.uy, PISTON_R, 18, 1, 0.96, fire);
      dynLines.ringAxis(k.ux * ring1S, CY0 + k.uy * ring1S, zc, k.ux, k.uy, PISTON_R + 0.002, 18, 1, 0.84, fire * 0.75);
      dynLines.ringAxis(k.ux * ring2S, CY0 + k.uy * ring2S, zc, k.ux, k.uy, PISTON_R + 0.002, 18, 1, 0.68, fire * 0.35);
      dynLines.ringAxis(k.ux * skirtS, CY0 + k.uy * skirtS, zc, k.ux, k.uy, PISTON_R, 18, 1, 0.70, 0);
      // Piston crown crosshairs for crisp top readability
      dynLines.seg(
        k.ux * crownS - rx * PISTON_R * 0.75, CY0 + k.uy * crownS - ry * PISTON_R * 0.75, zc,
        k.ux * crownS + rx * PISTON_R * 0.75, CY0 + k.uy * crownS + ry * PISTON_R * 0.75, zc,
        1, 0.55, fire * 0.9
      );
      dynLines.seg(
        k.ux * crownS, CY0 + k.uy * crownS, zc - PISTON_R * 0.75,
        k.ux * crownS, CY0 + k.uy * crownS, zc + PISTON_R * 0.75,
        1, 0.55, fire * 0.9
      );
      // 6 vertical body ribs connecting crown to skirt
      for (let m = 0; m < 6; m++) {
        const a = (m / 6) * TAU;
        const ox = rx * Math.cos(a) * PISTON_R;
        const oy = ry * Math.cos(a) * PISTON_R;
        const oz = Math.sin(a) * PISTON_R;
        dynLines.seg(
          k.ux * skirtS + ox, CY0 + k.uy * skirtS + oy, zc + oz,
          k.ux * crownS + ox, CY0 + k.uy * crownS + oy, zc + oz,
          1, 0.62, fire * 0.45
        );
      }

      // 4-stroke power-stroke champagne combustion pulse inside cylinder chamber
      if (k.fireIntensity > 0.02) {
        const expand = 1 - k.fireIntensity;
        const ringR = 0.065 + expand * (BORE_R - 0.05);
        const pulseS = S_FIRE - expand * 0.08;
        dynLines.ringAxis(k.ux * pulseS, CY0 + k.uy * pulseS, zc, k.ux, k.uy, ringR, 20, 3, Math.min(1, fire * 1.25), 1);
        // Illuminated upper bore collar flash during ignition
        dynLines.ringAxis(k.ux * S_TOP, CY0 + k.uy * S_TOP, zc, k.ux, k.uy, BORE_R + 0.004, 20, 3, Math.min(1, fire * 0.9), 1);
        // Secondary wave near TDC
        const ringR2 = 0.035 + expand * (BORE_R * 0.78);
        dynLines.ringAxis(k.ux * (S_FIRE + 0.02), CY0 + k.uy * (S_FIRE + 0.02), zc, k.ux, k.uy, ringR2, 16, 3, Math.min(1, fire * 0.95), 1);
        // Bright ignition spark point at TDC crown
        pushSpark(k.ux * (S_FIRE + 0.03), CY0 + k.uy * (S_FIRE + 0.03), zc, 11.0 + k.fireIntensity * 16.0 * pulseGain, Math.min(1, fire * 1.1));
      }
    });

    return sparkCount;
  }

  /* ---------- WebGL shaders ---------- */
  const OCC_VS = `
    attribute vec3 aPos;
    uniform mat4 uMvp;
    varying float vModelZ;
    void main() {
      vModelZ = aPos.z;
      gl_Position = uMvp * vec4(aPos, 1.0);
    }
  `;
  const OCC_FS = `
    precision mediump float;
    uniform float uScanZ;
    uniform float uScanActive;
    varying float vModelZ;
    void main() {
      if (uScanActive > 0.5 && vModelZ > uScanZ) discard;
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    }
  `;

  const LINE_VS = `
    attribute vec3 aPos;
    attribute vec3 aRole;
    uniform mat4 uMvp;
    uniform mat4 uMv;
    varying vec3 vRole;
    varying float vDepth;
    varying float vModelZ;
    void main() {
      vec4 mvPos = uMv * vec4(aPos, 1.0);
      vDepth = -mvPos.z;
      vModelZ = aPos.z;
      vRole = aRole;
      gl_Position = uMvp * vec4(aPos, 1.0);
    }
  `;
  const LINE_FS = `
    precision mediump float;
    uniform vec3 uLineCol;
    uniform vec3 uGoldCol;
    uniform float uIsLight;
    uniform float uScanZ;
    uniform float uScanActive;
    varying vec3 vRole;
    varying float vDepth;
    varying float vModelZ;
    void main() {
      if (uScanActive > 0.5 && vModelZ > uScanZ) discard;

      float depthFade = clamp(1.42 - (vDepth - 2.65) * 0.28, 0.30, 1.0);
      float kind = vRole.x;
      float baseAlpha = vRole.y;
      float fireAmt = vRole.z;

      vec3 col = uLineCol;
      float alpha = baseAlpha * depthFade;

      if (kind < 0.5) {
        // Static cutaway block & sleeves
        alpha = mix(alpha * 1.05, min(0.82, alpha * 1.42), uIsLight);
      } else if (kind < 1.5) {
        // Dynamic pistons, rods, counterweights (blends to champagne on power stroke)
        col = mix(uLineCol, uGoldCol, clamp(fireAmt * 0.94, 0.0, 1.0));
        alpha = min(1.0, baseAlpha * mix(0.80, 1.0, depthFade) + fireAmt * 0.30);
      } else if (kind < 2.5) {
        // Champagne crankshaft / flywheel / pulley accents
        col = uGoldCol;
        alpha = min(1.0, baseAlpha * mix(0.74, 1.0, depthFade));
      } else {
        // Active combustion pulse rings
        col = uGoldCol;
        alpha = min(1.0, baseAlpha);
      }

      if (uScanActive > 0.5) {
        float dist = uScanZ - vModelZ;
        float front = exp(-(dist * dist) / 0.028);
        col = mix(col, uGoldCol, front * 0.92);
        alpha = min(1.0, alpha + front * 0.55);
      }

      gl_FragColor = vec4(col, alpha);
    }
  `;

  const PT_VS = `
    attribute vec3 aPos;
    attribute vec2 aPt;
    uniform mat4 uMvp;
    uniform float uDpr;
    varying float vAlpha;
    varying float vModelZ;
    void main() {
      vAlpha = aPt.y;
      vModelZ = aPos.z;
      gl_Position = uMvp * vec4(aPos, 1.0);
      gl_PointSize = aPt.x * uDpr;
    }
  `;
  const PT_FS = `
    precision mediump float;
    uniform vec3 uGoldCol;
    uniform float uScanZ;
    uniform float uScanActive;
    varying float vAlpha;
    varying float vModelZ;
    void main() {
      if (uScanActive > 0.5 && vModelZ > uScanZ) discard;
      vec2 d = gl_PointCoord - vec2(0.5);
      float r = length(d) * 2.0;
      if (r > 1.0) discard;
      float core = smoothstep(0.42, 0.0, r);
      float halo = smoothstep(1.0, 0.12, r) * 0.45;
      gl_FragColor = vec4(uGoldCol, (core + halo) * vAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  /* ---------- WebGL V8 renderer ---------- */
  function createWebGLRenderer(canvas, staticGeo) {
    const gl =
      canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }) ||
      canvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;

    const occProg = linkProgram(gl, OCC_VS, OCC_FS);
    const lineProg = linkProgram(gl, LINE_VS, LINE_FS);
    const ptProg = linkProgram(gl, PT_VS, PT_FS);
    if (!occProg || !lineProg || !ptProg) return null;

    const locs = {
      occ: {
        aPos: gl.getAttribLocation(occProg, 'aPos'),
        uMvp: gl.getUniformLocation(occProg, 'uMvp'),
        uScanZ: gl.getUniformLocation(occProg, 'uScanZ'),
        uScanActive: gl.getUniformLocation(occProg, 'uScanActive'),
      },
      line: {
        aPos: gl.getAttribLocation(lineProg, 'aPos'),
        aRole: gl.getAttribLocation(lineProg, 'aRole'),
        uMvp: gl.getUniformLocation(lineProg, 'uMvp'),
        uMv: gl.getUniformLocation(lineProg, 'uMv'),
        uLineCol: gl.getUniformLocation(lineProg, 'uLineCol'),
        uGoldCol: gl.getUniformLocation(lineProg, 'uGoldCol'),
        uIsLight: gl.getUniformLocation(lineProg, 'uIsLight'),
        uScanZ: gl.getUniformLocation(lineProg, 'uScanZ'),
        uScanActive: gl.getUniformLocation(lineProg, 'uScanActive'),
      },
      pt: {
        aPos: gl.getAttribLocation(ptProg, 'aPos'),
        aPt: gl.getAttribLocation(ptProg, 'aPt'),
        uMvp: gl.getUniformLocation(ptProg, 'uMvp'),
        uDpr: gl.getUniformLocation(ptProg, 'uDpr'),
        uGoldCol: gl.getUniformLocation(ptProg, 'uGoldCol'),
        uScanZ: gl.getUniformLocation(ptProg, 'uScanZ'),
        uScanActive: gl.getUniformLocation(ptProg, 'uScanActive'),
      },
    };

    const makeBuf = (data, usage) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      return b;
    };

    const dynLines = createLineWriter(9000);
    const dynTris = createTriWriter(9000);
    const sparkPos = new Float32Array(24 * 3);
    const sparkMeta = new Float32Array(24 * 2);

    const staticLinePosBuf = makeBuf(staticGeo.linePos, gl.STATIC_DRAW);
    const staticLineRoleBuf = makeBuf(staticGeo.lineRole, gl.STATIC_DRAW);
    const staticTriBuf = makeBuf(staticGeo.triPos, gl.STATIC_DRAW);

    const dynLinePosBuf = makeBuf(dynLines.pos, gl.DYNAMIC_DRAW);
    const dynLineRoleBuf = makeBuf(dynLines.role, gl.DYNAMIC_DRAW);
    const dynTriBuf = makeBuf(dynTris.pos, gl.DYNAMIC_DRAW);
    const sparkPosBuf = makeBuf(sparkPos, gl.DYNAMIC_DRAW);
    const sparkMetaBuf = makeBuf(sparkMeta, gl.DYNAMIC_DRAW);

    return {
      mode: 'webgl',
      render(state) {
        const w = state.w, h = state.h, dpr = state.dpr;
        if (w < 4 || h < 4) return;
        const aspect = w / h;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Adaptive camera distance keeps full V8 framed with breathing room across desktop and mobile
        const distScale = aspect < 1.15 ? 1.18 / Math.max(0.72, aspect) : 1.0;
        const camDist = 4.78 * distScale;
        const yaw = -0.58 + state.swayYaw + state.ptrX;
        const pitch = 0.32 + state.swayPitch + state.ptrY;
        const target = [0.02, -0.02, -0.02];
        const eye = [
          target[0] + Math.sin(yaw) * Math.cos(pitch) * camDist,
          target[1] + Math.sin(pitch) * camDist,
          target[2] + Math.cos(yaw) * Math.cos(pitch) * camDist,
        ];
        const proj = mat4Perspective((34 * Math.PI) / 180, aspect, 0.5, 20.0);
        const view = mat4LookAt(eye, target, [0, 1, 0]);
        const mvp = mat4Multiply(proj, view);

        const sparkCount = updateDynamicGeometry(state.theta, state.pulseGain, dynLines, dynTris, sparkPos, sparkMeta);

        gl.bindBuffer(gl.ARRAY_BUFFER, dynLinePosBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynLines.pos.subarray(0, dynLines.count * 3));
        gl.bindBuffer(gl.ARRAY_BUFFER, dynLineRoleBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynLines.role.subarray(0, dynLines.count * 3));
        gl.bindBuffer(gl.ARRAY_BUFFER, dynTriBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynTris.pos.subarray(0, dynTris.count * 3));
        if (sparkCount > 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, sparkPosBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkPos.subarray(0, sparkCount * 3));
          gl.bindBuffer(gl.ARRAY_BUFFER, sparkMetaBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkMeta.subarray(0, sparkCount * 2));
        }

        const scanActive = state.intro < 1 ? 1.0 : 0.0;
        const scanZ = -1.55 + state.intro * 3.15;
        const isLight = theme.isLight ? 1.0 : 0.0;

        // Pass 1: depth-only solid occlusion for pistons, rods, counterweights, journals, flywheel, sump cross-ribs
        gl.useProgram(occProg);
        gl.uniformMatrix4fv(locs.occ.uMvp, false, mvp);
        gl.uniform1f(locs.occ.uScanZ, scanZ);
        gl.uniform1f(locs.occ.uScanActive, scanActive);
        gl.colorMask(false, false, false, false);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.6, 1.6);
        gl.enableVertexAttribArray(locs.occ.aPos);

        if (staticGeo.triCount > 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, staticTriBuf);
          gl.vertexAttribPointer(locs.occ.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.TRIANGLES, 0, staticGeo.triCount);
        }
        if (dynTris.count > 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, dynTriBuf);
          gl.vertexAttribPointer(locs.occ.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.TRIANGLES, 0, dynTris.count);
        }

        // Pass 2: wireframe hierarchy (static cutaway block + dynamic reciprocating V8)
        gl.colorMask(true, true, true, true);
        gl.depthMask(false);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(lineProg);
        gl.uniformMatrix4fv(locs.line.uMvp, false, mvp);
        gl.uniformMatrix4fv(locs.line.uMv, false, view);
        gl.uniform3fv(locs.line.uLineCol, theme.line);
        gl.uniform3fv(locs.line.uGoldCol, theme.gold);
        gl.uniform1f(locs.line.uIsLight, isLight);
        gl.uniform1f(locs.line.uScanZ, scanZ);
        gl.uniform1f(locs.line.uScanActive, scanActive);
        gl.enableVertexAttribArray(locs.line.aPos);
        gl.enableVertexAttribArray(locs.line.aRole);

        gl.bindBuffer(gl.ARRAY_BUFFER, staticLinePosBuf);
        gl.vertexAttribPointer(locs.line.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, staticLineRoleBuf);
        gl.vertexAttribPointer(locs.line.aRole, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINES, 0, staticGeo.lineCount);

        gl.bindBuffer(gl.ARRAY_BUFFER, dynLinePosBuf);
        gl.vertexAttribPointer(locs.line.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, dynLineRoleBuf);
        gl.vertexAttribPointer(locs.line.aRole, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINES, 0, dynLines.count);

        // Pass 3: anti-aliased champagne spark & crankshaft axis nodes
        if (sparkCount > 0) {
          gl.useProgram(ptProg);
          gl.disableVertexAttribArray(locs.line.aRole);
          gl.uniformMatrix4fv(locs.pt.uMvp, false, mvp);
          gl.uniform1f(locs.pt.uDpr, dpr);
          gl.uniform3fv(locs.pt.uGoldCol, theme.gold);
          gl.uniform1f(locs.pt.uScanZ, scanZ);
          gl.uniform1f(locs.pt.uScanActive, scanActive);
          gl.enableVertexAttribArray(locs.pt.aPos);
          gl.enableVertexAttribArray(locs.pt.aPt);
          gl.bindBuffer(gl.ARRAY_BUFFER, sparkPosBuf);
          gl.vertexAttribPointer(locs.pt.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, sparkMetaBuf);
          gl.vertexAttribPointer(locs.pt.aPt, 2, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.POINTS, 0, sparkCount);
          gl.disableVertexAttribArray(locs.pt.aPt);
        }

        gl.depthMask(true);
      },
    };
  }

  /* ---------- Compact 2D front-elevation 90-degree V-cutaway LOD (< 160px) ---------- */
  function createCompact2DRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const banks = [
      { beta: -Math.PI / 4, fire: (3 * Math.PI) / 4 },
      { beta: Math.PI / 4, fire: (1 * Math.PI) / 4 },
    ];
    const rCrank = 0.18;
    const lRod = 0.56;
    const rBore = 0.18;
    const rPiston = 0.145;

    return {
      mode: '2d-compact',
      render(state) {
        const w = state.w, h = state.h;
        if (w < 4 || h < 4) return;
        ctx.clearRect(0, 0, w, h);
        const s = Math.min(w, h) * 0.44;
        const ox = w * 0.5;
        const oy = h * 0.72;
        const toX = (x) => ox + x * s;
        const toY = (y) => oy - y * s;
        const lw = Math.max(1, Math.min(1.5, w / 68));

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outer V-block cutaway silhouette & crankcase ring
        ctx.strokeStyle = theme.lineMutedCss;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(toX(0), toY(0), 0.34 * s, 0, TAU);
        ctx.stroke();

        // Spinning champagne flywheel/crank ring
        ctx.strokeStyle = theme.goldCss;
        ctx.lineWidth = lw * 1.15;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(toX(0), toY(0), 0.25 * s, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const phi = state.theta;
        const cx = rCrank * Math.sin(phi);
        const cy = rCrank * Math.cos(phi);

        banks.forEach((b) => {
          const ux = Math.sin(b.beta), uy = Math.cos(b.beta);
          const rx = uy, ry = -ux;
          const rel = phi - b.beta;
          const dist = rCrank * Math.cos(rel) + Math.sqrt(Math.max(0.0001, lRod * lRod - rCrank * rCrank * Math.sin(rel) * Math.sin(rel)));
          const wx = ux * dist, wy = uy * dist;

          const tMod = ((state.theta % TAU) + TAU) % TAU;
          const dFire = ((tMod - b.fire) + TAU) % TAU;
          const fire = dFire < 1.15 ? Math.pow(1 - dFire / 1.15, 1.8) * state.pulseGain : 0;

          // Cutaway bore walls
          ctx.strokeStyle = theme.lineMutedCss;
          ctx.lineWidth = lw;
          const s0 = 0.36, s1 = 0.96;
          [-rBore, rBore].forEach((off) => {
            ctx.beginPath();
            ctx.moveTo(toX(ux * s0 + rx * off), toY(uy * s0 + ry * off));
            ctx.lineTo(toX(ux * s1 + rx * off), toY(uy * s1 + ry * off));
            ctx.stroke();
          });
          // Top cylinder head cap
          ctx.beginPath();
          ctx.moveTo(toX(ux * s1 - rx * rBore), toY(uy * s1 - ry * rBore));
          ctx.lineTo(toX(ux * s1 + rx * rBore), toY(uy * s1 + ry * rBore));
          ctx.stroke();

          // Connecting rod
          ctx.strokeStyle = theme.lineCss;
          ctx.lineWidth = lw * 1.25;
          ctx.beginPath();
          ctx.moveTo(toX(cx), toY(cy));
          ctx.lineTo(toX(wx), toY(wy));
          ctx.stroke();

          // Piston rectangle with compression ring line
          const pBot = dist - 0.10;
          const pTop = dist + 0.12;
          ctx.beginPath();
          ctx.moveTo(toX(ux * pBot - rx * rPiston), toY(uy * pBot - ry * rPiston));
          ctx.lineTo(toX(ux * pTop - rx * rPiston), toY(uy * pTop - ry * rPiston));
          ctx.lineTo(toX(ux * pTop + rx * rPiston), toY(uy * pTop + ry * rPiston));
          ctx.lineTo(toX(ux * pBot + rx * rPiston), toY(uy * pBot + ry * rPiston));
          ctx.closePath();
          ctx.stroke();

          // Compression ring groove (blends champagne on power stroke)
          const rS = pTop - 0.04;
          ctx.strokeStyle = fire > 0.1 ? theme.goldCss : theme.lineCss;
          ctx.globalAlpha = fire > 0.1 ? Math.min(1, 0.5 + fire * 0.5) : 0.72;
          ctx.beginPath();
          ctx.moveTo(toX(ux * rS - rx * rPiston), toY(uy * rS - ry * rPiston));
          ctx.lineTo(toX(ux * rS + rx * rPiston), toY(uy * rS + ry * rPiston));
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Alternating TDC ignition pulse spark
          if (fire > 0.05) {
            const sparkX = toX(ux * 0.89);
            const sparkY = toY(uy * 0.89);
            ctx.strokeStyle = theme.goldCss;
            ctx.globalAlpha = Math.min(1, fire);
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, (0.04 + (1 - fire) * 0.11) * s, 0, TAU);
            ctx.stroke();
            ctx.fillStyle = theme.goldCss;
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, Math.max(1.8, 0.032 * s), 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        });

        // Crank arm & champagne crankpin dot
        ctx.strokeStyle = theme.goldCss;
        ctx.lineWidth = lw * 1.2;
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        ctx.lineTo(toX(cx), toY(cy));
        ctx.stroke();

        ctx.fillStyle = theme.goldCss;
        ctx.beginPath();
        ctx.arc(toX(cx), toY(cy), Math.max(2.2, 0.04 * s), 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(toX(0), toY(0), Math.max(1.8, 0.03 * s), 0, TAU);
        ctx.fill();
      },
    };
  }

  /* ---------- Canvas 2D 3/4 perspective fallback (if WebGL is unavailable) ---------- */
  function createFallback2DRenderer(canvas, staticGeo) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const dynLines = createLineWriter(9000);
    const dynTris = createTriWriter(128);
    const sparkPos = new Float32Array(24 * 3);
    const sparkMeta = new Float32Array(24 * 2);

    return {
      mode: '2d-fallback',
      render(state) {
        const w = state.w, h = state.h;
        if (w < 4 || h < 4) return;
        ctx.clearRect(0, 0, w, h);
        const yaw = -0.58 + state.swayYaw + state.ptrX;
        const pitch = 0.34 + state.swayPitch + state.ptrY;
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);
        const dist = 4.3 * (w / h < 1.15 ? 1.15 / Math.max(0.72, w / h) : 1.0);
        const scale = Math.min(w, h) * 1.55;
        const proj = (x, y, z) => {
          const ty = y + 0.09;
          const x1 = x * cy - z * sy;
          const z1 = x * sy + z * cy;
          const y2 = ty * cp - z1 * sp;
          const z2 = ty * sp + z1 * cp + dist;
          const f = 1 / Math.max(0.5, z2);
          return [w * 0.5 + x1 * f * scale, h * 0.5 - y2 * f * scale];
        };

        const strokeBuf = (pos, role, count) => {
          ctx.lineWidth = 1;
          for (let i = 0; i < count; i += 2) {
            const p = i * 3;
            const kind = role[p];
            const alpha = role[p + 1];
            const fire = role[p + 2];
            const a = proj(pos[p], pos[p + 1], pos[p + 2]);
            const b = proj(pos[p + 3], pos[p + 4], pos[p + 5]);
            ctx.strokeStyle = (kind >= 2 || fire > 0.35) ? theme.goldCss : (kind < 0.5 ? theme.lineMutedCss : theme.lineCss);
            ctx.globalAlpha = Math.max(0.12, Math.min(1, alpha));
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        };

        strokeBuf(staticGeo.linePos, staticGeo.lineRole, staticGeo.lineCount);
        const sparkCount = updateDynamicGeometry(state.theta, state.pulseGain, dynLines, dynTris, sparkPos, sparkMeta);
        strokeBuf(dynLines.pos, dynLines.role, dynLines.count);
        for (let i = 0; i < sparkCount; i++) {
          const p = proj(sparkPos[i * 3], sparkPos[i * 3 + 1], sparkPos[i * 3 + 2]);
          ctx.fillStyle = theme.goldCss;
          ctx.globalAlpha = sparkMeta[i * 2 + 1];
          ctx.beginPath();
          ctx.arc(p[0], p[1], Math.max(2, sparkMeta[i * 2] * 0.25), 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    };
  }

  /* ---------- instance controller ---------- */
  const staticGeo = buildStaticGeometry();
  const instances = [];

  function initInstance(canvas) {
    const initialTier = getTierProfile(canvas.dataset.engineTier);
    const state = {
      canvas,
      w: 0,
      h: 0,
      dpr: 1,
      visible: false,
      hovered: false,
      hoverAmt: 0,
      startedAt: 0,
      intro: reducedMotion ? 1 : 0,
      theta: reducedMotion ? Math.PI * 0.28 : 0.42, // crisp mid-stroke firing pose for reduced-motion
      time: 0,
      speedMult: initialTier.speed,
      targetSpeed: initialTier.speed,
      pulseGain: initialTier.pulse,
      targetPulse: initialTier.pulse,
      swayYaw: 0,
      swayPitch: 0,
      ptrX: 0,
      ptrY: 0,
      targetPtrX: 0,
      targetPtrY: 0,
      renderer: null,
      isCompact: false,
    };

    const pickRenderer = () => {
      const compact = Math.min(state.w, state.h) < 160;
      if (state.renderer && state.isCompact === compact) return;
      state.isCompact = compact;
      if (compact) {
        state.renderer = createCompact2DRenderer(canvas);
      } else {
        state.renderer = createWebGLRenderer(canvas, staticGeo) || createFallback2DRenderer(canvas, staticGeo);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      state.w = Math.round(rect.width || canvas.clientWidth || 0);
      state.h = Math.round(rect.height || canvas.clientHeight || 0);
      if (state.w < 4 || state.h < 4) return;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(state.w * state.dpr);
      canvas.height = Math.round(state.h * state.dpr);
      pickRenderer();
      if (state.renderer && state.renderer.mode !== 'webgl') {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      }
      if (state.renderer && (reducedMotion || !state.visible)) {
        state.renderer.render(state);
      }
    };

    resize();
    new ResizeObserver(resize).observe(canvas);

    // Sync tier cadence from custom event
    const onTier = (e) => {
      const profile = getTierProfile(e && e.detail ? e.detail.tier : canvas.dataset.engineTier);
      state.targetSpeed = profile.speed;
      state.targetPulse = profile.pulse;
    };
    window.addEventListener('apex:tier-change', onTier);
    canvas.addEventListener('apex:tier-change', onTier);

    if (!reducedMotion) {
      const host = canvas.closest('.page-hero, .simulator-card, .method-step') || canvas;
      host.addEventListener('pointerenter', () => { state.hovered = true; });
      host.addEventListener('pointerleave', () => {
        state.hovered = false;
        state.targetPtrX = 0;
        state.targetPtrY = 0;
      });
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        state.targetPtrX = nx * 0.62;
        state.targetPtrY = -ny * 0.28;
      }, { passive: true });
    }

    themeListeners.add(() => {
      if (state.renderer && (reducedMotion || !state.visible)) {
        state.renderer.render(state);
      }
    });

    instances.push(state);
  }

  canvases.forEach(initInstance);

  if (reducedMotion) {
    instances.forEach((s) => { if (s.renderer) s.renderer.render(s); });
    return;
  }

  const INTRO_MS = 1800;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const inst = instances.find((s) => s.canvas === entry.target);
      if (!inst) return;
      inst.visible = entry.isIntersecting;
      if (entry.isIntersecting && !inst.startedAt) inst.startedAt = performance.now();
    });
  }, { rootMargin: '120px 0px', threshold: 0.05 });
  instances.forEach((s) => io.observe(s.canvas));

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(64, now - last);
    last = now;
    if (!document.hidden) {
      instances.forEach((s) => {
        if (!s.visible || !s.renderer) return;
        if (!s.startedAt) s.startedAt = now;
        const rawIntro = Math.min(1, (now - s.startedAt) / INTRO_MS);
        s.intro = easeOutCubic(rawIntro);
        s.hoverAmt += ((s.hovered ? 1 : 0) - s.hoverAmt) * 0.08;
        s.speedMult += (s.targetSpeed - s.speedMult) * 0.06;
        s.pulseGain += (s.targetPulse - s.pulseGain) * 0.06;
        s.ptrX += (s.targetPtrX - s.ptrX) * 0.06;
        s.ptrY += (s.targetPtrY - s.ptrY) * 0.06;

        // Smooth startup ramp during intro scan + subtle hover cadence lift
        const ramp = 0.25 + 0.75 * s.intro;
        s.theta += dt * BASE_OMEGA * s.speedMult * (1 + s.hoverAmt * 0.22) * ramp;
        s.time += dt;
        s.swayYaw = Math.sin(s.time * 0.00038) * 0.14;
        s.swayPitch = Math.sin(s.time * 0.00029 + 0.8) * 0.04;

        s.renderer.render(s);
      });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
