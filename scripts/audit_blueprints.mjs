#!/usr/bin/env node
// Automated Structural, Geometric & SVG Blueprint Audit across all 222 Projects
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const ROOT = "/home/antigravity/banysster-eng/woodworking-222";

const sandbox = { window: {}, console, Math };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const file of ["catalog-data.js", "geometry-engine.js", "blueprint-2d.js"]) {
  const code = fs.readFileSync(path.join(ROOT, file), "utf8");
  vm.runInContext(code, sandbox, { filename: file });
}

const { CATALOG_PROJECTS, GeometryEngine, Blueprint2D } = sandbox.window;

function getPartAABB(pt) {
  const corners = Blueprint2D.getPartCorners3D(pt, 0);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, y, z] of corners) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return { x0, x1, y0, y1, z0, z1 };
}

const WALL_MOUNTED = new Set(["floating_shelf", "acoustic_panel", "hex_shelf", "workshop_organizer", "bird_house"]);

let overlapCount = 0;
let floatingCount = 0;
let dimMismatchCount = 0;
let svgNaNCount = 0;
let nestingMismatch = 0;
const issuesByArchetype = new Map();

function recordIssue(arch, msg) {
  if (!issuesByArchetype.has(arch)) issuesByArchetype.set(arch, []);
  if (issuesByArchetype.get(arch).length < 5) issuesByArchetype.get(arch).push(msg);
}

