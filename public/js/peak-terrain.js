/* Apex WebGL alpine wireframe renderer for <canvas data-wf="peak">.
   Two-pass hidden-line terrain (solid pitch depth occlusion + illuminated edges +
   foreground vertex nodes) with exact 3D-to-2D summit tracking for the hero callout.
   Includes a lightweight Canvas 2D fallback if WebGL is unavailable. */
(function () {
  'use strict';

  window.ApexPeakTerrain = true;

  const canvases = document.querySelectorAll('canvas[data-wf="peak"]');
  if (!canvases.length) return;

  const TAU = Math.PI * 2;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallViewport = window.matchMedia('(max-width: 768px)').matches;

  /* ---------- theme color helpers ---------- */
  function parseColor(raw, fallback) {
    if (!raw) return fallback;
    const s = raw.trim();
    if (s.startsWith('#')) {
      let hex = s.slice(1);
      if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      }
      if (hex.length === 6) {
        const n = parseInt(hex, 16);
        if (!Number.isNaN(n)) {
          return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
        }
      }
    }
    const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) {
      return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
    }
    return fallback;
  }

  const theme = {
    isLight: false,
    bg: [4 / 255, 4 / 255, 5 / 255],
    line: [0.96, 0.95, 0.94],
    gold: [223 / 255, 195 / 255, 138 / 255],
    bgCss: '#040405',
    lineCss: 'rgba(245,243,239,0.65)',
    goldCss: '#DFC38A',
  };

  const listeners = new Set();
  function readTheme() {
    const root = document.documentElement;
    const css = getComputedStyle(root);
    const isLight = root.getAttribute('data-theme') === 'light';
    theme.isLight = isLight;
    theme.bgCss = css.getPropertyValue('--bg-pitch').trim() || (isLight ? '#F9F9FB' : '#040405');
    theme.goldCss = css.getPropertyValue('--champagne').trim() || (isLight ? '#B89655' : '#DFC38A');
    theme.bg = parseColor(theme.bgCss, isLight ? [0.976, 0.976, 0.984] : [0.016, 0.016, 0.02]);
    theme.gold = parseColor(theme.goldCss, isLight ? [0.72, 0.59, 0.33] : [0.875, 0.765, 0.54]);
    const textCol = css.getPropertyValue(isLight ? '--text-white' : '--text-ivory').trim();
    theme.line = parseColor(textCol, isLight ? [0.04, 0.04, 0.06] : [0.96, 0.95, 0.94]);
    theme.lineCss = isLight ? 'rgba(10,10,14,0.58)' : 'rgba(245,243,239,0.65)';
    listeners.forEach((fn) => fn());
  }
  readTheme();
  new MutationObserver(readTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  /* ---------- deterministic 2D noise & ridged multifractal ---------- */
  const PERM = new Uint8Array(512);
  (function initPerm() {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    let seed = 133742;
    for (let i = 255; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  })();

  function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function grad2(hash, x, y) {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
  }
  function noise2(x, y) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const aa = PERM[PERM[X] + Y];
    const ab = PERM[PERM[X] + Y + 1];
    const ba = PERM[PERM[X + 1] + Y];
    const bb = PERM[PERM[X + 1] + Y + 1];
    const x1 = lerp(grad2(aa, xf, yf), grad2(ba, xf - 1, yf), u);
    const x2 = lerp(grad2(ab, xf, yf - 1), grad2(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v) * 0.45;
  }

  function ridgedFbm(x, z, octaves) {
    let sum = 0;
    let amp = 0.5;
    let freq = 1.0;
    let weight = 1.0;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      let n = 1.0 - Math.abs(noise2(x * freq, z * freq));
      n = Math.max(0, n);
      n = n * n * weight;
      weight = Math.min(1.0, Math.max(0.15, n * 1.85));
      sum += n * amp;
      norm += amp;
      freq *= 2.08;
      amp *= 0.5;
    }
    return norm > 0 ? sum / norm : 0;
  }

  function hashGrid(i, j, salt) {
    let h = (i * 374761393 + j * 668265263 + salt * 1442695041) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    h = h ^ (h >>> 16);
    return ((h & 0xffff) / 65535) * 2 - 1;
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  /* ---------- sculpted alpine heightfield ---------- */
  const SUMMIT_X = 0.42;
  const SUMMIT_Z = -0.20;

  function sampleHeight(x, z) {
    const dx = x - SUMMIT_X;
    const dz = z - SUMMIT_Z;

    // Slight domain warp so ridge spines curve organically like real alpine rock
    const warpX = noise2(x * 1.15 + 4.2, z * 1.15 - 2.1) * 0.12;
    const warpZ = noise2(x * 1.15 - 1.7, z * 1.15 + 5.8) * 0.10;
    const wx = dx + warpX * smoothstep(0.05, 0.45, Math.hypot(dx, dz));
    const wz = dz + warpZ * smoothstep(0.05, 0.45, Math.hypot(dx, dz));
    const rMain = Math.hypot(wx * 0.96, wz * 1.16);

    // Dominant sharp Matterhorn-style alpine summit + steep spire
    const mainBody = 1.24 * Math.exp(-Math.pow(rMain, 1.06) / 0.50);
    const pinnacle = 0.34 * Math.exp(-(rMain * rMain) / 0.028);

    // Three radiating diagonal ridge spines (aretes) descending from the summit
    const ang = Math.atan2(wz, wx);
    const spine1 = Math.pow(0.5 + 0.5 * Math.cos(ang - 2.95), 7.0);  // sweeping left ridgeline
    const spine2 = Math.pow(0.5 + 0.5 * Math.cos(ang + 0.42), 5.5);  // front-right flank ridge
    const spine3 = Math.pow(0.5 + 0.5 * Math.cos(ang - 1.65), 6.5);  // front-center buttress
    const spineMask = Math.exp(-rMain / 0.92) * smoothstep(0.02, 0.18, rMain);
    const aretes = (spine1 * 0.30 + spine2 * 0.25 + spine3 * 0.22) * spineMask;

    // Stepped jagged sub-peaks trailing off to the left midground
    const s1 = 0.46 * Math.exp(-Math.pow(Math.hypot((x + 0.26) * 0.95, (z + 0.24) * 1.65), 1.18) / 0.28);
    const s2 = 0.34 * Math.exp(-Math.pow(Math.hypot((x + 0.88) * 0.90, (z + 0.14) * 1.60), 1.18) / 0.30);
    const s3 = 0.22 * Math.exp(-Math.pow(Math.hypot((x + 1.48) * 0.85, (z + 0.02) * 1.55), 1.18) / 0.34);
    const shoulders = s1 + s2 + s3;

    // Low rolling foreground ridges separated by a dark valley trough
    const fgWave = 0.12 * Math.exp(-((z - 1.08) * (z - 1.08)) / 0.26) * (0.65 + 0.35 * Math.cos(x * 2.55 - 0.5));

    // Multi-octave ridged turbulence for sharp alpine facets and vertical ribs
    const ridgeMacro = ridgedFbm(x * 1.35 + 3.1, z * 1.35 - 1.7, 5);
    const ridgeFine = ridgedFbm(x * 3.45 + 7.4, z * 3.45 + 2.3, 3);
    const peakFactor = Math.min(1.0, (mainBody + shoulders * 0.85) / 1.15);
    const summitQuiet = smoothstep(0.015, 0.11, rMain);
    const crags = (ridgeMacro * (0.09 + 0.46 * peakFactor) + ridgeFine * (0.025 + 0.14 * peakFactor)) * (0.25 + 0.75 * summitQuiet);

    // Outer perimeter taper so far horizon and extreme edges settle cleanly
    const xFade = 1.0 - smoothstep(1.88, 2.34, Math.abs(x));
    const zBackFade = 1.0 - smoothstep(1.38, 1.94, -z);
    const edgeScale = 0.15 + 0.85 * xFade * zBackFade;

    const raw = (mainBody + pinnacle + aretes + shoulders + fgWave + crags) * edgeScale - 0.22;
    return raw;
  }

  /* ---------- build triangulated terrain mesh ---------- */
  function buildTerrainMesh(n) {
    const spanX = 2.35;
    const spanZ = 1.95;
    const cols = n + 1;
    const vertCount = cols * cols;
    const stepX = (2 * spanX) / n;
    const stepZ = (2 * spanZ) / n;

    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const meta = new Float32Array(vertCount * 3); // [normHeight, ridgeWeight, fgWeight]

    let minY = Infinity;
    let maxY = -Infinity;
    let summitIdx = 0;

    for (let j = 0; j <= n; j++) {
      const baseZ = -spanZ + stepZ * j;
      for (let i = 0; i <= n; i++) {
        const baseX = -spanX + stepX * i;
        const idx = j * cols + i;
        const interior = i > 0 && i < n && j > 0 && j < n ? 1 : 0;
        const jx = interior * hashGrid(i, j, 1) * 0.18 * stepX;
        const jz = interior * hashGrid(i, j, 2) * 0.18 * stepZ;
        const x = baseX + jx;
        const z = baseZ + jz;
        const y = sampleHeight(x, z);

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        if (y < minY) minY = y;
        if (y > maxY) {
          maxY = y;
          summitIdx = idx;
        }
      }
    }

    const yRange = Math.max(0.001, maxY - minY);
    const summitPos = [
      positions[summitIdx * 3],
      positions[summitIdx * 3 + 1],
      positions[summitIdx * 3 + 2],
    ];

    // Elevation-aware triangulation (split along smaller elevation delta for crisp ridges)
    const triIndices = new Uint16Array(n * n * 6);
    const edgeSet = new Set();
    const edgeList = [];

    function addEdge(a, b) {
      const lo = a < b ? a : b;
      const hi = a < b ? b : a;
      const key = (lo << 16) | hi;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edgeList.push(lo, hi);
      }
    }

    let tPtr = 0;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const a = j * cols + i;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;

        const d1 = Math.abs(positions[a * 3 + 1] - positions[d * 3 + 1]);
        const d2 = Math.abs(positions[b * 3 + 1] - positions[c * 3 + 1]);

        if (d1 <= d2) {
          triIndices[tPtr++] = a; triIndices[tPtr++] = c; triIndices[tPtr++] = d;
          triIndices[tPtr++] = a; triIndices[tPtr++] = d; triIndices[tPtr++] = b;
          addEdge(a, d);
        } else {
          triIndices[tPtr++] = a; triIndices[tPtr++] = c; triIndices[tPtr++] = b;
          triIndices[tPtr++] = b; triIndices[tPtr++] = c; triIndices[tPtr++] = d;
          addEdge(b, c);
        }
        addEdge(a, b);
        addEdge(a, c);
        if (i === n - 1) addEdge(b, d);
        if (j === n - 1) addEdge(c, d);
      }
    }

    // Smooth area-weighted vertex normals
    for (let t = 0; t < triIndices.length; t += 3) {
      const ia = triIndices[t] * 3;
      const ib = triIndices[t + 1] * 3;
      const ic = triIndices[t + 2] * 3;
      const ux = positions[ib] - positions[ia];
      const uy = positions[ib + 1] - positions[ia + 1];
      const uz = positions[ib + 2] - positions[ia + 2];
      const vx = positions[ic] - positions[ia];
      const vy = positions[ic + 1] - positions[ia + 1];
      const vz = positions[ic + 2] - positions[ia + 2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;

      normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
      normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
      normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
    }

    const fgPoints = [];
    let comp0 = null;
    let comp1 = null;
    let comp2 = null;

    for (let v = 0; v < vertCount; v++) {
      const vi = v * 3;
      const nx = normals[vi];
      const ny = normals[vi + 1];
      const nz = normals[vi + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      normals[vi] = nx / len;
      normals[vi + 1] = ny / len;
      normals[vi + 2] = nz / len;

      const x = positions[vi];
      const y = positions[vi + 1];
      const z = positions[vi + 2];
      const normH = Math.max(0, Math.min(1, (y - minY) / yRange));
      const slope = 1.0 - Math.max(0, Math.min(1, normals[vi + 1]));
      const fgW = smoothstep(0.45, 1.55, z) * (1.0 - smoothstep(0.24, 0.55, normH));

      meta[vi] = normH;
      meta[vi + 1] = slope;
      meta[vi + 2] = fgW;

      if (fgW > 0.08 && (v % 2 === 0)) {
        fgPoints.push(v);
      }

      if (x >= -0.46 && x <= -0.10 && z >= -0.38 && z <= -0.04) {
        if (!comp0 || y > comp0.pos[1]) comp0 = { pos: [x, y, z], h: normH };
      }
      if (x >= -0.08 && x <= 0.28 && z >= 0.35 && z <= 0.72) {
        if (!comp1 || y > comp1.pos[1]) comp1 = { pos: [x, y, z], h: normH };
      }
      if (x >= 0.78 && x <= 1.18 && z >= -0.12 && z <= 0.24) {
        if (!comp2 || y > comp2.pos[1]) comp2 = { pos: [x, y, z], h: normH };
      }
    }

    const competitors = [
      comp0 || { pos: [-0.26, minY + yRange * 0.45, -0.22], h: 0.45 },
      comp1 || { pos: [0.10, minY + yRange * 0.24, 0.52], h: 0.24 },
      comp2 || { pos: [0.96, minY + yRange * 0.34, 0.06], h: 0.34 },
    ];

    return {
      n,
      cols,
      positions,
      normals,
      meta,
      triIndices,
      edgeIndices: new Uint16Array(edgeList),
      fgPointIndices: new Uint16Array(fgPoints),
      summitPos,
      competitors,
      minY,
      maxY,
    };
  }

  /* ---------- minimal 4x4 matrix math ---------- */
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function mat4LookAt(eye, target) {
    let zx = eye[0] - target[0];
    let zy = eye[1] - target[1];
    let zz = eye[2] - target[2];
    const zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    // up = [0, 1, 0]
    let xx = zz;
    let xy = 0;
    let xz = -zx;
    const xLen = Math.hypot(xx, xy, xz) || 1;
    xx /= xLen; xz /= xLen;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1,
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  function projectToCanvas(mvp, p, w, h) {
    const x = p[0], y = p[1], z = p[2];
    const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (cw <= 0.0001) return null;
    const ndcX = cx / cw;
    const ndcY = cy / cw;
    return [
      (ndcX * 0.5 + 0.5) * w,
      (0.5 - ndcY * 0.5) * h,
    ];
  }

  /* ---------- camera & callout placement ---------- */
  function jsLowWave(x, z, normH, waveTime) {
    if (!waveTime) return 0;
    const lowMask = 1.0 - smoothstep(0.0, 0.42, normH);
    return Math.sin(x * 2.4 + waveTime * 0.95) * Math.cos(z * 2.1 - waveTime * 0.75) * 0.028 * lowMask;
  }

  function getCameraVectors(scene, swayX, swayY, swayZ) {
    const isSmallScreen = window.innerWidth <= 992;
    if (scene.isHero && !isSmallScreen) {
      return {
        fov: (40 * Math.PI) / 180,
        eye: [-0.48 + swayX + scene.mx, 0.98 + swayY + scene.my, 4.30 + swayZ],
        target: [-0.02, 0.80, -0.10],
      };
    }
    if (scene.isHero && isSmallScreen) {
      return {
        fov: (40 * Math.PI) / 180,
        eye: [0.06 + swayX, 0.96 + swayY, 4.70 + swayZ],
        target: [0.22, 0.73, -0.10],
      };
    }
    // Inner PageHero canvases
    return {
      fov: (39 * Math.PI) / 180,
      eye: [-0.08 + swayX, 0.94 + swayY, 4.25 + swayZ],
      target: [0.08, 0.52, -0.12],
    };
  }

  function updateCallout(scene, mvp, scan, pulse, waveTime) {
    const isSmallScreen = window.innerWidth <= 992;
    const callout = scene.callout;
    if (callout) {
      const s = scene.mesh.summitPos;
      const pt = projectToCanvas(mvp, s, scene.w, scene.h);
      if (pt) {
        const px = Math.max(12, Math.min(scene.w - 12, pt[0]));
        const minPy = isSmallScreen ? 68 : 182;
        const py = Math.max(minPy, Math.min(scene.h - 14, pt[1]));

        callout.style.transform = 'translate3d(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px, 0)';

        // Keep the dot & stem locked to the peak vertex; shift only the pill tag near edges
        const tag = scene.calloutTag;
        if (tag) {
          const halfTag = Math.min(115, (tag.offsetWidth || 184) * 0.5);
          const pad = 12;
          let shift = 0;
          if (px - halfTag < pad) shift = pad - (px - halfTag);
          else if (px + halfTag > scene.w - pad) shift = (scene.w - pad) - (px + halfTag);
          tag.style.setProperty('--tag-shift', shift.toFixed(1) + 'px');
        }

        if (scan >= 0.97) callout.classList.add('is-ready');
        callout.classList.toggle('is-pulsing', pulse >= 0.90 && pulse <= 1.08);
      }
    }

    if (scene.compNodes && scene.compNodes.length) {
      const comps = scene.mesh.competitors;
      for (let i = 0; i < scene.compNodes.length; i++) {
        const item = scene.compNodes[i];
        const c = comps[i];
        if (!item || !item.el || !c) continue;
        const wy = c.pos[1] + jsLowWave(c.pos[0], c.pos[2], c.h, waveTime);
        const pt = projectToCanvas(mvp, [c.pos[0], wy, c.pos[2]], scene.w, scene.h);
        if (!pt) continue;

        const px = Math.max(16, Math.min(scene.w - 16, pt[0]));
        const py = Math.max(isSmallScreen ? 46 : 132, Math.min(scene.h - 16, pt[1]));
        item.el.style.transform = 'translate3d(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px, 0)';

        if (item.tag) {
          const halfTag = Math.min(72, (item.tag.offsetWidth || 92) * 0.5);
          const pad = 12;
          let shift = isSmallScreen ? -14 : 0;
          if (px + shift - halfTag < pad) shift = pad - (px - halfTag);
          else if (px + shift + halfTag > scene.w - pad) shift = (scene.w - pad) - (px + halfTag);
          item.tag.style.setProperty('--tag-shift', shift.toFixed(1) + 'px');
        }

        // Keep lower companion nodes clear of the bottom-right chat launcher
        const chatConflict = isSmallScreen
          ? (px > scene.w - 190 && py > scene.h - 68)
          : (px > scene.w - 260 && py > scene.h - 88);
        item.el.style.opacity = chatConflict ? '0' : '';

        if (scan >= c.h + 0.03) {
          item.el.classList.add('is-ready');
        }
      }
    }
  }

  /* ---------- WebGL shaders ---------- */
  const VS_TERRAIN = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    attribute vec3 aMeta;
    uniform mat4 uMvp;
    uniform float uWaveTime;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec3 vMeta;
    void main() {
      float lowMask = 1.0 - smoothstep(0.0, 0.42, aMeta.x);
      float wave = sin(aPos.x * 2.4 + uWaveTime * 0.95) * cos(aPos.z * 2.1 - uWaveTime * 0.75) * 0.028 * lowMask;
      vec3 pos = vec3(aPos.x, aPos.y + wave, aPos.z);
      vWorldPos = pos;
      vNormal = aNormal;
      vMeta = aMeta;
      gl_Position = uMvp * vec4(pos, 1.0);
    }
  `;

  const FS_FILL = `
    precision mediump float;
    uniform vec3 uBgColor;
    uniform float uScan;
    varying vec3 vMeta;
    void main() {
      if (vMeta.x > uScan) discard;
      gl_FragColor = vec4(uBgColor, 1.0);
    }
  `;

  const FS_WIRE = `
    precision mediump float;
    uniform vec3 uLineColor;
    uniform vec3 uGoldColor;
    uniform vec3 uKeyDir;
    uniform float uIsLight;
    uniform float uLeftFade;
    uniform float uScan;
    uniform float uPulse;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec3 vMeta;

    void main() {
      float h = vMeta.x;
      if (h > uScan) discard;

      vec3 n = normalize(vNormal);
      vec3 keyDir = normalize(uKeyDir);
      vec3 rimDir = normalize(vec3(-0.68, 0.35, -0.45));
      float diff = pow(max(dot(n, keyDir), 0.0), 1.85);
      float rim = pow(max(dot(n, rimDir), 0.0), 2.0) * 0.24;
      float slope = vMeta.y;

      // Chiaroscuro alpine lighting: luminous sunlit ridges over deep shadowed valleys
      float ridge = pow(h, 1.85) * 0.58 + slope * h * 0.34;
      float baseAlpha = clamp(0.08 + 0.54 * diff + rim + ridge, 0.07, 0.96);
      if (uIsLight > 0.5) {
        baseAlpha = clamp(0.11 + 0.46 * diff + 0.50 * pow(h, 1.55) + 0.24 * slope * h, 0.10, 0.88);
      }

      // Rising champagne contour frontier during bottom-to-top intro draw
      float scanDist = (uScan - h) / 0.048;
      float scanBand = exp(-(scanDist * scanDist)) * (1.0 - smoothstep(1.02, 1.14, uScan));

      // Periodic upward momentum pulse travelling to the apex
      float pulseDist = (h - uPulse) / 0.055;
      float pulseBand = exp(-(pulseDist * pulseDist)) * step(0.0, uPulse) * step(uPulse, 1.15);

      float alpha = clamp(baseAlpha + scanBand * 0.68 + pulseBand * 0.28, 0.07, 0.98);

      // Subtle champagne highlight at the crest, rising scan frontier, and upward pulse
      float goldMix = clamp(smoothstep(0.84, 1.0, h) * 0.34 + scanBand * 0.86 + pulseBand * 0.38, 0.0, 1.0);
      vec3 color = mix(uLineColor, uGoldColor, goldMix);

      // Perimeter fog so edges dissolve organically into the section background
      float leftFog = mix(
        smoothstep(-2.35, -1.55, vWorldPos.x),
        smoothstep(-1.35, -0.15, vWorldPos.x),
        uLeftFade
      );
      float rightFog = 1.0 - smoothstep(1.55, 2.32, vWorldPos.x);
      float backFog = 1.0 - smoothstep(1.10, 1.88, -vWorldPos.z);
      float frontFog = 1.0 - smoothstep(1.38, 1.94, vWorldPos.z);

      float finalAlpha = alpha * leftFog * rightFog * backFog * frontFog;
      if (finalAlpha < 0.01) discard;

      gl_FragColor = vec4(color, finalAlpha);
    }
  `;

  const VS_POINTS = `
    attribute vec3 aPos;
    attribute vec3 aMeta;
    uniform mat4 uMvp;
    uniform float uWaveTime;
    uniform float uDpr;
    varying vec3 vWorldPos;
    varying float vFg;
    varying float vHeight;
    void main() {
      float lowMask = 1.0 - smoothstep(0.0, 0.42, aMeta.x);
      float wave = sin(aPos.x * 2.4 + uWaveTime * 0.95) * cos(aPos.z * 2.1 - uWaveTime * 0.75) * 0.028 * lowMask;
      vec3 pos = vec3(aPos.x, aPos.y + wave, aPos.z);
      vWorldPos = pos;
      vFg = aMeta.z;
      vHeight = aMeta.x;
      gl_Position = uMvp * vec4(pos, 1.0);
      gl_PointSize = (1.6 + 1.4 * vFg) * uDpr;
    }
  `;

  const FS_POINTS = `
    precision mediump float;
    uniform vec3 uLineColor;
    uniform float uLeftFade;
    uniform float uScan;
    varying vec3 vWorldPos;
    varying float vFg;
    varying float vHeight;
    void main() {
      if (vHeight > uScan) discard;
      vec2 d = gl_PointCoord - vec2(0.5);
      float r = dot(d, d);
      if (r > 0.25) discard;
      float soft = 1.0 - smoothstep(0.08, 0.25, r);
      float leftFog = mix(1.0, smoothstep(-1.5, -0.2, vWorldPos.x), uLeftFade);
      float frontFog = 1.0 - smoothstep(1.30, 1.90, vWorldPos.z);
      float alpha = soft * vFg * 0.58 * leftFog * frontFog;
      if (alpha < 0.01) discard;
      gl_FragColor = vec4(uLineColor, alpha);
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

  function createProgram(gl, vsSrc, fsSrc) {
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

  /* ---------- WebGL scene setup ---------- */
  function createWebGLScene(canvas, mesh, isHero) {
    const opts = { alpha: true, antialias: true, depth: true, powerPreference: 'high-performance' };
    const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) return null;

    const fillProg = createProgram(gl, VS_TERRAIN, FS_FILL);
    const wireProg = createProgram(gl, VS_TERRAIN, FS_WIRE);
    const pointProg = createProgram(gl, VS_POINTS, FS_POINTS);
    if (!fillProg || !wireProg || !pointProg) return null;

    function makeBuf(target, data) {
      const buf = gl.createBuffer();
      gl.bindBuffer(target, buf);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return buf;
    }

    const posBuf = makeBuf(gl.ARRAY_BUFFER, mesh.positions);
    const normBuf = makeBuf(gl.ARRAY_BUFFER, mesh.normals);
    const metaBuf = makeBuf(gl.ARRAY_BUFFER, mesh.meta);
    const triBuf = makeBuf(gl.ELEMENT_ARRAY_BUFFER, mesh.triIndices);
    const edgeBuf = makeBuf(gl.ELEMENT_ARRAY_BUFFER, mesh.edgeIndices);
    const ptBuf = makeBuf(gl.ELEMENT_ARRAY_BUFFER, mesh.fgPointIndices);

    const loc = {
      fill: {
        aPos: gl.getAttribLocation(fillProg, 'aPos'),
        aMeta: gl.getAttribLocation(fillProg, 'aMeta'),
        uMvp: gl.getUniformLocation(fillProg, 'uMvp'),
        uWaveTime: gl.getUniformLocation(fillProg, 'uWaveTime'),
        uBgColor: gl.getUniformLocation(fillProg, 'uBgColor'),
        uScan: gl.getUniformLocation(fillProg, 'uScan'),
      },
      wire: {
        aPos: gl.getAttribLocation(wireProg, 'aPos'),
        aNormal: gl.getAttribLocation(wireProg, 'aNormal'),
        aMeta: gl.getAttribLocation(wireProg, 'aMeta'),
        uMvp: gl.getUniformLocation(wireProg, 'uMvp'),
        uWaveTime: gl.getUniformLocation(wireProg, 'uWaveTime'),
        uLineColor: gl.getUniformLocation(wireProg, 'uLineColor'),
        uGoldColor: gl.getUniformLocation(wireProg, 'uGoldColor'),
        uKeyDir: gl.getUniformLocation(wireProg, 'uKeyDir'),
        uIsLight: gl.getUniformLocation(wireProg, 'uIsLight'),
        uLeftFade: gl.getUniformLocation(wireProg, 'uLeftFade'),
        uScan: gl.getUniformLocation(wireProg, 'uScan'),
        uPulse: gl.getUniformLocation(wireProg, 'uPulse'),
      },
      pt: {
        aPos: gl.getAttribLocation(pointProg, 'aPos'),
        aMeta: gl.getAttribLocation(pointProg, 'aMeta'),
        uMvp: gl.getUniformLocation(pointProg, 'uMvp'),
        uWaveTime: gl.getUniformLocation(pointProg, 'uWaveTime'),
        uDpr: gl.getUniformLocation(pointProg, 'uDpr'),
        uLineColor: gl.getUniformLocation(pointProg, 'uLineColor'),
        uLeftFade: gl.getUniformLocation(pointProg, 'uLeftFade'),
        uScan: gl.getUniformLocation(pointProg, 'uScan'),
      },
    };

    const calloutId = canvas.dataset.wfCallout;
    const callout = calloutId ? document.getElementById(calloutId) : null;
    const calloutTag = callout ? callout.querySelector('.hero-peak-tag') : null;
    const compNodes = calloutId
      ? [0, 1, 2].map((idx) => {
          const el = document.getElementById('hero-comp-' + idx);
          return el ? { el, tag: el.querySelector('.hero-comp-tag') } : null;
        })
      : [];

    const scene = {
      type: 'webgl',
      canvas,
      gl,
      mesh,
      isHero,
      callout,
      calloutTag,
      compNodes,
      w: 0,
      h: 0,
      dpr: 1,
      visible: false,
      start: 0,
      mx: 0,
      my: 0,
      tx: 0,
      ty: 0,
      render(scan, pulse, time) {
        if (scene.w < 2 || scene.h < 2) return;
        scene.mx += (scene.tx - scene.mx) * 0.045;
        scene.my += (scene.ty - scene.my) * 0.045;

        const isSmallScreen = window.innerWidth <= 992;
        const waveTime = reducedMotion ? 0 : time * 0.001;
        let swayX = 0, swayY = 0, swayZ = 0;
        if (!reducedMotion) {
          if (scene.isHero && !isSmallScreen) {
            swayX = Math.sin(time * 0.00048) * 0.34;
            swayY = Math.sin(time * 0.00033) * 0.075;
            swayZ = Math.cos(time * 0.00048) * 0.14;
          } else {
            swayX = Math.sin(time * 0.00050) * 0.22;
            swayY = Math.sin(time * 0.00034) * 0.04;
            swayZ = Math.cos(time * 0.00050) * 0.08;
          }
        }

        const cam = getCameraVectors(scene, swayX, swayY, swayZ);
        const proj = mat4Perspective(cam.fov, scene.w / scene.h, 0.1, 20.0);
        const view = mat4LookAt(cam.eye, cam.target);
        const mvp = mat4Mul(proj, view);
        const leftFade = scene.isHero && !isSmallScreen ? 1.0 : 0.0;

        // Cursor-reactive directional lighting
        const kx = 0.72 + scene.mx * 0.9 + swayX * 0.45;
        const ky = 0.48 - scene.my * 0.4;
        const kz = 0.36 + swayZ * 0.4;
        const kLen = Math.hypot(kx, ky, kz) || 1;
        const keyDir = [kx / kLen, ky / kLen, kz / kLen];

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);

        // Pass 1: solid background occlusion below rising scan frontier
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.25, 1.5);

        gl.useProgram(fillProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.enableVertexAttribArray(loc.fill.aPos);
        gl.vertexAttribPointer(loc.fill.aPos, 3, gl.FLOAT, false, 0, 0);
        if (loc.fill.aMeta >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
          gl.enableVertexAttribArray(loc.fill.aMeta);
          gl.vertexAttribPointer(loc.fill.aMeta, 3, gl.FLOAT, false, 0, 0);
        }
        gl.uniformMatrix4fv(loc.fill.uMvp, false, mvp);
        gl.uniform1f(loc.fill.uWaveTime, waveTime);
        gl.uniform3fv(loc.fill.uBgColor, theme.bg);
        gl.uniform1f(loc.fill.uScan, scan);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triBuf);
        gl.drawElements(gl.TRIANGLES, mesh.triIndices.length, gl.UNSIGNED_SHORT, 0);

        // Pass 2: illuminated wireframe edges
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);

        gl.useProgram(wireProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.enableVertexAttribArray(loc.wire.aPos);
        gl.vertexAttribPointer(loc.wire.aPos, 3, gl.FLOAT, false, 0, 0);

        if (loc.wire.aNormal >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
          gl.enableVertexAttribArray(loc.wire.aNormal);
          gl.vertexAttribPointer(loc.wire.aNormal, 3, gl.FLOAT, false, 0, 0);
        }
        if (loc.wire.aMeta >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
          gl.enableVertexAttribArray(loc.wire.aMeta);
          gl.vertexAttribPointer(loc.wire.aMeta, 3, gl.FLOAT, false, 0, 0);
        }

        gl.uniformMatrix4fv(loc.wire.uMvp, false, mvp);
        gl.uniform1f(loc.wire.uWaveTime, waveTime);
        gl.uniform3fv(loc.wire.uLineColor, theme.line);
        gl.uniform3fv(loc.wire.uGoldColor, theme.gold);
        gl.uniform3fv(loc.wire.uKeyDir, keyDir);
        gl.uniform1f(loc.wire.uIsLight, theme.isLight ? 1.0 : 0.0);
        gl.uniform1f(loc.wire.uLeftFade, leftFade);
        gl.uniform1f(loc.wire.uScan, scan);
        gl.uniform1f(loc.wire.uPulse, pulse);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuf);
        gl.drawElements(gl.LINES, mesh.edgeIndices.length, gl.UNSIGNED_SHORT, 0);

        // Pass 3: subtle foreground intersection dots
        if (mesh.fgPointIndices.length > 0) {
          gl.useProgram(pointProg);
          gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
          gl.enableVertexAttribArray(loc.pt.aPos);
          gl.vertexAttribPointer(loc.pt.aPos, 3, gl.FLOAT, false, 0, 0);
          if (loc.pt.aMeta >= 0) {
            gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
            gl.enableVertexAttribArray(loc.pt.aMeta);
            gl.vertexAttribPointer(loc.pt.aMeta, 3, gl.FLOAT, false, 0, 0);
          }
          gl.uniformMatrix4fv(loc.pt.uMvp, false, mvp);
          gl.uniform1f(loc.pt.uWaveTime, waveTime);
          gl.uniform1f(loc.pt.uDpr, scene.dpr);
          gl.uniform3fv(loc.pt.uLineColor, theme.line);
          gl.uniform1f(loc.pt.uLeftFade, leftFade);
          gl.uniform1f(loc.pt.uScan, scan);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ptBuf);
          gl.drawElements(gl.POINTS, mesh.fgPointIndices.length, gl.UNSIGNED_SHORT, 0);
        }

        gl.depthMask(true);
        updateCallout(scene, mvp, scan, pulse, waveTime);
      },
    };

    return scene;
  }

  /* ---------- Canvas 2D fallback (only if WebGL is unavailable) ---------- */
  function createFallbackScene(canvas, isHero) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const mesh = buildTerrainMesh(44);
    const calloutId = canvas.dataset.wfCallout;
    const callout = calloutId ? document.getElementById(calloutId) : null;
    const calloutTag = callout ? callout.querySelector('.hero-peak-tag') : null;
    const compNodes = calloutId
      ? [0, 1, 2].map((idx) => {
          const el = document.getElementById('hero-comp-' + idx);
          return el ? { el, tag: el.querySelector('.hero-comp-tag') } : null;
        })
      : [];

    const scene = {
      type: '2d',
      canvas,
      ctx,
      mesh,
      isHero,
      callout,
      calloutTag,
      compNodes,
      w: 0,
      h: 0,
      dpr: 1,
      visible: false,
      start: 0,
      mx: 0,
      my: 0,
      tx: 0,
      ty: 0,
      render(scan, pulse, time) {
        if (scene.w < 2 || scene.h < 2) return;
        scene.mx += (scene.tx - scene.mx) * 0.045;
        scene.my += (scene.ty - scene.my) * 0.045;
        const swayX = reducedMotion ? 0 : Math.sin(time * 0.00048) * 0.24;
        const swayY = reducedMotion ? 0 : Math.sin(time * 0.00033) * 0.05;
        const swayZ = reducedMotion ? 0 : Math.cos(time * 0.00048) * 0.10;
        const waveTime = reducedMotion ? 0 : time * 0.001;
        const cam = getCameraVectors(scene, swayX, swayY, swayZ);
        const mvp = mat4Mul(mat4Perspective(cam.fov, scene.w / scene.h, 0.1, 20.0), mat4LookAt(cam.eye, cam.target));

        ctx.clearRect(0, 0, scene.w, scene.h);
        const n = mesh.n;
        const cols = mesh.cols;
        const pts = new Array(cols * cols);
        for (let i = 0; i < cols * cols; i++) {
          const x = mesh.positions[i * 3];
          const z = mesh.positions[i * 3 + 2];
          const y = mesh.positions[i * 3 + 1] + jsLowWave(x, z, mesh.meta[i * 3], waveTime);
          pts[i] = projectToCanvas(mvp, [x, y, z], scene.w, scene.h);
        }

        ctx.lineWidth = 0.85;
        ctx.lineJoin = 'round';

        // Painter's algorithm: draw back rows first, occluded above scan
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) {
            const a = j * cols + i;
            const b = a + 1;
            const c = a + cols;
            const d = c + 1;
            const hAvg = (mesh.meta[a * 3] + mesh.meta[d * 3]) * 0.5;
            if (hAvg > scan) continue;
            const pa = pts[a], pb = pts[b], pc = pts[c], pd = pts[d];
            if (!pa || !pb || !pc || !pd) continue;

            const isFrontier = Math.abs(scan - hAvg) < 0.06 && scan < 1.05;
            ctx.fillStyle = theme.bgCss;
            ctx.strokeStyle = (hAvg > 0.85 || isFrontier) ? theme.goldCss : theme.lineCss;

            ctx.beginPath();
            ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pc[0], pc[1]); ctx.lineTo(pd[0], pd[1]); ctx.closePath();
            ctx.fill(); ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pd[0], pd[1]); ctx.lineTo(pb[0], pb[1]); ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
        }
        updateCallout(scene, mvp, scan, pulse, waveTime);
      },
    };
    return scene;
  }

  /* ---------- scene lifecycle ---------- */
  const INTRO_MS = 2100;
  const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const heroMesh = smallViewport ? null : buildTerrainMesh(148);
  const compactMesh = buildTerrainMesh(86);

  function computeFrameParams(scene, now) {
    if (reducedMotion) return { scan: 1.2, pulse: -1.0 };
    const elapsed = Math.max(0, now - scene.start);
    const progress = Math.min(1, elapsed / INTRO_MS);
    const scan = -0.02 + easeInOutSine(progress) * 1.18;
    let pulse = -1.0;
    if (elapsed > INTRO_MS + 900) {
      const cycle = (elapsed - INTRO_MS - 900) % 4600;
      if (cycle < 2300) {
        pulse = -0.10 + (cycle / 2300) * 1.25;
      }
    }
    return { scan, pulse };
  }

  const scenes = [];
  canvases.forEach((canvas) => {
    const isHero = canvas.classList.contains('hero-wf');
    const mesh = isHero && heroMesh ? heroMesh : compactMesh;
    const scene = createWebGLScene(canvas, mesh, isHero) || createFallbackScene(canvas, isHero);
    if (!scene) return;

    const resize = () => {
      scene.dpr = Math.min(window.devicePixelRatio || 1, 2);
      scene.w = canvas.clientWidth;
      scene.h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(scene.w * scene.dpr));
      canvas.height = Math.max(1, Math.round(scene.h * scene.dpr));
      if (scene.type === '2d') {
        scene.ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
      }
      if (reducedMotion || scene.start) {
        const now = performance.now();
        const { scan, pulse } = computeFrameParams(scene, now);
        scene.render(scan, pulse, now);
      }
    };
    resize();
    new ResizeObserver(resize).observe(canvas);

    if (isHero && !reducedMotion) {
      window.addEventListener('pointermove', (e) => {
        if (window.innerWidth <= 992) {
          scene.tx = 0;
          scene.ty = 0;
          return;
        }
        scene.tx = (e.clientX / window.innerWidth - 0.5) * 0.42;
        scene.ty = (e.clientY / window.innerHeight - 0.5) * 0.14;
      }, { passive: true });
    }

    listeners.add(() => {
      if (reducedMotion) {
        scene.render(1.2, -1.0, 0);
      } else if (scene.start) {
        const now = performance.now();
        const { scan, pulse } = computeFrameParams(scene, now);
        scene.render(scan, pulse, now);
      }
    });

    scenes.push(scene);
  });

  if (!scenes.length) return;

  if (reducedMotion) {
    scenes.forEach((s) => s.render(1.2, -1.0, 0));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const scene = scenes.find((s) => s.canvas === entry.target);
      if (!scene) return;
      scene.visible = entry.isIntersecting;
      if (entry.isIntersecting && !scene.start) {
        const loaderDelay = scene.isHero ? 180 : 0;
        scene.start = performance.now() + loaderDelay;
      }
    });
  }, { threshold: 0.05, rootMargin: '250px 0px' });
  scenes.forEach((s) => {
    io.observe(s.canvas);
    if (s.isHero && !s.start) {
      s.visible = true;
      s.start = performance.now() + 180;
    }
  });

  function tick(now) {
    if (!document.hidden) {
      scenes.forEach((scene) => {
        if (!scene.visible || !scene.start) return;
        const { scan, pulse } = computeFrameParams(scene, now);
        scene.render(scan, pulse, now);
      });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
