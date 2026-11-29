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

  // Fast crisp Isometric Thumbnail SVG for all 222 catalog cards
  function renderCardThumbnailSVG(assembly) {
    const vw = 260, vh = 176;
    const pad = 20;
    const polys = [];
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;

    for (const pt of assembly.parts) {
      const corners = getPartCorners3D(pt, 0);
      const proj = corners.map((c) => projectPoint(c, "iso"));
      const hull = convexHull2D(proj);
      let depthSum = 0;
      for (const p of proj) {
        if (p.u < minU) minU = p.u;
        if (p.u > maxU) maxU = p.u;
        if (p.v < minV) minV = p.v;
        if (p.v > maxV) maxV = p.v;
        depthSum += p.depth;
      }
      polys.push({ pt, hull, depth: depthSum / proj.length });
    }

    polys.sort((a, b) => a.depth - b.depth);
    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const scale = Math.min((vw - pad * 2) / spanU, (vh - pad * 2 - 14) / spanV);
    const cx = vw / 2 - ((minU + maxU) / 2) * scale;
    const cy = (vh - 10) / 2 - ((minV + maxV) / 2) * scale;

    const roleFill = {
      top: "rgba(218, 168, 98, 0.28)",
      leg: "rgba(56, 189, 248, 0.14)",
      shelf: "rgba(218, 168, 98, 0.18)",
      roof: "rgba(218, 168, 98, 0.30)",
      door: "rgba(96, 165, 250, 0.22)",
      drawer: "rgba(96, 165, 250, 0.22)",
    };

    const shapes = polys.map(({ pt, hull }) => {
      const ptsStr = hull.map((p) => `${(cx + p.u * scale).toFixed(1)},${(cy + p.v * scale).toFixed(1)}`).join(" ");
      const fill = roleFill[pt.role] || "rgba(56, 189, 248, 0.11)";
      return `<polygon points="${ptsStr}" fill="${fill}" stroke="#5cc8ff" stroke-width="1.05" stroke-linejoin="round"/>`;
    }).join("");

    const d = assembly.dims;
    return `<svg viewBox="0 0 ${vw} ${vh}" class="card-bp-svg" aria-hidden="true">
      <defs>
        <pattern id="cg-${assembly.project.id}" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(92,200,255,0.08)" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="url(#cg-${assembly.project.id})"/>
      ${shapes}
      <text x="${vw - 8}" y="${vh - 6}" text-anchor="end" font-size="10" font-family="JetBrains Mono, monospace" fill="rgba(186,230,253,0.82)">${d.w}×${d.d}×${d.h} mm</text>
    </svg>`;
  }

  function renderSingleProjectionSVG(assembly, view, opts) {
    const options = Object.assign({
      selectedCode: null,
      showHidden: true,
      showCallouts: true,
      showGrain: true,
      isMobile: false,
      paperTheme: false,
    }, opts || {});

    const vw = options.width || (options.isMobile ? 420 : 680);
    const vh = options.height || (options.isMobile ? 390 : 460);
    const margin = options.isMobile ? 58 : 76;

    const ef = view === "exploded" ? 1.0 : 0;
    const projView = view === "exploded" ? "iso" : (view === "detail" ? "front" : view);

    const items = [];
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;

    for (const pt of assembly.parts) {
      const corners = getPartCorners3D(pt, ef);
      const proj = corners.map((c) => projectPoint(c, projView));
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
      items.push({ pt, hull, u0, u1, v0, v1, depth: dSum / proj.length });
    }

    items.sort((a, b) => a.depth - b.depth);
    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const scale = Math.min((vw - margin * 2) / spanU, (vh - margin * 2 - 24) / spanV);
    const ox = vw / 2 - ((minU + maxU) / 2) * scale;
    const oy = (vh - 16) / 2 - ((minV + maxV) / 2) * scale;

    const tx = (u) => ox + u * scale;
    const ty = (v) => oy + v * scale;

    const strokeMain = options.paperTheme ? "#0f2942" : "#7dd3fc";
    const dimColor = options.paperTheme ? "#b45309" : "#fbbf24";
    const gridStroke = options.paperTheme ? "rgba(15,41,66,0.07)" : "rgba(125,211,252,0.08)";
    const bgFill = options.paperTheme ? "#f8fafc" : "#0b1622";

    const polySvg = items.map(({ pt, hull }) => {
      const isSel = options.selectedCode && pt.code === options.selectedCode;
      const pts = hull.map((p) => `${tx(p.u).toFixed(1)},${ty(p.v).toFixed(1)}`).join(" ");
      const fill = isSel
        ? "rgba(251, 191, 36, 0.42)"
        : (options.paperTheme ? "rgba(186, 212, 238, 0.36)" : "rgba(30, 64, 98, 0.52)");
      const sw = isSel ? 2.2 : 1.25;
      const sc = isSel ? "#fbbf24" : strokeMain;
      return `<polygon class="bp-part" data-code="${pt.code}" points="${pts}" fill="${fill}" stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }).join("");

    // Overall dimension lines (baseline)
    const xLeft = tx(minU), xRight = tx(maxU), yTop = ty(minV), yBot = ty(maxV);
    const dimHorizLabel = projView === "side" ? `${assembly.dims.d} mm` : `${assembly.dims.w} mm`;
    const dimVertLabel = projView === "top" ? `${assembly.dims.d} mm` : `${assembly.dims.h} mm`;

    let dimsSvg = "";
    if (projView !== "iso") {
      const dy = yBot + 28;
      const dx = xLeft - 28;
      dimsSvg = `
        <g class="bp-dims" stroke="${dimColor}" fill="${dimColor}" font-family="JetBrains Mono, monospace" font-size="12">
          <line x1="${xLeft}" y1="${yBot + 4}" x2="${xLeft}" y2="${dy + 5}" stroke-width="0.9" opacity="0.75"/>
          <line x1="${xRight}" y1="${yBot + 4}" x2="${xRight}" y2="${dy + 5}" stroke-width="0.9" opacity="0.75"/>
          <line x1="${xLeft}" y1="${dy}" x2="${xRight}" y2="${dy}" stroke-width="1.2"/>
          <text x="${(xLeft + xRight) / 2}" y="${dy - 5}" text-anchor="middle" stroke="none" font-weight="700">${dimHorizLabel}</text>

          <line x1="${xLeft - 4}" y1="${yTop}" x2="${dx - 5}" y2="${yTop}" stroke-width="0.9" opacity="0.75"/>
          <line x1="${xLeft - 4}" y1="${yBot}" x2="${dx - 5}" y2="${yBot}" stroke-width="0.9" opacity="0.75"/>
          <line x1="${dx}" y1="${yTop}" x2="${dx}" y2="${yBot}" stroke-width="1.2"/>
          <text x="${dx - 7}" y="${(yTop + yBot) / 2}" text-anchor="middle" transform="rotate(-90 ${dx - 7} ${(yTop + yBot) / 2})" stroke="none" font-weight="700">${dimVertLabel}</text>
        </g>`;
    }

    const viewTitles = {
      front: "PRIEKINIS VAIZDAS (FRONT)",
      side: "ŠONINIS VAIZDAS (SIDE)",
      top: "VAIZDAS IŠ VIRŠAUS (TOP)",
      exploded: "SURINKIMO SCHEMA (EXPLODED ISO)",
      detail: "JUNGTIES MAZGAS A-A",
      iso: "IZOMETRINĖ PROJEKCIJA",
    };

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" class="bp-main-svg">
      <defs>
        <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${gridStroke}" stroke-width="0.8"/>
        </pattern>
      </defs>
      <rect width="${vw}" height="${vh}" fill="${bgFill}"/>
      <rect width="${vw}" height="${vh}" fill="url(#bp-grid)"/>
      <text x="14" y="22" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="${strokeMain}" opacity="0.9">${viewTitles[view] || view}</text>
      <g class="bp-parts-layer">${polySvg}</g>
      ${dimsSvg}
    </svg>`;
  }

  function renderQuadSheetSVG(assembly, opts) {
    const views = ["front", "side", "top", "exploded"];
    const cards = views.map((v) => `<div class="quad-cell" data-view="${v}">${renderSingleProjectionSVG(assembly, v, Object.assign({}, opts, { width: 460, height: 320, isMobile: false }))}</div>`).join("");
    return `<div class="quad-sheet-grid">${cards}</div>`;
  }

  function renderNestingSVG(assembly, selectedCode) {
    const nest = assembly.nesting;
    return nest.boards.map((b) => {
      const vw = 680;
      const pad = 28;
      const scale = (vw - pad * 2) / b.stockL;
      const boardPxH = Math.max(76, Math.round(b.stockW * scale));
      const vh = boardPxH + pad * 2 + 20;

      const rects = b.placed.map((p) => {
        const x = pad + p.x * scale;
        const y = pad + 16 + p.y * scale;
        const w = Math.max(8, p.len * scale);
        const h = Math.max(8, p.wid * scale);
        const isSel = selectedCode === p.code;
        const showDims = w > 54 && h > 20;
        return `<g class="nest-piece" data-code="${p.code}">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"
            fill="${isSel ? "rgba(251,191,36,0.45)" : "rgba(200,155,98,0.28)"}"
            stroke="${isSel ? "#fbbf24" : "#7dd3fc"}" stroke-width="${isSel ? 2 : 1.1}"/>
          <text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + (showDims ? -2 : 4)).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace" fill="#f8fafc">${p.code}</text>
          ${showDims ? `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + 11).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono, monospace" fill="#bae6fd">${p.origLen}×${p.origWid}</text>` : ""}
        </g>`;
      }).join("");

      return `<div class="nest-board-card">
        <div class="nest-board-head">
          <span><strong>#${b.index}</strong> • ${nest.stockLabel} (${b.stockL}×${b.stockW}×${b.thk} mm)</span>
          <span class="nest-eff">Išeiga: ${b.efficiency}% • Takas: ${nest.kerf} mm</span>
        </div>
        <svg viewBox="0 0 ${vw} ${vh}" class="nest-svg">
          <rect x="${pad}" y="${pad + 16}" width="${(b.stockL * scale).toFixed(1)}" height="${boardPxH}" fill="rgba(15,23,42,0.85)" stroke="#475569" stroke-dasharray="4 3" stroke-width="1.2"/>
          ${rects}
        </svg>
      </div>`;
    }).join("");
  }

  const API = {
    getPartCorners3D,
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
