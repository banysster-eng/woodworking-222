// Technical 2D SVG Blueprint & Cut-Sheet Renderer (Baseline v0 -> Upgraded across Rounds 1–10)
(function () {
  "use strict";

  function rotPoint(x, y, z, rx, ry, rz) {
    let x1 = x, y1 = y, z1 = z;
    if (rx) {
      const c = Math.cos(rx), s = Math.sin(rx);
      const ny = y1 * c - z1 * s;
      const nz = y1 * s + z1 * c;
      y1 = ny; z1 = nz;
    }
    if (rz) {
      const c = Math.cos(rz), s = Math.sin(rz);
      const nx = x1 * c - y1 * s;
      const ny = x1 * s + y1 * c;
      x1 = nx; y1 = ny;
    }
    if (ry) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const nx = x1 * c + z1 * s;
      const nz = -x1 * s + z1 * c;
      x1 = nx; z1 = nz;
    }
    return [x1, y1, z1];
  }

  function getPartCorners3D(pt, explodeFactor) {
    const ef = explodeFactor || 0;
    const dist = ef * 90;
    const cx = pt.x + (pt.explodeVec ? pt.explodeVec[0] * dist : 0);
    const cy = pt.y + (pt.explodeVec ? pt.explodeVec[1] * dist : 0);
    const cz = pt.z + (pt.explodeVec ? pt.explodeVec[2] * dist : 0);
    const hx = pt.sx / 2, hy = pt.sy / 2, hz = pt.sz / 2;
    const raw = [
      [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
      [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
    ];
    return raw.map(([lx, ly, lz]) => {
      const [rx, ry, rz] = rotPoint(lx, ly, lz, pt.rx, pt.ry, pt.rz);
      return [cx + rx, cy + ry, cz + rz];
    });
  }

  function getPartVertices3D(pt, explodeFactor) {
    if (pt.shape !== "gable_wall") return getPartCorners3D(pt, explodeFactor);
    const ef = explodeFactor || 0;
    const dist = ef * 90;
    const cx = pt.x + (pt.explodeVec ? pt.explodeVec[0] * dist : 0);
    const cy = pt.y + (pt.explodeVec ? pt.explodeVec[1] * dist : 0);
    const cz = pt.z + (pt.explodeVec ? pt.explodeVec[2] * dist : 0);
    const hx = pt.sx / 2, hy = pt.sy / 2, hz = pt.sz / 2;
    const eaveFrac = Math.max(0.22, Math.min(0.95, pt.eaveFrac || 0.72));
    const shY = -hy + pt.sy * eaveFrac;
    const alongZ = pt.cylAxis === "z" || pt.sx < pt.sz * 0.5;
    let raw;
    if (alongZ) {
      // Pentagon lies in Y-Z plane, extruded along X (-hx..+hx)
      raw = [
        [-hx, -hy, -hz], [-hx, -hy, hz], [-hx, shY, hz], [-hx, hy, 0], [-hx, shY, -hz],
        [hx, -hy, -hz], [hx, -hy, hz], [hx, shY, hz], [hx, hy, 0], [hx, shY, -hz],
      ];
    } else {
      // Pentagon lies in X-Y plane, extruded along Z (-hz..+hz)
      raw = [
        [-hx, -hy, -hz], [hx, -hy, -hz], [hx, shY, -hz], [0, hy, -hz], [-hx, shY, -hz],
        [-hx, -hy, hz], [hx, -hy, hz], [hx, shY, hz], [0, hy, hz], [-hx, shY, hz],
      ];
    }
    return raw.map(([lx, ly, lz]) => {
      const [rx, ry, rz] = rotPoint(lx, ly, lz, pt.rx, pt.ry, pt.rz);
      return [cx + rx, cy + ry, cz + rz];
    });
  }

  const GABLE_FACES_X = [
    { idx: [5, 6, 7, 8, 9], shade: "front" },
    { idx: [4, 3, 2, 1, 0], shade: "back" },
    { idx: [6, 1, 2, 7], shade: "right" },
    { idx: [0, 5, 9, 4], shade: "left" },
    { idx: [7, 2, 3, 8], shade: "top" },
    { idx: [8, 3, 4, 9], shade: "top" },
  ];

  const GABLE_FACES_Z = [
    { idx: [5, 6, 7, 8, 9], shade: "right" },
    { idx: [4, 3, 2, 1, 0], shade: "left" },
    { idx: [6, 1, 2, 7], shade: "front" },
    { idx: [0, 5, 9, 4], shade: "back" },
    { idx: [7, 2, 3, 8], shade: "top" },
    { idx: [8, 3, 4, 9], shade: "top" },
  ];

  function projectPoint(p3, view) {
    const [x, y, z] = p3;
    if (view === "front") return { u: x, v: -y, depth: z };
    if (view === "side") return { u: z, v: -y, depth: x };
    if (view === "top") return { u: x, v: z, depth: y };
    // Isometric projection (30 deg)
    const c30 = 0.8660254, s30 = 0.5;
    const u = (x - z) * c30;
    const v = (x + z) * s30 - y;
    const depth = x + z + y * 0.7;
    return { u, v, depth };
  }

  function convexHull2D(pts) {
    if (pts.length <= 3) return pts;
    const sorted = pts.slice().sort((a, b) => a.u - b.u || a.v - b.v);
    const cross = (o, a, b) => (a.u - o.u) * (b.v - o.v) - (a.v - o.v) * (b.u - o.u);
    const lower = [];
    for (const p of sorted) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = sorted.length - 1; i >= 0; i--) {
      const p = sorted[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  // Round 10: 3-Face Shaded Opaque Isometric CAD Plate Thumbnail for all 222 catalog cards
  const ISO_CARD_FACES = [
    { idx: [3, 7, 6, 2], shade: "top" },
    { idx: [4, 5, 6, 7], shade: "front" },
    { idx: [5, 1, 2, 6], shade: "right" },
    { idx: [0, 4, 7, 3], shade: "left" },
    { idx: [1, 0, 3, 2], shade: "back" },
  ];

  function renderCardThumbnailSVG(assembly) {
    const vw = 260, vh = 176;
    const pad = 22;
    const isDark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
    const faces = [];
    const holeMarkers = [];
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;

    for (const pt of assembly.parts) {
      const corners = getPartVertices3D(pt, 0);
      const proj = corners.map((c) => projectPoint(c, "iso"));
      for (const p of proj) {
        if (p.u < minU) minU = p.u;
        if (p.u > maxU) maxU = p.u;
        if (p.v < minV) minV = p.v;
        if (p.v > maxV) maxV = p.v;
      }
      const fDefs = pt.shape === "gable_wall"
        ? ((pt.cylAxis === "z" || pt.sx < pt.sz * 0.5) ? GABLE_FACES_Z : GABLE_FACES_X)
        : ISO_CARD_FACES;
      for (const fd of fDefs) {
        const q = fd.idx.map((i) => proj[i]);
        const area2 = (q[1].u - q[0].u) * (q[2].v - q[0].v) - (q[2].u - q[0].u) * (q[1].v - q[0].v);
        if (area2 > 0.2) continue; // backface cull
        const depth = q.reduce((s, p) => s + p.depth, 0) / q.length;
        faces.push({ pt, q, shade: fd.shade, depth });
      }
      if (pt.holes && pt.holes.length > 0) {
        for (const h of pt.holes) {
          if (h.face === "front") {
            const hp = projectPoint([pt.x + (h.ox || 0), pt.y + (h.oy || 0), pt.z + pt.sz / 2 + 1], "iso");
            holeMarkers.push({ u: hp.u, v: hp.v, r: h.r, depth: hp.depth + 8, face: "front" });
          } else if (h.face === "top") {
            const hp = projectPoint([pt.x + (h.ox || 0), pt.y + pt.sy / 2 + 1, pt.z + (h.oz || 0)], "iso");
            holeMarkers.push({ u: hp.u, v: hp.v, r: h.r, depth: hp.depth + 8, face: "top" });
          }
        }
      }
    }

    faces.sort((a, b) => a.depth - b.depth);
    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const scale = Math.min((vw - pad * 2) / spanU, (vh - pad * 2 - 14) / spanV);
    const cx = vw / 2 - ((minU + maxU) / 2) * scale;
    const cy = (vh - 10) / 2 - ((minV + maxV) / 2) * scale;

    const speciesMap = (typeof window !== "undefined" && window.WOOD_SPECIES) || {};
    const projSp = speciesMap[assembly.project.wood] || { light: "#dfbe95", color: "#c9965b", ring: "#8b5d2b" };

    const woodStroke = isDark ? "rgba(255,244,225,0.34)" : "#5c4228";
    const gridCol = isDark ? "rgba(92,200,255,0.07)" : "rgba(120,96,68,0.08)";
    const labelMuted = isDark ? "rgba(148,163,184,0.78)" : "rgba(87,99,110,0.78)";
    const labelStrong = isDark ? "rgba(186,230,253,0.92)" : "#143a61";

    const shapes = faces.map(({ pt, q, shade }) => {
      const ptsStr = q.map((p) => `${(cx + p.u * scale).toFixed(1)},${(cy + p.v * scale).toFixed(1)}`).join(" ");
      if (pt.material === "acrylic") {
        const gFill = isDark ? "rgba(125,211,252,0.28)" : "rgba(147,210,238,0.44)";
        return `<polygon points="${ptsStr}" fill="${gFill}" stroke="#0284c7" stroke-width="0.95" stroke-linejoin="round"/>`;
      }
      const sp = speciesMap[pt.material] || projSp;
      let fill = sp.color || "#c9965b";
      if (shade === "top") fill = sp.light || sp.color || "#dfbe95";
      else if (shade === "right" || shade === "back") fill = sp.ring || sp.endGrain || sp.color || "#8b5d2b";
      else if (shade === "left") fill = sp.color || "#b8844c";
      return `<polygon points="${ptsStr}" fill="${fill}" stroke="${woodStroke}" stroke-width="0.85" stroke-linejoin="round"/>`;
    }).join("");

    const holesSvg = holeMarkers.map((hm) => {
      const rx = Math.max(2.6, hm.r * scale * (hm.face === "top" ? 0.92 : 0.72));
      const ry = Math.max(2.6, hm.r * scale * (hm.face === "top" ? 0.56 : 0.92));
      const rot = hm.face === "top" ? 0 : -16;
      return `<ellipse cx="${(cx + hm.u * scale).toFixed(1)}" cy="${(cy + hm.v * scale).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${rot} ${(cx + hm.u * scale).toFixed(1)} ${(cy + hm.v * scale).toFixed(1)})" fill="#2b1e12" stroke="${woodStroke}" stroke-width="0.75"/>`;
    }).join("");

    const d = assembly.dims;
    return `<svg viewBox="0 0 ${vw} ${vh}" class="card-bp-svg" aria-hidden="true">
      <defs>
        <pattern id="cg-${assembly.project.id}" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="${gridCol}" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="url(#cg-${assembly.project.id})"/>
      ${shapes}
      ${holesSvg}
      <text x="8" y="${vh - 6}" font-size="9.2" font-family="JetBrains Mono, monospace" fill="${labelMuted}">ISO 128</text>
      <text x="${vw - 8}" y="${vh - 6}" text-anchor="end" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace" fill="${labelStrong}">${d.w}×${d.d}×${d.h} mm</text>
    </svg>`;
  }

  function isOccludedByFrontParts(target, allItems) {
    const areaT = Math.max(1, (target.u1 - target.u0) * (target.v1 - target.v0));
    for (const other of allItems) {
      if (other === target || other.pt.material === "acrylic") continue;
      // Other part is strictly closer to the camera along viewing axis
      if (other.minDepth >= target.maxDepth - 2) {
        const ou = Math.max(0, Math.min(target.u1, other.u1) - Math.max(target.u0, other.u0));
        const ov = Math.max(0, Math.min(target.v1, other.v1) - Math.max(target.v0, other.v0));
        if ((ou * ov) / areaT > 0.45) return true;
      }
    }
    return false;
  }

  function renderPartHolesSVG(pt, projView, tx, ty, scale, strokeMain, hiddenStroke, showHidden, paperTheme) {
    if (!pt.holes || pt.holes.length === 0 || projView === "iso") return "";
    let out = "";
    const clDash = "8 2.5 2 2.5";
    const holeFill = paperTheme ? "rgba(20,58,97,0.12)" : "rgba(8,15,24,0.65)";
    for (const h of pt.holes) {
      const rPx = Math.max(2.5, h.r * scale);
      const ext = rPx + 6;
      if (h.face === "front" && projView === "front") {
        const cx = tx(pt.x + (h.ox || 0));
        const cy = ty(-(pt.y + (h.oy || 0)));
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${holeFill}" stroke="${strokeMain}" stroke-width="1.4"/>`;
        out += `<line x1="${(cx - ext).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + ext).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        out += `<line x1="${cx.toFixed(1)}" y1="${(cy - ext).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + ext).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
      } else if (h.face === "side" && projView === "side") {
        const cx = tx(pt.z + (h.oz || 0));
        const cy = ty(-(pt.y + (h.oy || 0)));
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${holeFill}" stroke="${strokeMain}" stroke-width="1.4"/>`;
        out += `<line x1="${(cx - ext).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + ext).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        out += `<line x1="${cx.toFixed(1)}" y1="${(cy - ext).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + ext).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
      } else if (h.face === "top" && projView === "top") {
        const cx = tx(pt.x + (h.ox || 0));
        const cy = ty(pt.z + (h.oz || 0));
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${holeFill}" stroke="${strokeMain}" stroke-width="1.4"/>`;
        out += `<line x1="${(cx - ext).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + ext).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        out += `<line x1="${cx.toFixed(1)}" y1="${(cy - ext).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + ext).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
      } else if (showHidden) {
        if (h.face === "front" && projView === "side") {
          const cy = ty(-(pt.y + (h.oy || 0)));
          const z0 = tx(pt.z - pt.sz / 2), z1 = tx(pt.z + pt.sz / 2);
          out += `<line x1="${z0.toFixed(1)}" y1="${(cy - rPx).toFixed(1)}" x2="${z1.toFixed(1)}" y2="${(cy - rPx).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${z0.toFixed(1)}" y1="${(cy + rPx).toFixed(1)}" x2="${z1.toFixed(1)}" y2="${(cy + rPx).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${(z0 - 5).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(z1 + 5).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        } else if (h.face === "side" && projView === "front") {
          const cy = ty(-(pt.y + (h.oy || 0)));
          const x0 = tx(pt.x - pt.sx / 2), x1 = tx(pt.x + pt.sx / 2);
          out += `<line x1="${x0.toFixed(1)}" y1="${(cy - rPx).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(cy - rPx).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${x0.toFixed(1)}" y1="${(cy + rPx).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(cy + rPx).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${(x0 - 5).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(x1 + 5).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        } else if (h.face === "top" && (projView === "front" || projView === "side")) {
          const centerCoord = projView === "front" ? pt.x + (h.ox || 0) : pt.z + (h.oz || 0);
          const cx = tx(centerCoord);
          const y0 = ty(-(pt.y + pt.sy / 2)), y1 = ty(-(pt.y - pt.sy / 2));
          out += `<line x1="${(cx - rPx).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(cx - rPx).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${(cx + rPx).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(cx + rPx).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
          out += `<line x1="${cx.toFixed(1)}" y1="${(y0 - 5).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(y1 + 5).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}"/>`;
        }
      }
    }
    return out;
  }

  function renderHardwareOverlay2D(assembly, projView, ef, tx, ty, scale, paperTheme) {
    const hwList = assembly && assembly.hardwareVisuals;
    if (!hwList || hwList.length === 0) return "";

    const palettePaper = {
      steel: { fill: "#cbd5e1", stroke: "#1e293b" },
      brass: { fill: "#f5d076", stroke: "#92400e" },
      black_iron: { fill: "#475569", stroke: "#0f172a" },
      rubber: { fill: "#334155", stroke: "#0f172a" },
      dowel_wood: { fill: "#e6b882", stroke: "#854d0e" },
    };
    const paletteDark = {
      steel: { fill: "#64748b", stroke: "#e2e8f0" },
      brass: { fill: "#b45309", stroke: "#fde68a" },
      black_iron: { fill: "#334155", stroke: "#cbd5e1" },
      rubber: { fill: "#1e293b", stroke: "#94a3b8" },
      dowel_wood: { fill: "#a16207", stroke: "#fde68a" },
    };
    const pal = paperTheme ? palettePaper : paletteDark;
    const camAxis = projView === "front" ? "z" : projView === "side" ? "x" : projView === "top" ? "y" : null;
    const dims = assembly.dims;
    const maxSpan = Math.max(dims.w, dims.d, dims.h, 120);

    const projected = hwList.map((hw) => {
      let cx = hw.x, cy = hw.y, cz = hw.z;
      if (ef > 0) {
        const dx = hw.x, dy = hw.y - dims.h * 0.45, dz = hw.z;
        const dlen = Math.hypot(dx, dy, dz) || 1;
        const shift = ef * maxSpan * 0.18;
        cx += (dx / dlen) * shift;
        cy += (dy / dlen) * shift * 0.5;
        cz += (dz / dlen) * shift;
      }
      const proxy = { ...hw, x: cx, y: cy, z: cz, explodeVec: [0, 0, 0] };
      const verts = getPartVertices3D(proxy, 0);
      const proj = verts.map((c) => projectPoint(c, projView));
      const hull = convexHull2D(proj);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, dSum = 0;
      for (const p of proj) {
        if (p.u < u0) u0 = p.u;
        if (p.u > u1) u1 = p.u;
        if (p.v < v0) v0 = p.v;
        if (p.v > v1) v1 = p.v;
        dSum += p.depth;
      }
      return { hw, hull, u0, u1, v0, v1, depth: dSum / proj.length };
    });

    projected.sort((a, b) => a.depth - b.depth);

    return projected.map(({ hw, hull, u0, u1, v0, v1 }) => {
      const style = pal[hw.finish] || pal.steel;
      const isFastener = hw.kind === "dowel" || hw.kind === "screw" || hw.kind === "bolt" || hw.kind === "minifix";
      const isConcealedInFront = projView === "front" && (
        hw.kind === "slide" ||
        (hw.kind === "hinge" && hw.z < dims.d * 0.35) ||
        (hw.kind === "bracket" && hw.z < 0) ||
        (hw.kind === "hook" && hw.z < -dims.d * 0.25)
      );
      const sw = isConcealedInFront ? 0.9 : (isFastener ? 1.05 : 1.15);
      const fillAttr = isConcealedInFront ? "none" : style.fill;
      const dashAttr = isConcealedInFront
        ? ' stroke-dasharray="3.5 2.5" opacity="0.72"'
        : (isFastener ? ' opacity="0.92"' : "");
      if (hw.shape === "cylinder" && camAxis && (hw.cylAxis || "x") === camAxis) {
        const cx = tx((u0 + u1) / 2);
        const cy = ty((v0 + v1) / 2);
        const rPx = Math.max(2.6, ((u1 - u0) * scale) / 2);
        return `<g class="bp-hw-item" data-hw-kind="${hw.kind}">
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${fillAttr}" stroke="${style.stroke}" stroke-width="${sw}"${dashAttr}/>
          <line x1="${(cx - rPx * 0.7).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + rPx * 0.7).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${style.stroke}" stroke-width="0.75"/>
          <line x1="${cx.toFixed(1)}" y1="${(cy - rPx * 0.7).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + rPx * 0.7).toFixed(1)}" stroke="${style.stroke}" stroke-width="0.75"/>
        </g>`;
      }
      const pts = hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
      if (isFastener) {
        const cx = tx((u0 + u1) / 2);
        const cy = ty((v0 + v1) / 2);
        return `<g class="bp-hw-item" data-hw-kind="${hw.kind}">
          <polygon points="${pts}" fill="${fillAttr}" stroke="${style.stroke}" stroke-width="${sw}" stroke-dasharray="2.5 1.5" stroke-linejoin="round" opacity="0.9"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.6" fill="${style.stroke}"/>
        </g>`;
      }
      return `<polygon class="bp-hw-item" data-hw-kind="${hw.kind}" points="${pts}" fill="${fillAttr}" stroke="${style.stroke}" stroke-width="${sw}" stroke-linejoin="round"${dashAttr}/>`;
    }).join("");
  }

  function renderJoineryDetailSVG(assembly, options) {
    const vw = options.width || (options.isMobile ? 430 : 680);
    const vh = options.height || (options.isMobile ? 395 : 460);
    const strokeMain = options.paperTheme ? "#143a61" : "#7dd3fc";
    const dimColor = options.paperTheme ? "#b45309" : "#fbbf24";
    const subColor = options.paperTheme ? "#185fa3" : "#38bdf8";
    const bgFill = options.paperTheme ? "#fbfaf6" : "#0b1622";
    const partFillA = options.paperTheme ? "#efe5d4" : "#163049";
    const partFillB = options.paperTheme ? "#e6eef6" : "#12263a";
    const pinFill = options.paperTheme ? "#f5d08a" : "#855a16";
    const hatchStroke = options.paperTheme ? "rgba(20,58,97,0.22)" : "rgba(186,230,253,0.24)";
    const gridStroke = options.paperTheme ? "rgba(20,58,97,0.065)" : "rgba(125,211,252,0.08)";

    const jKey = assembly.project.joineryKey || "dowel";
    const partA = assembly.cutList[0] || { code: "A", thk: 24, wid: 70 };
    const partB = assembly.cutList[1] || partA;
    const tA = Math.max(12, Math.min(90, partA.thk || 24));
    const tB = Math.max(12, Math.min(60, partB.thk || 20));
    const cx = vw / 2, cy = vh / 2 + 8;

    let geo = "";
    let note = "";

    if (jKey === "mt") {
      const postW = 86, railH = 74;
      const tenonT = Math.max(8, Math.round(tB / 3));
      const tenonL = Math.round(tA * 0.62);
      const tPx = 26, lPx = 54;
      geo = `
        <rect x="${cx - 115}" y="${cy - 115}" width="${postW}" height="225" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 115}" y="${cy - 115}" width="${postW}" height="225" fill="url(#det-grain-v)"/>
        <rect x="${cx - 115 + postW - lPx - 4}" y="${cy - tPx / 2 - 2}" width="${lPx + 4}" height="${tPx + 4}" fill="${bgFill}" stroke="${strokeMain}" stroke-width="1.1" stroke-dasharray="4 3"/>
        <path d="M ${cx - 115 + postW} ${cy - railH / 2} H ${cx + 125} V ${cy + railH / 2} H ${cx - 115 + postW} V ${cy + tPx / 2} H ${cx - 115 + postW - lPx} V ${cy - tPx / 2} H ${cx - 115 + postW} Z" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <line x1="${cx - 140}" y1="${cy}" x2="${cx + 140}" y2="${cy}" stroke="${subColor}" stroke-width="0.85" stroke-dasharray="9 3 2 3"/>
        ${drawDimLineH(cx - 115 + postW - lPx, cx - 115 + postW, cy + railH / 2 + 28, cy + tPx / 2, cy + railH / 2, `Dygis ${tenonL} mm`, dimColor, bgFill)}
        ${drawDimLineV(cy - tPx / 2, cy + tPx / 2, cx - 142, cx - 115 + postW - lPx, cx - 115 + postW - lPx, `${tenonT} mm`, subColor, bgFill)}
      `;
      note = `Dygis 1/3 storio (${tenonT} mm) × gylis ${tenonL} mm (+1.5 mm klijų rezervuaras)`;
    } else if (jKey === "dowel") {
      const postW = 76, railH = 76;
      const dowelDia = tB >= 24 ? 10 : 8;
      const dowelLen = dowelDia === 10 ? 45 : 40;
      geo = `
        <rect x="${cx - 110}" y="${cy - 110}" width="${postW}" height="218" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 110}" y="${cy - 110}" width="${postW}" height="218" fill="url(#det-endgrain)"/>
        <rect x="${cx - 110 + postW}" y="${cy - railH / 2}" width="155" height="${railH}" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 110 + postW - 34}" y="${cy - 22}" width="68" height="14" rx="2" fill="${pinFill}" stroke="${dimColor}" stroke-width="1.3"/>
        <rect x="${cx - 110 + postW - 34}" y="${cy + 8}" width="68" height="14" rx="2" fill="${pinFill}" stroke="${dimColor}" stroke-width="1.3"/>
        <line x1="${cx - 135}" y1="${cy - 15}" x2="${cx + 75}" y2="${cy - 15}" stroke="${subColor}" stroke-width="0.8" stroke-dasharray="8 3 2 3"/>
        <line x1="${cx - 135}" y1="${cy + 15}" x2="${cx + 75}" y2="${cy + 15}" stroke="${subColor}" stroke-width="0.8" stroke-dasharray="8 3 2 3"/>
        ${drawDimLineH(cx - 110 + postW - 34, cx - 110 + postW + 34, cy + railH / 2 + 28, cy + 22, cy + 22, `Kaištis Ø${dowelDia}×${dowelLen} mm`, dimColor, bgFill)}
      `;
      note = `2× rifliuoti buko kaiščiai Ø${dowelDia}×${dowelLen} mm • gręžimo gylis ${dowelLen / 2 + 2} mm abiejose detalėse`;
    } else if (jKey === "dado") {
      const sideW = 68, shelfH = 54, grooveD = Math.max(6, Math.round(tA * 0.38));
      const gPx = 24;
      geo = `
        <path d="M ${cx - 95} ${cy - 112} H ${cx - 95 + sideW} V ${cy - shelfH / 2} H ${cx - 95 + sideW - gPx} V ${cy + shelfH / 2} H ${cx - 95 + sideW} V ${cy + 112} H ${cx - 95} Z" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 95 + sideW - gPx}" y="${cy - shelfH / 2 + 1}" width="175" height="${shelfH - 2}" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <line x1="${cx - 115}" y1="${cy}" x2="${cx + 35}" y2="${cy}" stroke="${dimColor}" stroke-width="2.2" stroke-dasharray="5 2"/>
        ${drawDimLineH(cx - 95 + sideW - gPx, cx - 95 + sideW, cy + shelfH / 2 + 32, cy + shelfH / 2, cy + shelfH / 2, `Išdroža ${grooveD} mm`, dimColor, bgFill)}
        ${drawDimLineV(cy - shelfH / 2, cy + shelfH / 2, cx + 108, cx + 80, cx + 80, `${tB} mm`, subColor, bgFill)}
      `;
      note = `Nešančioji išdroža (Dado): gylis ${grooveD} mm, plotis ${tB} mm + konfirmatai / PVA klijai`;
    } else if (jKey === "pocket") {
      const postW = 70, railH = 66;
      geo = `
        <rect x="${cx - 110}" y="${cy - 108}" width="${postW}" height="216" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 110 + postW}" y="${cy - railH / 2}" width="165" height="${railH}" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <polygon points="${cx + 42},${cy + railH / 2} ${cx + 76},${cy + railH / 2} ${cx - 28},${cy + 4}" fill="${bgFill}" stroke="${subColor}" stroke-width="1.0" stroke-dasharray="4 2"/>
        <line x1="${cx + 55}" y1="${cy + railH / 2 - 4}" x2="${cx - 72}" y2="${cy - 12}" stroke="${dimColor}" stroke-width="2.6"/>
        <circle cx="${cx + 55}" cy="${cy + railH / 2 - 4}" r="4.5" fill="${dimColor}"/>
        ${drawDimLineH(cx - 110, cx - 110 + postW, cy + 126, cy + 108, cy + 108, `${tA} mm`, subColor, bgFill)}
        ${drawDimLineV(cy - railH / 2, cy + railH / 2, cx + 148, cx + 125, cx + 125, `${tB} mm`, dimColor, bgFill)}
      `;
      note = `Paslėpta 15° Kreg jungtis • grąžtas Ø9.5 mm su ribotuvu • sraigtas ${tB >= 24 ? "51–64" : "32"} mm`;
    } else if (jKey === "miter" || jKey === "dovetail") {
      const arm = 155, th = 54;
      geo = `
        <polygon points="${cx - 95},${cy - 85} ${cx + arm - 95},${cy - 85} ${cx + arm - 95},${cy - 85 + th} ${cx - 95 + th},${cy - 85 + th}" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <polygon points="${cx - 95},${cy - 85} ${cx - 95 + th},${cy - 85 + th} ${cx - 95 + th},${cy - 85 + arm} ${cx - 95},${cy - 85 + arm}" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 82}" y="${cy - 56}" width="34" height="10" transform="rotate(-45 ${cx - 65} ${cy - 51})" fill="${pinFill}" stroke="${dimColor}" stroke-width="1.3"/>
        ${drawDimLineH(cx - 95, cx - 95 + th, cy + 95, cy + 70, cy + 70, `${tA} mm (45°)`, dimColor, bgFill)}
      `;
      note = jKey === "dovetail"
        ? `Kregžduodegės kampinė jungtis (nuolydis 1:7 kietmedžiui) • maksimalus mechaninis plotas`
        : `Tikslus 45.0° kampinis suleidimas su kietmedžio plokščiuoju kaiščiu (Spline)`;
    } else {
      // Half-lap, Structural Bolt, or Laminated Glue-up
      const w1 = 82, h2 = 68;
      geo = `
        <rect x="${cx - 110}" y="${cy - 108}" width="${w1}" height="216" fill="${partFillA}" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="${cx - 110}" y="${cy - 108}" width="${w1}" height="216" fill="url(#det-endgrain)"/>
        <rect x="${cx - 110 + (jKey === "halflap" ? w1 / 2 : w1)}" y="${cy - h2 / 2}" width="165" height="${h2}" fill="${partFillB}" stroke="${strokeMain}" stroke-width="1.6"/>
        <line x1="${cx - 128}" y1="${cy}" x2="${cx + 42}" y2="${cy}" stroke="${dimColor}" stroke-width="${jKey === "bolt" ? 3.0 : 1.1}" ${jKey === "bolt" ? "" : 'stroke-dasharray="8 3 2 3"'}/>
        ${drawDimLineH(cx - 110, cx - 110 + w1, cy + 126, cy + 108, cy + 108, `${tA} mm`, dimColor, bgFill)}
        ${drawDimLineV(cy - h2 / 2, cy + h2 / 2, cx + 148, cx + 125, cx + 125, `${tB} mm`, subColor, bgFill)}
      `;
      note = jKey === "halflap"
        ? `Pusės medžio suleidimas (Half-Lap): išfrezuojama po 50% ruošinio storio (${Math.round(tB / 2)} mm)`
        : jKey === "bolt"
          ? `Konstrukcinis TORX medvaržtis su poveržle + išankstinis Ø4.5 mm vedančiojo kanalo gręžimas`
          : `Išilginis klijavimas D3/D4 klijais kintama metinių rievių kryptimi (apsauga nuo išlinkimo)`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" class="bp-main-svg">
      <defs>
        <pattern id="det-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${gridStroke}" stroke-width="0.8"/>
        </pattern>
        <pattern id="det-endgrain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="${hatchStroke}" stroke-width="1.0"/>
        </pattern>
        <pattern id="det-grain-v" width="9" height="32" patternUnits="userSpaceOnUse">
          <path d="M 4.5 0 Q 3.2 8 4.5 16 T 4.5 32" fill="none" stroke="${hatchStroke}" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="${bgFill}"/>
      <rect width="${vw}" height="${vh}" fill="url(#det-grid)"/>
      <text x="14" y="22" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="${strokeMain}">JUNGTIES MAZGAS A-A (PJŪVIS M 2:1)</text>
      <text x="14" y="38" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif" fill="${subColor}">${assembly.project.joinery}</text>
      ${geo}
      <text x="${vw / 2}" y="${vh - 12}" text-anchor="middle" font-size="10.2" font-family="Plus Jakarta Sans, sans-serif" fill="${strokeMain}" opacity="0.88">${note}</text>
    </svg>`;
  }

  function renderSectionViewSVG(assembly, options) {
    const vw = options.width || (options.isMobile ? 430 : 680);
    const vh = options.height || (options.isMobile ? 395 : 460);
    const marginX = options.showCallouts ? (options.isMobile ? 78 : 102) : (options.isMobile ? 56 : 74);
    const marginY = options.isMobile ? 54 : 66;

    // Choose optimal vertical mid-plane: X=0 (side cutaway) for birdhouses, bat houses, A-frames, feeders, chairs & sheds;
    // Z=0 (front cutaway) only for wide shallow wall shelves/organizers/panels
    const FORCE_X_SECTION = new Set([
      "bat_house", "sawhorse", "lumber_cart", "gable_shed", "birdhouse_wedge",
      "bread_box", "adirondack_chair", "picnic_table", "feeder_hopper", "squirrel_feeder",
    ]);
    const sliceAlongZ = !FORCE_X_SECTION.has(assembly.project.archetype) && assembly.dims.d < assembly.dims.w * 0.52;
    const projView = sliceAlongZ ? "front" : "side";
    const cutAxisIdx = sliceAlongZ ? 2 : 0; // 2 = Z, 0 = X

    const allBoundsItems = [];
    const bgItems = [];
    const cutItems = [];
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;

    for (const pt of assembly.parts) {
      const verts = getPartVertices3D(pt, 0);
      let cMin = Infinity, cMax = -Infinity;
      const proj = verts.map((c) => {
        if (c[cutAxisIdx] < cMin) cMin = c[cutAxisIdx];
        if (c[cutAxisIdx] > cMax) cMax = c[cutAxisIdx];
        return projectPoint(c, projView);
      });
      const hull = convexHull2D(proj);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, dSum = 0;
      for (const p of proj) {
        if (p.u < u0) u0 = p.u;
        if (p.u > u1) u1 = p.u;
        if (p.v < v0) v0 = p.v;
        if (p.v > v1) v1 = p.v;
        dSum += p.depth;
      }
      if (u0 < minU) minU = u0;
      if (u1 > maxU) maxU = u1;
      if (v0 < minV) minV = v0;
      if (v1 > maxV) maxV = v1;

      const item = { pt, hull, u0, u1, v0, v1, depth: dSum / proj.length, occluded: false };
      allBoundsItems.push(item);

      if (cMin < 1.5 && cMax > -1.5) {
        cutItems.push(item);
      } else if (cMax <= 1.5) {
        bgItems.push(item);
      }
      // Parts strictly in front of the cutting plane (cMin >= 1.5) are removed to expose the interior!
    }

    bgItems.sort((a, b) => a.depth - b.depth);
    cutItems.sort((a, b) => a.depth - b.depth);

    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const scale = Math.min((vw - marginX * 2) / spanU, (vh - marginY * 2 - 22) / spanV);
    const ox = vw / 2 - ((minU + maxU) / 2) * scale;
    const oy = (vh - 14) / 2 - ((minV + maxV) / 2) * scale;
    const tx = (u) => ox + u * scale;
    const ty = (v) => oy + v * scale;

    const strokeMain = options.paperTheme ? "#143a61" : "#7dd3fc";
    const bgPartStroke = options.paperTheme ? "rgba(20,58,97,0.52)" : "rgba(125,211,252,0.50)";
    const dimColor = options.paperTheme ? "#b45309" : "#fbbf24";
    const subDimColor = options.paperTheme ? "#185fa3" : "#38bdf8";
    const gridStroke = options.paperTheme ? "rgba(20,58,97,0.065)" : "rgba(125,211,252,0.08)";
    const bgFill = options.paperTheme ? "#fbfaf6" : "#0b1622";
    const bgPartFill = options.paperTheme ? "#f5f0e6" : "#0f2030";
    const cutFill = options.paperTheme ? "#e8dcc8" : "#1c3b57";
    const hatchStroke = options.paperTheme ? "rgba(146,64,14,0.34)" : "rgba(251,191,36,0.32)";

    // Pass 1: Uncut interior elevation parts behind the cutting plane
    const bgSvg = bgItems.map((it) => {
      const pts = it.hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
      const isSel = options.selectedCode && it.pt.code === options.selectedCode;
      const fill = isSel ? (options.paperTheme ? "#fde68a" : "#785314") : bgPartFill;
      const sc = isSel ? "#d97706" : bgPartStroke;
      return `<g class="bp-part-group" data-code="${it.pt.code}">
        <polygon class="bp-part" data-code="${it.pt.code}" points="${pts}" fill="${fill}" stroke="${sc}" stroke-width="${isSel ? 1.8 : 0.95}" stroke-linejoin="round"/>
      </g>`;
    }).join("");

    // Pass 2: Intersected cross-section solids (bold ISO outline + 45° section hatch + real carved bore holes!)
    const clDash = "8 2.5 2 2.5";
    const cutSvg = cutItems.map((it) => {
      const { pt, hull } = it;
      const isSel = options.selectedCode && pt.code === options.selectedCode;
      const isGlass = pt.material === "acrylic";
      const pts = hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
      const fill = isSel
        ? (options.paperTheme ? "#fde68a" : "#785314")
        : isGlass
          ? (options.paperTheme ? "rgba(147,210,238,0.48)" : "rgba(125,211,252,0.34)")
          : cutFill;
      const sc = isSel ? "#d97706" : (isGlass ? "#0284c7" : strokeMain);

      // Carve open bore channel when the cutting plane slices directly through a circular entrance/bowl hole!
      let boreCutouts = "";
      if (pt.holes && pt.holes.length > 0) {
        for (const h of pt.holes) {
          if (!sliceAlongZ && h.face === "front" && Math.abs(pt.x + (h.ox || 0)) < h.r) {
            const rChord = Math.sqrt(Math.max(1, h.r * h.r - Math.pow(pt.x + (h.ox || 0), 2)));
            const cy = ty(-(pt.y + (h.oy || 0)));
            const rPx = Math.max(2.5, rChord * scale);
            const x0 = tx(pt.z - pt.sz / 2) - 1;
            const x1 = tx(pt.z + pt.sz / 2) + 1;
            boreCutouts += `
              <rect x="${x0.toFixed(1)}" y="${(cy - rPx).toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(rPx * 2).toFixed(1)}" fill="${bgFill}" stroke="none"/>
              <line x1="${x0.toFixed(1)}" y1="${(cy - rPx).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(cy - rPx).toFixed(1)}" stroke="${sc}" stroke-width="1.6"/>
              <line x1="${x0.toFixed(1)}" y1="${(cy + rPx).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(cy + rPx).toFixed(1)}" stroke="${sc}" stroke-width="1.6"/>
              <line x1="${(x0 - 8).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(x1 + 8).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${subDimColor}" stroke-width="0.85" stroke-dasharray="${clDash}"/>
            `;
          } else if (sliceAlongZ && h.face === "top" && Math.abs(pt.z + (h.oz || 0)) < h.r) {
            const rChord = Math.sqrt(Math.max(1, h.r * h.r - Math.pow(pt.z + (h.oz || 0), 2)));
            const cx = tx(pt.x + (h.ox || 0));
            const rPx = Math.max(2.5, rChord * scale);
            const y0 = ty(-(pt.y + pt.sy / 2)) - 1;
            const y1 = ty(-(pt.y - pt.sy / 2)) + 1;
            boreCutouts += `
              <rect x="${(cx - rPx).toFixed(1)}" y="${y0.toFixed(1)}" width="${(rPx * 2).toFixed(1)}" height="${(y1 - y0).toFixed(1)}" fill="${bgFill}" stroke="none"/>
              <line x1="${(cx - rPx).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(cx - rPx).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${sc}" stroke-width="1.6"/>
              <line x1="${(cx + rPx).toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(cx + rPx).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${sc}" stroke-width="1.6"/>
            `;
          }
        }
      }

      return `<g class="bp-part-group" data-code="${pt.code}">
        <polygon class="bp-part" data-code="${pt.code}" points="${pts}" fill="${fill}" stroke="${sc}" stroke-width="${isSel ? 2.4 : 1.85}" stroke-linejoin="round"/>
        ${!isGlass ? `<polygon points="${pts}" fill="url(#bp-sec-hatch)" stroke="none" pointer-events="none"/>` : ""}
        ${boreCutouts}
      </g>`;
    }).join("");

    const hwSvg = options.showHardware !== false
      ? renderHardwareOverlay2D(assembly, projView, 0, tx, ty, scale, options.paperTheme)
      : "";
    const visibleForCallouts = cutItems.concat(bgItems);
    const dimsSvg = buildMultiTierDimensionsSVG(assembly, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, dimColor, subDimColor, bgFill);
    const calloutsSvg = options.showCallouts
      ? buildCalloutsSVG(visibleForCallouts, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, options, strokeMain, bgFill)
      : "";

    const approxRatio = Math.max(1, Math.round(1 / Math.max(0.01, scale * 0.26)));
    const borderCol = options.paperTheme ? "rgba(20,58,97,0.24)" : "rgba(125,211,252,0.24)";
    const planeLabel = vw < 420
      ? (sliceAlongZ ? "PJŪVIS B-B (Z=0)" : "PJŪVIS B-B (X=0)")
      : (sliceAlongZ ? "PJŪVIS B-B (PLOKŠTUMA Z=0)" : "PJŪVIS B-B (PLOKŠTUMA X=0)");
    const stampText = `${assembly.project.code} • M 1:${approxRatio} • ±1 mm`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" class="bp-main-svg">
      <defs>
        <pattern id="bp-sec-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${gridStroke}" stroke-width="0.8"/>
        </pattern>
        <pattern id="bp-sec-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="${hatchStroke}" stroke-width="1.2"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="${bgFill}"/>
      <rect width="${vw}" height="${vh}" fill="url(#bp-sec-grid)"/>
      <rect x="5" y="5" width="${vw - 10}" height="${vh - 10}" rx="3" fill="none" stroke="${borderCol}" stroke-width="1"/>
      <line x1="5" y1="29" x2="${vw - 5}" y2="29" stroke="${borderCol}" stroke-width="0.8"/>
      <text x="13" y="21" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace" fill="${strokeMain}">${planeLabel}</text>
      <text x="${vw - 13}" y="21" text-anchor="end" font-size="10" font-family="JetBrains Mono, monospace" fill="${subDimColor}">${stampText}</text>
      <g class="bp-sec-bg-layer">${bgSvg}</g>
      <g class="bp-sec-cut-layer">${cutSvg}</g>
      <g class="bp-hw-layer" pointer-events="none">${hwSvg}</g>
      ${dimsSvg}
      ${calloutsSvg}
    </svg>`;
  }

  function renderSingleProjectionSVG(assembly, view, opts) {
    const options = Object.assign({
      selectedCode: null,
      showHidden: true,
      showCallouts: true,
      showHardware: true,
      showGrain: true,
      isMobile: false,
      paperTheme: true,
    }, opts || {});

    if (view === "detail") {
      return renderJoineryDetailSVG(assembly, options);
    }
    if (view === "section") {
      return renderSectionViewSVG(assembly, options);
    }

    const vw = options.width || (options.isMobile ? 430 : 680);
    const vh = options.height || (options.isMobile ? 395 : 460);
    const marginX = options.showCallouts ? (options.isMobile ? 78 : 102) : (options.isMobile ? 56 : 74);
    const marginY = options.isMobile ? 54 : 66;

    const ef = view === "exploded" ? 1.0 : 0;
    const projView = view === "exploded" ? "iso" : view;

    const items = [];
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;

    for (const pt of assembly.parts) {
      const verts = getPartVertices3D(pt, ef);
      const proj = verts.map((c) => projectPoint(c, projView));
      const hull = convexHull2D(proj);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, dSum = 0;
      let minDepth = Infinity, maxDepth = -Infinity;
      for (const p of proj) {
        if (p.u < u0) u0 = p.u;
        if (p.u > u1) u1 = p.u;
        if (p.v < v0) v0 = p.v;
        if (p.v > v1) v1 = p.v;
        if (p.depth < minDepth) minDepth = p.depth;
        if (p.depth > maxDepth) maxDepth = p.depth;
        dSum += p.depth;
      }
      if (u0 < minU) minU = u0;
      if (u1 > maxU) maxU = u1;
      if (v0 < minV) minV = v0;
      if (v1 > maxV) maxV = v1;
      items.push({ pt, proj, hull, u0, u1, v0, v1, minDepth, maxDepth, depth: dSum / proj.length });
    }

    items.sort((a, b) => a.depth - b.depth);
    if (projView !== "iso") {
      for (const it of items) {
        it.occluded = isOccludedByFrontParts(it, items);
      }
    }

    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const scale = Math.min((vw - marginX * 2) / spanU, (vh - marginY * 2 - 22) / spanV);
    const ox = vw / 2 - ((minU + maxU) / 2) * scale;
    const oy = (vh - 14) / 2 - ((minV + maxV) / 2) * scale;

    const tx = (u) => ox + u * scale;
    const ty = (v) => oy + v * scale;

    const strokeMain = options.paperTheme ? "#143a61" : "#7dd3fc";
    const hiddenStroke = options.paperTheme ? "rgba(20,58,97,0.48)" : "rgba(125,211,252,0.52)";
    const dimColor = options.paperTheme ? "#b45309" : "#fbbf24";
    const gridStroke = options.paperTheme ? "rgba(20,58,97,0.065)" : "rgba(125,211,252,0.08)";
    const bgFill = options.paperTheme ? "#fbfaf6" : "#0b1622";

    const roleFillsDark = {
      top: "#17324b",
      roof: "#193550",
      leg: "#112538",
      side: "#13293e",
      shelf: "#152d44",
      door: "#1a3854",
      drawer: "#1a3854",
      apron: "#13283c",
      rail: "#12263a",
      slat: "#163049",
      back: "#0e1f30",
    };
    const roleFillsPaper = {
      top: "#efe4d2",
      roof: "#ebe0cd",
      leg: "#f3ece0",
      side: "#f1e8da",
      shelf: "#ede5d7",
      door: "#e8eff7",
      drawer: "#e8eff7",
      apron: "#f0e8db",
      rail: "#f4eee3",
      slat: "#efe7d9",
      back: "#f5f1e9",
    };

    function getPartGrainPatternId(pt) {
      if (!options.showGrain || projView === "iso" || pt.material === "acrylic") return null;
      const camAxis = projView === "front" ? "z" : projView === "side" ? "x" : "y";
      const uAxis = projView === "side" ? "z" : "x";
      if (pt.grain === camAxis) {
        return assembly.project.isSheet ? "bp-ply-edge" : "bp-endgrain";
      }
      return pt.grain === uAxis ? "bp-grain-h" : "bp-grain-v";
    }

    // Pass 1: Accurate Multi-Face ISO / Orthographic Solids + Cylinders + Acrylic Glass + Holes
    let solidSvg = "";
    if (projView === "iso") {
      // Render true 3D visible faces per part so angled roofs, gables & hexagons show crisp CAD depth!
      const isoFaces = [];
      for (const it of items) {
        const pt = it.pt;
        const fDefs = pt.shape === "gable_wall"
          ? ((pt.cylAxis === "z" || pt.sx < pt.sz * 0.5) ? GABLE_FACES_Z : GABLE_FACES_X)
          : ISO_CARD_FACES;
        for (const fd of fDefs) {
          const q = fd.idx.map((i) => it.proj[i]);
          const area2 = (q[1].u - q[0].u) * (q[2].v - q[0].v) - (q[2].u - q[0].u) * (q[1].v - q[0].v);
          if (area2 > 0.2) continue;
          const depth = q.reduce((s, p) => s + p.depth, 0) / q.length;
          isoFaces.push({ pt, q, shade: fd.shade, depth });
        }
      }
      isoFaces.sort((a, b) => a.depth - b.depth);
      const isoPaperShades = { top: "#f5ede0", front: "#ebe0cd", right: "#dfd1b9", left: "#e6dac6", back: "#d8c8ad" };
      const isoDarkShades = { top: "#1e4160", front: "#153049", right: "#102438", left: "#132b42", back: "#0e1f30" };

      solidSvg = isoFaces.map(({ pt, q, shade }) => {
        const isSel = options.selectedCode && pt.code === options.selectedCode;
        const ptsStr = q.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
        const isGlass = pt.material === "acrylic";
        const fill = isSel
          ? (options.paperTheme ? "#fde68a" : "#785314")
          : isGlass
            ? (options.paperTheme ? "rgba(147,210,238,0.36)" : "rgba(125,211,252,0.22)")
            : (options.paperTheme ? (isoPaperShades[shade] || "#ebe0cd") : (isoDarkShades[shade] || "#153049"));
        const sc = isSel ? "#d97706" : (isGlass ? "#0284c7" : strokeMain);
        return `<polygon class="bp-part" data-code="${pt.code}" points="${ptsStr}" fill="${fill}" stroke="${sc}" stroke-width="${isSel ? 2.1 : 1.15}" stroke-linejoin="round"/>`;
      }).join("");
    } else {
      const camAxis = projView === "front" ? "z" : projView === "side" ? "x" : "y";
      const clDash = "8 2.5 2 2.5";

      solidSvg = items.map((it) => {
        const { pt, hull } = it;
        const isSel = options.selectedCode && pt.code === options.selectedCode;
        const isGlass = pt.material === "acrylic";
        const fill = isSel
          ? (options.paperTheme ? "#fde68a" : "#785314")
          : isGlass
            ? (options.paperTheme ? "rgba(154,218,246,0.34)" : "rgba(125,211,252,0.22)")
            : (options.paperTheme ? (roleFillsPaper[pt.role] || "#f1e8da") : (roleFillsDark[pt.role] || "#13283c"));
        const sw = isSel ? 2.2 : 1.35;
        const sc = isSel ? "#d97706" : (isGlass ? "#0284c7" : strokeMain);

        // True Cylindrical Dowel / Perch / Rung Rendering in Orthographic Views
        if (pt.shape === "cylinder") {
          const cx = tx((it.u0 + it.u1) / 2);
          const cy = ty((it.v0 + it.v1) / 2);
          if ((pt.cylAxis || pt.grain) === camAxis) {
            const rPx = Math.max(2.6, ((it.u1 - it.u0) * scale) / 2);
            const ext = rPx + 5;
            return `<g class="bp-part-group" data-code="${pt.code}">
              <circle class="bp-part" data-code="${pt.code}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${fill}" stroke="${sc}" stroke-width="${sw}"/>
              <line x1="${(cx - ext).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + ext).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.7" stroke-dasharray="${clDash}" pointer-events="none"/>
              <line x1="${cx.toFixed(1)}" y1="${(cy - ext).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + ext).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.7" stroke-dasharray="${clDash}" pointer-events="none"/>
            </g>`;
          } else {
            const pts = hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
            const isHoriz = (it.u1 - it.u0) >= (it.v1 - it.v0);
            const axisLine = isHoriz
              ? `<line x1="${(tx(it.u0) - 4).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(tx(it.u1) + 4).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}" pointer-events="none"/>`
              : `<line x1="${cx.toFixed(1)}" y1="${(ty(it.v0) - 4).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(ty(it.v1) + 4).toFixed(1)}" stroke="${hiddenStroke}" stroke-width="0.75" stroke-dasharray="${clDash}" pointer-events="none"/>`;
            return `<g class="bp-part-group" data-code="${pt.code}">
              <polygon class="bp-part" data-code="${pt.code}" points="${pts}" fill="${fill}" stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"/>
              ${axisLine}
            </g>`;
          }
        }

        const pts = hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
        const patId = getPartGrainPatternId(pt);
        const wPx = (it.u1 - it.u0) * scale;
        const hPx = (it.v1 - it.v0) * scale;
        const patOverlay = patId && wPx > 8 && hPx > 6
          ? `<polygon points="${pts}" fill="url(#${patId})" stroke="none" pointer-events="none"/>`
          : "";

        // Architectural diagonal glass glint strokes ("//") for clear acrylic panels
        let glassGlint = "";
        if (isGlass && wPx > 18 && hPx > 18) {
          const gx = tx((it.u0 + it.u1) / 2);
          const gy = ty((it.v0 + it.v1) / 2);
          const s = Math.min(wPx, hPx) * 0.22;
          const gc = options.paperTheme ? "rgba(2,132,199,0.52)" : "rgba(186,230,253,0.55)";
          glassGlint = `<g stroke="${gc}" stroke-width="1.0" pointer-events="none">
            <line x1="${(gx - s).toFixed(1)}" y1="${(gy + s * 0.4).toFixed(1)}" x2="${(gx - s * 0.1).toFixed(1)}" y2="${(gy - s * 0.7).toFixed(1)}"/>
            <line x1="${(gx - s * 0.3).toFixed(1)}" y1="${(gy + s * 0.7).toFixed(1)}" x2="${(gx + s * 0.8).toFixed(1)}" y2="${(gy - s * 0.6).toFixed(1)}"/>
          </g>`;
        }

        const holesSvg = renderPartHolesSVG(pt, projView, tx, ty, scale, sc, hiddenStroke, options.showHidden, options.paperTheme);
        return `<g class="bp-part-group" data-code="${pt.code}">
          <polygon class="bp-part" data-code="${pt.code}" points="${pts}" fill="${fill}" stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"/>
          ${patOverlay}
          ${glassGlint}
          ${holesSvg}
        </g>`;
      }).join("");
    }

    // Pass 2: ISO 128 Dashed Hidden Contours for occluded rear/interior parts
    let hiddenSvg = "";
    if (options.showHidden && projView !== "iso") {
      hiddenSvg = items.filter((it) => it.occluded).map((it) => {
        const isSel = options.selectedCode && it.pt.code === options.selectedCode;
        const pts = it.hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
        return `<polygon class="bp-hidden-line" data-code="${it.pt.code}" points="${pts}" fill="none" stroke="${isSel ? "#d97706" : hiddenStroke}" stroke-width="${isSel ? 1.6 : 0.85}" stroke-dasharray="5 3.5" pointer-events="none"/>`;
      }).join("");
    }

    const hwSvg = options.showHardware !== false
      ? renderHardwareOverlay2D(assembly, projView, ef, tx, ty, scale, options.paperTheme)
      : "";
    const subDimColor = options.paperTheme ? "#185fa3" : "#38bdf8";
    const dimsSvg = buildMultiTierDimensionsSVG(assembly, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, dimColor, subDimColor, bgFill);
    const calloutsSvg = options.showCallouts
      ? buildCalloutsSVG(items, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, options, strokeMain, bgFill)
      : "";
    const hatchStroke = options.paperTheme ? "rgba(20,58,97,0.22)" : "rgba(186,230,253,0.22)";
    const grainStroke = options.paperTheme ? "rgba(120,76,28,0.12)" : "rgba(186,230,253,0.085)";

    const viewTitles = vw < 420 ? {
      front: "PRIEKIS (FRONT)",
      side: "ŠONAS (SIDE)",
      top: "VIRŠUS (TOP)",
      section: "PJŪVIS B-B",
      exploded: "SURINKIMAS (ISO)",
      detail: "MAZGAS A-A",
      iso: "IZOMETRIJA",
    } : {
      front: "PRIEKINIS VAIZDAS (FRONT)",
      side: "ŠONINIS VAIZDAS (SIDE)",
      top: "VAIZDAS IŠ VIRŠAUS (TOP)",
      section: "SKERSPJŪVIS B-B (SECTION)",
      exploded: "SURINKIMO SCHEMA (EXPLODED ISO)",
      detail: "JUNGTIES MAZGAS A-A",
      iso: "IZOMETRINĖ PROJEKCIJA",
    };

    const approxRatio = Math.max(1, Math.round(1 / Math.max(0.01, scale * 0.26)));
    const borderCol = options.paperTheme ? "rgba(20,58,97,0.24)" : "rgba(125,211,252,0.24)";
    const stampText = `${assembly.project.code} • M 1:${approxRatio} • ±1 mm`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" class="bp-main-svg">
      <defs>
        <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${gridStroke}" stroke-width="0.8"/>
        </pattern>
        <pattern id="bp-endgrain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="${hatchStroke}" stroke-width="1.0"/>
        </pattern>
        <pattern id="bp-ply-edge" width="5" height="5" patternUnits="userSpaceOnUse">
          <line x1="0" y1="2.5" x2="5" y2="2.5" stroke="${hatchStroke}" stroke-width="0.85" stroke-dasharray="2.5 1.5"/>
        </pattern>
        <pattern id="bp-grain-h" width="32" height="9" patternUnits="userSpaceOnUse">
          <path d="M 0 4.5 Q 8 3.2 16 4.5 T 32 4.5" fill="none" stroke="${grainStroke}" stroke-width="0.75"/>
        </pattern>
        <pattern id="bp-grain-v" width="9" height="32" patternUnits="userSpaceOnUse">
          <path d="M 4.5 0 Q 3.2 8 4.5 16 T 4.5 32" fill="none" stroke="${grainStroke}" stroke-width="0.75"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="${bgFill}"/>
      <rect width="${vw}" height="${vh}" fill="url(#bp-grid)"/>
      <rect x="5" y="5" width="${vw - 10}" height="${vh - 10}" rx="3" fill="none" stroke="${borderCol}" stroke-width="1"/>
      <line x1="5" y1="29" x2="${vw - 5}" y2="29" stroke="${borderCol}" stroke-width="0.8"/>
      <text x="13" y="21" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace" fill="${strokeMain}">${viewTitles[view] || view}</text>
      <text x="${vw - 13}" y="21" text-anchor="end" font-size="10" font-family="JetBrains Mono, monospace" fill="${subDimColor}">${stampText}</text>
      <g class="bp-parts-layer">${solidSvg}</g>
      <g class="bp-hidden-layer">${hiddenSvg}</g>
      <g class="bp-hw-layer" pointer-events="none">${hwSvg}</g>
      ${dimsSvg}
      ${calloutsSvg}
    </svg>`;
  }

  function buildCalloutsSVG(items, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, options, strokeMain, bgFill) {
    // Pick best front-most visible representative per unique part code
    const bestByCode = new Map();
    for (const it of items) {
      const code = it.pt.code;
      const prev = bestByCode.get(code);
      if (!prev || (!it.occluded && prev.occluded) || (it.occluded === prev.occluded && it.depth > prev.depth)) {
        bestByCode.set(code, it);
      }
    }

    const xLeft = tx(minU), xRight = tx(maxU), yTop = ty(minV), yBot = ty(maxV);
    const midX = (xLeft + xRight) / 2;
    const minRailY = 36;
    const maxRailY = projView === "iso" ? vh - 20 : Math.min(vh - 30, Math.max(minRailY + 40, yBot - 2));
    const maxPerSide = Math.max(2, Math.floor((maxRailY - minRailY) / 23));

    const reps = Array.from(bestByCode.values())
      .sort((a, b) => a.pt.code.localeCompare(b.pt.code))
      .slice(0, maxPerSide * 2);

    const leftList = [];
    const rightList = [];
    for (const it of reps) {
      const ax = tx((it.u0 + it.u1) / 2);
      const ay = ty((it.v0 + it.v1) / 2);
      if (ax < midX && leftList.length < maxPerSide) leftList.push({ it, ax, ay });
      else if (rightList.length < maxPerSide) rightList.push({ it, ax, ay });
      else if (leftList.length < maxPerSide) leftList.push({ it, ax, ay });
    }

    function layoutRail(list, railX, isRight) {
      if (list.length === 0) return "";
      list.sort((a, b) => a.ay - b.ay);
      const gap = 22;
      const ys = list.map((entry) => Math.max(minRailY, Math.min(maxRailY, entry.ay)));
      // Forward pass: push down
      for (let i = 1; i < ys.length; i++) {
        if (ys[i] < ys[i - 1] + gap) ys[i] = ys[i - 1] + gap;
      }
      // Backward pass: pull up if exceeding maxRailY
      if (ys[ys.length - 1] > maxRailY) {
        ys[ys.length - 1] = maxRailY;
        for (let i = ys.length - 2; i >= 0; i--) {
          if (ys[i] > ys[i + 1] - gap) ys[i] = ys[i + 1] - gap;
        }
      }

      const r = 9.5;
      const shoulder = isRight ? railX - r - 6 : railX + r + 6;
      return list.map((entry, idx) => {
        const by = ys[idx];
        const code = entry.it.pt.code;
        const isSel = options.selectedCode === code;
        const col = isSel ? "#fbbf24" : strokeMain;
        return `<g class="bp-callout" data-code="${code}" data-bbox="${(railX - r - 1).toFixed(1)},${(by - r - 1).toFixed(1)},${(railX + r + 1).toFixed(1)},${(by + r + 1).toFixed(1)}">
          <polyline points="${entry.ax.toFixed(1)},${entry.ay.toFixed(1)} ${shoulder.toFixed(1)},${by.toFixed(1)} ${(isRight ? railX - r : railX + r).toFixed(1)},${by.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${isSel ? 1.4 : 0.85}" opacity="0.82"/>
          <circle cx="${entry.ax.toFixed(1)}" cy="${entry.ay.toFixed(1)}" r="2.3" fill="${col}"/>
          <circle cx="${railX.toFixed(1)}" cy="${by.toFixed(1)}" r="${r}" fill="${isSel ? "#fbbf24" : bgFill}" stroke="${col}" stroke-width="${isSel ? 1.8 : 1.15}"/>
          <text x="${railX.toFixed(1)}" y="${(by + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace" fill="${isSel ? "#0f172a" : col}">${code}</text>
        </g>`;
      }).join("");
    }

    const railLeftX = projView === "iso" ? Math.max(16, xLeft - 26) : Math.max(14, xLeft - 52);
    const railRightX = projView === "iso" ? Math.min(vw - 16, xRight + 26) : Math.min(vw - 14, xRight + 52);

    let out = "";
    // Only draw left/right rail if there is clear separation from dimension lanes!
    if (projView === "iso" || xLeft - railLeftX >= 42) {
      out += layoutRail(leftList, railLeftX, false);
    }
    if (projView === "iso" || railRightX - xRight >= 42) {
      out += layoutRail(rightList, railRightX, true);
    }
    return `<g class="bp-callouts-layer">${out}</g>`;
  }

  function drawDimLineH(x1, x2, yDim, yRef1, yRef2, label, color, bgFill) {
    const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
    const span = hi - lo;
    const dir1 = yDim >= yRef1 ? 1 : -1;
    const dir2 = yDim >= yRef2 ? 1 : -1;
    const mx = (lo + hi) / 2;
    const tw = Math.max(28, label.length * 6.8 + 10);
    const tick = 3.6;
    return `<g class="bp-dim-item" data-bbox="${(mx - tw / 2).toFixed(1)},${(yDim - 9).toFixed(1)},${(mx + tw / 2).toFixed(1)},${(yDim + 9).toFixed(1)}">
      <line x1="${lo.toFixed(1)}" y1="${(yRef1 + dir1 * 3.5).toFixed(1)}" x2="${lo.toFixed(1)}" y2="${(yDim + dir1 * 5).toFixed(1)}" stroke="${color}" stroke-width="0.8" opacity="0.72"/>
      <line x1="${hi.toFixed(1)}" y1="${(yRef2 + dir2 * 3.5).toFixed(1)}" x2="${hi.toFixed(1)}" y2="${(yDim + dir2 * 5).toFixed(1)}" stroke="${color}" stroke-width="0.8" opacity="0.72"/>
      <line x1="${lo.toFixed(1)}" y1="${yDim.toFixed(1)}" x2="${hi.toFixed(1)}" y2="${yDim.toFixed(1)}" stroke="${color}" stroke-width="1.15"/>
      <line x1="${(lo - tick).toFixed(1)}" y1="${(yDim + tick).toFixed(1)}" x2="${(lo + tick).toFixed(1)}" y2="${(yDim - tick).toFixed(1)}" stroke="${color}" stroke-width="1.35"/>
      <line x1="${(hi - tick).toFixed(1)}" y1="${(yDim + tick).toFixed(1)}" x2="${(hi + tick).toFixed(1)}" y2="${(yDim - tick).toFixed(1)}" stroke="${color}" stroke-width="1.35"/>
      <rect x="${(mx - tw / 2).toFixed(1)}" y="${(yDim - 8.5).toFixed(1)}" width="${tw.toFixed(1)}" height="17" rx="4" fill="${bgFill}" stroke="${color}" stroke-width="0.75" opacity="0.96"/>
      <text x="${mx.toFixed(1)}" y="${(yDim + 3.8).toFixed(1)}" text-anchor="middle" font-size="${span < 42 ? "10" : "11"}" font-weight="700" font-family="JetBrains Mono, monospace" fill="${color}" stroke="none">${label}</text>
    </g>`;
  }

  function drawDimLineV(y1, y2, xDim, xRef1, xRef2, label, color, bgFill) {
    const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
    const dir1 = xDim >= xRef1 ? 1 : -1;
    const dir2 = xDim >= xRef2 ? 1 : -1;
    const my = (lo + hi) / 2;
    const tw = Math.max(26, label.length * 6.8 + 10);
    const tick = 3.6;
    return `<g class="bp-dim-item" data-bbox="${(xDim - 9).toFixed(1)},${(my - tw / 2).toFixed(1)},${(xDim + 9).toFixed(1)},${(my + tw / 2).toFixed(1)}">
      <line x1="${(xRef1 + dir1 * 3.5).toFixed(1)}" y1="${lo.toFixed(1)}" x2="${(xDim + dir1 * 5).toFixed(1)}" y2="${lo.toFixed(1)}" stroke="${color}" stroke-width="0.8" opacity="0.72"/>
      <line x1="${(xRef2 + dir2 * 3.5).toFixed(1)}" y1="${hi.toFixed(1)}" x2="${(xDim + dir2 * 5).toFixed(1)}" y2="${hi.toFixed(1)}" stroke="${color}" stroke-width="0.8" opacity="0.72"/>
      <line x1="${xDim.toFixed(1)}" y1="${lo.toFixed(1)}" x2="${xDim.toFixed(1)}" y2="${hi.toFixed(1)}" stroke="${color}" stroke-width="1.15"/>
      <line x1="${(xDim - tick).toFixed(1)}" y1="${(lo + tick).toFixed(1)}" x2="${(xDim + tick).toFixed(1)}" y2="${(lo - tick).toFixed(1)}" stroke="${color}" stroke-width="1.35"/>
      <line x1="${(xDim - tick).toFixed(1)}" y1="${(hi + tick).toFixed(1)}" x2="${(xDim + tick).toFixed(1)}" y2="${(hi - tick).toFixed(1)}" stroke="${color}" stroke-width="1.35"/>
      <g transform="translate(${xDim.toFixed(1)}, ${my.toFixed(1)}) rotate(-90)">
        <rect x="${(-tw / 2).toFixed(1)}" y="-8.5" width="${tw.toFixed(1)}" height="17" rx="4" fill="${bgFill}" stroke="${color}" stroke-width="0.75" opacity="0.96"/>
        <text x="0" y="3.8" text-anchor="middle" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="${color}" stroke="none">${label}</text>
      </g>
    </g>`;
  }

  function buildMultiTierDimensionsSVG(assembly, projView, minU, maxU, minV, maxV, tx, ty, vw, vh, dimColor, subDimColor, bgFill) {
    if (projView === "iso") return "";
    const xLeft = tx(minU), xRight = tx(maxU), yTop = ty(minV), yBot = ty(maxV);
    const out = [];

    const horizOverallVal = projView === "side" ? assembly.dims.d : assembly.dims.w;
    const horizPrefix = projView === "side" ? "G" : "P";
    const vertOverallVal = projView === "top" ? assembly.dims.d : assembly.dims.h;
    const vertPrefix = projView === "top" ? "G" : "A";

    const rawSubs = (assembly.subDims || []).filter((s) => s.view === projView);
    const hSubs = rawSubs.filter((s) => s.axis === "x" || (projView === "side" && s.axis === "z"));
    const vSubs = rawSubs.filter((s) => s.axis === "y").slice();

    // Auto-extract a meaningful structural elevation (shelf/seat/floor) if archetype has no manual vertical subDims
    if (vSubs.length === 0 && (projView === "front" || projView === "side") && assembly.dims.h >= 160) {
      const targetRoles = new Set(["shelf", "top", "apron"]);
      let bestY = null;
      for (const pt of assembly.parts) {
        if (!targetRoles.has(pt.role) || pt.rx || pt.rz) continue;
        const yTopPt = Math.round(pt.y + pt.sy / 2);
        if (yTopPt > assembly.dims.h * 0.18 && yTopPt < assembly.dims.h * 0.82) {
          if (bestY === null || Math.abs(yTopPt - assembly.dims.h * 0.5) < Math.abs(bestY - assembly.dims.h * 0.5)) {
            bestY = yTopPt;
          }
        }
      }
      if (bestY !== null) {
        vSubs.push({ view: projView, axis: "y", v0: 0, v1: bestY, label: `${bestY}` });
      }
    }

    // 1. Bottom Horizontal Tiers (Inner Sub-Dim + Overall Width/Depth)
    let hasInnerH = false;
    for (const hs of hSubs) {
      const sx0 = tx(hs.v0), sx1 = tx(hs.v1);
      const pxSpan = Math.abs(sx1 - sx0);
      if (pxSpan >= 44 && Math.abs(Math.abs(hs.v1 - hs.v0) - horizOverallVal) >= 14 && yBot + 48 < vh - 6) {
        out.push(drawDimLineH(sx0, sx1, yBot + 20, yBot, yBot, hs.label, subDimColor, bgFill));
        hasInnerH = true;
        break;
      }
    }
    const yOverallH = Math.min(vh - 12, yBot + (hasInnerH ? 42 : 24));
    out.push(drawDimLineH(xLeft, xRight, yOverallH, yBot, yBot, `${horizPrefix} ${horizOverallVal} mm`, dimColor, bgFill));

    // 2. Left Vertical Overall Height/Depth
    const xOverallV = Math.max(14, xLeft - 26);
    out.push(drawDimLineV(yTop, yBot, xOverallV, xLeft, xLeft, `${vertPrefix} ${vertOverallVal} mm`, dimColor, bgFill));

    // 3. Right Vertical Sub-Dimensions (Clearances, Shelves, Entrance Height)
    const xRightSub = Math.min(vw - 14, xRight + 24);
    if (xRightSub - xRight >= 16) {
      const occupiedIntervals = [];
      for (const vs of vSubs) {
        const sy0 = ty(-vs.v1), sy1 = ty(-vs.v0);
        const lo = Math.min(sy0, sy1), hi = Math.max(sy0, sy1);
        const span = hi - lo;
        if (span < 24 || Math.abs(Math.abs(vs.v1 - vs.v0) - vertOverallVal) < 10) continue;
        const my = (lo + hi) / 2;
        const halfBadge = Math.max(15, (vs.label.length * 6.8 + 12) / 2);
        const b0 = my - halfBadge - 3, b1 = my + halfBadge + 3;
        if (b0 < 34 || b1 > yBot - 6) continue;
        const collides = occupiedIntervals.some(([o0, o1]) => Math.min(b1, o1) > Math.max(b0, o0));
        if (!collides) {
          occupiedIntervals.push([b0, b1]);
          out.push(drawDimLineV(lo, hi, xRightSub, xRight, xRight, vs.label, subDimColor, bgFill));
        }
      }
    }

    // 4. Top Lane Annotations: Roof Pitch Angle (∠α°) & Drilled Hole Diameter (Ø mm)
    if (yTop >= 46 && xRight - xLeft >= 64) {
      const topY = Math.max(39, yTop - 15);
      const topOccupiedX = [];
      const tryPlaceTopBadge = (cxIdeal, label, color, leaderPt) => {
        const tw = Math.max(36, label.length * 6.8 + 12);
        const minCx = Math.max(xLeft + tw / 2, 26 + tw / 2);
        const maxCx = Math.min(xRight - tw / 2, vw - 26 - tw / 2);
        if (minCx > maxCx) return false;
        let cx = Math.max(minCx, Math.min(maxCx, cxIdeal));
        const b0 = cx - tw / 2 - 4, b1 = cx + tw / 2 + 4;
        if (topOccupiedX.some(([o0, o1]) => Math.min(b1, o1) > Math.max(b0, o0))) {
          // Try shifting right or left within [minCx, maxCx]
          const altRight = topOccupiedX[0][1] + tw / 2 + 5;
          const altLeft = topOccupiedX[0][0] - tw / 2 - 5;
          if (altRight <= maxCx) cx = altRight;
          else if (altLeft >= minCx) cx = altLeft;
          else return false;
        }
        const nb0 = cx - tw / 2 - 2, nb1 = cx + tw / 2 + 2;
        if (topOccupiedX.some(([o0, o1]) => Math.min(nb1, o1) > Math.max(nb0, o0))) return false;
        topOccupiedX.push([nb0, nb1]);
        const leaderSvg = leaderPt
          ? `<line x1="${cx.toFixed(1)}" y1="${(topY + 8.5).toFixed(1)}" x2="${leaderPt.x.toFixed(1)}" y2="${leaderPt.y.toFixed(1)}" stroke="${color}" stroke-width="0.9" stroke-dasharray="3 2" opacity="0.82"/>
             <circle cx="${leaderPt.x.toFixed(1)}" cy="${leaderPt.y.toFixed(1)}" r="2.2" fill="${color}"/>`
          : "";
        out.push(`<g class="bp-dim-item" data-bbox="${(cx - tw / 2).toFixed(1)},${(topY - 8.5).toFixed(1)},${(cx + tw / 2).toFixed(1)},${(topY + 8.5).toFixed(1)}">
          ${leaderSvg}
          <rect x="${(cx - tw / 2).toFixed(1)}" y="${(topY - 8).toFixed(1)}" width="${tw.toFixed(1)}" height="16" rx="4" fill="${bgFill}" stroke="${color}" stroke-width="0.85" opacity="0.96"/>
          <text x="${cx.toFixed(1)}" y="${(topY + 3.6).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="700" font-family="JetBrains Mono, monospace" fill="${color}">${label}</text>
        </g>`);
        return true;
      };

      // A. Roof Pitch Angle Badge (∠α°)
      const pitchedRoof = assembly.parts.find((pt) =>
        pt.role === "roof" && pt.bevelDeg >= 5 &&
        ((projView === "front" && Math.abs(pt.rz) > 0.04) || (projView === "side" && Math.abs(pt.rx) > 0.04))
      );
      if (pitchedRoof) {
        const anchorU = projView === "front" ? pitchedRoof.x : pitchedRoof.z;
        tryPlaceTopBadge(tx(anchorU), `∠${pitchedRoof.bevelDeg}°`, dimColor, { x: tx(anchorU), y: Math.min(yBot, yTop + 4) });
      }

      // B. Visible Circular Hole Diameter Badge (Ø mm)
      let visibleHole = null;
      for (const pt of assembly.parts) {
        for (const h of pt.holes || []) {
          if (h.face === "front" && projView === "front") {
            visibleHole = { dia: Math.round(h.r * 2), cx: tx(pt.x + (h.ox || 0)), cy: ty(-(pt.y + (h.oy || 0))), r: Math.max(3, h.r * (tx(1) - tx(0))) };
            break;
          } else if (h.face === "side" && projView === "side") {
            visibleHole = { dia: Math.round(h.r * 2), cx: tx(pt.z + (h.oz || 0)), cy: ty(-(pt.y + (h.oy || 0))), r: Math.max(3, h.r * (tx(1) - tx(0))) };
            break;
          } else if (h.face === "top" && projView === "top") {
            visibleHole = { dia: Math.round(h.r * 2), cx: tx(pt.x + (h.ox || 0)), cy: ty(pt.z + (h.oz || 0)), r: Math.max(3, h.r * (tx(1) - tx(0))) };
            break;
          }
        }
        if (visibleHole) break;
      }
      if (visibleHole) {
        tryPlaceTopBadge(visibleHole.cx, `Ø${visibleHole.dia} mm`, subDimColor, { x: visibleHole.cx, y: visibleHole.cy - visibleHole.r });
      }
    }

    return `<g class="bp-dims">${out.join("")}</g>`;
  }

  function renderQuadSheetSVG(assembly, opts) {
    const views = ["front", "side", "top", "exploded"];
    const cards = views.map((v) => `<div class="quad-cell" data-view="${v}">${renderSingleProjectionSVG(assembly, v, Object.assign({}, opts, { width: 460, height: 320, isMobile: false }))}</div>`).join("");
    return `<div class="quad-sheet-grid">${cards}</div>`;
  }

  function renderNestingSVG(assembly, selectedCode, checkedCodes) {
    const nest = assembly.nesting;
    const isDark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
    const doneSet = checkedCodes instanceof Set ? checkedCodes : new Set();

    const boardBg = isDark ? "#0c1520" : "#f5f0e5";
    const boardStroke = isDark ? "#475569" : "#b8aa93";
    const scrapCol = isDark ? "rgba(100,116,139,0.18)" : "rgba(120,98,70,0.13)";
    const tickStroke = isDark ? "#64748b" : "#8c7f6a";
    const tickText = isDark ? "#94a3b8" : "#57636e";
    const cutLineCol = isDark ? "rgba(248,113,113,0.45)" : "rgba(185,28,28,0.42)";
    const pieceFill = isDark ? "rgba(216,155,83,0.34)" : "rgba(185,106,34,0.20)";
    const pieceSelFill = isDark ? "rgba(251,191,36,0.52)" : "rgba(245,158,11,0.38)";
    const pieceDoneFill = isDark ? "rgba(34,197,94,0.28)" : "rgba(21,128,61,0.16)";
    const pieceGlassFill = isDark ? "rgba(56,189,248,0.25)" : "rgba(14,165,233,0.16)";
    const pieceStroke = isDark ? "#7dd3fc" : "#143a61";
    const pieceSelStroke = isDark ? "#fde047" : "#b45309";
    const pieceDoneStroke = isDark ? "#4ade80" : "#15803d";
    const textMain = isDark ? "#f8fafc" : "#1b232a";
    const textSub = isDark ? "#e2e8f0" : "#3b4856";
    const grainCol = isDark ? "rgba(254,243,199,0.35)" : "rgba(120,76,28,0.28)";

    const summaryBar = `<div style="margin-bottom:10px;padding:9px 12px;border-radius:9px;background:var(--surface);border:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:0.8rem;">
      <span>Ruošinių skaičius: <strong class="mono">${nest.boards.length} vnt.</strong> (${nest.stockLabel})</span>
      <span class="mono" style="color:var(--ok);">Vidutinė išeiga: ${nest.efficiency}% • Pjūklo takas: ${nest.kerf} mm</span>
    </div>`;

    const cards = nest.boards.map((b) => {
      const vw = 680;
      const padX = 32, padTop = 26, padBot = 14;
      const drawW = vw - padX * 2;
      const scale = drawW / b.stockL;
      const boardPxH = Math.max(72, Math.round(b.stockW * scale));
      const scaleY = boardPxH / b.stockW;
      const vh = boardPxH + padTop + padBot;

      // Millimeter ruler ticks along top edge
      const stepMm = b.stockL > 2600 ? 600 : 400;
      let ticks = "";
      for (let m = 0; m <= b.stockL; m += stepMm) {
        const tx = padX + m * scale;
        ticks += `<line x1="${tx.toFixed(1)}" y1="${padTop - 5}" x2="${tx.toFixed(1)}" y2="${padTop}" stroke="${tickStroke}" stroke-width="1"/>
          <text x="${tx.toFixed(1)}" y="${padTop - 8}" text-anchor="middle" font-size="9.2" font-family="JetBrains Mono, monospace" fill="${tickText}">${m}</text>`;
      }

      // Shelf guillotine cut lines across board
      const cutLines = b.shelves.map((sh) => {
        const sy = padTop + (sh.y + sh.height) * scaleY;
        return sy < padTop + boardPxH - 2
          ? `<line x1="${padX}" y1="${sy.toFixed(1)}" x2="${(padX + drawW).toFixed(1)}" y2="${sy.toFixed(1)}" stroke="${cutLineCol}" stroke-width="1" stroke-dasharray="5 3"/>`
          : "";
      }).join("");

      const rects = b.placed.map((p) => {
        const x = padX + p.x * scale;
        const y = padTop + p.y * scaleY;
        const w = Math.max(6, p.len * scale);
        const h = Math.max(8, p.wid * scaleY);
        const isSel = selectedCode === p.code;
        const isDone = doneSet.has(p.code);
        const isGlass = p.material === "acrylic";
        const showDims = w > 56 && h > 22;
        const showGrain = w > 90 && h > 30;
        const tags = [];
        if (p.bevelDeg > 0) tags.push(`∠${p.bevelDeg}°`);
        if (p.holeDia > 0) tags.push(`Ø${p.holeDia}`);
        const tagStr = tags.length > 0 && w > 82 && h > 26 ? ` ${tags.join(" ")}` : "";

        const fill = isSel ? pieceSelFill : isDone ? pieceDoneFill : isGlass ? pieceGlassFill : pieceFill;
        const stroke = isSel ? pieceSelStroke : isDone ? pieceDoneStroke : (isGlass ? "#0284c7" : pieceStroke);

        return `<g class="nest-piece" data-code="${p.code}" style="cursor:pointer;">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"
            fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 2.1 : 1.15}"/>
          ${showGrain ? `<line x1="${(x + 8).toFixed(1)}" y1="${(y + h - 5).toFixed(1)}" x2="${(x + w - 8).toFixed(1)}" y2="${(y + h - 5).toFixed(1)}" stroke="${grainCol}" stroke-width="0.9"/>` : ""}
          <text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + (showDims ? -2 : 3.5)).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="${textMain}">${isDone ? "✓ " : ""}${p.code}${tagStr}</text>
          ${showDims ? `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 10).toFixed(1)}" text-anchor="middle" font-size="9.2" font-family="JetBrains Mono, monospace" fill="${textSub}">${p.origLen}×${p.origWid}</text>` : ""}
        </g>`;
      }).join("");

      const stockTypeLabel = b.stockCat === "dowel"
        ? `Apvali lazdelė Ø${b.thk} mm (${b.stockL} mm)`
        : b.stockCat === "acrylic"
          ? `Organinis stiklas ${b.thk} mm (${b.stockL}×${b.stockW} mm)`
          : b.stockCat === "sheet"
            ? `Faneros / plokštės lakštas ${b.thk} mm (${b.stockL}×${b.stockW} mm)`
            : `Medienos lenta / tašas ${b.thk} mm (${b.stockL}×${b.stockW} mm)`;

      return `<div class="nest-board-card">
        <div class="nest-board-head">
          <span><strong>Ruošinys #${b.index}</strong> • ${stockTypeLabel}</span>
          <span class="nest-eff">Išeiga: ${b.efficiency}% • Detalių: ${b.placed.length}</span>
        </div>
        <svg viewBox="0 0 ${vw} ${vh}" class="nest-svg">
          <defs>
            <pattern id="scrap-${b.index}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="${scrapCol}" stroke-width="1"/>
            </pattern>
          </defs>
          <rect x="${padX}" y="${padTop}" width="${drawW.toFixed(1)}" height="${boardPxH}" fill="${boardBg}"/>
          <rect x="${padX}" y="${padTop}" width="${drawW.toFixed(1)}" height="${boardPxH}" fill="url(#scrap-${b.index})" stroke="${boardStroke}" stroke-width="1.2"/>
          ${ticks}
          ${cutLines}
          ${rects}
        </svg>
      </div>`;
    }).join("");

    return summaryBar + cards;
  }

  const API = {
    SUPPORTED_VIEWS: ["front", "side", "top", "section", "exploded", "detail"],
    getPartCorners3D,
    getPartVertices3D,
    projectPoint,
    convexHull2D,
    renderCardThumbnailSVG,
    renderSingleProjectionSVG,
    renderQuadSheetSVG,
    renderNestingSVG,
  };
  if (typeof window !== "undefined") window.Blueprint2D = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
