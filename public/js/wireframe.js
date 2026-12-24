/* Apex wireframe engine.
   Draws line-mesh objects (the Instagram wireframe style) on any <canvas data-wf="shape">.
   Lines are white or ink by theme; one element per object is champagne gold.
   Objects draw themselves in when they enter the viewport, then turn slowly. Paused off-screen;
   static and fully drawn for reduced-motion users. */
(function () {
  'use strict';

  const canvases = document.querySelectorAll('canvas[data-wf]');
  if (!canvases.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 768px)').matches;
  const TAU = Math.PI * 2;

  /* ---------- palette (follows the light/dark theme toggle) ---------- */
  const palette = { line: 'rgba(245,243,239,0.5)', gold: '#DFC38A' };
  function readPalette() {
    const css = getComputedStyle(document.documentElement);
    palette.line = css.getPropertyValue('--wf-line').trim() || palette.line;
    palette.gold = css.getPropertyValue('--champagne').trim() || palette.gold;
  }
  readPalette();
  new MutationObserver(readPalette).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- geometry helpers ---------- */
  const loop = (pts) => pts.concat([pts[0]]);
  function ellipse(cx, cy, cz, rx, rz, n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      pts.push([cx + Math.cos(a) * rx, cy, cz + Math.sin(a) * rz]);
    }
    return loop(pts);
  }
  function box(x, y, z, w, h, d) {
    const c = [
      [x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z],
      [x, y, z + d], [x + w, y, z + d], [x + w, y + h, z + d], [x, y + h, z + d],
    ];
    return [
      [c[0], c[1], c[2], c[3], c[0]], [c[4], c[5], c[6], c[7], c[4]],
      [c[0], c[4]], [c[1], c[5]], [c[2], c[6]], [c[3], c[7]],
    ];
  }
  // Extrude a closed 2D outline (x, y) into slices along z, joined by rails: the mesh-tube look.
  function extrude(outline, depth, slices, railEvery) {
    const lines = [];
    for (let s = 0; s < slices; s++) {
      const z = -depth / 2 + (depth * s) / (slices - 1);
      lines.push(loop(outline.map(([x, y]) => [x, y, z])));
    }
    for (let i = 0; i < outline.length; i += railEvery) {
      const [x, y] = outline[i];
      lines.push([[x, y, -depth / 2], [x, y, depth / 2]]);
    }
    return lines;
  }
  function roundedRect(w, h, r, n) {
    const pts = [];
    const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
    corners.forEach(([cx, cy, q]) => {
      for (let i = 0; i <= n; i++) {
        const a = (q * Math.PI) / 2 + (i / n) * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    });
    return pts;
  }
  function rectXY(x, y, w, h, z) {
    return [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z]];
  }
  function circleXY(cx, cy, z, r, n, startA = 0, endA = TAU) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = startA + (i / n) * (endA - startA);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
    }
    return pts;
  }
  function roundedRectXY(cx, cy, z, w, h, r, n = 6) {
    return loop(roundedRect(w, h, r, n).map(([x, y]) => [cx + x, cy + y, z]));
  }
  function rotZ(pts, angle, cx = 0, cy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return pts.map(([x, y, z]) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * c - dy * s, cy + dx * s + dy * c, z];
    });
  }
  function samplePolyline(pts, t) {
    if (!pts.length) return [0, 0, 0];
    if (pts.length === 1) return pts[0];
    const clamped = Math.max(0, Math.min(1, t));
    const segs = pts.length - 1;
    const pos = clamped * segs;
    const idx = Math.min(segs - 1, Math.floor(pos));
    const f = pos - idx;
    const a = pts[idx], b = pts[idx + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function drawDot(ctx, scene, p, rotY, tilt, radius, color, alpha = 1) {
    const [px, py] = project(p, scene, rotY, tilt);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function strokeSegmentRange(ctx, pts, scene, rotY, tilt, t0, t1, color, width, alpha = 1) {
    if (pts.length < 2 || t1 <= t0) return;
    const steps = Math.max(4, Math.round((t1 - t0) * pts.length * 2));
    const sub = [];
    for (let i = 0; i <= steps; i++) {
      const t = t0 + ((t1 - t0) * i) / steps;
      const wrapped = ((t % 1) + 1) % 1;
      sub.push(samplePolyline(pts, wrapped));
    }
    const proj = sub.map((p) => project(p, scene, rotY, tilt));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(proj[0][0], proj[0][1]);
    for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i][0], proj[i][1]);
    ctx.stroke();
    ctx.restore();
  }
  function strokeLine(ctx, pts, scene, rotY, tilt, color, width, alpha = 1) {
    if (pts.length < 2 || alpha <= 0.01) return;
    const proj = pts.map((p) => project(p, scene, rotY, tilt));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(proj[0][0], proj[0][1]);
    for (let i = 1; i < proj.length; i++) ctx.lineTo(proj[i][0], proj[i][1]);
    ctx.stroke();
    ctx.restore();
  }

  function extrudeAt(outline, zCenter, depth, slices, railEvery) {
    return extrude(outline, depth, slices, railEvery).map((l) => l.map(([x, y, z]) => [x, y, z + zCenter]));
  }
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* ---------- shapes: each returns { lines, gold, goldPoint, drawExtra, tilt, spin } ---------- */
  const shapes = {
    // The apex: a terrain heightfield with one summit, marked in gold.
    peak() {
      const n = small ? 22 : 34;
      const span = 1.35;
      // The summit sits exactly on a grid vertex so the gold marker meets the mesh.
      const step = (2 * span) / n;
      const snap = (v) => -span + step * Math.round((v + span) / step);
      const sx = snap(0.12), sz = snap(-0.08);
      const height = (x, z) => {
        const r = Math.hypot(x - sx, z - sz);
        // A rounded summit on a broad base: a pure exponential reads as a spike.
        let h = 0.82 * Math.exp(-(r * r) / 0.09) + 0.42 * Math.exp(-r / 0.42);
        h += 0.42 * Math.exp(-(((x + 0.72) ** 2) + ((z - 0.32) ** 2)) / 0.11);
        h += 0.34 * Math.exp(-(((x - 0.82) ** 2) + ((z + 0.52) ** 2)) / 0.09);
        h += 0.22 * Math.exp(-(((x + 0.2) ** 2) + ((z + 0.85) ** 2)) / 0.14);
        h += 0.035 * Math.sin(x * 9.1) * Math.cos(z * 7.3);
        return h - 0.45;
      };
      const lines = [];
      for (let i = 0; i <= n; i++) {
        const row = [], col = [];
        for (let j = 0; j <= n; j++) {
          const a = -span + (2 * span * i) / n;
          const b = -span + (2 * span * j) / n;
          row.push([b, height(b, a), a]);
          col.push([a, height(a, b), b]);
        }
        lines.push(row, col);
      }
      const top = [sx, height(sx, sz), sz];
      return {
        lines,
        gold: [[[sx, top[1], sz], [sx, top[1] + 0.22, sz]]],
        goldPoint: [sx, top[1] + 0.22, sz],
        tilt: -0.42, spin: 'turn', scale: 0.47, lift: -0.38,
      };
    },

    // Website: clean desktop frame + floating mobile viewport with live cursor & CTA ripple.
    browser() {
      const lines = [];
      const dx = -0.16, dy = 0.04, W = 1.44, H = 0.96, zf = -0.03;
      const desk = [[dx - W / 2, dy - H / 2], [dx + W / 2, dy - H / 2], [dx + W / 2, dy + H / 2], [dx - W / 2, dy + H / 2]];
      lines.push(...extrudeAt(desk, 0.02, 0.10, 2, 1));
      lines.push([[dx - W / 2, dy + H / 2 - 0.16, zf], [dx + W / 2, dy + H / 2 - 0.16, zf]]);
      for (let i = 0; i < 3; i++) lines.push(circleXY(dx - W / 2 + 0.10 + i * 0.075, dy + H / 2 - 0.08, zf, 0.022, 10));
      lines.push(roundedRectXY(dx + 0.02, dy + H / 2 - 0.08, zf, 0.68, 0.07, 0.03, 4));
      // Desktop hero layout blocks
      lines.push(rectXY(-0.78, 0.13, 0.56, 0.11, zf));
      lines.push([[-0.78, 0.04, zf], [-0.26, 0.04, zf]], [[-0.78, -0.05, zf], [-0.36, -0.05, zf]]);
      lines.push(rectXY(-0.12, -0.32, 0.56, 0.56, zf), [[-0.12, -0.32, zf], [0.44, 0.24, zf]]);
      // Floating mobile frame front-right
      const mx = 0.64, my = -0.08, mw = 0.44, mh = 0.80, mf = -0.26;
      const phoneOutline = roundedRect(mw, mh, 0.06, 4).map(([x, y]) => [x + mx, y + my]);
      lines.push(...extrudeAt(phoneOutline, -0.22, 0.08, 2, 4));
      lines.push([[0.58, 0.25, mf], [0.70, 0.25, mf]]);
      lines.push(rectXY(0.48, -0.02, 0.32, 0.21, mf));
      lines.push([[0.48, -0.11, mf], [0.76, -0.11, mf]], [[0.48, -0.19, mf], [0.70, -0.19, mf]]);
      const gold = [
        rectXY(-0.78, -0.30, 0.40, 0.13, zf),
        rectXY(0.48, -0.37, 0.32, 0.09, mf),
      ];
      return {
        lines,
        gold,
        tilt: -0.16,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 1400) % 3600) / 3600;
          const p = phase < 0.42 ? easeInOut(phase / 0.42) : phase < 0.72 ? 1 : 1 - easeInOut((phase - 0.72) / 0.28);
          const cx = 0.16 + (-0.58 - 0.16) * p;
          const cy = 0.20 + (-0.235 - 0.20) * p;
          const cz = -0.12 + (-0.09 + 0.12) * p;
          const cursor = [[cx, cy, cz], [cx, cy - 0.16, cz], [cx + 0.045, cy - 0.115, cz], [cx + 0.11, cy - 0.115, cz], [cx, cy, cz]];
          strokeLine(ctx, cursor, scene, rotY, tilt, palette.gold, 1.5, alpha);
          if (phase >= 0.42 && phase < 0.74) {
            const rp = (phase - 0.42) / 0.32;
            strokeLine(ctx, circleXY(-0.58, -0.235, zf - 0.01, 0.09 + rp * 0.22, 24), scene, rotY, tilt, palette.gold, 1.3, (1 - rp) * 0.9 * alpha);
          }
          const sy = 0.18 - 0.32 * ((Math.sin(time * 0.0018) + 1) / 2);
          strokeLine(ctx, [[0.81, sy, mf - 0.01], [0.81, sy - 0.13, mf - 0.01]], scene, rotY, tilt, palette.gold, 1.4, 0.75 * alpha);
        },
      };
    },

    // SEO: local map grid + sharp 3D pin + #1 SERP/AI card with radar ping & ranking pulse.
    pin() {
      const lines = [];
      for (let gx = -0.84; gx <= 0.841; gx += 0.42) lines.push([[gx, -0.34, -0.52], [gx, -0.34, 0.52]]);
      for (let gz = -0.52; gz <= 0.521; gz += 0.346) lines.push([[-0.84, -0.34, gz], [0.84, -0.34, gz]]);
      lines.push(
        ellipse(-0.24, -0.33, -0.04, 0.30, 0.24, 32),
        ellipse(-0.24, -0.33, -0.04, 0.56, 0.44, 36)
      );
      const pinOutline = [];
      for (let i = 0; i <= 22; i++) {
        const a = Math.PI * 1.22 - (i / 22) * Math.PI * 1.44;
        pinOutline.push([-0.24 + Math.cos(a) * 0.24, 0.24 + Math.sin(a) * 0.24]);
      }
      pinOutline.push([-0.24, -0.31]);
      const pinExtr = extrudeAt(pinOutline, -0.04, 0.08, 2, 5);
      lines.push(...pinExtr.slice(1));
      // Floating SERP / AI-answer rank card behind and to the right
      lines.push(
        rectXY(0.14, -0.08, 0.74, 0.70, 0.20),
        [[0.14, 0.48, 0.20], [0.88, 0.48, 0.20]],
        circleXY(0.22, 0.55, 0.20, 0.032, 10),
        [[0.29, 0.55, 0.20], [0.68, 0.55, 0.20]],
        rectXY(0.20, 0.12, 0.62, 0.11, 0.20),
        rectXY(0.20, -0.02, 0.62, 0.11, 0.20)
      );
      const arcPts = [];
      for (let i = 0; i <= 13; i++) {
        const t = i / 13;
        arcPts.push([-0.02 + 0.22 * t, 0.28 + 0.065 * t + Math.sin(t * Math.PI) * 0.22, -0.06 + 0.25 * t]);
      }
      const gold = [
        pinExtr[0],
        circleXY(-0.24, 0.24, -0.08, 0.10, 22),
        rectXY(0.20, 0.28, 0.62, 0.13, 0.19),
      ];
      return {
        lines,
        gold,
        tilt: -0.22,
        spin: 'sway',
        scale: 0.54,
        lift: -0.02,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 900) % 2800) / 2800;
          const r = 0.10 + phase * 0.52;
          strokeLine(ctx, ellipse(-0.24, -0.32, -0.04, r, r * 0.78, 36), scene, rotY, tilt, palette.gold, 1.3, (1 - phase) * 0.85 * alpha);
          strokeLine(ctx, arcPts, scene, rotY, tilt, palette.gold, 1, 0.28 * alpha);
          strokeSegmentRange(ctx, arcPts, scene, rotY, tilt, Math.max(0, phase - 0.2), phase, palette.gold, 2.2, 0.9 * alpha);
          drawDot(ctx, scene, samplePolyline(arcPts, phase), rotY, tilt, 2.6, palette.gold, alpha);
          if (phase > 0.72) {
            const glow = Math.sin(((phase - 0.72) / 0.28) * Math.PI);
            strokeLine(ctx, rectXY(0.20, 0.28, 0.62, 0.13, 0.18), scene, rotY, tilt, palette.gold, 2.2, (0.4 + 0.6 * glow) * alpha);
          }
        },
      };
    },

    // Social: vertical feed frame with scrolling post cards and champagne engagement pulses.
    social() {
      const lines = [];
      const zf = -0.07;
      lines.push(...extrudeAt(roundedRect(0.72, 1.24, 0.11, 5), 0, 0.14, 2, 3));
      lines.push([[-0.36, 0.46, zf], [0.36, 0.46, zf]], [[-0.36, -0.46, zf], [0.36, -0.46, zf]], [[-0.08, 0.54, zf], [0.08, 0.54, zf]]);
      // Faint offset multi-platform cards behind
      lines.push(rectXY(-0.88, -0.16, 0.38, 0.48, 0.26), rectXY(-0.83, 0.04, 0.28, 0.22, 0.26), [[-0.83, -0.04, 0.26], [-0.58, -0.04, 0.26]]);
      lines.push(rectXY(0.50, -0.30, 0.38, 0.48, 0.28), rectXY(0.55, -0.10, 0.28, 0.22, 0.28), [[0.55, -0.18, 0.28], [0.80, -0.18, 0.28]]);
      const gold = [
        circleXY(-0.24, 0.54, zf - 0.01, 0.04, 16),
        [[-0.12, -0.54, zf - 0.01], [0.12, -0.54, zf - 0.01]],
      ];
      return {
        lines,
        gold,
        tilt: -0.14,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const scroll = ((time + 550) * 0.00024) % 1;
          for (let k = 0; k < 3; k++) {
            const cy = (((k / 3 + scroll) % 1) - 0.5) * 1.44;
            const vis = 1 - Math.max(0, (Math.abs(cy) - 0.22) / 0.18);
            if (vis <= 0.02) continue;
            const focus = Math.max(0, 1 - Math.abs(cy) / 0.20);
            const cardCol = focus > 0.35 ? palette.gold : palette.line;
            const cardAlpha = vis * (focus > 0.35 ? 0.35 + 0.65 * focus : 0.65) * alpha;
            strokeLine(ctx, rectXY(-0.28, cy - 0.19, 0.56, 0.38, -0.09), scene, rotY, tilt, cardCol, focus > 0.35 ? 1.4 : 1, cardAlpha);
            strokeLine(ctx, rectXY(-0.23, cy - 0.02, 0.46, 0.17, -0.09), scene, rotY, tilt, palette.line, 1, vis * 0.65 * alpha);
            strokeLine(ctx, [[-0.23, cy - 0.08, -0.09], [0.16, cy - 0.08, -0.09]], scene, rotY, tilt, palette.line, 1, vis * 0.55 * alpha);
            strokeLine(ctx, [[-0.23, cy - 0.14, -0.09], [0.06, cy - 0.14, -0.09]], scene, rotY, tilt, palette.line, 1, vis * 0.45 * alpha);
            if (cy >= -0.04 && cy <= 0.32) {
              const pt = (cy + 0.04) / 0.36;
              const px = 0.46 + pt * 0.08;
              const py = cy + pt * 0.16;
              strokeLine(ctx, circleXY(px, py, -0.16, 0.05 + pt * 0.11, 18), scene, rotY, tilt, palette.gold, 1.3, (1 - pt) * 0.9 * alpha);
              drawDot(ctx, scene, [px, py, -0.16], rotY, tilt, 2.3, palette.gold, (1 - pt) * alpha);
            }
          }
        },
      };
    },

    // Social legacy: clean 2-slice speech bubble with animated typing/reply pulses (insights articles).
    bubble() {
      const outline = roundedRect(1.65, 0.88, 0.30, 7);
      const cut = outline.findIndex(([x, y]) => y < -0.42 && x < -0.2);
      const at = cut > 0 ? cut : Math.floor(outline.length * 0.6);
      outline.splice(at, 0, [-0.28, -0.44], [-0.52, -0.78], [-0.08, -0.44]);
      const lines = extrude(outline, 0.16, 2, 4);
      return {
        lines: lines.slice(1),
        gold: [lines[0]],
        tilt: -0.14,
        spin: 'sway',
        scale: 0.52,
        lift: 0.12,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 500) % 1800) / 1800;
          [-0.24, 0, 0.24].forEach((dx, k) => {
            const wave = Math.max(0, Math.sin(phase * TAU - k * 1.1));
            drawDot(ctx, scene, [dx, 0.02 + wave * 0.055, -0.09], rotY, tilt, 2.6 + wave * 1.2, palette.gold, (0.45 + 0.55 * wave) * alpha);
          });
        },
      };
    },

    // Automation: a sphere of nodes; a gold spark routes one enquiry end to end.
    nodes() {
      const pts = [];
      const count = small ? 26 : 40;
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.39996;
        pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      const lines = [];
      pts.forEach((p, i) => {
        const near = pts
          .map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])])
          .filter(([j]) => j > i)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 3);
        near.forEach(([j]) => lines.push([p, pts[j]]));
      });
      const route = [pts[2], pts[9], pts[17], pts[24], pts[count - 6]];
      return {
        lines,
        gold: [route],
        tilt: 0.2,
        spin: 'turn',
        scale: 0.44,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 800) % 2800) / 2800;
          strokeSegmentRange(ctx, route, scene, rotY, tilt, Math.max(0, phase - 0.18), phase, palette.gold, 2.5, 0.95 * alpha);
          const spark = samplePolyline(route, phase);
          drawDot(ctx, scene, spark, rotY, tilt, 5.5, palette.gold, 0.25 * alpha);
          drawDot(ctx, scene, spark, rotY, tilt, 2.8, palette.gold, alpha);
        },
      };
    },

    // Reviews: an extruded five-point star with a travelling rim highlight.
    star() {
      const outline = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 1 : 0.44;
        const a = -Math.PI / 2 + (i / 10) * TAU;
        outline.push([Math.cos(a) * r, -Math.sin(a) * r]);
      }
      const lines = extrude(outline, 0.3, 4, 1);
      const front = lines[0];
      return {
        lines: lines.slice(1),
        gold: [front],
        tilt: 0.12,
        spin: 'sway',
        scale: 0.44,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 600) % 3000) / 3000;
          strokeSegmentRange(ctx, front, scene, rotY, tilt, phase, phase + 0.13, palette.gold, 2.7, 0.95 * alpha);
          const spark = samplePolyline(front, (phase + 0.13) % 1);
          drawDot(ctx, scene, spark, rotY, tilt, 2.5, palette.gold, alpha);
          if (phase < 0.08 || phase > 0.85) {
            const top = front[0];
            strokeLine(ctx, [[top[0] - 0.10, top[1], top[2]], [top[0] + 0.10, top[1], top[2]]], scene, rotY, tilt, palette.gold, 1.2, 0.8 * alpha);
            strokeLine(ctx, [[top[0], top[1] - 0.10, top[2]], [top[0], top[1] + 0.10, top[2]]], scene, rotY, tilt, palette.gold, 1.2, 0.8 * alpha);
          }
        },
      };
    },

    // Brand: geometric construction grid + counter-rotating guides + extruded gold crest.
    brand() {
      const lines = [];
      lines.push(rectXY(-0.74, -0.52, 1.48, 1.04, 0.10));
      for (let gx = -0.74; gx <= 0.741; gx += 0.37) lines.push([[gx, -0.52, 0.24], [gx, 0.52, 0.24]]);
      for (let gy = -0.52; gy <= 0.521; gy += 0.26) lines.push([[-0.74, gy, 0.24], [0.74, gy, 0.24]]);
      // Corner crop marks
      [[-0.74, 0.52, -1, 1], [0.74, 0.52, 1, 1], [0.74, -0.52, 1, -1], [-0.74, -0.52, -1, -1]].forEach(([cx, cy, sx, sy]) => {
        lines.push([[cx, cy, 0.06], [cx + sx * 0.10, cy, 0.06]], [[cx, cy, 0.06], [cx, cy + sy * 0.10, 0.06]]);
      });
      // Typographic guide rails & tangent circles
      lines.push([[-0.84, 0.40, 0.04], [0.84, 0.40, 0.04]], [[-0.84, -0.26, 0.04], [0.84, -0.26, 0.04]], [[-0.84, -0.11, 0.04], [0.84, -0.11, 0.04]], [[0, -0.60, 0.04], [0, 0.60, 0.04]]);
      lines.push(circleXY(0, 0.04, 0.02, 0.42, 36), circleXY(0, 0.04, 0.02, 0.22, 28));
      const crest = [[0, 0.40], [0.34, -0.26], [0, -0.11], [-0.34, -0.26]];
      const gold = [
        ...extrudeAt(crest, -0.10, 0.08, 2, 1),
        [[-0.14, -0.02, -0.14], [0.14, -0.02, -0.14]],
      ];
      return {
        lines,
        gold,
        tilt: -0.16,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const a1 = time * 0.00045;
          const a2 = -time * 0.00032;
          for (let q = 0; q < 4; q++) {
            const base = a1 + (q * TAU) / 4;
            strokeLine(ctx, circleXY(0, 0.04, -0.01, 0.52, 12, base + 0.14, base + TAU / 4 - 0.14), scene, rotY, tilt, palette.line, 1, 0.6 * alpha);
          }
          for (let h = 0; h < 2; h++) {
            const base = a2 + h * Math.PI;
            strokeLine(ctx, circleXY(0, 0.04, 0.01, 0.60, 16, base + 0.35, base + Math.PI - 0.35), scene, rotY, tilt, palette.line, 1, 0.45 * alpha);
          }
          const align = Math.pow((Math.cos(a1 * 2 - a2 * 2) + 1) / 2, 3);
          const tickAlpha = (0.35 + 0.65 * align) * alpha;
          for (let q = 0; q < 4; q++) {
            const ang = a1 + (q * TAU) / 4;
            const p0 = [Math.cos(ang) * 0.48, 0.04 + Math.sin(ang) * 0.48, -0.02];
            const p1 = [Math.cos(ang) * 0.56, 0.04 + Math.sin(ang) * 0.56, -0.02];
            strokeLine(ctx, [p0, p1], scene, rotY, tilt, palette.gold, 1.3, tickAlpha);
          }
          const cal = 0.28 + 0.16 * Math.sin(time * 0.0012);
          strokeLine(ctx, [[-cal, 0.54, -0.02], [-cal, 0.62, -0.02]], scene, rotY, tilt, palette.gold, 1.3, 0.8 * alpha);
          strokeLine(ctx, [[cal, 0.54, -0.02], [cal, 0.62, -0.02]], scene, rotY, tilt, palette.gold, 1.3, 0.8 * alpha);
        },
      };
    },

    // Ads: 3D target reticle locking on and firing a conversion beam to a landing page card.
    ads() {
      const lines = [];
      const zf = -0.20, zb = 0.42;
      lines.push(circleXY(0, 0, zf, 0.66, 40), circleXY(0, 0, zf, 0.44, 32));
      lines.push([[-0.78, 0, zf], [-0.54, 0, zf]], [[0.54, 0, zf], [0.78, 0, zf]], [[0, -0.78, zf], [0, -0.54, zf]], [[0, 0.54, zf], [0, 0.78, zf]]);
      // Landing-page card behind target
      lines.push(rectXY(-0.48, -0.33, 0.96, 0.66, zb));
      lines.push([[-0.48, 0.20, zb], [0.48, 0.20, zb]], [[-0.36, 0.13, zb], [0.16, 0.13, zb]], rectXY(-0.20, -0.10, 0.40, 0.20, zb));
      // Funnel guides connecting reticle to landing card
      [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
        lines.push([[sx * 0.46, sy * 0.46, zf], [sx * 0.48, sy * 0.33, zb]]);
      });
      const gold = [
        circleXY(0, 0, zf - 0.01, 0.21, 28),
        [[-0.07, 0, zf - 0.01], [0.07, 0, zf - 0.01]],
        [[0, -0.07, zf - 0.01], [0, 0.07, zf - 0.01]],
      ];
      return {
        lines,
        gold,
        tilt: -0.18,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const rot = time * 0.0005;
          for (let q = 0; q < 4; q++) {
            const base = rot + (q * TAU) / 4;
            strokeLine(ctx, circleXY(0, 0, zf - 0.02, 0.55, 10, base + 0.2, base + TAU / 4 - 0.2), scene, rotY, tilt, palette.line, 1, 0.65 * alpha);
          }
          const phase = ((time + 1100) % 2800) / 2800;
          const lockT = phase < 0.36 ? Math.min(1, Math.max(0, (phase - 0.08) / 0.28)) : phase < 0.72 ? 1 : 1 - (phase - 0.72) / 0.28;
          const br = 0.30 - 0.07 * easeInOut(lockT);
          const bl = 0.08;
          [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
            strokeLine(ctx, [[sx * (br - bl), sy * br, zf - 0.02], [sx * br, sy * br, zf - 0.02], [sx * br, sy * (br - bl), zf - 0.02]], scene, rotY, tilt, palette.gold, 1.3, 0.85 * alpha);
          });
          if (phase >= 0.36 && phase < 0.74) {
            const bt = (phase - 0.36) / 0.38;
            const zTip = zf + (zb - zf) * Math.min(1, bt * 1.35);
            strokeLine(ctx, [[0, 0, zf], [0, 0, zTip]], scene, rotY, tilt, palette.gold, 1.8, 0.85 * alpha);
            drawDot(ctx, scene, [0, 0, zf + (zb - zf) * bt], rotY, tilt, 2.8, palette.gold, alpha);
          }
          if (phase >= 0.60 && phase < 0.96) {
            const rt = (phase - 0.60) / 0.36;
            strokeLine(ctx, circleXY(0, 0, zb - 0.01, 0.08 + rt * 0.28, 24), scene, rotY, tilt, palette.gold, 1.4, (1 - rt) * 0.9 * alpha);
          }
        },
      };
    },

    // Content: 9:16 Reel viewfinder + fanned carousel cards + sweeping edit timeline.
    content() {
      const lines = [];
      const zf = -0.17;
      const frame = [[-0.32, -0.47], [0.32, -0.47], [0.32, 0.63], [-0.32, 0.63]];
      lines.push(...extrudeAt(frame, -0.14, 0.06, 2, 1));
      // Fanned carousel cards left and right
      lines.push(rectXY(-0.88, -0.26, 0.44, 0.68, 0.16), rectXY(-0.82, 0.04, 0.32, 0.28, 0.16), [[-0.82, -0.06, 0.16], [-0.54, -0.06, 0.16]], [[-0.82, -0.14, 0.16], [-0.62, -0.14, 0.16]]);
      lines.push(rectXY(0.44, -0.26, 0.44, 0.68, 0.16), rectXY(0.50, 0.04, 0.32, 0.28, 0.16), [[0.50, -0.06, 0.16], [0.78, -0.06, 0.16]], [[0.50, -0.14, 0.16], [0.70, -0.14, 0.16]]);
      // Horizontal edit timeline rail with cut ticks
      lines.push([[-0.86, -0.66, -0.08], [0.86, -0.66, -0.08]]);
      for (let i = 0; i < 5; i++) {
        const tx = -0.86 + i * 0.43;
        lines.push([[tx, -0.71, -0.08], [tx, -0.61, -0.08]]);
      }
      const gold = [[[-0.09, 0.21, zf - 0.01], [0.14, 0.08, zf - 0.01], [-0.09, -0.05, zf - 0.01], [-0.09, 0.21, zf - 0.01]]];
      return {
        lines,
        gold,
        tilt: -0.14,
        spin: 'sway',
        scale: 0.52,
        lift: 0.02,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 1200) % 3400) / 3400;
          const px = -0.86 + phase * 1.72;
          strokeLine(ctx, [[-0.86, -0.66, -0.09], [px, -0.66, -0.09]], scene, rotY, tilt, palette.gold, 2.0, 0.9 * alpha);
          strokeLine(ctx, [[px, -0.74, -0.09], [px, -0.58, -0.09]], scene, rotY, tilt, palette.gold, 1.5, alpha);
          drawDot(ctx, scene, [px, -0.58, -0.09], rotY, tilt, 2.3, palette.gold, alpha);
          // Breathing viewfinder corner brackets
          const pad = 0.06 + 0.015 * Math.sin(phase * TAU);
          const bl = 0.07;
          [[-0.32 + pad, 0.63 - pad, 1, -1], [0.32 - pad, 0.63 - pad, -1, -1], [0.32 - pad, -0.47 + pad, -1, 1], [-0.32 + pad, -0.47 + pad, 1, 1]].forEach(([cx, cy, sx, sy]) => {
            strokeLine(ctx, [[cx + sx * bl, cy, zf - 0.01], [cx, cy, zf - 0.01], [cx, cy + sy * bl, zf - 0.01]], scene, rotY, tilt, palette.gold, 1.2, 0.75 * alpha);
          });
          drawDot(ctx, scene, [0.19, 0.50, zf - 0.01], rotY, tilt, 2.2, palette.gold, (0.45 + 0.55 * Math.abs(Math.sin(phase * Math.PI * 2))) * alpha);
          const activeCard = phase < 0.5 ? rectXY(-0.88, -0.26, 0.44, 0.68, 0.15) : rectXY(0.44, -0.26, 0.44, 0.68, 0.15);
          strokeLine(ctx, activeCard, scene, rotY, tilt, palette.gold, 1.2, 0.45 * alpha);
        },
      };
    },

    // Brand legacy: an architectural lattice (kept for /services/ hero).
    lattice() {
      const lines = [];
      const n = 4, s = 1.6 / n;
      for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= n; j++) {
          const a = -0.8 + i * s, b = -0.8 + j * s;
          lines.push([[a, -0.8, b], [a, 0.8, b]]);
          lines.push([[-0.8, a, b], [0.8, a, b]]);
          lines.push([[a, b, -0.8], [a, b, 0.8]]);
        }
      }
      return { lines, gold: [[[-0.8, 0.8, 0.8], [0.8, 0.8, 0.8]]], tilt: 0.45, spin: 'turn', scale: 0.34 };
    },

    // Audit: a page under a scan grid; a sweeping gold beam detects leak nodes.
    scan() {
      const lines = [];
      for (let i = 0; i <= 10; i++) {
        const t = -1 + i * 0.2;
        lines.push([[t, 0, -0.75], [t, 0, 0.75]]);
        if (i <= 7) lines.push([[-1, 0, -0.75 + i * 0.214], [1, 0, -0.75 + i * 0.214]]);
      }
      lines.push(...box(-0.35, 0, -0.3, 0.7, 0.42, 0.6));
      const leaks = [[-0.55, 0.04, -0.35], [0.08, 0.42, 0.05], [0.58, 0.04, 0.42]];
      return {
        lines,
        gold: [[[-0.35, 0.42, -0.3], [0.35, 0.42, -0.3]]],
        tilt: -0.62,
        spin: 'sway',
        scale: 0.46,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const sz = Math.sin((time + 700) * 0.0014) * 0.70;
          strokeLine(ctx, [[-1.02, 0.06, sz], [1.02, 0.06, sz]], scene, rotY, tilt, palette.gold, 2.0, 0.95 * alpha);
          leaks.forEach(([lx, ly, lz]) => {
            const dist = Math.abs(sz - lz);
            if (dist < 0.26) {
              const hit = 1 - dist / 0.26;
              drawDot(ctx, scene, [lx, ly, lz], rotY, tilt, 2.6 + hit * 1.2, palette.gold, hit * alpha);
              strokeLine(ctx, ellipse(lx, ly, lz, 0.08 + (1 - hit) * 0.10, 0.08 + (1 - hit) * 0.10, 16), scene, rotY, tilt, palette.gold, 1.2, hit * 0.7 * alpha);
            }
          });
        },
      };
    },

    // Plug: two blocks bridged in gold with animated enquiry packets travelling across.
    bridge() {
      const lines = [...box(-1.05, -0.35, -0.35, 0.6, 0.7, 0.7), ...box(0.45, -0.35, -0.35, 0.6, 0.7, 0.7)];
      const gold = [];
      for (let k = 0; k < 4; k++) {
        const y = -0.2 + k * 0.13;
        gold.push([[-0.45, y, 0], [0.45, y, 0]]);
      }
      gold.push([[-0.45, -0.2, 0], [0.45, 0.19, 0]]);
      const railYs = [-0.20, -0.07, 0.19];
      return {
        lines,
        gold,
        tilt: -0.4,
        spin: 'sway',
        scale: 0.44,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          railYs.forEach((ry, i) => {
            const phase = ((time + 500 + i * 750) % 2400) / 2400;
            const px = -0.45 + phase * 0.90;
            const tail = Math.max(-0.45, px - 0.16);
            strokeLine(ctx, [[tail, ry, -0.02], [px, ry, -0.02]], scene, rotY, tilt, palette.gold, 2.4, alpha);
            drawDot(ctx, scene, [px, ry, -0.02], rotY, tilt, 2.8, palette.gold, alpha);
            if (phase > 0.85) {
              const hit = 1 - (phase - 0.85) / 0.15;
              drawDot(ctx, scene, [0.45, ry, -0.02], rotY, tilt, 4.5, palette.gold, hit * 0.45 * alpha);
            }
          });
        },
      };
    },

    // Run: a torus of rings with a continuous champagne-gold momentum wave orbiting.
    loop() {
      const lines = [];
      const R = 0.78, r = 0.3, rings = small ? 14 : 22;
      for (let i = 0; i < rings; i++) {
        const a = (i / rings) * TAU;
        const ring = [];
        for (let j = 0; j <= 24; j++) {
          const b = (j / 24) * TAU;
          ring.push([(R + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), (R + r * Math.cos(b)) * Math.sin(a)]);
        }
        lines.push(ring);
      }
      return {
        lines: lines.slice(1),
        gold: [lines[0]],
        tilt: -0.75,
        spin: 'turn',
        scale: 0.46,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const pos = ((time + 500) * 0.0055) % rings;
          for (let offset = -1; offset <= 1; offset++) {
            const idx = (Math.floor(pos) + offset + rings) % rings;
            const frac = pos - Math.floor(pos);
            const w = Math.max(0, 1 - Math.abs(offset - frac) / 1.6);
            strokeLine(ctx, lines[idx], scene, rotY, tilt, palette.gold, 1.2 + w * 1.0, (0.25 + 0.7 * w) * alpha);
          }
        },
      };
    },

    // Services hub: central core with 8 orbiting capability nodes and sequential gold pulses.
    hub() {
      const lines = [circleXY(0, 0, 0.04, 0.24, 24)];
      const spokes = [];
      const nodes = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const nx = Math.cos(a) * 0.78;
        const ny = Math.sin(a) * 0.56;
        const nz = Math.sin(a) * 0.24;
        const spoke = [[Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0], [nx, ny, nz]];
        const card = rectXY(nx - 0.10, ny - 0.07, 0.20, 0.14, nz);
        spokes.push(spoke);
        nodes.push(card);
        lines.push(spoke, card);
      }
      const gold = [
        circleXY(0, 0, -0.04, 0.24, 24),
        [[0, 0.13, -0.05], [0.13, 0, -0.05], [0, -0.13, -0.05], [-0.13, 0, -0.05], [0, 0.13, -0.05]],
      ];
      return {
        lines,
        gold,
        tilt: -0.22,
        spin: 'sway',
        scale: 0.52,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const slot = ((time + 400) / 550) % 8;
          const active = Math.floor(slot);
          const sub = slot - active;
          strokeLine(ctx, spokes[active], scene, rotY, tilt, palette.gold, 1.4, 0.75 * alpha);
          drawDot(ctx, scene, samplePolyline(spokes[active], sub), rotY, tilt, 2.7, palette.gold, alpha);
          strokeLine(ctx, nodes[active], scene, rotY, tilt, palette.gold, 1.8, alpha);
        },
      };
    },

    // International: 3D wireframe globe with South Africa origin beacon and global arcs.
    globe() {
      const R = 0.76;
      const lines = [];
      const spherePt = (latDeg, lonDeg, rad = R) => {
        const lat = (latDeg * Math.PI) / 180;
        const lon = ((lonDeg - 20) * Math.PI) / 180;
        return [rad * Math.cos(lat) * Math.sin(lon), rad * Math.sin(lat), -rad * Math.cos(lat) * Math.cos(lon)];
      };
      [-50, -25, 0, 25, 50].forEach((lat) => {
        const ring = [];
        for (let i = 0; i <= 32; i++) ring.push(spherePt(lat, (i / 32) * 360));
        lines.push(ring);
      });
      [0, 30, 60, 90, 120, 150].forEach((lon) => {
        const merid = [];
        for (let i = 0; i <= 32; i++) merid.push(spherePt((i / 32) * 360, lon));
        lines.push(merid);
      });
      const norm = (v) => {
        const len = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / len, v[1] / len, v[2] / len];
      };
      const uSA = norm(spherePt(-30, 28, 1));
      const t1 = norm([-uSA[2], 0, uSA[0]]);
      const t2 = norm([uSA[1] * t1[2] - uSA[2] * t1[1], uSA[2] * t1[0] - uSA[0] * t1[2], uSA[0] * t1[1] - uSA[1] * t1[0]]);
      const saRing = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * TAU;
        const rr = 0.085;
        saRing.push([uSA[0] * (R + 0.02) + (t1[0] * Math.cos(a) + t2[0] * Math.sin(a)) * rr, uSA[1] * (R + 0.02) + (t1[1] * Math.cos(a) + t2[1] * Math.sin(a)) * rr, uSA[2] * (R + 0.02) + (t1[2] * Math.cos(a) + t2[2] * Math.sin(a)) * rr]);
      }
      const dests = [[51, 0], [40, -74], [-33, 151]];
      const arcs = dests.map(([dLat, dLon]) => {
        const uDst = norm(spherePt(dLat, dLon, 1));
        const arc = [];
        for (let i = 0; i <= 18; i++) {
          const t = i / 18;
          const u = norm([uSA[0] * (1 - t) + uDst[0] * t, uSA[1] * (1 - t) + uDst[1] * t, uSA[2] * (1 - t) + uDst[2] * t]);
          const rad = R + Math.sin(t * Math.PI) * 0.18;
          arc.push([u[0] * rad, u[1] * rad, u[2] * rad]);
        }
        return arc;
      });
      return {
        lines,
        gold: [saRing, ...arcs],
        tilt: -0.18,
        spin: 'turn',
        scale: 0.52,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          drawDot(ctx, scene, [uSA[0] * (R + 0.02), uSA[1] * (R + 0.02), uSA[2] * (R + 0.02)], rotY, tilt, 2.8, palette.gold, alpha);
          arcs.forEach((arc, i) => {
            const phase = ((time + 700 + i * 850) % 2700) / 2700;
            strokeSegmentRange(ctx, arc, scene, rotY, tilt, Math.max(0, phase - 0.22), phase, palette.gold, 2.4, alpha);
            drawDot(ctx, scene, samplePolyline(arc, phase), rotY, tilt, 2.7, palette.gold, alpha);
            if (phase > 0.82) {
              drawDot(ctx, scene, arc[arc.length - 1], rotY, tilt, 4.2, palette.gold, (1 - (phase - 0.82) / 0.18) * 0.65 * alpha);
            }
          });
        },
      };
    },

    // Insights: 3 fanned editorial guide pages with an active gold reading highlight.
    guides() {
      const lines = [
        rectXY(-0.21, -0.48, 0.86, 1.12, 0.26),
        rectXY(-0.33, -0.52, 0.86, 1.12, 0.06),
        rectXY(-0.49, -0.58, 0.86, 1.12, -0.14),
        [[-0.41, 0.24, -0.14], [0.29, 0.24, -0.14]],
      ];
      const lineYs = [0.10, -0.04, -0.18, -0.32];
      const lineXs = [0.26, 0.18, 0.28, 0.10];
      lineYs.forEach((y, i) => lines.push([[-0.41, y, -0.14], [lineXs[i], y, -0.14]]));
      const gold = [
        rectXY(-0.41, 0.32, 0.58, 0.12, -0.15),
        [[-0.49, -0.58, -0.15], [-0.49, 0.54, -0.15]],
      ];
      return {
        lines,
        gold,
        tilt: -0.16,
        spin: 'sway',
        scale: 0.52,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const step = ((time + 800) / 800) % 4;
          const idx = Math.floor(step);
          const y = lineYs[idx];
          const x2 = lineXs[idx];
          strokeLine(ctx, [[-0.41, y, -0.16], [x2, y, -0.16]], scene, rotY, tilt, palette.gold, 2.2, alpha);
          drawDot(ctx, scene, [-0.45, y, -0.16], rotY, tilt, 2.4, palette.gold, alpha);
        },
      };
    },

    // Industries hub: 4 interlocking architectural quadrants cycling sequentially in gold.
    sectors() {
      const quads = [
        rectXY(-0.69, 0.05, 0.64, 0.48, -0.10),
        rectXY(0.05, 0.05, 0.64, 0.48, 0.08),
        rectXY(0.05, -0.53, 0.64, 0.48, -0.10),
        rectXY(-0.69, -0.53, 0.64, 0.48, 0.08),
      ];
      const corners = [[-0.69, 0.53, -0.10], [0.69, 0.53, 0.08], [0.69, -0.53, -0.10], [-0.69, -0.53, 0.08]];
      const lines = [...quads];
      [[-0.60, 0.35, -0.20, -0.10], [0.14, 0.35, 0.54, 0.08], [0.14, -0.23, 0.54, -0.10], [-0.60, -0.23, -0.20, 0.08]].forEach(([x1, y1, x2, z]) => {
        lines.push([[x1, y1, z], [x2, y1, z]], [[x1, y1 - 0.12, z], [x1 + (x2 - x1) * 0.65, y1 - 0.12, z]]);
      });
      const gold = [
        [[-0.18, 0, -0.12], [0.18, 0, -0.12]],
        [[0, -0.18, -0.12], [0, 0.18, -0.12]],
      ];
      return {
        lines,
        gold,
        tilt: -0.18,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const active = Math.floor(((time + 400) / 1100) % 4);
          strokeLine(ctx, quads[active], scene, rotY, tilt, palette.gold, 1.9, alpha);
          drawDot(ctx, scene, corners[active], rotY, tilt, 2.9, palette.gold, alpha);
        },
      };
    },

    // Medical practices: consultation booking calendar + floating medical cross emblem.
    clinic() {
      const zf = -0.04;
      const lines = [
        ...extrudeAt([[-0.52, -0.46], [0.72, -0.46], [0.72, 0.46], [-0.52, 0.46]], 0.01, 0.10, 2, 1),
        [[-0.52, 0.28, zf], [0.72, 0.28, zf]],
        circleXY(-0.60, 0.18, -0.18, 0.25, 28),
      ];
      const slots = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const sx = -0.42 + c * 0.26;
          const sy = 0.07 - r * 0.18;
          const boxSlot = rectXY(sx, sy, 0.21, 0.13, zf);
          slots.push({ box: boxSlot, cx: sx + 0.105, cy: sy + 0.065 });
          lines.push(boxSlot);
        }
      }
      const cross = [
        [-0.645, 0.33], [-0.555, 0.33], [-0.555, 0.225], [-0.45, 0.225],
        [-0.45, 0.135], [-0.555, 0.135], [-0.555, 0.03], [-0.645, 0.03],
        [-0.645, 0.135], [-0.75, 0.135], [-0.75, 0.225], [-0.645, 0.225], [-0.645, 0.33],
      ].map(([x, y]) => [x, y, -0.20]);
      const gold = [cross, [[-0.42, 0.37, zf - 0.01], [0.16, 0.37, zf - 0.01]]];
      const targets = [slots[1], slots[6], slots[11]];
      return {
        lines,
        gold,
        tilt: -0.16,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const step = ((time + 600) / 1200) % targets.length;
          const slot = targets[Math.floor(step)];
          const frac = step - Math.floor(step);
          strokeLine(ctx, slot.box, scene, rotY, tilt, palette.gold, 1.8, alpha);
          strokeLine(ctx, circleXY(slot.cx, slot.cy, zf - 0.01, 0.05 + frac * 0.10, 18), scene, rotY, tilt, palette.gold, 1.2, (1 - frac) * 0.85 * alpha);
        },
      };
    },

    // E-commerce: product storefront card paired with isometric parcel box + fulfilment arc.
    store() {
      const zf = -0.08;
      const lines = [
        ...extrudeAt([[-0.78, -0.44], [-0.10, -0.44], [-0.10, 0.48], [-0.78, 0.48]], -0.03, 0.10, 2, 1),
        rectXY(-0.70, 0.04, 0.52, 0.34, zf),
        [[-0.70, -0.06, zf], [-0.24, -0.06, zf]],
        [[-0.70, -0.15, zf], [-0.34, -0.15, zf]],
        ...box(0.24, -0.34, -0.22, 0.54, 0.54, 0.44),
      ];
      const route = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        route.push([-0.10 + 0.61 * t, -0.29 + 0.49 * t + Math.sin(t * Math.PI) * 0.28, -0.08 + 0.08 * t]);
      }
      lines.push(route);
      const gold = [
        rectXY(-0.70, -0.35, 0.52, 0.12, zf),
        [[0.24, 0.20, 0], [0.78, 0.20, 0]],
        [[0.51, 0.20, -0.22], [0.51, 0.20, 0.22]],
      ];
      return {
        lines,
        gold,
        tilt: -0.20,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 900) % 2800) / 2800;
          strokeSegmentRange(ctx, route, scene, rotY, tilt, Math.max(0, phase - 0.22), phase, palette.gold, 2.3, alpha);
          drawDot(ctx, scene, samplePolyline(route, phase), rotY, tilt, 2.8, palette.gold, alpha);
          if (phase > 0.75) {
            const rp = (phase - 0.75) / 0.25;
            strokeLine(ctx, ellipse(0.51, 0.21, 0, 0.08 + rp * 0.22, 0.08 + rp * 0.22, 20), scene, rotY, tilt, palette.gold, 1.3, (1 - rp) * 0.85 * alpha);
          }
        },
      };
    },

    // Non-profits: layered community rings radiating from a gold beacon to 3 programme nodes.
    impact() {
      const lines = [
        circleXY(0, 0, 0.02, 0.52, 36),
        circleXY(0, 0, 0.14, 0.76, 40),
      ];
      const progBoxes = [];
      [90, 210, 330].forEach((deg) => {
        const a = (deg * Math.PI) / 180;
        const nx = Math.cos(a) * 0.76;
        const ny = Math.sin(a) * 0.76;
        const pBox = rectXY(nx - 0.14, ny - 0.09, 0.28, 0.18, 0.14);
        progBoxes.push(pBox);
        lines.push([[0, 0, -0.10], [nx, ny, 0.14]], pBox);
      });
      const gold = [
        [[0, 0.17, -0.14], [0.15, 0, -0.14], [0, -0.17, -0.14], [-0.15, 0, -0.14], [0, 0.17, -0.14]],
        circleXY(0, 0, -0.10, 0.28, 28),
      ];
      return {
        lines,
        gold,
        tilt: -0.18,
        spin: 'sway',
        scale: 0.54,
        drawExtra(ctx, scene, rotY, tilt, time, alpha) {
          const phase = ((time + 900) % 2800) / 2800;
          strokeLine(ctx, circleXY(0, 0, -0.06, 0.18 + phase * 0.60, 32), scene, rotY, tilt, palette.gold, 1.5, (1 - phase) * 0.85 * alpha);
          if (phase > 0.74) {
            const glow = Math.sin(((phase - 0.74) / 0.26) * Math.PI);
            progBoxes.forEach((b) => strokeLine(ctx, b, scene, rotY, tilt, palette.gold, 1.5, (0.25 + 0.7 * glow) * alpha));
          }
        },
      };
    },
  };

  /* ---------- renderer ---------- */
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function makeScene(canvas) {
    const kind = canvas.dataset.wf;
    if (kind === 'peak' && window.ApexPeakTerrain) return null;
    if (kind === 'engine' && window.ApexGrowthEngine) return null;
    if (!shapes[kind]) return null;
    const model = shapes[kind]();
    const ctx = canvas.getContext('2d');
    const scene = { canvas, ctx, model, kind, start: 0, visible: false, hovered: false, hoverAmt: 0, simTime: 0, angle: kind === 'peak' ? -0.6 : 0, w: 0, h: 0, mx: 0, my: 0, tx: 0, ty: 0 };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      scene.w = canvas.clientWidth;
      scene.h = canvas.clientHeight;
      canvas.width = Math.round(scene.w * dpr);
      canvas.height = Math.round(scene.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(scene, 1, 0);
    };
    resize();
    new ResizeObserver(resize).observe(canvas);
    if (!reduced) {
      if (kind === 'peak') {
        window.addEventListener('pointermove', (e) => {
          scene.tx = (e.clientX / window.innerWidth - 0.5) * 0.25;
          scene.ty = (e.clientY / window.innerHeight - 0.5) * 0.12;
        }, { passive: true });
      } else {
        const host = canvas.closest('.service-card, .card-row > a, .page-hero') || canvas;
        host.addEventListener('pointerenter', () => { scene.hovered = true; });
        host.addEventListener('pointerleave', () => { scene.hovered = false; scene.tx = 0; scene.ty = 0; });
        host.addEventListener('pointermove', (e) => {
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          scene.tx = nx * 0.34;
          scene.ty = ny * 0.18;
        }, { passive: true });
      }
    }
    return scene;
  }

  function project(p, scene, rotY, tilt) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    let x = p[0] * cy - p[2] * sy;
    let z = p[0] * sy + p[2] * cy;
    let y = p[1];
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const y2 = y * ct - z * st;
    const z2 = y * st + z * ct;
    const cam = 3.4;
    const f = cam / (cam + z2);
    // Line objects fit the canvas height; the hero terrain is wider than tall, so it may use more width.
    const base = scene.kind === 'peak' ? Math.min(scene.w, scene.h * 1.25) : Math.min(scene.w, scene.h);
    const size = base * (scene.model.scale || 0.45);
    return [scene.w / 2 + x * f * size, scene.h / 2 - (y2 + (scene.model.lift || 0)) * f * size, z2];
  }

  function strokePolyline(ctx, pts, scene, rotY, tilt, amount, color, width, depthFade) {
    if (amount <= 0 || pts.length < 2) return;
    const segs = (pts.length - 1) * amount;
    const whole = Math.floor(segs);
    const proj = pts.map((p) => project(p, scene, rotY, tilt));
    ctx.beginPath();
    ctx.moveTo(proj[0][0], proj[0][1]);
    for (let i = 1; i <= whole && i < proj.length; i++) ctx.lineTo(proj[i][0], proj[i][1]);
    if (whole < proj.length - 1) {
      const f = segs - whole;
      const a = proj[whole], b = proj[whole + 1];
      ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
    }
    if (depthFade) {
      const z = proj.reduce((s, p) => s + p[2], 0) / proj.length;
      ctx.globalAlpha = Math.max(0.18, Math.min(1, 0.75 - z * 0.35));
    } else {
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function draw(scene, progress, time) {
    const { ctx, model } = scene;
    ctx.clearRect(0, 0, scene.w, scene.h);
    scene.mx += (scene.tx - scene.mx) * 0.05;
    scene.my += (scene.ty - scene.my) * 0.05;
    const rotY = scene.angle + scene.mx + (model.spin === 'sway' && !reduced ? Math.sin(time / 4200) * 0.32 : 0);
    const tilt = model.tilt + scene.my;
    const lines = model.lines;
    const n = lines.length;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const local = Math.min(1, Math.max(0, progress * 1.6 - (i / n) * 0.6));
      strokePolyline(ctx, lines[i], scene, rotY, tilt, easeOut(local), palette.line, 1, true);
    }
    const goldProgress = Math.min(1, Math.max(0, (progress - 0.55) / 0.45));
    model.gold.forEach((g) => strokePolyline(ctx, g, scene, rotY, tilt, easeOut(goldProgress), palette.gold, 1.6, false));
    ctx.globalAlpha = 1;
    if (typeof model.drawExtra === 'function' && goldProgress > 0.15) {
      model.drawExtra(ctx, scene, rotY, tilt, reduced ? 0 : scene.simTime, easeOut(goldProgress));
      ctx.globalAlpha = 1;
    }
    if (model.goldPoint && goldProgress > 0.95) {
      const [px, py] = project(model.goldPoint, scene, rotY, tilt);
      const pulse = reduced ? 0 : (Math.sin(time / 600) + 1) / 2;
      ctx.fillStyle = palette.gold;
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.5 - pulse * 0.4;
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(px, py, 7 + pulse * 8, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  const scenes = [...canvases].map(makeScene).filter(Boolean);
  if (reduced) { scenes.forEach((s) => draw(s, 1, 0)); return; }

  const DRAW_MS = 1600;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const scene = scenes.find((s) => s.canvas === entry.target);
      if (!scene) return;
      scene.visible = entry.isIntersecting;
      if (entry.isIntersecting && !scene.start) scene.start = performance.now();
    });
  }, { rootMargin: '120px 0px', threshold: 0.05 });
  scenes.forEach((s) => io.observe(s.canvas));

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(64, now - last);
    last = now;
    scenes.forEach((scene) => {
      if (!scene.visible || document.hidden) return;
      const progress = Math.min(1, (now - scene.start) / DRAW_MS);
      scene.hoverAmt += ((scene.hovered ? 1 : 0) - scene.hoverAmt) * 0.08;
      scene.simTime += dt * (1 + scene.hoverAmt * 0.6);
      if (scene.model.spin === 'turn') scene.angle += dt * (0.00009 + scene.hoverAmt * 0.00006);
      draw(scene, progress, scene.simTime);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
