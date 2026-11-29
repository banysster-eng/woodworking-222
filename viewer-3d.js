// Mobile-First High-DPI 3D Woodworking Assembly Viewer (Round 9 Upgraded: Adaptive Face Tessellation, Per-Foot AO Shadows, 3D Bore Cutouts, Floating Callout Badges & Auto-Turntable)
(function () {
  "use strict";

  const FACE_DEFS = [
    { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1], axis: "z", sign: 1 },   // Front (+Z)
    { u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], axis: "z", sign: -1 }, // Back (-Z)
    { u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0], axis: "y", sign: 1 },   // Top (+Y)
    { u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0], axis: "y", sign: -1 },  // Bottom (-Y)
    { u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0], axis: "x", sign: 1 },   // Right (+X)
    { u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], axis: "x", sign: -1 },  // Left (-X)
  ];

  function hexToRgb(hex) {
    const h = (hex || "#c89b62").replace("#", "");
    const v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function shadeRgb(rgb, factor, alpha) {
    const r = Math.max(0, Math.min(255, Math.round(rgb[0] * factor)));
    const g = Math.max(0, Math.min(255, Math.round(rgb[1] * factor)));
    const b = Math.max(0, Math.min(255, Math.round(rgb[2] * factor)));
    return alpha !== undefined && alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
  }

  function rotVec(x, y, z, rx, ry, rz) {
    let x1 = x, y1 = y, z1 = z;
    if (rx) {
      const c = Math.cos(rx), s = Math.sin(rx);
      const ny = y1 * c - z1 * s, nz = y1 * s + z1 * c;
      y1 = ny; z1 = nz;
    }
    if (rz) {
      const c = Math.cos(rz), s = Math.sin(rz);
      const nx = x1 * c - y1 * s, ny = x1 * s + y1 * c;
      x1 = nx; y1 = ny;
    }
    if (ry) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const nx = x1 * c + z1 * s, nz = -x1 * s + z1 * c;
      x1 = nx; z1 = nz;
    }
    return [x1, y1, z1];
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].sx, yi = pts[i].sy;
      const xj = pts[j].sx, yj = pts[j].sy;
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-6) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  class WoodworkingViewer3D {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.callbacks = callbacks || {};
      this.assembly = null;

      this.yaw = -0.64;
      this.pitch = 0.42;
      this.zoom = 1.0;
      this.panX = 0;
      this.panY = 0;
      this.explode = 0;
      this.xray = false;
      this.showDims = true;
      this.showBadges = true;
      this.autoSpin = false;
      this.woodOverride = null;
      this.selectedCode = null;
      this.selectedUid = null;

      this.velYaw = 0;
      this.velPitch = 0;
      this.rafId = null;
      this.renderedPolys = [];
      this.pointers = new Map();
      this.pinchDist = 0;
      this.pinchMid = null;
      this.tapStart = null;
      this.lastTapTime = 0;

      this._bindEvents();
      if (typeof ResizeObserver !== "undefined") {
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(this.canvas.parentElement || this.canvas);
      }
      this.resize();
    }

    setAssembly(assembly, keepCamera) {
      this.assembly = assembly;
      this.selectedUid = null;
      if (!keepCamera) {
        this.yaw = -0.64;
        this.pitch = 0.42;
        this.zoom = 1.0;
        this.panX = 0;
        this.panY = 0;
        this.explode = 0;
      }
      this.requestRender();
    }

    setPreset(preset) {
      this.autoSpin = false;
      this.panX = 0;
      this.panY = 0;
      if (preset === "iso") { this.yaw = -0.64; this.pitch = 0.42; this.zoom = 1.0; }
      else if (preset === "front") { this.yaw = 0; this.pitch = 0.05; this.zoom = 1.06; }
      else if (preset === "side") { this.yaw = -Math.PI / 2; this.pitch = 0.05; this.zoom = 1.06; }
      else if (preset === "top") { this.yaw = 0; this.pitch = 1.48; this.zoom = 1.02; }
      else if (preset === "back") { this.yaw = Math.PI; this.pitch = 0.12; this.zoom = 1.06; }
      this.requestRender();
    }

    resize() {
      const parent = this.canvas.parentElement;
      const w = Math.max(260, parent ? parent.clientWidth : 360);
      const h = Math.max(260, parent ? parent.clientHeight : 360);
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      this.cssW = w;
      this.cssH = h;
      this.dpr = dpr;
      this.requestRender();
    }

    requestRender() {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.render();
        if (this.autoSpin) {
          this.yaw += 0.009;
          this.requestRender();
        } else if (Math.abs(this.velYaw) > 0.0006 || Math.abs(this.velPitch) > 0.0006) {
          this.yaw += this.velYaw;
          this.pitch = Math.max(-0.55, Math.min(1.52, this.pitch + this.velPitch));
          this.velYaw *= 0.88;
          this.velPitch *= 0.88;
          this.requestRender();
        }
      });
    }

    _camProject(wx, wy, wz, centerY, baseScale, fovDist) {
      const x0 = wx;
      const y0 = wy - centerY;
      const z0 = wz;

      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const x1 = x0 * cy + z0 * sy;
      const z1 = -x0 * sy + z0 * cy;

      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;

      const persp = fovDist / Math.max(fovDist * 0.25, fovDist - z2);
      const s = baseScale * this.zoom * persp;
      return {
        sx: this.cssW / 2 + this.panX + x1 * s,
        sy: this.cssH / 2 + this.panY - y2 * s,
        depth: z2,
        scale: s,
      };
    }

    render() {
      const ctx = this.ctx;
      const w = this.cssW, h = this.cssH;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      const grad = ctx.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.52, Math.max(w, h) * 0.78);
      grad.addColorStop(0, "#182838");
      grad.addColorStop(1, "#091017");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (!this.assembly) {
        ctx.restore();
        return;
      }

      const dims = this.assembly.dims;
      const maxSpan = Math.max(dims.w, dims.d, dims.h, 120);
      const baseScale = (Math.min(w, h) * 0.60) / maxSpan;
      const fovDist = maxSpan * 3.6;
      const centerY = dims.h * 0.48;

      // 1. Workshop Floor Grid
      const gridHalf = Math.ceil((Math.max(dims.w, dims.d) * 0.76) / 100) * 100;
      const gridStep = maxSpan > 1500 ? 200 : maxSpan > 600 ? 100 : 50;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.075)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let g = -gridHalf; g <= gridHalf; g += gridStep) {
        const a1 = this._camProject(g, 0, -gridHalf, centerY, baseScale, fovDist);
        const a2 = this._camProject(g, 0, gridHalf, centerY, baseScale, fovDist);
        ctx.moveTo(a1.sx, a1.sy); ctx.lineTo(a2.sx, a2.sy);
        const b1 = this._camProject(-gridHalf, 0, g, centerY, baseScale, fovDist);
        const b2 = this._camProject(gridHalf, 0, g, centerY, baseScale, fovDist);
        ctx.moveTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy);
      }
      ctx.stroke();

      // Soft ambient floor shadow + per-foot contact AO pads
      const shPad = maxSpan * 0.025;
      const shCorners = [
        [-dims.w / 2 - shPad, 0, -dims.d / 2 - shPad],
        [dims.w / 2 + shPad, 0, -dims.d / 2 - shPad],
        [dims.w / 2 + shPad, 0, dims.d / 2 + shPad],
        [-dims.w / 2 - shPad, 0, dims.d / 2 + shPad],
      ].map(([x, y, z]) => this._camProject(x, y, z, centerY, baseScale, fovDist));
      ctx.fillStyle = "rgba(3, 7, 12, 0.30)";
      ctx.beginPath();
      shCorners.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fill();

      for (const pt of this.assembly.parts) {
        if (pt.y - pt.sy / 2 <= 8 && !pt.rx && !pt.rz) {
          const pad = Math.max(8, maxSpan * 0.014);
          const x0 = pt.x - pt.sx / 2 - pad, x1 = pt.x + pt.sx / 2 + pad;
          const z0 = pt.z - pt.sz / 2 - pad, z1 = pt.z + pt.sz / 2 + pad;
          const fc = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]].map(([x, y, z]) =>
            this._camProject(x, y, z, centerY, baseScale, fovDist)
          );
          ctx.fillStyle = "rgba(2, 5, 10, 0.45)";
          ctx.beginPath();
          fc.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
          ctx.closePath();
          ctx.fill();
        }
      }

      // 2. Adaptive Face Tessellation across all 3D parts (eliminates long-slab Painter sorting bugs!)
      const speciesKey = this.woodOverride || this.assembly.project.wood || "oak";
      const species = (window.WOOD_SPECIES && window.WOOD_SPECIES[speciesKey]) || { color: "#c89b62", endGrain: "#9f723d" };
      const baseRgb = hexToRgb(species.color);
      const endRgb = hexToRgb(species.endGrain || species.color);

      const lightDir = [0.44, 0.78, 0.44];
      const explodeDist = this.explode * maxSpan * 0.24;
      const subStep = Math.max(95, maxSpan * 0.13);
      const drawItems = [];
      const bestRepForBadge = new Map();

      for (const pt of this.assembly.parts) {
        const ox = pt.explodeVec ? pt.explodeVec[0] * explodeDist : 0;
        const oy = pt.explodeVec ? pt.explodeVec[1] * explodeDist : 0;
        const oz = pt.explodeVec ? pt.explodeVec[2] * explodeDist : 0;
        const cx = pt.x + ox, cy = pt.y + oy, cz = pt.z + oz;

        if (this.explode > 0.04 && (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 4)) {
          const pHome = this._camProject(pt.x, pt.y, pt.z, centerY, baseScale, fovDist);
          const pExp = this._camProject(cx, cy, cz, centerY, baseScale, fovDist);
          drawItems.push({
            kind: "guide",
            depth: Math.min(pHome.depth, pExp.depth) - maxSpan * 0.05,
            x1: pHome.sx, y1: pHome.sy, x2: pExp.sx, y2: pExp.sy,
          });
        }

        const pCenter = this._camProject(cx, cy, cz, centerY, baseScale, fovDist);
        const prevRep = bestRepForBadge.get(pt.code);
        if (!prevRep || pCenter.depth > prevRep.depth) {
          bestRepForBadge.set(pt.code, { pt, sx: pCenter.sx, sy: pCenter.sy, depth: pCenter.depth });
        }

        const halfDims = { x: pt.sx / 2, y: pt.sy / 2, z: pt.sz / 2 };

        for (const f of FACE_DEFS) {
          const wn = rotVec(f.n[0], f.n[1], f.n[2], pt.rx, pt.ry, pt.rz);
          // Quick world-to-camera normal cull (unless xray)
          const uSpan = Math.abs(f.u[0]) * pt.sx + Math.abs(f.u[1]) * pt.sy + Math.abs(f.u[2]) * pt.sz;
          const vSpan = Math.abs(f.v[0]) * pt.sx + Math.abs(f.v[1]) * pt.sy + Math.abs(f.v[2]) * pt.sz;
          const nOffset = f.n[0] * halfDims.x + f.n[1] * halfDims.y + f.n[2] * halfDims.z;

          // Project the 4 outer corners of the face first to check backface culling
          const outerLocal = [
            [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5],
          ].map(([su, sv]) => {
            const lx = nOffset + f.u[0] * su * uSpan + f.v[0] * sv * vSpan;
            const ly = (f.n[1] * halfDims.y) + f.u[1] * su * uSpan + f.v[1] * sv * vSpan;
            const lz = (f.n[2] * halfDims.z) + f.u[2] * su * uSpan + f.v[2] * sv * vSpan;
            const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
            return this._camProject(cx + rx, cy + ry, cz + rz, centerY, baseScale, fovDist);
          });

          const area2 = (outerLocal[1].sx - outerLocal[0].sx) * (outerLocal[2].sy - outerLocal[0].sy) -
                        (outerLocal[2].sx - outerLocal[0].sx) * (outerLocal[1].sy - outerLocal[0].sy);
          if (!this.xray && area2 > 0.4) continue;

          const dot = wn[0] * lightDir[0] + wn[1] * lightDir[1] + wn[2] * lightDir[2];
          // Ambient occlusion darkening near floor (cy < 120)
          const floorAO = cy < 90 && wn[1] <= 0.1 ? 0.94 : 1.0;
          const shade = (0.61 + Math.max(0, dot) * 0.46 + (wn[1] < -0.5 ? -0.1 : 0)) * floorAO;
          const isEndGrain = f.axis === pt.grain;

          const nu = this.xray ? 1 : Math.min(7, Math.max(1, Math.ceil(uSpan / subStep)));
          const nv = this.xray ? 1 : Math.min(7, Math.max(1, Math.ceil(vSpan / subStep)));

          for (let iu = 0; iu < nu; iu++) {
            const u0 = -0.5 + iu / nu, u1 = -0.5 + (iu + 1) / nu;
            for (let iv = 0; iv < nv; iv++) {
              const v0 = -0.5 + iv / nv, v1 = -0.5 + (iv + 1) / nv;
              const quad = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([su, sv]) => {
                const lx = f.n[0] * halfDims.x + f.u[0] * su * uSpan + f.v[0] * sv * vSpan;
                const ly = f.n[1] * halfDims.y + f.u[1] * su * uSpan + f.v[1] * sv * vSpan;
                const lz = f.n[2] * halfDims.z + f.u[2] * su * uSpan + f.v[2] * sv * vSpan;
                const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
                return this._camProject(cx + rx, cy + ry, cz + rz, centerY, baseScale, fovDist);
              });

              const depth = (quad[0].depth + quad[1].depth + quad[2].depth + quad[3].depth) / 4;
              drawItems.push({
                kind: "quad",
                pt,
                pts: quad,
                depth,
                shade,
                isEndGrain,
                edges: [iv === 0, iu === nu - 1, iv === nv - 1, iu === 0], // bottom, right, top, left outer border flags
              });
            }
          }

          // Render circular cutouts on front/top faces (birdhouse, clock, pet bowls, candle holders)
          if (pt.holes && pt.holes.length > 0 && !this.xray) {
            for (const hole of pt.holes) {
              if ((hole.face === "front" && f.axis === "z" && f.sign === 1) ||
                  (hole.face === "top" && f.axis === "y" && f.sign === 1)) {
                const hSegs = 18;
                const ring = [];
                let dSum = 0;
                for (let k = 0; k < hSegs; k++) {
                  const ang = (k * Math.PI * 2) / hSegs;
                  const lx = (hole.ox || 0) + Math.cos(ang) * hole.r;
                  const ly = hole.face === "top" ? halfDims.y + 0.6 : (hole.oy || 0) + Math.sin(ang) * hole.r;
                  const lz = hole.face === "front" ? halfDims.z + 0.6 : (hole.oz || 0) + Math.sin(ang) * hole.r;
                  const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
                  const sp = this._camProject(cx + rx, cy + ry, cz + rz, centerY, baseScale, fovDist);
                  ring.push(sp);
                  dSum += sp.depth;
                }
                drawItems.push({ kind: "hole", pts: ring, depth: dSum / hSegs + 1.5 });
              }
            }
          }
        }
      }

      drawItems.sort((a, b) => a.depth - b.depth);
      this.renderedPolys = [];

      for (const item of drawItems) {
        if (item.kind === "guide") {
          ctx.save();
          ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
          ctx.lineWidth = 1.05;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(item.x1, item.y1);
          ctx.lineTo(item.x2, item.y2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        if (item.kind === "hole") {
          ctx.beginPath();
          item.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
          ctx.closePath();
          ctx.fillStyle = "#0b1118";
          ctx.fill();
          ctx.strokeStyle = "rgba(18, 12, 8, 0.85)";
          ctx.lineWidth = 1.3;
          ctx.stroke();
          continue;
        }

        const { pt, pts, shade, isEndGrain, edges } = item;
        const isSelected = (this.selectedUid && pt.uid === this.selectedUid) ||
                           (!this.selectedUid && this.selectedCode && pt.code === this.selectedCode);

        const rgb = isSelected ? [246, 182, 56] : (isEndGrain ? endRgb : baseRgb);
        const alpha = this.xray ? (isSelected ? 0.62 : 0.22) : 1.0;
        const fillCol = shadeRgb(rgb, shade, alpha);

        ctx.beginPath();
        ctx.moveTo(pts[0].sx, pts[0].sy);
        ctx.lineTo(pts[1].sx, pts[1].sy);
        ctx.lineTo(pts[2].sx, pts[2].sy);
        ctx.lineTo(pts[3].sx, pts[3].sy);
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.fill();

        // Anti-seam hairline on subdivided interior edges
        if (!this.xray) {
          ctx.strokeStyle = fillCol;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }

        // Crisp outer board crease edges ONLY on true perimeter boundaries
        const edgeStroke = isSelected
          ? "#fde047"
          : (this.xray ? "rgba(125, 211, 252, 0.58)" : "rgba(22, 14, 8, 0.62)");
        ctx.strokeStyle = edgeStroke;
        ctx.lineWidth = isSelected ? 2.1 : 0.92;
        ctx.beginPath();
        for (let e = 0; e < 4; e++) {
          if (edges[e] || this.xray) {
            const pA = pts[e];
            const pB = pts[(e + 1) % 4];
            ctx.moveTo(pA.sx, pA.sy);
            ctx.lineTo(pB.sx, pB.sy);
          }
        }
        ctx.stroke();

        this.renderedPolys.push({ pt, pts });
      }

      // 3. X-Ray Joinery Markers
      if (this.xray && this.assembly.joints.length > 0) {
        ctx.fillStyle = "#38bdf8";
        for (const j of this.assembly.joints) {
          const jp = this._camProject(j.x, j.y, j.z, centerY, baseScale, fovDist);
          ctx.beginPath();
          ctx.arc(jp.sx, jp.sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Floating 3D Part Code Badges (A, B, C...) when enabled or exploded
      if (this.showBadges) {
        const reps = Array.from(bestRepForBadge.values()).slice(0, 10);
        for (const rep of reps) {
          const isSel = this.selectedCode === rep.pt.code;
          ctx.save();
          ctx.beginPath();
          ctx.arc(rep.sx, rep.sy, isSel ? 10.5 : 8.8, 0, Math.PI * 2);
          ctx.fillStyle = isSel ? "#fbbf24" : "rgba(12, 20, 30, 0.84)";
          ctx.fill();
          ctx.strokeStyle = isSel ? "#fef08a" : "rgba(125, 211, 252, 0.78)";
          ctx.lineWidth = isSel ? 1.8 : 1.1;
          ctx.stroke();
          ctx.fillStyle = isSel ? "#0f172a" : "#e2e8f0";
          ctx.font = "700 9.8px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(rep.pt.code, rep.sx, rep.sy + 0.5);
          ctx.restore();
        }
      }

      // 5. 3D Overall Dimension Ruler Cage
      if (this.showDims) {
        const pad = maxSpan * 0.08;
        const wA = this._camProject(-dims.w / 2, 0, dims.d / 2 + pad, centerY, baseScale, fovDist);
        const wB = this._camProject(dims.w / 2, 0, dims.d / 2 + pad, centerY, baseScale, fovDist);
        const dA = this._camProject(dims.w / 2 + pad, 0, -dims.d / 2, centerY, baseScale, fovDist);
        const dB = this._camProject(dims.w / 2 + pad, 0, dims.d / 2, centerY, baseScale, fovDist);
        const hA = this._camProject(dims.w / 2 + pad, 0, -dims.d / 2, centerY, baseScale, fovDist);
        const hB = this._camProject(dims.w / 2 + pad, dims.h, -dims.d / 2, centerY, baseScale, fovDist);

        this._draw3DDimLine(ctx, wA, wB, `P ${dims.w} mm`, "#fbbf24");
        this._draw3DDimLine(ctx, dA, dB, `G ${dims.d} mm`, "#38bdf8");
        this._draw3DDimLine(ctx, hA, hB, `A ${dims.h} mm`, "#4ade80");
      }

      ctx.restore();
    }

    _draw3DDimLine(ctx, p1, p2, text, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();

      for (const p of [p1, p2]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      const mx = (p1.sx + p2.sx) / 2;
      const my = (p1.sy + p2.sy) / 2;
      ctx.font = "700 10.8px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(text).width + 10;
      ctx.fillStyle = "rgba(9, 15, 23, 0.88)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(mx - tw / 2, my - 9, tw, 18, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, mx, my + 0.5);
      ctx.restore();
    }

    _pickPartAt(x, y) {
      for (let i = this.renderedPolys.length - 1; i >= 0; i--) {
        const item = this.renderedPolys[i];
        if (pointInPoly(x, y, item.pts)) return item.pt;
      }
      return null;
    }

    _bindEvents() {
      const el = this.canvas;

      el.addEventListener("pointerdown", (e) => {
        el.setPointerCapture(e.pointerId);
        const rect = el.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.pointers.set(e.pointerId, { x: px, y: py });
        this.velYaw = 0;
        this.velPitch = 0;
        this.autoSpin = false;

        if (this.pointers.size === 1) {
          this.tapStart = { x: px, y: py, time: performance.now() };
        } else if (this.pointers.size === 2) {
          this.tapStart = null;
          const pts = Array.from(this.pointers.values());
          this.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.pinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].x + pts[1].y) / 2 };
        }
      });

      el.addEventListener("pointermove", (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        const rect = el.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const prev = this.pointers.get(e.pointerId);
        this.pointers.set(e.pointerId, { x: px, y: py });

        if (this.pointers.size === 1) {
          const dx = px - prev.x;
          const dy = py - prev.y;
          if (e.shiftKey || e.buttons === 2) {
            this.panX += dx;
            this.panY += dy;
          } else {
            const dYaw = dx * 0.0085;
            const dPitch = dy * 0.0085;
            this.yaw += dYaw;
            this.pitch = Math.max(-0.55, Math.min(1.52, this.pitch + dPitch));
            this.velYaw = dYaw * 0.45;
            this.velPitch = dPitch * 0.45;
          }
          this.requestRender();
        } else if (this.pointers.size === 2) {
          const pts = Array.from(this.pointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].x + pts[1].y) / 2 };
          if (this.pinchDist > 12) {
            const factor = dist / this.pinchDist;
            this.zoom = Math.max(0.45, Math.min(4.2, this.zoom * factor));
          }
          if (this.pinchMid) {
            this.panX += mid.x - this.pinchMid.x;
            this.panY += mid.y - this.pinchMid.y;
          }
          this.pinchDist = dist;
          this.pinchMid = mid;
          this.requestRender();
        }
      });

      const endPointer = (e) => {
        if (this.pointers.size === 1 && this.tapStart) {
          const rect = el.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          const moved = Math.hypot(px - this.tapStart.x, py - this.tapStart.y);
          const dt = performance.now() - this.tapStart.time;
          if (moved < 9 && dt < 280) {
            const now = performance.now();
            if (now - this.lastTapTime < 300) {
              this.setPreset("iso");
              this.lastTapTime = 0;
            } else {
              this.lastTapTime = now;
              const hit = this._pickPartAt(px, py);
              this.selectedUid = hit ? hit.uid : null;
              this.selectedCode = hit ? hit.code : null;
              if (this.callbacks.onSelectPart) this.callbacks.onSelectPart(hit);
              this.requestRender();
            }
          }
        }
        this.pointers.delete(e.pointerId);
        if (this.pointers.size < 2) {
          this.pinchDist = 0;
          this.pinchMid = null;
        }
      };

      el.addEventListener("pointerup", endPointer);
      el.addEventListener("pointercancel", endPointer);

      el.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.09 : 0.92;
        this.zoom = Math.max(0.45, Math.min(4.2, this.zoom * factor));
        this.requestRender();
      }, { passive: false });
    }
  }

  window.WoodworkingViewer3D = WoodworkingViewer3D;
})();
