#!/usr/bin/env node
// Deep Structural, Woodworking Logic, Hole Margin, Connectivity & SVG Blueprint Audit (v2) across all 222 Projects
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
  const corners = (Blueprint2D.getPartVertices3D || Blueprint2D.getPartCorners3D)(pt, 0);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, y, z] of corners) {
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  return { x0, x1, y0, y1, z0, z1 };
}

const WALL_OR_HANGING = new Set([
  "floating_shelf", "acoustic_panel", "hex_shelf", "workshop_organizer",
  "bird_house", "birdhouse_open_front", "birdhouse_wedge", "birdhouse_horizontal",
  "bat_house", "feeder_gazebo", "feeder_hopper", "feeder_suet", "squirrel_feeder"
]);

let overlapCount = 0;
let floatingCount = 0;
let disconnectedCount = 0;
let holeMarginCount = 0;
let cutProportionCount = 0;
let dimMismatchCount = 0;
let svgIssueCount = 0;
let nestingMismatch = 0;
const issuesByArchetype = new Map();

function recordIssue(arch, msg) {
  if (!issuesByArchetype.has(arch)) issuesByArchetype.set(arch, []);
  if (issuesByArchetype.get(arch).length < 6) issuesByArchetype.get(arch).push(msg);
}

const viewsToAudit = ["front", "side", "top", "exploded", "detail"];