for (const proj of CATALOG_PROJECTS) {
  const asm = GeometryEngine.buildProjectAssembly(proj);
  const boxes = asm.parts.map((pt) => ({ pt, box: getPartAABB(pt) }));

  // 1. Overall envelope check
  let ax0 = Infinity, ax1 = -Infinity, ay0 = Infinity, ay1 = -Infinity, az0 = Infinity, az1 = -Infinity;
  for (const { box } of boxes) {
    ax0 = Math.min(ax0, box.x0); ax1 = Math.max(ax1, box.x1);
    ay0 = Math.min(ay0, box.y0); ay1 = Math.max(ay1, box.y1);
    az0 = Math.min(az0, box.z0); az1 = Math.max(az1, box.z1);
  }
  const actualW = ax1 - ax0, actualD = az1 - az0, actualH = ay1 - ay0;
  if (
    Math.abs(actualW - proj.dims.w) > Math.max(35, proj.dims.w * 0.14) ||
    Math.abs(actualH - proj.dims.h) > Math.max(35, proj.dims.h * 0.14) ||
    Math.abs(actualD - proj.dims.d) > Math.max(35, proj.dims.d * 0.16)
  ) {
    dimMismatchCount++;
    recordIssue(proj.archetype, `${proj.code} envelope ${Math.round(actualW)}×${Math.round(actualD)}×${Math.round(actualH)} vs target ${proj.dims.w}×${proj.dims.d}×${proj.dims.h}`);
  }

  // 2. Pairwise AABB severe interpenetration check (axis-aligned non-dado parts)
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.pt.noCollide || b.pt.noCollide) continue;
      if (a.pt.rx || a.pt.ry || a.pt.rz || b.pt.rx || b.pt.ry || b.pt.rz) continue;
      const ox = Math.min(a.box.x1, b.box.x1) - Math.max(a.box.x0, b.box.x0);
      const oy = Math.min(a.box.y1, b.box.y1) - Math.max(a.box.y0, b.box.y0);
      const oz = Math.min(a.box.z1, b.box.z1) - Math.max(a.box.z0, b.box.z0);
      if (ox > 3 && oy > 3 && oz > 3) {
        overlapCount++;
        recordIssue(proj.archetype, `${proj.code} overlap (${ox.toFixed(1)}×${oy.toFixed(1)}×${oz.toFixed(1)}mm): [${a.pt.name}] & [${b.pt.name}]`);
      }
    }
  }

  // 3. Gravity / structural connectivity check
  const isWall = WALL_MOUNTED.has(proj.archetype) || (proj.params && proj.params.legH === 0 && (proj.params.plinthH === 0 || proj.dims.d <= 240));
  if (!isWall) {
    const visited = new Set();
    const queue = [];
    boxes.forEach((item, idx) => {
      if (item.box.y0 <= 4) {
        visited.add(idx);
        queue.push(idx);
      }
    });
    const tol = 16;
    while (queue.length > 0) {
      const cur = queue.shift();
      const cb = boxes[cur].box;
      for (let k = 0; k < boxes.length; k++) {
        if (visited.has(k)) continue;
        const nb = boxes[k].box;
        const touchX = Math.min(cb.x1 + tol, nb.x1 + tol) >= Math.max(cb.x0 - tol, nb.x0 - tol);
        const touchY = Math.min(cb.y1 + tol, nb.y1 + tol) >= Math.max(cb.y0 - tol, nb.y0 - tol);
        const touchZ = Math.min(cb.z1 + tol, nb.z1 + tol) >= Math.max(cb.z0 - tol, nb.z0 - tol);
        if (touchX && touchY && touchZ) {
          visited.add(k);
          queue.push(k);
        }
      }
    }
    if (visited.size < boxes.length) {
      const floating = boxes.filter((_, idx) => !visited.has(idx)).map((x) => x.pt.name);
      floatingCount += floating.length;
      recordIssue(proj.archetype, `${proj.code} floating parts: ${floating.slice(0, 3).join(", ")}`);
    }
  }

  // 4. Nesting completeness, bounds & kerf non-overlap check
  const placedCount = asm.nesting.boards.reduce((s, b) => s + b.placed.length, 0);
  if (placedCount !== asm.parts.length) {
    nestingMismatch++;
    recordIssue(proj.archetype, `${proj.code} nesting placed ${placedCount} != parts ${asm.parts.length}`);
  }
  for (const b of asm.nesting.boards) {
    for (let i = 0; i < b.placed.length; i++) {
      const p1 = b.placed[i];
      if (p1.x + p1.len > b.stockL + 0.5 || p1.y + p1.wid > b.stockW + 0.5 || p1.len !== p1.origLen) {
        nestingMismatch++;
        recordIssue(proj.archetype, `${proj.code} board #${b.index} piece out of stock bounds`);
      }
      for (let j = i + 1; j < b.placed.length; j++) {
        const p2 = b.placed[j];
        const ox = Math.min(p1.x + p1.len, p2.x + p2.len) - Math.max(p1.x, p2.x);
        const oy = Math.min(p1.y + p1.wid, p2.y + p2.wid) - Math.max(p1.y, p2.y);
        if (ox > 0.5 && oy > 0.5) {
          nestingMismatch++;
          recordIssue(proj.archetype, `${proj.code} board #${b.index} 2D cut overlap!`);
        }
      }
    }
  }

  // 5. Render all 2D Blueprint projections & check for NaN/Infinity AND label bbox collisions
  for (const v of ["front", "side", "top", "exploded", "detail"]) {
    const svg = Blueprint2D.renderSingleProjectionSVG(asm, v, { isMobile: true });
    if (svg.includes("NaN") || svg.includes("Infinity")) {
      svgNaNCount++;
      recordIssue(proj.archetype, `${proj.code} NaN in ${v} SVG`);
    }
    const bboxes = [...svg.matchAll(/data-bbox="([^"]+)"/g)].map((m) => m[1].split(",").map(Number));
    for (let i = 0; i < bboxes.length; i++) {
      for (let j = i + 1; j < bboxes.length; j++) {
        const [ax0, ay0, ax1, ay1] = bboxes[i];
        const [bx0, by0, bx1, by1] = bboxes[j];
        if (Math.min(ax1, bx1) - Math.max(ax0, bx0) > 1 && Math.min(ay1, by1) - Math.max(ay0, by0) > 1) {
          svgNaNCount++;
          recordIssue(proj.archetype, `${proj.code} label collision in ${v}`);
        }
      }
    }
  }
}

console.log("=== AUDIT SUMMARY ACROSS", CATALOG_PROJECTS.length, "PROJECTS ===");
console.log({ overlapCount, floatingCount, dimMismatchCount, nestingMismatch, svgNaNCount });
for (const [arch, msgs] of issuesByArchetype.entries()) {
  console.log(`\n[${arch}]`);
  for (const m of msgs) console.log("  -", m);
}