for (const proj of CATALOG_PROJECTS) {
  const asm = GeometryEngine.buildProjectAssembly(proj);
  const boxes = asm.parts.map((pt) => ({ pt, box: getPartAABB(pt) }));

  // 1. Overall envelope fidelity check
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

  // 2. Pairwise AABB interpenetration check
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

  // 3A. Grounded connectivity check for floor-standing furniture
  const isWall = WALL_OR_HANGING.has(proj.archetype) || (proj.params && proj.params.legH === 0 && (proj.params.plinthH === 0 || proj.dims.d <= 240));
  const tol = 2.5;
  if (!isWall) {
    const visited = new Set();
    const queue = [];
    boxes.forEach((item, idx) => {
      if (item.box.y0 <= 4) { visited.add(idx); queue.push(idx); }
    });
    while (queue.length > 0) {
      const cb = boxes[queue.shift()].box;
      for (let k = 0; k < boxes.length; k++) {
        if (visited.has(k)) continue;
        const nb = boxes[k].box;
        if (
          Math.min(cb.x1 + tol, nb.x1 + tol) >= Math.max(cb.x0 - tol, nb.x0 - tol) &&
          Math.min(cb.y1 + tol, nb.y1 + tol) >= Math.max(cb.y0 - tol, nb.y0 - tol) &&
          Math.min(cb.z1 + tol, nb.z1 + tol) >= Math.max(cb.z0 - tol, nb.z0 - tol)
        ) {
          visited.add(k); queue.push(k);
        }
      }
    }
    if (visited.size < boxes.length) {
      const fl = boxes.filter((_, idx) => !visited.has(idx)).map((x) => x.pt.name);
      floatingCount += fl.length;
      recordIssue(proj.archetype, `${proj.code} ungrounded parts: ${fl.slice(0, 3).join(", ")}`);
    }
  }

  // 3B. Universal Single-Assembly Connectedness Check (catches floating perches/roofs even on wall/hanging birdhouses!)
  {
    const visited = new Set([0]);
    const queue = [0];
    while (queue.length > 0) {
      const cb = boxes[queue.shift()].box;
      for (let k = 0; k < boxes.length; k++) {
        if (visited.has(k)) continue;
        const nb = boxes[k].box;
        if (
          Math.min(cb.x1 + tol, nb.x1 + tol) >= Math.max(cb.x0 - tol, nb.x0 - tol) &&
          Math.min(cb.y1 + tol, nb.y1 + tol) >= Math.max(cb.y0 - tol, nb.y0 - tol) &&
          Math.min(cb.z1 + tol, nb.z1 + tol) >= Math.max(cb.z0 - tol, nb.z0 - tol)
        ) {
          visited.add(k); queue.push(k);
        }
      }
    }
    if (visited.size < boxes.length) {
      const disc = boxes.filter((_, idx) => !visited.has(idx)).map((x) => x.pt.name);
      disconnectedCount += disc.length;
      recordIssue(proj.archetype, `${proj.code} disconnected parts: ${disc.slice(0, 3).join(", ")}`);
    }
  }

  // 4. Woodworking Part Cut Proportions & Drilled Hole Edge-Margin Check
  for (const pt of asm.parts) {
    if (pt.cutL < pt.cutW || pt.cutW < pt.cutT || pt.cutT < 3) {
      cutProportionCount++;
      recordIssue(proj.archetype, `${proj.code} invalid cut order [${pt.name}]: ${pt.cutL}×${pt.cutW}×${pt.cutT}`);
    }
    for (const h of pt.holes || []) {
      if (h.face === "front") {
        const remX = pt.sx / 2 - (Math.abs(h.ox || 0) + h.r);
        const remY = pt.sy / 2 - (Math.abs(h.oy || 0) + h.r);
        if (remX < 5 || remY < 5) {
          holeMarginCount++;
          recordIssue(proj.archetype, `${proj.code} front hole Ø${h.r * 2} too close to edge on [${pt.name}] (rem ${remX.toFixed(1)}, ${remY.toFixed(1)}mm)`);
        }
      } else if (h.face === "side") {
        const remZ = pt.sz / 2 - (Math.abs(h.oz || 0) + h.r);
        const remY = pt.sy / 2 - (Math.abs(h.oy || 0) + h.r);
        if (remZ < 5 || remY < 5) {
          holeMarginCount++;
          recordIssue(proj.archetype, `${proj.code} side hole Ø${h.r * 2} too close to edge on [${pt.name}] (rem ${remZ.toFixed(1)}, ${remY.toFixed(1)}mm)`);
        }
      } else if (h.face === "top") {
        const remX = pt.sx / 2 - (Math.abs(h.ox || 0) + h.r);
        const remZ = pt.sz / 2 - (Math.abs(h.oz || 0) + h.r);
        if (remX < 5 || remZ < 5) {
          holeMarginCount++;
          recordIssue(proj.archetype, `${proj.code} top hole Ø${h.r * 2} too close to edge on [${pt.name}] (rem ${remX.toFixed(1)}, ${remZ.toFixed(1)}mm)`);
        }
      }
    }
  }

  // 5. Nesting completeness, bounds & kerf non-overlap check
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

  // 6. SVG Blueprint NaN/Infinity & Label BBox Collision Check
  const viewsList = Blueprint2D.SUPPORTED_VIEWS || viewsToAudit;
  for (const v of viewsList) {
    const svg = Blueprint2D.renderSingleProjectionSVG(asm, v, { isMobile: true });
    if (svg.includes("NaN") || svg.includes("Infinity")) {
      svgIssueCount++;
      recordIssue(proj.archetype, `${proj.code} NaN in ${v} SVG`);
    }
    const bboxes = [...svg.matchAll(/data-bbox="([^"]+)"/g)].map((m) => m[1].split(",").map(Number));
    for (let i = 0; i < bboxes.length; i++) {
      for (let j = i + 1; j < bboxes.length; j++) {
        const [ax0, ay0, ax1, ay1] = bboxes[i];
        const [bx0, by0, bx1, by1] = bboxes[j];
        if (Math.min(ax1, bx1) - Math.max(ax0, bx0) > 1 && Math.min(ay1, by1) - Math.max(ay0, by0) > 1) {
          svgIssueCount++;
          recordIssue(proj.archetype, `${proj.code} label collision in ${v}`);
        }
      }
    }
  }
}

console.log("=== DEEP AUDIT v2 SUMMARY ACROSS", CATALOG_PROJECTS.length, "PROJECTS ===");
console.log({
  overlapCount,
  floatingCount,
  disconnectedCount,
  holeMarginCount,
  cutProportionCount,
  dimMismatchCount,
  nestingMismatch,
  svgIssueCount,
});
for (const [arch, msgs] of issuesByArchetype.entries()) {
  console.log(`\n[${arch}]`);
  for (const m of msgs) console.log("  -", m);
}
