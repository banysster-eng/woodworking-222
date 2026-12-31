// Parametric 3D Woodworking Assembly, Joinery, Cut-List & Nesting Engine
// Coordinates: X = left(-W/2)..right(+W/2), Y = floor(0)..top(H), Z = back(-D/2)..front(+D/2)

(function () {
  "use strict";

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function round1(v) {
    return Math.round(v * 10) / 10;
  }

  function roundInt(v) {
    return Math.max(1, Math.round(v));
  }

  function createBuilderContext(project, customDims) {
    const scaleW = customDims && customDims.w ? customDims.w / project.dims.w : 1;
    const scaleD = customDims && customDims.d ? customDims.d / project.dims.d : 1;
    const scaleH = customDims && customDims.h ? customDims.h / project.dims.h : 1;

    const W = roundInt(project.dims.w * scaleW);
    const D = roundInt(project.dims.d * scaleD);
    const H = roundInt(project.dims.h * scaleH);
    const p = Object.assign({}, project.params || {});

    const parts = [];
    const joints = [];
    const subDims = [];

    function addPart(opts) {
      const sx = Math.max(2, round1(opts.sx));
      const sy = Math.max(2, round1(opts.sy));
      const sz = Math.max(2, round1(opts.sz));
      const rx = opts.rx || 0;
      const ry = opts.ry || 0;
      const rz = opts.rz || 0;
      const grain = opts.grain || (sx >= sy && sx >= sz ? "x" : sy >= sx && sy >= sz ? "y" : "z");

      // Compute canonical stock cut dimensions (Ilgis >= Plotis >= Storis) while preserving 3D grain axis
      let cutL, cutW, cutT;
      if (opts.cutL && opts.cutW && opts.cutT) {
        const sortedCustom = [opts.cutL, opts.cutW, opts.cutT].sort((a, b) => b - a);
        cutL = roundInt(sortedCustom[0]);
        cutW = roundInt(sortedCustom[1]);
        cutT = roundInt(sortedCustom[2]);
      } else {
        const sorted = [sx, sy, sz].sort((a, b) => b - a);
        cutL = roundInt(sorted[0]);
        cutW = roundInt(sorted[1]);
        cutT = roundInt(sorted[2]);
      }

      const cx = round1(opts.x || 0);
      const cy = round1(opts.y || 0);
      const cz = round1(opts.z || 0);

      // Default outward assembly explode vector
      const ex = opts.ex !== undefined ? opts.ex : (Math.abs(cx) > 20 ? Math.sign(cx) * 0.55 : 0);
      const ey = opts.ey !== undefined ? opts.ey : (cy > H * 0.65 ? 0.85 : cy < H * 0.2 ? -0.35 : 0.15);
      const ez = opts.ez !== undefined ? opts.ez : (Math.abs(cz) > 20 ? Math.sign(cz) * 0.55 : 0);

      const rawAngle = Math.max(Math.abs(rx), Math.abs(rz));
      const bevelDeg = opts.bevelDeg !== undefined ? opts.bevelDeg : (rawAngle > 0.04 ? Math.round((rawAngle * 180) / Math.PI) : 0);

      parts.push({
        uid: "P" + (parts.length + 1),
        name: opts.name || "Detalė",
        role: opts.role || "panel",
        shape: opts.shape || "box",
        cylAxis: opts.cylAxis || grain,
        material: opts.material || project.wood,
        x: cx,
        y: cy,
        z: cz,
        sx,
        sy,
        sz,
        rx,
        ry,
        rz,
        grain,
        cutL,
        cutW,
        cutT,
        bevelDeg,
        stage: opts.stage || null,
        eaveFrac: opts.eaveFrac || 0,
        explodeVec: [ex, ey, ez],
        holes: opts.holes || [],
        noCollide: !!opts.noCollide,
      });
    }

    // Helper: add box by min/max bounds [x0,x1], [y0,y1], [z0,z1]
    function addBounds(name, role, x0, x1, y0, y1, z0, z1, extra) {
      const loX = Math.min(x0, x1), hiX = Math.max(x0, x1);
      const loY = Math.min(y0, y1), hiY = Math.max(y0, y1);
      const loZ = Math.min(z0, z1), hiZ = Math.max(z0, z1);
      addPart(Object.assign({
        name,
        role,
        x: (loX + hiX) / 2,
        y: (loY + hiY) / 2,
        z: (loZ + hiZ) / 2,
        sx: hiX - loX,
        sy: hiY - loY,
        sz: hiZ - loZ,
      }, extra || {}));
    }

    function addJoint(x, y, z, axis, type, dia, len, stage) {
      joints.push({
        x: round1(x),
        y: round1(y),
        z: round1(z),
        axis: axis || "x",
        type: type || project.joineryKey || "dowel",
        dia: dia || 8,
        len: len || 36,
        stage: stage || null,
      });
    }

    function addSubDim(view, axis, v0, v1, anchor, label) {
      if (Math.abs(v1 - v0) < 12) return;
      subDims.push({ view, axis, v0: round1(v0), v1: round1(v1), anchor: round1(anchor), label: label || `${roundInt(Math.abs(v1 - v0))}` });
    }

    return { W, D, H, p, parts, joints, subDims, addPart, addBounds, addJoint, addSubDim };
  }

  // ==================== 40 SPECIALIZED WOODWORKING ARCHETYPES ====================
  const BUILDERS = {
    apron_table(ctx, proj) {
      const { W, D, H, p, addBounds, addJoint, addSubDim } = ctx;
      const topT = clamp(p.boardT || 28, 14, 50);
      const legT = clamp(p.legT || 55, 24, 110);
      const overX = clamp(p.overhang !== undefined ? p.overhang : 50, 15, Math.floor(W * 0.16));
      const overZ = clamp(p.overhang !== undefined ? Math.min(p.overhang, Math.floor(D * 0.16)) : 40, 12, Math.floor(D * 0.18));
      const apronH = clamp(p.apronH || Math.round(H * 0.12), 34, Math.max(40, H - topT - 60));
      const apronT = clamp(Math.round(topT * 0.78), 16, 28);
      const legH = H - topT;
      const lx = W / 2 - overX - legT / 2;
      const lz = D / 2 - overZ - legT / 2;

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "y", ex: sx * 0.5, ey: -0.25, ez: sz * 0.5
          });
          addJoint(sx * (lx - legT / 2), legH - apronH / 2, sz * lz, "x", proj.joineryKey, 8, 40);
          addJoint(sx * lx, legH - apronH / 2, sz * (lz - legT / 2), "z", proj.joineryKey, 8, 40);
        }
      }

      const spanX = 2 * lx - legT;
      const spanZ = 2 * lz - legT;
      const inset = Math.min(8, Math.floor((legT - apronT) / 2));
      for (const sz of [-1, 1]) {
        const zOut = sz * (lz + legT / 2 - inset);
        const zIn = zOut - sz * apronT;
        addBounds("Išilginis rėmas (Apron)", "apron", -spanX / 2, spanX / 2, legH - apronH, legH, zIn, zOut, {
          grain: "x", ex: 0, ey: 0.1, ez: sz * 0.65
        });
      }
      for (const sx of [-1, 1]) {
        const xOut = sx * (lx + legT / 2 - inset);
        const xIn = xOut - sx * apronT;
        addBounds("Šoninis rėmas (Apron)", "apron", xIn, xOut, legH - apronH, legH, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.65, ey: 0.1, ez: 0
        });
      }

      if (p.stretcher && legH > 260) {
        const stY = Math.round(legH * 0.24);
        const stH = clamp(Math.round(apronH * 0.5), 28, 45);
        for (const sx of [-1, 1]) {
          addBounds("Šoninis skersinis", "rail", sx * lx - apronT / 2, sx * lx + apronT / 2, stY, stY + stH, -spanZ / 2, spanZ / 2, {
            grain: "z", ex: sx * 0.5, ey: -0.1, ez: 0
          });
        }
        addBounds("Centrinis skersinis", "rail", -(2 * lx - apronT) / 2, (2 * lx - apronT) / 2, stY + 4, stY + stH - 4, -apronT / 2, apronT / 2, {
          grain: "x", ex: 0, ey: -0.15, ez: 0
        });
      }

      const planks = proj.isSheet ? 1 : clamp(p.planks || Math.max(2, Math.round(D / 165)), 1, 8);
      const plankD = D / planks;
      for (let i = 0; i < planks; i++) {
        const z0 = -D / 2 + i * plankD;
        addBounds(planks === 1 ? "Stalviršis" : "Stalviršio lenta", "top", -W / 2, W / 2, legH, H, z0, z0 + plankD, {
          grain: "x", ex: 0, ey: 1.0, ez: (i - (planks - 1) / 2) * 0.08
        });
      }
      addSubDim("front", "y", 0, legH - apronH, -W / 2, `${roundInt(legH - apronH)}`);
      addSubDim("front", "y", legH, H, W / 2, `${roundInt(topT)}`);
      addSubDim("front", "x", -lx - legT / 2, lx + legT / 2, 0, `${roundInt(2 * lx + legT)}`);
    },

    trestle_table(ctx, proj) {
      const { W, D, H, p, addBounds, addJoint, addSubDim } = ctx;
      const topT = clamp(p.boardT || 38, 22, 55);
      const legT = clamp(p.legT || 75, 45, 110);
      const overX = clamp(p.overhang || 180, 90, Math.floor(W * 0.24));
      const legH = H - topT;
      const footD = Math.round(D * 0.82);
      const footH = clamp(Math.round(legT * 0.82), 42, 75);
      const capD = Math.round(D * 0.8);
      const capH = clamp(Math.round(legT * 0.75), 38, 68);
      const colH = legH - footH - capH;
      const tx = W / 2 - overX - legT / 2;

      for (const sx of [-1, 1]) {
        addBounds("Atramos pėda", "leg", sx * tx - legT / 2, sx * tx + legT / 2, 0, footH, -footD / 2, footD / 2, {
          grain: "z", ex: sx * 0.55, ey: -0.35, ez: 0
        });
        addBounds("Atramos kolona", "leg", sx * tx - legT / 2, sx * tx + legT / 2, footH, footH + colH, -legT * 0.9, legT * 0.9, {
          grain: "y", ex: sx * 0.65, ey: 0, ez: 0
        });
        addBounds("Viršutinė sija", "apron", sx * tx - legT / 2, sx * tx + legT / 2, legH - capH, legH, -capD / 2, capD / 2, {
          grain: "z", ex: sx * 0.55, ey: 0.35, ez: 0
        });
        addJoint(sx * tx, footH, 0, "y", "mt", 16, 50);
        addJoint(sx * tx, legH - capH, 0, "y", "mt", 16, 50);
      }

      const strH = clamp(Math.round(legT * 0.85), 45, 80);
      const strT = clamp(Math.round(topT * 0.8), 24, 38);
      const strY = Math.round(footH + colH * 0.35);
      addBounds("Išilginis pleištinis skersinis", "rail", -tx + legT / 2, tx - legT / 2, strY, strY + strH, -strT / 2, strT / 2, {
        grain: "x", ex: 0, ey: -0.1, ez: 0.45
      });

      const planks = proj.isSheet ? 1 : clamp(p.planks || 5, 1, 7);
      const plankD = D / planks;
      for (let i = 0; i < planks; i++) {
        const z0 = -D / 2 + i * plankD;
        addBounds(planks === 1 ? "Stalviršis" : "Masyvo lenta", "top", -W / 2, W / 2, legH, H, z0, z0 + plankD, {
          grain: "x", ex: 0, ey: 1.0, ez: 0
        });
      }
      addSubDim("front", "x", -W / 2, -tx - legT / 2, H, `${roundInt(overX)}`);
      addSubDim("front", "y", 0, strY, -W / 2, `${roundInt(strY)}`);
    },

    pedestal_table(ctx, proj) {
      const { W, D, H, p, addBounds, addJoint, addSubDim } = ctx;
      if (p.isMallet) {
        // Woodworker's Joiner's Mallet!
        const headW = W, headD = D, headH = clamp(p.boardT || 78, 60, 95);
        const handleT = clamp(p.postT || 30, 22, 38);
        addBounds("Plaktuko kotas", "leg", -handleT / 2, handleT / 2, 0, H - headH, -handleT * 0.4, handleT * 0.4, {
          grain: "y", ex: 0, ey: -0.7, ez: 0
        });
        addBounds("Kieto ąžuolo galva", "top", -headW / 2, headW / 2, H - headH, H, -headD / 2, headD / 2, {
          grain: "x", ex: 0, ey: 0.8, ez: 0
        });
        addJoint(0, H - headH, 0, "y", "mt", 20, headH);
        addSubDim("front", "y", H - headH, H, W / 2, `${headH}`);
        return;
      }

      const topT = clamp(p.boardT || 26, 18, 38);
      const postT = clamp(p.postT || Math.round(Math.min(W, D) * 0.14), 26, 130);
      const span = clamp(p.baseSpan || Math.round(Math.min(W, D) * 0.72), Math.min(W, D) * 0.45, Math.min(W, D));
      const footH = clamp(Math.round(topT * 1.25), 22, 52);

      // Base cross or disc
      addBounds("Pagrindo skersinis X", "leg", -span / 2, span / 2, 0, footH, -postT / 2, postT / 2, {
        grain: "x", ex: 0, ey: -0.45, ez: 0
      });
      const sideFootL = (span - postT) / 2;
      if (sideFootL > 18) {
        addBounds("Pagrindo pėda P", "leg", -postT / 2, postT / 2, 0, footH, postT / 2, span / 2, {
          grain: "z", ex: 0, ey: -0.45, ez: 0.5
        });
        addBounds("Pagrindo pėda G", "leg", -postT / 2, postT / 2, 0, footH, -span / 2, -postT / 2, {
          grain: "z", ex: 0, ey: -0.45, ez: -0.5
        });
      }

      const isStandOnly = p.isHolder || H > 1100;
      const colTop = isStandOnly ? H - topT : H - topT * 1.8;
      addBounds("Centrinė kolona", "leg", -postT / 2, postT / 2, footH, colTop, -postT / 2, postT / 2, {
        grain: "y", ex: 0, ey: 0, ez: 0
      });
      addJoint(0, footH, 0, "y", "mt", 14, 40);

      if (isStandOnly) {
        addBounds("Viršutinis skersinis / laikiklis", "top", -W / 2, W / 2, colTop, H, -postT * 0.45, postT * 0.45, {
          grain: "x", ex: 0, ey: 0.9, ez: 0
        });
      } else {
        const subW = Math.min(W * 0.52, span * 0.85);
        addBounds("Poveržlinė plokštė", "apron", -subW / 2, subW / 2, colTop, H - topT, -subW / 2, subW / 2, {
          grain: "x", ex: 0, ey: 0.45, ez: 0
        });
        const planks = clamp(Math.round(D / 180), 2, 5);
        const pd = D / planks;
        for (let i = 0; i < planks; i++) {
          addBounds("Stalviršio skydo lenta", "top", -W / 2, W / 2, H - topT, H, -D / 2 + i * pd, -D / 2 + (i + 1) * pd, {
            grain: "x", ex: 0, ey: 1.0, ez: 0
          });
        }
      }
      addSubDim("front", "y", 0, footH, -W / 2, `${footH}`);
    },

    c_side_table(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 22, 16, 30);
      const fw = clamp(p.frameT || 40, 24, 58);

      // Base frame (slides under sofa)
      addBounds("Apatinė šoninė pėda K", "leg", -W / 2, -W / 2 + fw, 0, t, -D / 2, D / 2, { grain: "z", ex: -0.5, ey: -0.5, ez: 0 });
      addBounds("Apatinė šoninė pėda D", "leg", W / 2 - fw, W / 2, 0, t, -D / 2, D / 2, { grain: "z", ex: 0.5, ey: -0.5, ez: 0 });
      addBounds("Apatinis galinis ryšys", "rail", -W / 2 + fw, W / 2 - fw, 0, t, -D / 2, -D / 2 + fw, { grain: "x", ex: 0, ey: -0.5, ez: -0.4 });

      // Rear uprights (forming the C)
      addBounds("Vertikali statramsčio koja K", "leg", -W / 2, -W / 2 + fw, t, H - t, -D / 2, -D / 2 + fw, { grain: "y", ex: -0.6, ey: 0, ez: -0.5 });
      addBounds("Vertikali statramsčio koja D", "leg", W / 2 - fw, W / 2, t, H - t, -D / 2, -D / 2 + fw, { grain: "y", ex: 0.6, ey: 0, ez: -0.5 });
      addBounds("Galinis standumo skersinis", "rail", -W / 2 + fw, W / 2 - fw, H - t - fw * 1.4, H - t, -D / 2, -D / 2 + t, { grain: "x", ex: 0, ey: 0.3, ez: -0.6 });

      // Top panel
      addBounds("Viršutinis stalviršis", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 1.0, ez: 0 });
      addSubDim("side", "y", t, H - t, D / 2, `${roundInt(H - 2 * t)}`);
    },

    coffee_shelf_table(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const topT = clamp(p.boardT || 24, 18, 42);
      const legT = clamp(p.legT || 50, 36, 80);
      const apronH = clamp(p.apronH || 65, 45, 105);
      const apronT = clamp(Math.round(topT * 0.8), 18, 28);
      const over = 24;
      const lx = W / 2 - over - legT / 2;
      const lz = D / 2 - over - legT / 2;
      const legH = H - topT;
      const shelfY = Math.round(Math.max(85, H * 0.24));

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Kampinė koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "y", ex: sx * 0.55, ey: -0.2, ez: sz * 0.55
          });
        }
      }

      const spanX = 2 * lx - legT;
      const spanZ = 2 * lz - legT;
      for (const sz of [-1, 1]) {
        addBounds("Išilginis rėmas", "apron", -spanX / 2, spanX / 2, legH - apronH, legH, sz * lz - apronT / 2, sz * lz + apronT / 2, {
          grain: "x", ex: 0, ey: 0.2, ez: sz * 0.6
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Šoninis rėmas", "apron", sx * lx - apronT / 2, sx * lx + apronT / 2, legH - apronH, legH, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.6, ey: 0.2, ez: 0
        });
        if ((p.shelfSlats || 0) > 0) {
          addBounds("Lentynos atraminis bėgelis", "rail", sx * lx - apronT / 2, sx * lx + apronT / 2, shelfY - apronT * 1.2, shelfY, -spanZ / 2, spanZ / 2, {
            grain: "z", ex: sx * 0.55, ey: -0.1, ez: 0
          });
        }
      }

      const slatN = p.shelfSlats || 0;
      if (slatN > 0) {
        const slatT = clamp(Math.round(topT * 0.68), 15, 22);
        const gap = 14;
        const availZ = spanZ;
        const slatW = (availZ - gap * (slatN - 1)) / slatN;
        for (let i = 0; i < slatN; i++) {
          const z0 = -availZ / 2 + i * (slatW + gap);
          addBounds("Apatinės lentynos tašelis", "shelf", -lx, lx, shelfY, shelfY + slatT, z0, z0 + slatW, {
            grain: "x", ex: 0, ey: 0.35, ez: 0
          });
        }
      }

      if (p.slatTop) {
        const n = p.slatTop;
        const gap = 10;
        const sw = (W - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
          const x0 = -W / 2 + i * (sw + gap);
          addBounds("Gulto viršutinė lentelė", "top", x0, x0 + sw, legH, H, -D / 2, D / 2, {
            grain: "z", ex: 0, ey: 1.0, ez: 0
          });
        }
      } else {
        const planks = clamp(Math.round(D / 160), 2, 6);
        const pd = D / planks;
        for (let i = 0; i < planks; i++) {
          addBounds("Stalviršio lenta", "top", -W / 2, W / 2, legH, H, -D / 2 + i * pd, -D / 2 + (i + 1) * pd, {
            grain: "x", ex: 0, ey: 1.0, ez: 0
          });
        }
      }
      if (slatN > 0) addSubDim("front", "y", 0, shelfY, -W / 2, `${shelfY}`);
      addSubDim("front", "y", shelfY, legH - apronH, -W / 2, `${roundInt(legH - apronH - shelfY)}`);
    },

    desk_with_drawers(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const topT = clamp(p.boardT || 24, 18, 32);
      const legT = clamp(p.legT || 46, 36, 62);
      const boxH = clamp(p.apronH || 115, 90, 150);
      const over = 25;
      const lx = W / 2 - over - legT / 2;
      const lz = D / 2 - over - legT / 2;
      const legH = H - topT;
      const t = 18;

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Stalo koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "y", ex: sx * 0.55, ey: -0.2, ez: sz * 0.55
          });
        }
      }

      const spanX = 2 * lx - legT;
      const spanZ = 2 * lz - legT;
      // Back & side aprons + bottom drawer shelf
      addBounds("Galinis rėmas", "apron", -spanX / 2, spanX / 2, legH - boxH, legH, -lz - t / 2, -lz + t / 2, {
        grain: "x", ex: 0, ey: 0.1, ez: -0.6
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninis korpuso skydas", "side", sx * lx - t / 2, sx * lx + t / 2, legH - boxH, legH, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.65, ey: 0.1, ez: 0
        });
      }
      addBounds("Stalčių nišos dugnas", "shelf", -spanX / 2, spanX / 2, legH - boxH, legH - boxH + t, -lz + t / 2, lz + legT / 2, {
        grain: "x", ex: 0, ey: -0.15, ez: 0
      });

      const nDrawers = clamp(p.drawers || 2, 1, 3);
      const divT = 18;
      const bayW = (spanX - divT * (nDrawers - 1)) / nDrawers;
      for (let i = 0; i < nDrawers; i++) {
        const bx0 = -spanX / 2 + i * (bayW + divT);
        if (i > 0) {
          addBounds("Stalčių pertvara", "side", bx0 - divT, bx0, legH - boxH + t, legH, -lz + t / 2, lz, {
            grain: "z", ex: 0, ey: 0.15, ez: 0
          });
        }
        const gap = 3;
        addBounds("Stalčiaus fasadas", "drawer", bx0 + gap, bx0 + bayW - gap, legH - boxH + t + gap, legH - gap, lz, lz + t, {
          grain: "x", ex: 0, ey: 0, ez: 1.15
        });
        // Drawer box sides
        const dbD = Math.max(120, spanZ - 30);
        const dbH = Math.max(40, boxH - t - 22);
        addBounds("Stalčiaus šonas", "drawer", bx0 + 6, bx0 + 18, legH - boxH + t + 6, legH - boxH + t + 6 + dbH, lz - dbD, lz, {
          grain: "z", ex: 0, ey: 0, ez: 1.0
        });
        addBounds("Stalčiaus šonas", "drawer", bx0 + bayW - 18, bx0 + bayW - 6, legH - boxH + t + 6, legH - boxH + t + 6 + dbH, lz - dbD, lz, {
          grain: "z", ex: 0, ey: 0, ez: 1.0
        });
      }

      if (p.lowerStretcher) {
        const ry = Math.round(legH * 0.22);
        for (const sx of [-1, 1]) {
          addBounds("Apatinis šoninis ryšys", "rail", sx * lx - t / 2, sx * lx + t / 2, ry, ry + 36, -spanZ / 2, spanZ / 2, {
            grain: "z", ex: sx * 0.5, ey: -0.2, ez: 0
          });
        }
        addBounds("Galinis kojų skersinis", "rail", -spanX / 2, spanX / 2, ry, ry + 36, -lz - t / 2, -lz + t / 2, {
          grain: "x", ex: 0, ey: -0.2, ez: -0.5
        });
      }

      const planks = clamp(Math.round(D / 170), 2, 5);
      const pd = D / planks;
      for (let i = 0; i < planks; i++) {
        addBounds("Darbo stalviršio lenta", "top", -W / 2, W / 2, legH, H, -D / 2 + i * pd, -D / 2 + (i + 1) * pd, {
          grain: "x", ex: 0, ey: 1.0, ez: 0
        });
      }
      addSubDim("front", "y", 0, legH - boxH, -W / 2, `${roundInt(legH - boxH)}`);
      addSubDim("front", "y", legH - boxH, legH, W / 2, `${boxH}`);
    },

    chair_slat_back(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const legT = clamp(p.legT || 38, 28, 55);
      const boardT = clamp(p.boardT || 22, 16, 28);
      const seatH = clamp(p.seatH || Math.round(H * 0.51), 260, H - 180);
      const apronH = clamp(Math.round(legT * 1.45), 42, 72);
      const apronT = clamp(boardT - 2, 16, 24);
      const lx = W / 2 - legT / 2 - 10;
      const fz = D / 2 - legT / 2 - 12;
      const bz = -D / 2 + legT / 2;

      // 2 Front legs (up to under-seat) + 2 Full-height Rear legs
      for (const sx of [-1, 1]) {
        addBounds("Priekinė koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, seatH - boardT, fz - legT / 2, fz + legT / 2, {
          grain: "y", ex: sx * 0.55, ey: -0.25, ez: 0.55
        });
        addBounds("Galinė ištisinė koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, H, bz - legT / 2, bz + legT / 2, {
          grain: "y", ex: sx * 0.55, ey: 0, ez: -0.6
        });
      }

      const spanX = 2 * lx - legT;
      const spanZ = fz - bz - legT;
      // Seat rails + side stretchers
      addBounds("Priekinis sėdynės rėmas", "apron", -spanX / 2, spanX / 2, seatH - boardT - apronH, seatH - boardT, fz - apronT / 2, fz + apronT / 2, {
        grain: "x", ex: 0, ey: 0, ez: 0.65
      });
      addBounds("Galinis sėdynės rėmas", "apron", -spanX / 2, spanX / 2, seatH - boardT - apronH, seatH - boardT, bz - apronT / 2, bz + apronT / 2, {
        grain: "x", ex: 0, ey: 0, ez: -0.55
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninis sėdynės rėmas", "apron", sx * lx - apronT / 2, sx * lx + apronT / 2, seatH - boardT - apronH, seatH - boardT, bz + legT / 2, fz - legT / 2, {
          grain: "z", ex: sx * 0.65, ey: 0, ez: 0
        });
        addBounds("Šoninis kojų skersinis", "rail", sx * lx - apronT / 2, sx * lx + apronT / 2, Math.round(seatH * 0.3), Math.round(seatH * 0.3) + 28, bz + legT / 2, fz - legT / 2, {
          grain: "z", ex: sx * 0.55, ey: -0.2, ez: 0
        });
      }

      // Seat planks (notched or sitting forward of rear posts)
      addBounds("Sėdynės skydas", "top", -W / 2, W / 2, seatH - boardT, seatH, bz + legT / 2, D / 2, {
        grain: "x", ex: 0, ey: 0.75, ez: 0.35
      });

      // Backrest crest rail + slats
      const crestH = clamp(Math.round((H - seatH) * 0.19), 52, 90);
      addBounds("Viršutinė atlošo juosta", "rail", -spanX / 2, spanX / 2, H - crestH, H - 8, bz - apronT / 2, bz + apronT / 2, {
        grain: "x", ex: 0, ey: 0.85, ez: -0.5
      });
      const lowerRailY = seatH + Math.round((H - seatH) * 0.18);
      addBounds("Apatinė atlošo juosta", "rail", -spanX / 2, spanX / 2, lowerRailY, lowerRailY + 34, bz - apronT / 2, bz + apronT / 2, {
        grain: "x", ex: 0, ey: 0.3, ez: -0.5
      });

      const nSlats = clamp(p.backSlats || 4, 2, 8);
      const slatT = 14;
      const slatW = Math.min(54, (spanX * 0.72) / nSlats);
      const gap = (spanX - nSlats * slatW) / (nSlats + 1);
      for (let i = 0; i < nSlats; i++) {
        const x0 = -spanX / 2 + gap * (i + 1) + i * slatW;
        addBounds("Atlošo tašelis", "slat", x0, x0 + slatW, lowerRailY + 34, H - crestH, bz - slatT / 2, bz + slatT / 2, {
          grain: "y", ex: 0, ey: 0.55, ez: -0.45
        });
      }
      addSubDim("side", "y", 0, seatH, D / 2, `${seatH}`);
      addSubDim("side", "y", seatH, H, -D / 2, `${roundInt(H - seatH)}`);
    },

    adirondack_chair(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 22, 19, 28);
      const armH = 560;
      const seatFrontY = 370;
      const seatBackY = 230;
      const inW = W - 150;

      for (const sx of [-1, 1]) {
        const lx = sx * (inW / 2 + t / 2);
        // Front vertical leg
        addBounds("Priekinė porankio koja", "leg", lx - t / 2, lx + t / 2, 0, armH - t, D / 2 - 140, D / 2 - 45, {
          grain: "y", ex: sx * 0.6, ey: -0.2, ez: 0.4
        });
        // Sloped stringer/seat bearer (high at front knees, reclining down to back)
        addPart({
          name: "Pasvirusi sėdynės sija", role: "leg",
          x: lx, y: (seatFrontY + seatBackY) / 2 - 42, z: 0,
          sx: t, sy: 88, sz: D * 0.84, rx: -0.22,
          grain: "z", ex: sx * 0.65, ey: -0.25, ez: 0
        });
        // Rear support post
        addBounds("Galinė atlošo atrama", "leg", lx - t / 2, lx + t / 2, 0, armH - t, -D / 2 + 120, -D / 2 + 205, {
          grain: "y", ex: sx * 0.6, ey: -0.2, ez: -0.4
        });
        // Wide flat armrest
        addBounds("Platus porankis", "top", sx > 0 ? inW / 2 - 20 : -W / 2, sx > 0 ? W / 2 : -inW / 2 + 20, armH - t, armH, -D / 2 + 95, D / 2 - 10, {
          grain: "z", ex: sx * 0.7, ey: 0.8, ez: 0
        });
      }

      // Seat slats along backward-reclining plane
      const nSeat = p.seatSlats || 5;
      for (let i = 0; i < nSeat; i++) {
        const frac = i / (nSeat - 1);
        const sy = seatFrontY - frac * (seatFrontY - seatBackY);
        const sz = (D / 2 - 55) - frac * (D * 0.52);
        addPart({
          name: "Sėdynės lentelė", role: "slat",
          x: 0, y: sy, z: sz, sx: inW, sy: t, sz: 82, rx: -0.22,
          grain: "x", ex: 0, ey: 0.55, ez: 0.25
        });
      }

      // Back crossbeams + fanned vertical back slats
      addBounds("Apatinė nugaros sija", "rail", -inW / 2, inW / 2, seatBackY + 30, seatBackY + 80, -D / 2 + 115, -D / 2 + 115 + t, {
        grain: "x", ex: 0, ey: 0.2, ez: -0.6
      });
      addBounds("Viršutinė nugaros sija", "rail", -inW / 2, inW / 2, armH - 45, armH + 5, -D / 2 + 55, -D / 2 + 55 + t, {
        grain: "x", ex: 0, ey: 0.4, ez: -0.6
      });

      const nBack = p.backSlats || 5;
      const bw = (inW - (nBack - 1) * 12) / nBack;
      for (let i = 0; i < nBack; i++) {
        const x0 = -inW / 2 + i * (bw + 12) + bw / 2;
        const archExtra = Math.round(Math.cos(((i - (nBack - 1) / 2) / (nBack / 2)) * 1.1) * 45);
        const bh = H - seatBackY - 40 + archExtra;
        addPart({
          name: "Atlošo vėduoklinė lentelė", role: "slat",
          x: x0, y: seatBackY + 40 + bh / 2, z: -D / 2 + 80,
          sx: bw, sy: bh, sz: t, rx: -0.24,
          grain: "y", ex: 0, ey: 0.85, ez: -0.65
        });
      }
      addSubDim("side", "y", 0, armH, D / 2, `${armH}`);
    },

    bench_shoe_rack(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const topT = clamp(p.boardT || 24, 15, 34);
      const legT = clamp(p.legT || 44, 28, 80);
      const over = p.isBridge ? 0 : 25;
      const lx = W / 2 - over - legT / 2;
      const lz = D / 2 - (p.isBridge ? 0 : 18) - legT / 2;
      const legH = H - topT;

      if (p.isBridge) {
        // Garden footbridge: 2 heavy longitudinal stringer beams + deck planks + curb rails
        for (const sz of [-1, 1]) {
          addBounds("Tiltelio nešančioji sija", "leg", -W / 2, W / 2, 0, H - topT * 2, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "x", ex: 0, ey: -0.5, ez: sz * 0.5
          });
          addBounds("Apsauginis bortelis", "rail", -W / 2, W / 2, H - topT, H, sz * (D / 2 - legT / 2) - legT / 2, sz * (D / 2 - legT / 2) + legT / 2, {
            grain: "x", ex: 0, ey: 0.9, ez: sz * 0.4
          });
        }
        const nDeck = clamp(Math.round(W / 125), 8, 18);
        const gap = 10;
        const pw = (W - gap * (nDeck - 1)) / nDeck;
        for (let i = 0; i < nDeck; i++) {
          const x0 = -W / 2 + i * (pw + gap);
          addBounds("Pakloto skersinė lenta", "top", x0, x0 + pw, H - topT * 2, H - topT, -D / 2, D / 2, {
            grain: "z", ex: 0, ey: 0.55, ez: 0
          });
        }
        return;
      }

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Suoliuko koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "y", ex: sx * 0.55, ey: -0.2, ez: sz * 0.55
          });
        }
      }

      const spanX = 2 * lx - legT;
      const spanZ = 2 * lz - legT;
      const apronH = clamp(Math.round(topT * 2.1), 36, 64);
      const apronT = clamp(Math.round(topT * 0.8), 16, 24);
      for (const sz of [-1, 1]) {
        addBounds("Viršutinis rėmas", "apron", -spanX / 2, spanX / 2, legH - apronH, legH, sz * lz - apronT / 2, sz * lz + apronT / 2, {
          grain: "x", ex: 0, ey: 0.15, ez: sz * 0.6
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Šoninis rėmas", "apron", sx * lx - apronT / 2, sx * lx + apronT / 2, legH - apronH, legH, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.6, ey: 0.15, ez: 0
        });
      }

      const nShelves = p.shelves || (p.shelfSlats > 0 ? 1 : 0);
      const slatN = p.shelfSlats || 4;
      for (let s = 0; s < nShelves; s++) {
        const sy = nShelves === 1 ? Math.round(legH * 0.25) : Math.round(75 + s * ((legH - apronH - 95) / nShelves));
        for (const sx of [-1, 1]) {
          addBounds("Lentynos skersinis", "rail", sx * lx - apronT / 2, sx * lx + apronT / 2, sy - 24, sy, -spanZ / 2, spanZ / 2, {
            grain: "z", ex: sx * 0.55, ey: -0.1, ez: 0
          });
        }
        const slatT = clamp(Math.round(topT * 0.7), 14, 20);
        const gap = 14;
        const sw = (spanZ - gap * (slatN - 1)) / slatN;
        for (let i = 0; i < slatN; i++) {
          const z0 = -spanZ / 2 + i * (sw + gap);
          addBounds("Batų lentynos tašelis", "shelf", -lx, lx, sy, sy + slatT, z0, z0 + sw, {
            grain: "x", ex: 0, ey: 0.25 + s * 0.15, ez: 0
          });
        }
        if (s === 0) addSubDim("front", "y", 0, sy, -W / 2, `${sy}`);
      }

      const planks = clamp(Math.round(D / 120), 2, 4);
      const pd = D / planks;
      for (let i = 0; i < planks; i++) {
        addBounds("Sėdynės lenta", "top", -W / 2, W / 2, legH, H, -D / 2 + i * pd, -D / 2 + (i + 1) * pd, {
          grain: "x", ex: 0, ey: 1.0, ez: 0
        });
      }
    },

    stool_bar(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const topT = clamp(p.boardT || 28, 22, 36);
      const legT = clamp(p.legT || 40, 32, 52);
      const over = 24;
      const lx = W / 2 - over - legT / 2;
      const lz = D / 2 - over - legT / 2;
      const legH = H - topT;
      const spanX = 2 * lx - legT;
      const spanZ = 2 * lz - legT;
      const apronH = 54;
      const rungT = 22;

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Taburetės koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, sz * lz - legT / 2, sz * lz + legT / 2, {
            grain: "y", ex: sx * 0.55, ey: -0.25, ez: sz * 0.55
          });
        }
      }
      for (const sz of [-1, 1]) {
        addBounds("Viršutinis rėmas", "apron", -spanX / 2, spanX / 2, legH - apronH, legH, sz * lz - rungT / 2, sz * lz + rungT / 2, {
          grain: "x", ex: 0, ey: 0.15, ez: sz * 0.6
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Šoninis rėmas", "apron", sx * lx - rungT / 2, sx * lx + rungT / 2, legH - apronH, legH, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.6, ey: 0.15, ez: 0
        });
      }

      // Staggered footrest rungs (front/back lower than left/right so mortises never collide!)
      const rungY1 = Math.round(legH * 0.28);
      const rungY2 = rungY1 + 42;
      for (const sz of [-1, 1]) {
        addBounds("Pakojo skersinis P/G", "rail", -spanX / 2, spanX / 2, rungY1, rungY1 + 28, sz * lz - rungT / 2, sz * lz + rungT / 2, {
          grain: "x", ex: 0, ey: -0.15, ez: sz * 0.6
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Pakojo skersinis K/D", "rail", sx * lx - rungT / 2, sx * lx + rungT / 2, rungY2, rungY2 + 28, -spanZ / 2, spanZ / 2, {
          grain: "z", ex: sx * 0.6, ey: -0.15, ez: 0
        });
      }

      addBounds("Sėdynės masyvo skydas", "top", -W / 2, W / 2, legH, H, -D / 2, D / 2, {
        grain: "x", ex: 0, ey: 1.0, ez: 0
      });
      addSubDim("front", "y", 0, rungY1, -W / 2, `${rungY1}`);
      addSubDim("side", "y", 0, rungY2, D / 2, `${rungY2}`);
    },

    step_stool(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 12, 30);
      const steps = clamp(p.steps || 2, 2, 4);
      const treadD = Math.round(D / steps);
      const stepRise = Math.round(H / steps);

      // Stepped side cheeks
      for (const sx of [-1, 1]) {
        const x0 = sx > 0 ? W / 2 - t : -W / 2;
        const x1 = x0 + t;
        for (let s = 0; s < steps; s++) {
          const zFront = D / 2 - s * treadD;
          const zBack = s === steps - 1 ? -D / 2 : zFront - treadD;
          const topY = (s + 1) * stepRise - t;
          addBounds("Šoninė pakopos skruosto dalis", "side", x0, x1, 0, Math.max(t * 2, topY), zBack, zFront, {
            grain: "y", ex: sx * 0.75, ey: 0, ez: 0
          });
        }
      }

      const inW = W - 2 * t;
      for (let s = 0; s < steps; s++) {
        const yTop = (s + 1) * stepRise;
        const zFront = D / 2 - s * treadD;
        const zBack = s === steps - 1 ? -D / 2 : zFront - treadD;
        const xHalf = s === steps - 1 ? W / 2 : inW / 2;
        addBounds("Pakopos aikštelė", "top", -xHalf, xHalf, yTop - t, yTop, zBack, zFront, {
          grain: "x", ex: 0, ey: 0.7 + s * 0.2, ez: 0.2
        });
        addBounds("Standumo po-pakopis", "rail", -inW / 2, inW / 2, Math.max(12, yTop - t - Math.min(55, stepRise * 0.45)), yTop - t, zFront - treadD * 0.65, zFront - treadD * 0.65 + t, {
          grain: "x", ex: 0, ey: 0, ez: 0.4
        });
        if (s === 0) addSubDim("side", "y", 0, yTop, D / 2, `${yTop}`);
      }
    },

    storage_bench(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 16, 26);
      const seatH = p.hasBack ? Math.min(470, Math.round(H * 0.54)) : H;
      const plinthH = 60;
      const boxTop = seatH - t;

      // Plinth kick-base
      addBounds("Cokolis P", "rail", -W / 2 + t, W / 2 - t, 0, plinthH, D / 2 - t * 2, D / 2 - t, { grain: "x", ex: 0, ey: -0.5, ez: 0.4 });
      addBounds("Cokolis G", "rail", -W / 2 + t, W / 2 - t, 0, plinthH, -D / 2 + t, -D / 2 + t * 2, { grain: "x", ex: 0, ey: -0.5, ez: -0.4 });

      // Box sides, bottom, front, back
      for (const sx of [-1, 1]) {
        const sideTop = p.hasBack ? H : boxTop;
        addBounds(p.hasBack ? "Šoninė atrama" : "Dėžės šonas", "side", sx > 0 ? W / 2 - t : -W / 2, sx > 0 ? W / 2 : -W / 2 + t, 0, sideTop, -D / 2, p.hasBack && sideTop > boxTop ? D / 2 - 12 : D / 2 - 10, {
          grain: "y", ex: sx * 0.7, ey: 0, ez: 0
        });
      }
      const inW = W - 2 * t;
      addBounds("Dėžės dugnas", "shelf", -inW / 2, inW / 2, plinthH, plinthH + t, -D / 2 + t, D / 2 - 12 - t, {
        grain: "x", ex: 0, ey: -0.25, ez: 0
      });
      addBounds("Priekinė sienelė", "side", -inW / 2, inW / 2, plinthH + t, boxTop, D / 2 - 12 - t, D / 2 - 12, {
        grain: "x", ex: 0, ey: 0, ez: 0.75
      });
      addBounds("Galinė sienelė", "back", -inW / 2, inW / 2, plinthH + t, p.hasBack ? H - 40 : boxTop, -D / 2, -D / 2 + t, {
        grain: "x", ex: 0, ey: 0, ez: -0.75
      });

      // Hinged lid
      addBounds("Atlenkiamas sėdynės dangtis", "top", -W / 2 + (p.hasBack ? t : 0), W / 2 - (p.hasBack ? t : 0), boxTop, seatH, -D / 2 + (p.hasBack ? t : 0), D / 2, {
        grain: "x", ex: 0, ey: 0.95, ez: 0.35
      });
      addSubDim("side", "y", 0, seatH, D / 2, `${seatH}`);
    },

    bookcase(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 12, 26);
      const plinthH = p.plinthH !== undefined ? p.plinthH : 70;
      const backT = p.hasBack ? Math.min(12, Math.max(6, Math.round(t * 0.5))) : 0;
      const inW = W - 2 * t;

      for (const sx of [-1, 1]) {
        addBounds("Šoninė statramsčio plokštė", "side", sx > 0 ? W / 2 - t : -W / 2, sx > 0 ? W / 2 : -W / 2 + t, 0, H, -D / 2, D / 2, {
          grain: "y", ex: sx * 0.8, ey: 0, ez: 0
        });
      }

      if (plinthH > 0) {
        addBounds("Cokolio priekinė juosta", "rail", -inW / 2, inW / 2, 0, plinthH, D / 2 - t * 1.6, D / 2 - t * 0.6, {
          grain: "x", ex: 0, ey: -0.45, ez: 0.45
        });
      }

      // Bottom & Top caps
      addBounds("Apatinė bazinė lentyna", "shelf", -inW / 2, inW / 2, plinthH, plinthH + t, -D / 2 + backT, D / 2, {
        grain: "x", ex: 0, ey: -0.25, ez: 0
      });
      addBounds("Viršutinis dengiamasis skydas", "top", -inW / 2, inW / 2, H - t, H, -D / 2 + backT, D / 2, {
        grain: "x", ex: 0, ey: 0.9, ez: 0
      });

      const nShelves = clamp(p.shelves || 3, 1, 7);
      const clearH = H - t - (plinthH + t);
      const stepY = clearH / (nShelves + 1);
      for (let i = 1; i <= nShelves; i++) {
        const sy = plinthH + t + i * stepY - t / 2;
        addBounds("Vidinė lentyna", "shelf", -inW / 2, inW / 2, sy, sy + t, -D / 2 + backT, D / 2 - 4, {
          grain: "x", ex: 0, ey: 0.15, ez: 0.55
        });
        if (i === 1) addSubDim("front", "y", plinthH + t, sy, -W / 2, `${roundInt(sy - (plinthH + t))}`);
      }

      if (p.hasBack) {
        addBounds("Nugarinė sienelė", "back", -inW / 2, inW / 2, plinthH, H, -D / 2, -D / 2 + backT, {
          grain: "y", ex: 0, ey: 0, ez: -0.95
        });
      }
    },

    cube_grid(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 10, 24);
      const cols = clamp(p.cols || 3, 1, 5);
      const rows = clamp(p.rows || 2, 1, 5);
      const legH = p.legH || 0;

      if (legH > 0) {
        const lt = clamp(t * 1.8, 28, 44);
        const lx = W / 2 - 45;
        const lz = D / 2 - 40;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addBounds("Atraminė kojelė", "leg", sx * lx - lt / 2, sx * lx + lt / 2, 0, legH, sz * lz - lt / 2, sz * lz + lt / 2, {
              grain: "y", ex: sx * 0.4, ey: -0.65, ez: sz * 0.4
            });
          }
        }
      }

      const boxH = H - legH;
      addBounds("Apatinis korpuso skydas", "shelf", -W / 2, W / 2, legH, legH + t, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.45, ez: 0 });
      addBounds("Viršutinis korpuso skydas", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.9, ez: 0 });
      addBounds("Šoninis korpuso skydas K", "side", -W / 2, -W / 2 + t, legH + t, H - t, -D / 2, D / 2, { grain: "y", ex: -0.85, ey: 0, ez: 0 });
      addBounds("Šoninis korpuso skydas D", "side", W / 2 - t, W / 2, legH + t, H - t, -D / 2, D / 2, { grain: "y", ex: 0.85, ey: 0, ez: 0 });

      const inW = W - 2 * t;
      const inH = boxH - 2 * t;
      const cellH = (inH - (rows - 1) * t) / rows;
      const cellW = (inW - (cols - 1) * t) / cols;

      // Full horizontal shelves
      for (let r = 1; r < rows; r++) {
        const ry = legH + t + r * cellH + (r - 1) * t;
        addBounds("Horizontali pertvara", "shelf", -inW / 2, inW / 2, ry, ry + t, -D / 2 + 2, D / 2 - 2, {
          grain: "x", ex: 0, ey: 0.2, ez: 0.45
        });
      }
      // Vertical dividers per row
      for (let r = 0; r < rows; r++) {
        const y0 = legH + t + r * (cellH + t);
        for (let c = 1; c < cols; c++) {
          const x0 = -inW / 2 + c * cellW + (c - 1) * t;
          addBounds("Vertikali kubo pertvara", "side", x0, x0 + t, y0, y0 + cellH, -D / 2 + 2, D / 2 - 2, {
            grain: "y", ex: 0, ey: 0, ez: 0.65
          });
        }
      }
      addSubDim("front", "x", -inW / 2, -inW / 2 + cellW, H, `${roundInt(cellW)}`);
      addSubDim("front", "y", legH + t, legH + t + cellH, -W / 2, `${roundInt(cellH)}`);
    },

    chest_drawers(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 14, 24);
      const legH = p.legH !== undefined ? p.legH : 110;
      const backT = 10;

      if (legH > 0) {
        const lt = 38;
        const lx = W / 2 - 38;
        const lz = D / 2 - 38;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addBounds("Komodos kojelė", "leg", sx * lx - lt / 2, sx * lx + lt / 2, 0, legH, sz * lz - lt / 2, sz * lz + lt / 2, {
              grain: "y", ex: sx * 0.4, ey: -0.6, ez: sz * 0.4
            });
          }
        }
      }

      const inW = W - 2 * t;
      addBounds("Korpuso šonas K", "side", -W / 2, -W / 2 + t, legH, H - t, -D / 2, D / 2 - t, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
      addBounds("Korpuso šonas D", "side", W / 2 - t, W / 2, legH, H - t, -D / 2, D / 2 - t, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
      addBounds("Korpuso dugnas", "shelf", -inW / 2, inW / 2, legH, legH + t, -D / 2 + backT, D / 2 - t, { grain: "x", ex: 0, ey: -0.35, ez: 0 });
      addBounds("Viršutinis stalviršis", "top", -W / 2 - 6, W / 2 + 6, H - t, H, -D / 2, D / 2 + 6, { grain: "x", ex: 0, ey: 0.95, ez: 0 });
      addBounds("Nugarinė plokštė", "back", -inW / 2, inW / 2, legH + t, H - t, -D / 2, -D / 2 + backT, { grain: "y", ex: 0, ey: 0, ez: -0.9 });

      const nDrawers = clamp(p.drawers || 3, 1, 6);
      // Nightstand special case: 1 drawer at top + open shelf cubby below
      const drawerZoneBottom = nDrawers === 1 && (H - legH) > 260 ? legH + Math.round((H - legH) * 0.52) : legH + t;
      if (drawerZoneBottom > legH + t + 10) {
        addBounds("Atviros nišos lentyna", "shelf", -inW / 2, inW / 2, drawerZoneBottom - t, drawerZoneBottom, -D / 2 + backT, D / 2 - t, {
          grain: "x", ex: 0, ey: 0.1, ez: 0.3
        });
      }

      const zoneH = (H - t) - drawerZoneBottom;
      const gap = 4;
      const frontH = (zoneH - gap * (nDrawers + 1)) / nDrawers;
      const boxD = Math.max(120, D - t * 2 - backT - 24);
      for (let i = 0; i < nDrawers; i++) {
        const fy0 = drawerZoneBottom + gap + i * (frontH + gap);
        const ez = 0.85 + (nDrawers - i) * 0.15;
        addBounds("Stalčiaus fasadas", "drawer", -W / 2 + gap, W / 2 - gap, fy0, fy0 + frontH, D / 2 - t, D / 2, {
          grain: "x", ex: 0, ey: 0, ez
        });
        const sideT = 14;
        const bh = Math.max(36, frontH - 18);
        addBounds("Stalčiaus šoninė sienelė", "drawer", -inW / 2 + 12, -inW / 2 + 12 + sideT, fy0 + 8, fy0 + 8 + bh, D / 2 - t - boxD, D / 2 - t, {
          grain: "z", ex: 0, ey: 0, ez: ez - 0.1
        });
        addBounds("Stalčiaus šoninė sienelė", "drawer", inW / 2 - 12 - sideT, inW / 2 - 12, fy0 + 8, fy0 + 8 + bh, D / 2 - t - boxD, D / 2 - t, {
          grain: "z", ex: 0, ey: 0, ez: ez - 0.1
        });
        addBounds("Stalčiaus galinė sienelė", "drawer", -inW / 2 + 12 + sideT, inW / 2 - 12 - sideT, fy0 + 8, fy0 + 8 + bh, D / 2 - t - boxD, D / 2 - t - boxD + sideT, {
          grain: "x", ex: 0, ey: 0, ez: ez - 0.1
        });
      }
      if (legH > 0) addSubDim("front", "y", 0, legH, -W / 2, `${legH}`);
      addSubDim("front", "y", drawerZoneBottom, drawerZoneBottom + frontH, W / 2, `${roundInt(frontH)}`);
    },

    cabinet_doors(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 15, 24);
      const legH = p.legH || 0;
      const backT = 10;

      if (legH > 0) {
        const lt = 40;
        const lx = W / 2 - 48;
        const lz = D / 2 - 42;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addBounds("Spintelės koja", "leg", sx * lx - lt / 2, sx * lx + lt / 2, 0, legH, sz * lz - lt / 2, sz * lz + lt / 2, {
              grain: "y", ex: sx * 0.4, ey: -0.6, ez: sz * 0.4
            });
          }
        }
      }

      const inW = W - 2 * t;
      const inH = H - legH - 2 * t;
      addBounds("Spintelės dugnas", "shelf", -W / 2, W / 2, legH, legH + t, -D / 2, D / 2 - t, { grain: "x", ex: 0, ey: -0.4, ez: 0 });
      addBounds("Spintelės viršus", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.9, ez: 0 });
      addBounds("Šoninis skydas K", "side", -W / 2, -W / 2 + t, legH + t, H - t, -D / 2, D / 2 - t, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
      addBounds("Šoninis skydas D", "side", W / 2 - t, W / 2, legH + t, H - t, -D / 2, D / 2 - t, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
      addBounds("Nugarinė sienelė", "back", -inW / 2, inW / 2, legH + t, H - t, -D / 2, -D / 2 + backT, { grain: "y", ex: 0, ey: 0, ez: -0.9 });

      const bays = p.openCenter ? 3 : clamp(p.doors || 2, 1, 3);
      const bayW = (inW - (bays - 1) * t) / bays;
      for (let b = 0; b < bays; b++) {
        const bx0 = -inW / 2 + b * (bayW + t);
        if (b > 0) {
          addBounds("Vidinė pertvara", "side", bx0 - t, bx0, legH + t, H - t, -D / 2 + backT, D / 2 - t - 2, {
            grain: "y", ex: 0, ey: 0, ez: 0.3
          });
        }
        // Internal shelf per bay
        addBounds("Vidinė lentyna", "shelf", bx0, bx0 + bayW, legH + t + inH / 2 - t / 2, legH + t + inH / 2 + t / 2, -D / 2 + backT, D / 2 - t - 8, {
          grain: "x", ex: 0, ey: 0.1, ez: 0.45
        });

        const isCenterOpen = p.openCenter && b === 1;
        if (!isCenterOpen) {
          addBounds("Varstomos durelės", "door", bx0 + 2, bx0 + bayW - 2, legH + t + 2, H - t - 2, D / 2 - t, D / 2, {
            grain: "y", ex: (b === 0 ? -0.25 : 0.25), ey: 0, ez: 1.1
          });
        }
      }
      if (legH > 0) addSubDim("front", "y", 0, legH, -W / 2, `${legH}`);
      addSubDim("front", "x", -inW / 2, -inW / 2 + bayW, H, `${roundInt(bayW)}`);
    },

    floating_shelf(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const t = clamp(p.boardT || 18, 14, 28);
      if (p.isRiser) {
        addBounds("Šoninė kojelė K", "leg", -W / 2, -W / 2 + t, 0, H - t, -D / 2, D / 2, { grain: "y", ex: -0.7, ey: -0.3, ez: 0 });
        addBounds("Šoninė kojelė D", "leg", W / 2 - t, W / 2, 0, H - t, -D / 2, D / 2, { grain: "y", ex: 0.7, ey: -0.3, ez: 0 });
        addBounds("Monitoriaus stalviršis", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.85, ez: 0 });
        return;
      }
      if (p.hooks && p.hooks > 0) {
        addBounds("Sieninė nugaros lenta", "back", -W / 2, W / 2, 0, H, -D / 2, -D / 2 + t, { grain: "x", ex: 0, ey: 0, ez: -0.6 });
        addBounds("Viršutinė lentynėlė", "top", -W / 2, W / 2, H - t * 2.2, H - t * 1.2, -D / 2 + t, D / 2 - t, { grain: "x", ex: 0, ey: 0.6, ez: 0.4 });
        addBounds("Priekinis apsauginis bortelis", "rail", -W / 2, W / 2, H - t * 2.2, H, D / 2 - t, D / 2, { grain: "x", ex: 0, ey: 0.5, ez: 0.9 });
        const n = p.hooks;
        for (let i = 0; i < n; i++) {
          const hx = -W / 2 + (W / (n + 1)) * (i + 1);
          addBounds("Medinis kaištis-kabliukas Ø18", "rail", hx - 9, hx + 9, H * 0.28, H * 0.28 + 18, -D / 2 + t, -D / 2 + t + 52, {
            shape: "cylinder", cylAxis: "z", grain: "z", ex: 0, ey: 0, ez: 0.95
          });
        }
        return;
      }
      if (p.hasLip) {
        addBounds("Galinė tvirtinimo juosta", "back", -W / 2, W / 2, t, H, -D / 2, -D / 2 + t, { grain: "x", ex: 0, ey: 0.3, ez: -0.6 });
        addBounds("Pagrindo lentyna", "shelf", -W / 2, W / 2, 0, t, -D / 2, D / 2 - t, { grain: "x", ex: 0, ey: -0.4, ez: 0 });
        addBounds("Priekinis bortelis", "rail", -W / 2, W / 2, 0, Math.min(H, t * 2.2), D / 2 - t, D / 2, { grain: "x", ex: 0, ey: 0.2, ez: 0.8 });
        return;
      }
      if (D <= t * 2.1 || H <= t * 2.1) {
        addBounds("Masyvo sieninė juosta", "top", -W / 2, W / 2, 0, H, -D / 2 + 6, D / 2, { grain: "x", ex: 0, ey: 0, ez: 0.6 });
        addBounds("Tvirtinimo plokštelė / įdėklas", "back", -W / 2 + 24, W / 2 - 24, Math.max(4, H * 0.2), Math.min(H - 4, H * 0.8), -D / 2, -D / 2 + 6, { grain: "x", ex: 0, ey: 0, ez: -0.8 });
        return;
      }
      // Concealed hollow torsion floating shelf + wall cleat
      const cleatD = Math.min(D - t - 4, Math.max(24, D * 0.42));
      const innerH = Math.max(12, H - 2 * t);
      addBounds("Sieninis paslėptas tašas", "rail", -W / 2 + 24, W / 2 - 24, t, t + innerH, -D / 2, -D / 2 + cleatD, {
        grain: "x", ex: 0, ey: 0, ez: -0.95
      });
      addBounds("Lentynos viršutinis lakštas", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.8, ez: 0.2 });
      addBounds("Lentynos apatinis lakštas", "shelf", -W / 2, W / 2, 0, t, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.8, ez: 0.2 });
      addBounds("Priekinė briaunos juosta", "apron", -W / 2, W / 2, t, H - t, D / 2 - t, D / 2, { grain: "x", ex: 0, ey: 0, ez: 0.9 });
    },

    wine_rack(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const t = clamp(p.boardT || 18, 12, 24);
      const cols = clamp(p.cols || 4, 2, 6);
      const rows = clamp(p.rows || 3, 1, 7);

      if (H < 60) {
        // Hot pot slatted trivet
        const n = 5;
        const sw = 24;
        const spanX = W;
        for (let i = 0; i < n; i++) {
          const pos = -W / 2 + sw / 2 + i * ((W - sw) / (n - 1));
          addBounds("Viršutinis tašelis", "top", -spanX / 2, spanX / 2, H / 2, H, pos - sw / 2, pos + sw / 2, { grain: "x", ex: 0, ey: 0.6, ez: 0 });
          if (i === 0 || i === n - 1) {
            addBounds("Apatinis skersinis", "leg", pos - sw / 2, pos + sw / 2, 0, H / 2, -D / 2, D / 2, { grain: "z", ex: 0, ey: -0.6, ez: 0 });
          }
        }
        return;
      }

      addBounds("Šoninis rėmas K", "side", -W / 2, -W / 2 + t, 0, H - t, -D / 2, D / 2, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
      addBounds("Šoninis rėmas D", "side", W / 2 - t, W / 2, 0, H - t, -D / 2, D / 2, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
      addBounds("Viršutinė plokštė", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.9, ez: 0 });
      addBounds("Apatinė bazė", "shelf", -W / 2 + t, W / 2 - t, 24, 24 + t, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.4, ez: 0 });

      const inW = W - 2 * t;
      const inH = H - t - (24 + t);
      const rowH = inH / rows;
      for (let r = 0; r < rows; r++) {
        const ry = 24 + t + r * rowH + 14;
        for (const sz of [-1, 1]) {
          addBounds("Butelių atraminė juosta", "rail", -inW / 2, inW / 2, ry, ry + 24, sz * (D * 0.32) - t / 2, sz * (D * 0.32) + t / 2, {
            grain: "x", ex: 0, ey: 0.1, ez: sz * 0.7
          });
        }
        for (let c = 1; c < cols; c++) {
          const cx = -inW / 2 + (inW / cols) * c;
          addBounds("Butelių skyriklis", "slat", cx - 6, cx + 6, ry + 24, ry + 42, -D * 0.38, D * 0.38, {
            grain: "z", ex: 0, ey: 0.25, ez: 0
          });
        }
      }
    },

    roubo_workbench(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const topT = clamp(p.topT || 65, 24, 90);
      const legT = clamp(p.legT || 90, 48, 120);
      const legH = H - topT;
      // Roubo signature: front legs flush with front face of benchtop!
      const lx = W / 2 - Math.min(220, Math.round(W * 0.14)) - legT / 2;
      const fz = D / 2 - legT / 2;
      const bz = -D / 2 + legT / 2;

      for (const sx of [-1, 1]) {
        addBounds("Priekinė Roubo koja (vienoje plokštumoje)", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, fz - legT / 2, fz + legT / 2, {
          grain: "y", ex: sx * 0.55, ey: -0.25, ez: 0.5
        });
        addBounds("Galinė Roubo koja", "leg", sx * lx - legT / 2, sx * lx + legT / 2, 0, legH, bz - legT / 2, bz + legT / 2, {
          grain: "y", ex: sx * 0.55, ey: -0.25, ez: -0.5
        });
      }

      const railH = clamp(Math.round(legT * 0.85), 45, 95);
      const railT = clamp(Math.round(legT * 0.52), 28, 52);
      const railY = Math.round(legH * 0.24);
      const spanX = 2 * lx - legT;
      const spanZ = fz - bz - legT;

      for (const sz of [fz, bz]) {
        addBounds("Išilginė apatinė sija", "rail", -spanX / 2, spanX / 2, railY, railY + railH, sz - railT / 2, sz + railT / 2, {
          grain: "x", ex: 0, ey: -0.15, ez: Math.sign(sz) * 0.6
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Šoninis stovų ryšys", "rail", sx * lx - railT / 2, sx * lx + railT / 2, railY, railY + railH, bz + legT / 2, fz - legT / 2, {
          grain: "z", ex: sx * 0.6, ey: -0.15, ez: 0
        });
        addBounds("Viršutinis šoninis ryšys", "apron", sx * lx - railT / 2, sx * lx + railT / 2, legH - railH, legH, bz + legT / 2, fz - legT / 2, {
          grain: "z", ex: sx * 0.6, ey: 0.2, ez: 0
        });
      }

      // Lower tool shelf slats
      const nShelf = 4;
      const sw = (spanZ - 30) / nShelf;
      for (let i = 0; i < nShelf; i++) {
        addBounds("Apatinės įrankių lentynos lenta", "shelf", -lx, lx, railY + railH, railY + railH + 20, bz + legT / 2 + 15 + i * sw, bz + legT / 2 + 15 + (i + 1) * sw - 6, {
          grain: "x", ex: 0, ey: 0.25, ez: 0
        });
      }

      // Split-top laminated slabs + center stop strip
      const slabD = (D - 36) / 2;
      addBounds("Priekinis klijuotas stalviršio masyvas", "top", -W / 2, W / 2, legH, H, 18, D / 2, {
        grain: "x", ex: 0, ey: 0.95, ez: 0.25
      });
      addBounds("Galinis klijuotas stalviršio masyvas", "top", -W / 2, W / 2, legH, H, -D / 2, -18, {
        grain: "x", ex: 0, ey: 0.95, ez: -0.25
      });
      addBounds("Centrinė išimama atraminė juosta", "rail", -W / 2, W / 2, legH, H, -16, 16, {
        grain: "x", ex: 0, ey: 1.25, ez: 0
      });

      // Leg Vise Chop on front-left leg
      if (p.hasVise) {
        const chopW = legT * 1.15;
        const chopT = clamp(Math.round(topT * 0.65), 24, 48);
        addBounds("Kojos spaustuvo žiauna (Leg Vise)", "door", -lx - chopW / 2, -lx + chopW / 2, Math.round(legH * 0.14), H - 4, D / 2 + 2, D / 2 + 2 + chopT, {
          grain: "y", ex: -0.2, ey: 0, ez: 1.15
        });
      }
      addSubDim("front", "y", 0, legH, -W / 2, `${legH}`);
      addSubDim("front", "y", legH, H, W / 2, `${topT}`);
    },

    sawhorse(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const t = clamp(p.boardT || 34, 18, 45);
      const beamH = clamp(p.beamH || 85, 45, 110);

      if (p.isPikler) {
        // Pikler climbing triangle: 4 splayed A-frame side rails (/\) + horizontal round rungs
        const splay = Math.atan2(D / 2 - beamH * 0.45, H - 20);
        const legLen = Math.hypot(H - 20, D / 2 - beamH * 0.45);
        for (const sx of [-1, 1]) {
          const lx = sx * (W / 2 - t / 2);
          for (const sz of [-1, 1]) {
            addPart({
              name: "Trikampio šoninė sija", role: "leg",
              x: lx, y: H / 2, z: sz * (D / 4),
              sx: t, sy: legLen, sz: beamH, rx: -sz * splay,
              grain: "y", ex: sx * 0.75, ey: 0, ez: sz * 0.3, noCollide: true
            });
          }
        }
        const nRungs = 5;
        for (let i = 1; i <= nRungs; i++) {
          const frac = i / (nRungs + 0.8);
          const ry = frac * (H - 36);
          const rz = (1 - frac) * (D / 2 - beamH * 0.45);
          for (const sz of [-1, 1]) {
            addBounds("Laipynės skersinis Ø28", "rail", -W / 2 + t, W / 2 - t, ry - 14, ry + 14, sz * rz - 14, sz * rz + 14, {
              shape: "cylinder", cylAxis: "x", grain: "x", ex: 0, ey: 0.3, ez: sz * 0.45, noCollide: true
            });
          }
        }
        addBounds("Viršutinis ašinis skersinis Ø28", "top", -W / 2 + t, W / 2 - t, H - 36, H - 8, -14, 14, {
          shape: "cylinder", cylAxis: "x", grain: "x", ex: 0, ey: 0.9, ez: 0, noCollide: true
        });
        return;
      }

      // Carpenter I-beam Sawhorse / A-Frame Stand (/\)
      addBounds("Viršutinė atraminė I-sija (Plokštuma)", "top", -W / 2, W / 2, H - t, H, -beamH * 0.65, beamH * 0.65, {
        grain: "x", ex: 0, ey: 1.0, ez: 0
      });
      addBounds("Vertikali I-sijos šerdis", "apron", -W / 2, W / 2, H - t - beamH, H - t, -t / 2, t / 2, {
        grain: "x", ex: 0, ey: 0.55, ez: 0
      });

      const splay = Math.atan2(D / 2 - t, H - t);
      const legLen = Math.hypot(H - t, D / 2 - t);
      const lx = W / 2 - Math.min(110, W * 0.16);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart({
            name: "Pasvirusi ožio koja", role: "leg",
            x: sx * lx, y: (H - t) / 2, z: sz * (D / 4),
            sx: beamH * 0.85, sy: legLen * 0.98, sz: t, rx: -sz * splay,
            grain: "y", ex: sx * 0.55, ey: -0.25, ez: sz * 0.55, noCollide: true
          });
        }
        const braceY = Math.round(H * 0.34);
        const braceZ = (1 - braceY / H) * (D / 2 - t) + t * 0.5;
        addBounds("Šoninė sąvara", "rail", sx * lx - beamH * 0.4, sx * lx + beamH * 0.4, braceY, braceY + 50, -braceZ, braceZ, {
          grain: "z", ex: sx * 0.75, ey: -0.1, ez: 0, noCollide: true
        });
      }
    },

    crosscut_sled(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const baseT = clamp(p.baseT || 18, 12, 26);
      const runnerH = H >= 70 ? 10 : 6;
      const runnerW = 19;
      const fenceH = Math.max(18, H - baseT - runnerH);
      const fenceT = clamp(baseT * 1.5, 22, 38);
      const blockD = H >= 85 ? 36 : 0;
      const bodyD = D - blockD;

      for (const sx of [-1, 1]) {
        addBounds("Pjūklo griovelio kreipiančioji", "rail", sx * (W * 0.26) - runnerW / 2, sx * (W * 0.26) + runnerW / 2, 0, runnerH, -D / 2, D / 2 - blockD, {
          grain: "z", ex: 0, ey: -0.9, ez: 0
        });
      }
      addBounds("Rogių pagrindo plokštė", "shelf", -W / 2, W / 2, runnerH, runnerH + baseT, -D / 2, D / 2 - blockD, {
        grain: "x", ex: 0, ey: 0, ez: 0
      });
      addBounds("Pagrindinė atraminė liniuotė (90°)", "apron", -W / 2, W / 2, runnerH + baseT, H, D / 2 - blockD - fenceT, D / 2 - blockD, {
        grain: "x", ex: 0, ey: 0.7, ez: 0.65
      });
      if (bodyD > 260 && H >= 75) {
        addBounds("Galinė standumo siena", "apron", -W / 2, W / 2, runnerH + baseT, runnerH + baseT + fenceH * 0.8, -D / 2, -D / 2 + baseT, {
          grain: "x", ex: 0, ey: 0.5, ez: -0.65
        });
      }
      if (blockD > 0) {
        addBounds("Ašmenų apsauginis kaladėlės blokas", "door", -32, 32, runnerH + baseT, H - 6, D / 2 - blockD, D / 2, {
          grain: "y", ex: 0, ey: 0.4, ez: 1.1
        });
      }
    },

    workshop_organizer(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const t = clamp(p.boardT || 18, 12, 28);
      const bays = clamp(p.bays || 4, 1, 8);
      const shelfY = Math.min(60, Math.round(H * 0.22));
      const inW = W - 2 * t;

      addBounds("Nugarinė tvirtinimo plokštė", "back", -W / 2, W / 2, 0, H, -D / 2, -D / 2 + t, { grain: "x", ex: 0, ey: 0, ez: -0.8 });
      addBounds("Viršutinė lentyna", "top", -W / 2, W / 2, H - t, H, -D / 2 + t, D / 2, { grain: "x", ex: 0, ey: 0.85, ez: 0.2 });
      addBounds("Šoninė sienelė K", "side", -W / 2, -W / 2 + t, 0, H - t, -D / 2 + t, D / 2 - 4, { grain: "y", ex: -0.7, ey: 0, ez: 0.2 });
      addBounds("Šoninė sienelė D", "side", W / 2 - t, W / 2, 0, H - t, -D / 2 + t, D / 2 - 4, { grain: "y", ex: 0.7, ey: 0, ez: 0.2 });
      addBounds("Apatinė lizdų lentyna", "shelf", -inW / 2, inW / 2, shelfY, shelfY + t, -D / 2 + t, D / 2, {
        grain: "x", ex: 0, ey: -0.35, ez: 0.35
      });

      for (let i = 1; i < bays; i++) {
        const x0 = -inW / 2 + i * (inW / bays) - t / 2;
        addBounds("Skyriaus pertvara", "side", x0, x0 + t, shelfY + t, H - t, -D / 2 + t, D / 2 - 8, {
          grain: "y", ex: 0, ey: 0, ez: 0.5
        });
      }
    },

    lumber_cart(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const t = clamp(p.boardT || 18, 14, 28);
      const wheelH = Math.min(75, Math.round(H * 0.09));

      // Base deck + 2 caster skids
      for (const sz of [-1, 1]) {
        addBounds("Važiuoklės pavaža", "leg", -W / 2 + 20, W / 2 - 20, 0, wheelH, sz * (D * 0.36) - 22, sz * (D * 0.36) + 22, {
          grain: "x", ex: 0, ey: -0.7, ez: sz * 0.3
        });
      }
      addBounds("Pagrindo platforma", "shelf", -W / 2, W / 2, wheelH, wheelH + t, -D / 2, D / 2, {
        grain: "x", ex: 0, ey: -0.25, ez: 0
      });

      // Front & Back lip curbs
      for (const sz of [-1, 1]) {
        addBounds("Apsauginis bortelis", "rail", -W / 2, W / 2, wheelH + t, wheelH + t + Math.min(65, H * 0.14), sz > 0 ? D / 2 - t : -D / 2, sz > 0 ? D / 2 : -D / 2 + t, {
          grain: "x", ex: 0, ey: 0.1, ez: sz * 0.8
        });
      }

      // A-Frame angled uprights at both ends (/\) meeting the top ridge bar
      const aH = H - wheelH - t - 18;
      const splay = Math.atan2(D * 0.36, aH);
      const legLen = Math.hypot(aH, D * 0.36);
      for (const sx of [-1, 1]) {
        const lx = sx * (W / 2 - t * 1.5);
        for (const sz of [-1, 1]) {
          addPart({
            name: "Pasvirusi A-rėmo statramsčio sija", role: "side",
            x: lx, y: wheelH + t + aH / 2, z: sz * (D * 0.18),
            sx: t, sy: legLen, sz: Math.min(65, D * 0.16), rx: -sz * splay,
            grain: "y", ex: sx * 0.7, ey: 0.15, ez: sz * 0.25, noCollide: true
          });
        }
      }
      addBounds("Viršutinė skersinė rankena / sija", "top", -W / 2, W / 2, H - 36, H, -18, 18, {
        grain: "x", ex: 0, ey: 0.95, ez: 0, noCollide: true
      });
    },

    cutting_board(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const n = clamp(p.strips || 7, 2, 12);

      if (p.slatted) {
        // Duckboard outdoor shower mat: 3 bottom battens + top slats with gaps
        const battenH = Math.round(H * 0.48);
        for (const sx of [-1, 0, 1]) {
          addBounds("Apatinis drenažo tašas", "leg", sx * (W * 0.38) - 22, sx * (W * 0.38) + 22, 0, battenH, -D / 2, D / 2, {
            grain: "z", ex: sx * 0.3, ey: -0.6, ez: 0
          });
        }
        const gap = 12;
        const sw = (D - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
          const z0 = -D / 2 + i * (sw + gap);
          addBounds("Viršutinė grotelės lentelė", "top", -W / 2, W / 2, battenH, H, z0, z0 + sw, {
            grain: "x", ex: 0, ey: 0.7, ez: 0
          });
        }
        return;
      }

      if (p.candles) {
        const holes = [];
        for (let c = 0; c < p.candles; c++) {
          holes.push({ face: "top", r: 20, ox: (c - (p.candles - 1) / 2) * (W / (p.candles + 0.3)), oz: 0 });
        }
        addBounds("Masyvo žvakidės korpusas", "top", -W / 2, W / 2, 0, H, -D / 2, D / 2, {
          grain: "x", ex: 0, ey: 0, ez: 0, holes
        });
        return;
      }

      const cleatH = H >= 38 ? 10 : 0;
      if (cleatH > 0) {
        for (const sx of [-1, 1]) {
          addBounds("Apatinė atraminė kojelė-juostelė", "leg", sx * (W * 0.36) - 16, sx * (W * 0.36) + 16, 0, cleatH, -D * 0.42, D * 0.42, {
            grain: "z", ex: sx * 0.25, ey: -0.85, ez: 0
          });
        }
      }

      const sw = D / n;
      for (let i = 0; i < n; i++) {
        const z0 = -D / 2 + i * sw;
        addBounds("Klijuojamas kietmedžio tašelis", "top", -W / 2, W / 2, cleatH, H, z0, z0 + sw, {
          grain: H >= 38 ? "y" : "x",
          ex: 0,
          ey: (i % 2 === 0 ? 0.18 : -0.18),
          ez: (i - (n - 1) / 2) * 0.22,
        });
      }
    },

    bread_box(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const t = clamp(p.boardT || 15, 12, 20);
      const inW = W - 2 * t;
      const topD = Math.round(D * 0.68);

      addBounds("Duoninės dugnas", "shelf", -W / 2, W / 2, 0, t, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.7, ez: 0 });
      addBounds("Galinė vėdinama sienelė", "back", -inW / 2, inW / 2, t, H - t, -D / 2, -D / 2 + t, { grain: "x", ex: 0, ey: 0, ez: -0.8 });
      addBounds("Viršutinis stogelis", "top", -W / 2, W / 2, H - t, H, -D / 2, -D / 2 + topD, { grain: "x", ex: 0, ey: 0.85, ez: -0.1 });
      for (const sx of [-1, 1]) {
        addBounds("Šoninė sienelė", "side", sx > 0 ? W / 2 - t : -W / 2, sx > 0 ? W / 2 : -W / 2 + t, t, H - t, -D / 2, D / 2 - t, {
          grain: "z", ex: sx * 0.8, ey: 0, ez: 0
        });
      }
      // Angled front hinged door + flush angled wooden handle bar
      const dz = D - topD;
      const dy = H - 2 * t;
      const doorLen = Math.hypot(dy, dz);
      const tilt = Math.atan2(dz, dy);
      const doorZ = -D / 2 + topD + dz / 2 - t * 0.35;
      addPart({
        name: "Atverčiamos duoninės durelės", role: "door",
        x: 0, y: H / 2, z: doorZ,
        sx: inW - 2, sy: doorLen * 0.96, sz: t, rx: -tilt,
        grain: "x", ex: 0, ey: 0.35, ez: 1.05, noCollide: true
      });
      addPart({
        name: "Medinė rankenėlė", role: "rail",
        x: 0, y: H * 0.56, z: doorZ + t * 0.85,
        sx: 110, sy: 16, sz: 18, rx: -tilt,
        grain: "x", ex: 0, ey: 0.4, ez: 1.25, noCollide: true
      });
    },

    serving_tray(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const t = clamp(p.boardT || 14, 10, 20);
      const wallH = p.isTote ? Math.round(H * 0.48) : (p.hasLid ? H - t : H);
      const inW = W - 2 * t;
      const inD = D - 2 * t;

      addBounds("Dugninis skydelis", "shelf", -inW / 2, inW / 2, 0, t, -inD / 2, inD / 2, { grain: "x", ex: 0, ey: -0.7, ez: 0 });
      for (const sz of [-1, 1]) {
        addBounds("Išilginė dėžutės / padėklo sienelė", "side", -W / 2, W / 2, 0, wallH, sz > 0 ? D / 2 - t : -D / 2, sz > 0 ? D / 2 : -D / 2 + t, {
          grain: "x", ex: 0, ey: 0, ez: sz * 0.85
        });
      }
      for (const sx of [-1, 1]) {
        const endH = p.isTote ? H : wallH;
        addBounds(p.isTote ? " Aukšta galinė atrama" : "Šoninė sienelė su rankena", "side", sx > 0 ? W / 2 - t : -W / 2, sx > 0 ? W / 2 : -W / 2 + t, 0, endH, -inD / 2, inD / 2, {
          grain: "z", ex: sx * 0.85, ey: 0, ez: 0
        });
      }
      if (p.isTote) {
        addBounds("Apvali nešimo rankena Ø26", "top", -inW / 2, inW / 2, H - 36, H - 10, -13, 13, {
          shape: "cylinder", cylAxis: "x", grain: "x", ex: 0, ey: 0.95, ez: 0
        });
      } else if (p.hasLid) {
        addBounds("Dėžutės viršutinis dangtelis", "top", -W / 2, W / 2, wallH, H, -D / 2, D / 2, {
          grain: "x", ex: 0, ey: 1.05, ez: 0
        });
      }
    },

    knife_stand(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const baseT = clamp(p.baseT || 24, 18, 34);
      const boardT = clamp(p.boardT || 20, 14, 28);

      addBounds("Sunkus bazinis padas", "shelf", -W / 2, W / 2, 0, baseT, -D / 2, D / 2, {
        grain: "x", ex: 0, ey: -0.7, ez: 0
      });
      addPart({
        name: "Pasviręs darbinis skydas (12°)", role: "top",
        x: 0, y: baseT + (H - baseT) / 2, z: 0,
        sx: W * 0.92, sy: H - baseT, sz: boardT, rx: -0.2,
        grain: "x", ex: 0, ey: 0.75, ez: 0.15
      });
      addBounds("Priekinis atraminis bortelis", "rail", -W * 0.42, W * 0.42, baseT, baseT + 18, D / 2 - 26, D / 2 - 8, {
        grain: "x", ex: 0, ey: 0.3, ez: 0.7
      });
    },

    pergola(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const postT = clamp(p.postT || 100, 80, 140);
      const beamH = clamp(p.beamH || 140, 100, 190);
      const beamT = 45;
      const rafterH = clamp(Math.round(beamH * 0.82), 95, 150);
      const over = Math.min(260, Math.round(W * 0.1));
      const px = W / 2 - over - postT / 2;
      const pz = D / 2 - over - postT / 2;
      const beamY = H - rafterH - beamH + 25;

      // 4 Timber corner posts + 8 diagonal wind knee braces
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Pergolės atraminis stulpas", "leg", sx * px - postT / 2, sx * px + postT / 2, 0, H - rafterH, sz * pz - postT / 2, sz * pz + postT / 2, {
            grain: "y", ex: sx * 0.5, ey: -0.25, ez: sz * 0.5
          });
          // Knee brace along X (connects post at ±px up to carrier beam at beamY)
          addPart({
            name: "Kampinis vėjo spyris", role: "rail",
            x: sx * (px - 155), y: beamY - 110, z: sz * pz,
            sx: 350, sy: 65, sz: beamT, rz: -sx * 0.78,
            grain: "x", ex: sx * 0.3, ey: -0.1, ez: sz * 0.4, noCollide: true
          });
        }
        // Double carrier beams running Front-to-Back (or Left-to-Right)
        for (const side of [-1, 1]) {
          const zPos = sx * pz + side * (postT / 2 + beamT / 2);
          addBounds("Nešančioji dviguba sija", "apron", -W / 2, W / 2, beamY, beamY + beamH, zPos - beamT / 2, zPos + beamT / 2, {
            grain: "x", ex: 0, ey: 0.45, ez: sx * 0.65
          });
        }
      }

      const nRafters = clamp(p.rafters || 7, 4, 12);
      for (let i = 0; i < nRafters; i++) {
        const rx = -(W - 180) / 2 + i * ((W - 180) / (nRafters - 1));
        addBounds("Viršutinė gegnė", "top", rx - beamT / 2, rx + beamT / 2, H - rafterH, H, -D / 2, D / 2, {
          grain: "z", ex: 0, ey: 1.0, ez: 0, noCollide: true
        });
      }
      addSubDim("front", "y", 0, beamY, -W / 2, `${beamY}`);
      addSubDim("front", "x", -px - postT / 2, px + postT / 2, 0, `${roundInt(2 * px + postT)}`);
    },

    picnic_table(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 36, 24, 45);
      const tableD = Math.round(D * 0.48);
      const seatH = Math.round(H * 0.58);
      const seatW = Math.round(D * 0.18);
      const ax = W / 2 - Math.round(W * 0.17);

      for (const sx of [-1, 1]) {
        // Splayed A-frame legs (/\) wide at ground, narrow at tabletop!
        const splay = 0.36;
        const legLen = Math.hypot(H - t, tableD * 0.48);
        for (const sz of [-1, 1]) {
          addPart({
            name: "A-rėmo atraminė koja", role: "leg",
            x: sx * ax, y: (H - t) / 2, z: sz * (tableD * 0.28),
            sx: t, sy: legLen, sz: 95, rx: -sz * splay,
            grain: "y", ex: sx * 0.65, ey: -0.2, ez: sz * 0.25, noCollide: true
          });
        }
        // Horizontal seat-support crossbeam
        addBounds("Suolų laikymo skersinė sija", "apron", sx * ax + t / 2, sx * ax + t * 1.5, seatH - t - 85, seatH - t, -D / 2 + 20, D / 2 - 20, {
          grain: "z", ex: sx * 0.7, ey: 0, ez: 0, noCollide: true
        });
        addBounds("Stalviršio atraminė sija", "apron", sx * ax - t * 1.5, sx * ax - t / 2, H - t - 85, H - t, -tableD / 2 + 15, tableD / 2 - 15, {
          grain: "z", ex: sx * 0.5, ey: 0.3, ez: 0, noCollide: true
        });
      }

      // Tabletop planks
      const nTop = p.planks || 5;
      const gap = 8;
      const pw = (tableD - gap * (nTop - 1)) / nTop;
      for (let i = 0; i < nTop; i++) {
        const z0 = -tableD / 2 + i * (pw + gap);
        addBounds("Stalviršio lenta", "top", -W / 2, W / 2, H - t, H, z0, z0 + pw, {
          grain: "x", ex: 0, ey: 1.0, ez: 0
        });
      }

      // Flanking benches (2 planks per side)
      for (const sz of [-1, 1]) {
        const bzCenter = sz * (D / 2 - seatW / 2);
        for (let b = 0; b < 2; b++) {
          const bw = (seatW - 8) / 2;
          const z0 = bzCenter - seatW / 2 + b * (bw + 8);
          addBounds("Suolo sėdimoji lenta", "shelf", -W / 2, W / 2, seatH - t, seatH, z0, z0 + bw, {
            grain: "x", ex: 0, ey: 0.5, ez: sz * 0.65
          });
        }
      }
      addSubDim("side", "y", 0, seatH, D / 2, `${seatH}`);
      addSubDim("side", "z", -tableD / 2, tableD / 2, H, `${tableD}`);
    },

    raised_bed(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 24, 14, 34);
      const postT = clamp(p.postT || 55, 24, 80);
      const legH = p.legH || 0;
      const capH = p.capTrim ? t : 0;
      const wallTop = H - capH;
      const wallBot = legH;

      // 4 Corner posts
      const px = W / 2 - (p.capTrim ? 22 : 0) - postT / 2;
      const pz = D / 2 - (p.capTrim ? 22 : 0) - postT / 2;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Kampinis statramstis", "leg", sx * px - postT / 2, sx * px + postT / 2, 0, wallTop, sz * pz - postT / 2, sz * pz + postT / 2, {
            grain: "y", ex: sx * 0.55, ey: -0.2, ez: sz * 0.55
          });
        }
      }

      const boxH = wallTop - wallBot;
      const tiers = clamp(Math.round(boxH / 115), 1, 6);
      const gap = p.slatted ? 18 : 2;
      const boardH = (boxH - gap * (tiers - 1)) / tiers;
      const spanX = 2 * px + postT;
      const spanZ = 2 * pz - postT;

      for (let i = 0; i < tiers; i++) {
        const y0 = wallBot + i * (boardH + gap);
        for (const sz of [-1, 1]) {
          const zOut = sz * (pz + postT / 2 + t);
          addBounds("Išilginė šoninė lenta", "side", -spanX / 2, spanX / 2, y0, y0 + boardH, Math.min(zOut, zOut - sz * t), Math.max(zOut, zOut - sz * t), {
            grain: "x", ex: 0, ey: 0, ez: sz * 0.8
          });
        }
        for (const sx of [-1, 1]) {
          const xOut = sx * (px + postT / 2 + t);
          addBounds("Galinė sienelės lenta", "side", Math.min(xOut, xOut - sx * t), Math.max(xOut, xOut - sx * t), y0, y0 + boardH, -spanZ / 2 - postT, spanZ / 2 + postT, {
            grain: "z", ex: sx * 0.8, ey: 0, ez: 0
          });
        }
      }

      if (p.hasFloor) {
        // 2 inner side cleats connecting front & back posts so every drainage floor plank is solidly supported!
        for (const sx of [-1, 1]) {
          addBounds("Dugno atraminis tašas", "rail", sx * (px - postT / 2) - 18, sx * (px - postT / 2) + 18, wallBot - 24, wallBot, -pz - postT / 2, pz + postT / 2, {
            grain: "z", ex: sx * 0.45, ey: -0.45, ez: 0, noCollide: true
          });
        }
        const nFloor = clamp(Math.round(spanZ / 110), 3, 8);
        const fw = (spanZ - 10 * (nFloor - 1)) / nFloor;
        for (let f = 0; f < nFloor; f++) {
          const z0 = -spanZ / 2 + f * (fw + 10);
          addBounds("Dugno drenažo lenta", "shelf", -spanX / 2 + postT / 2, spanX / 2 - postT / 2, wallBot, wallBot + t, z0, z0 + fw, {
            grain: "x", ex: 0, ey: -0.35, ez: 0, noCollide: true
          });
        }
      }

      if (p.capTrim) {
        const trimW = Math.max(postT + t + 16, 68);
        for (const sz of [-1, 1]) {
          addBounds("Viršutinė apdailos lenta Ilg.", "top", -W / 2, W / 2, wallTop, H, sz > 0 ? D / 2 - trimW : -D / 2, sz > 0 ? D / 2 : -D / 2 + trimW, {
            grain: "x", ex: 0, ey: 0.9, ez: sz * 0.25
          });
        }
        for (const sx of [-1, 1]) {
          addBounds("Viršutinė apdailos lenta Trump.", "top", sx > 0 ? W / 2 - trimW : -W / 2, sx > 0 ? W / 2 : -W / 2 + trimW, wallTop, H, -D / 2 + trimW, D / 2 - trimW, {
            grain: "z", ex: sx * 0.25, ey: 0.9, ez: 0
          });
        }
      }
      if (legH > 0) addSubDim("front", "y", 0, legH, -W / 2, `${legH}`);
    },

    gable_shed(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 12, 28);
      const postT = clamp(p.postT || 55, 24, 85);

      if (p.isHouseBed) {
        // Montessori House Floor Bed frame
        const eaveH = Math.round(H * 0.66);
        const railH = 130;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addBounds("Namelio kampinis stulpelis", "leg", sx * (W / 2 - postT / 2) - postT / 2, sx * (W / 2 - postT / 2) + postT / 2, 0, eaveH, sz * (D / 2 - postT / 2) - postT / 2, sz * (D / 2 - postT / 2) + postT / 2, {
              grain: "y", ex: sx * 0.5, ey: -0.2, ez: sz * 0.5
            });
          }
          // Gable rafters (/\) rising from eaves (±D/2) up to central ridge beam!
          const rLen = Math.hypot(D / 2, H - eaveH);
          const rAng = Math.atan2(H - eaveH, D / 2);
          for (const sz of [-1, 1]) {
            addPart({
              name: "Stogelio gegnė", role: "roof",
              x: sx * (W / 2 - postT / 2), y: eaveH + (H - eaveH) / 2, z: sz * (D / 4),
              sx: postT, sy: postT, sz: rLen, rx: sz * rAng,
              grain: "z", ex: sx * 0.4, ey: 0.85, ez: sz * 0.2, noCollide: true
            });
          }
        }
        addBounds("Kraigo sija", "top", -W / 2 + postT, W / 2 - postT, H - postT, H, -postT / 2, postT / 2, { grain: "x", ex: 0, ey: 1.0, ez: 0 });
        for (const sz of [-1, 1]) {
          addBounds("Čiužinio rėmo šoninė lenta", "apron", -W / 2 + postT, W / 2 - postT, 35, 35 + railH, sz * (D / 2 - postT / 2) - t / 2, sz * (D / 2 - postT / 2) + t / 2, {
            grain: "x", ex: 0, ey: -0.2, ez: sz * 0.65
          });
          addBounds("Karnizo sija", "rail", -W / 2 + postT, W / 2 - postT, eaveH - postT, eaveH, sz * (D / 2 - postT / 2) - postT / 2, sz * (D / 2 - postT / 2) + postT / 2, {
            grain: "x", ex: 0, ey: 0.5, ez: sz * 0.5
          });
        }
        const nSlats = 11;
        for (let i = 0; i < nSlats; i++) {
          const sx = -W / 2 + postT + 40 + i * ((W - 2 * postT - 80) / (nSlats - 1));
          addBounds("Čiužinio grotelė", "shelf", sx - 32, sx + 32, 35, 35 + t, -D / 2 + postT / 2, D / 2 - postT / 2, { grain: "z", ex: 0, ey: 0.2, ez: 0, noCollide: true });
        }
        addSubDim("side", "y", 0, eaveH, D / 2, `${eaveH}`);
        return;
      }

      if (p.isDollhouse) {
        const eaveH = Math.round(H * 0.72);
        const rise = H - eaveH;
        const rAng = Math.atan2(rise, W / 2);
        addBounds("Šoninė sienelė K", "side", -W / 2, -W / 2 + t, t, eaveH, -D / 2, D / 2, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
        addBounds("Šoninė sienelė D", "side", W / 2 - t, W / 2, t, eaveH, -D / 2, D / 2, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
        addBounds("Pagrindo plokštė", "shelf", -W / 2, W / 2, 0, t, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.6, ez: 0 });
        addBounds("2 aukšto perdanga", "shelf", -W / 2 + t, W / 2 - t, Math.round(eaveH * 0.48), Math.round(eaveH * 0.48) + t, -D / 2 + t, D / 2, { grain: "x", ex: 0, ey: 0.1, ez: 0.4 });
        addBounds("Mansardos perdanga", "shelf", -W / 2 + t, W / 2 - t, eaveH - t, eaveH, -D / 2 + t, D / 2, { grain: "x", ex: 0, ey: 0.3, ez: 0.4 });
        addBounds("Galinė frontoninė sienelė", "back", -W / 2 + t, W / 2 - t, t, H - t * 0.6, -D / 2, -D / 2 + t, {
          shape: "gable_wall", eaveFrac: +((eaveH - t) / (H - t * 1.6)).toFixed(3), bevelDeg: Math.round((rAng * 180) / Math.PI),
          grain: "y", ex: 0, ey: 0, ez: -0.85
        });
        const rLen = Math.hypot(W / 2 + 20, rise);
        for (const sx of [-1, 1]) {
          addPart({
            name: "Dvišlaičio stogelio plokštuma", role: "roof",
            x: sx * (W / 4), y: eaveH + rise / 2, z: 0,
            sx: rLen, sy: t, sz: D + 16, rz: -sx * rAng,
            grain: "z", ex: sx * 0.35, ey: 0.95, ez: 0, noCollide: true
          });
        }
        return;
      }

      // Shed / Doghouse / Woodshed
      const skidH = Math.min(55, Math.round(H * 0.08));
      const eaveH = p.monoPitch ? Math.round(H * 0.84) : Math.round(H * 0.72);
      const inW = W - 80;
      const inD = D - 80;

      // Floor skids + deck
      for (const sz of [-1, 1]) {
        addBounds("Pagrindo pavaža", "leg", -inW / 2, inW / 2, 0, skidH, sz * (inD * 0.38) - postT / 2, sz * (inD * 0.38) + postT / 2, {
          grain: "x", ex: 0, ey: -0.6, ez: sz * 0.3
        });
      }
      addBounds("Grindų paklotas", "shelf", -inW / 2, inW / 2, skidH, skidH + t, -inD / 2, inD / 2, {
        grain: "x", ex: 0, ey: -0.25, ez: 0
      });

      // 4 Corner posts
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const postTop = p.monoPitch && sz < 0 ? H - t * 1.8 : eaveH;
          addBounds("Kampinis karkaso stulpas", "leg", sx * (inW / 2 - postT / 2) - postT / 2, sx * (inW / 2 - postT / 2) + postT / 2, skidH + t, postTop, sz * (inD / 2 - postT / 2) - postT / 2, sz * (inD / 2 - postT / 2) + postT / 2, {
            grain: "y", ex: sx * 0.5, ey: 0, ez: sz * 0.5
          });
        }
      }

      // Side & back walls (slatted for firewood shed, solid for doghouse)
      const nWall = p.slatted ? 5 : 4;
      const wallGap = p.slatted ? 22 : 1;
      const wallSpanY = eaveH - (skidH + t);
      const boardH = (wallSpanY - wallGap * (nWall - 1)) / nWall;
      for (let i = 0; i < nWall; i++) {
        const y0 = skidH + t + i * (boardH + wallGap);
        for (const sx of [-1, 1]) {
          addBounds("Šoninės sienos dailylentė", "side", sx > 0 ? inW / 2 : -inW / 2 - t, sx > 0 ? inW / 2 + t : -inW / 2, y0, y0 + boardH, -inD / 2, inD / 2, {
            grain: "z", ex: sx * 0.85, ey: 0, ez: 0
          });
        }
        addBounds("Galinės sienos dailylentė", "back", -inW / 2, inW / 2, y0, y0 + boardH, -inD / 2 - t, -inD / 2, {
          grain: "x", ex: 0, ey: 0, ez: -0.85
        });
        if (p.doorOpen) {
          addBounds("Priekinio fasado lentelė", "side", inW * 0.08, inW / 2, y0, y0 + boardH, inD / 2, inD / 2 + t, {
            grain: "x", ex: 0.2, ey: 0, ez: 0.85
          });
        }
      }

      // Roof (mono-pitch or gable) + upper fascia/gable closure
      if (p.monoPitch) {
        const rRise = H - t * 1.4 - eaveH;
        const rLen = Math.hypot(D, rRise);
        const rAng = Math.atan2(rRise, D);
        if (rRise > 16) {
          addBounds("Galinė pastogės juosta", "back", -inW / 2, inW / 2, eaveH, H - t * 1.6, -inD / 2 - t, -inD / 2, {
            grain: "x", ex: 0, ey: 0.4, ez: -0.85
          });
        }
        addPart({
          name: "Vienšlaičio stogo skydas", role: "roof",
          x: 0, y: eaveH + rRise / 2 + t * 0.4, z: 0,
          sx: W, sy: t * 1.3, sz: rLen, rx: rAng,
          grain: "x", ex: 0, ey: 1.0, ez: 0, noCollide: true
        });
      } else {
        const rRise = H - t - eaveH;
        const rLen = Math.hypot(W / 2, rRise);
        const rAng = Math.atan2(rRise, W / 2);
        const peakY = eaveH + rRise * (inW / W);
        addBounds("Galinis frontonas", "back", -inW / 2, inW / 2, eaveH - 4, peakY, -inD / 2 - t, -inD / 2, {
          shape: "gable_wall", eaveFrac: 0.22, bevelDeg: Math.round((rAng * 180) / Math.PI),
          grain: "x", ex: 0, ey: 0.5, ez: -0.85, noCollide: true
        });
        if (p.doorOpen) {
          addBounds("Priekinis frontonas", "side", -inW / 2, inW / 2, eaveH - 4, peakY, inD / 2, inD / 2 + t, {
            shape: "gable_wall", eaveFrac: 0.22, bevelDeg: Math.round((rAng * 180) / Math.PI),
            grain: "x", ex: 0, ey: 0.5, ez: 0.85, noCollide: true
          });
        }
        for (const sx of [-1, 1]) {
          addPart({
            name: "Dvišlaičio stogo šlaitas", role: "roof",
            x: sx * (W / 4), y: eaveH + rRise / 2 + t * 0.2, z: 0,
            sx: rLen, sy: t * 1.2, sz: D, rz: -sx * rAng,
            grain: "z", ex: sx * 0.35, ey: 1.0, ez: 0, noCollide: true
          });
        }
      }
      addSubDim("front", "y", 0, eaveH, -W / 2, `${eaveH}`);
    },

    bird_house(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 14, 26);
      const boxW = W - 26;
      const perchOut = p.hasPerch ? 36 : 0;
      const boxD = D - 28 - perchOut;
      const zShift = -perchOut / 2;
      const botY = p.isClock ? 0 : 18;
      const eaveY = Math.round(H * (p.gableRoof ? 0.74 : 0.78));
      const backTop = p.isClock ? eaveY : H;
      const holeR = Math.min((boxW - 2 * t - 12) / 2, (p.holeDia || 0) / 2);
      const gableRise = p.gableRoof ? (H - t - eaveY) : 0;
      const shoulderY = p.gableRoof ? Math.round(eaveY + gableRise * (1 - boxW / W)) : eaveY;
      const peakWallY = p.gableRoof ? (eaveY + gableRise) : eaveY;

      // Full-height rear tree-mounting batten / back wall
      addBounds(p.isClock ? "Galinis dangtelis" : "Galinė tvirtinimo lenta", "back", -boxW / 2, boxW / 2, 0, p.gableRoof ? peakWallY : backTop, zShift - boxD / 2, zShift - boxD / 2 + t, {
        shape: p.gableRoof ? "gable_wall" : "box",
        eaveFrac: p.gableRoof ? +(shoulderY / peakWallY).toFixed(3) : 0,
        bevelDeg: p.gableRoof ? Math.round((Math.atan2(gableRise, W / 2) * 180) / Math.PI) : 0,
        grain: "y", ex: 0, ey: 0, ez: -0.95
      });

      // Recessed drainage floor (inset 10mm above wall bottom so rainwater drips off!)
      const floorY = botY + 8;
      addBounds("Įleistas drenažinis dugnas", "shelf", -boxW / 2 + t, boxW / 2 - t, floorY, floorY + t, zShift - boxD / 2 + t, zShift + boxD / 2 - t, {
        grain: "x", ex: 0, ey: -0.75, ez: 0
      });

      // Side walls (one side pivots open on upper nail/screws for autumn cleaning)
      for (const sx of [-1, 1]) {
        addBounds(sx > 0 ? "Atidaroma šoninė valymo sienelė" : "Šoninė sienelė", "side", sx > 0 ? boxW / 2 - t : -boxW / 2, sx > 0 ? boxW / 2 : -boxW / 2 + t, botY, shoulderY, zShift - boxD / 2 + t, zShift + boxD / 2 - t, {
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
      }

      // Front face with predator-safe entrance height (pointed 5-sided gable when p.gableRoof!)
      const frontTopY = p.gableRoof ? peakWallY : eaveY;
      const frontMidY = (botY + frontTopY) / 2;
      const holeWorldY = p.isClock ? botY + (eaveY - botY) * 0.54 : Math.min(shoulderY - holeR - 18, botY + (eaveY - botY) * 0.70);
      const holes = holeR > 4 ? [{ face: "front", r: holeR, ox: 0, oy: holeWorldY - frontMidY }] : [];
      addBounds(p.isClock ? "Laikrodžio ciferblato fasadas" : "Priekinė landos lenta", "door", -boxW / 2, boxW / 2, botY, frontTopY, zShift + boxD / 2 - t, zShift + boxD / 2, {
        shape: p.gableRoof ? "gable_wall" : "box",
        eaveFrac: p.gableRoof ? +((shoulderY - botY) / (frontTopY - botY)).toFixed(3) : 0,
        bevelDeg: p.gableRoof ? Math.round((Math.atan2(gableRise, W / 2) * 180) / Math.PI) : 0,
        grain: "y", ex: 0, ey: 0, ez: 0.95, holes
      });

      // Optional hardwood predator guard plate around entrance hole
      if (p.guardPlate && holeR > 4) {
        const gpSize = Math.min(boxW - 12, holeR * 2 + 28);
        addBounds("Ąžuolinė landos apsauga nuo genio", "apron", -gpSize / 2, gpSize / 2, holeWorldY - gpSize / 2, holeWorldY + gpSize / 2, zShift + boxD / 2, zShift + boxD / 2 + 8, {
          material: "oak", grain: "x", ex: 0, ey: 0, ez: 1.25,
          holes: [{ face: "front", r: holeR, ox: 0, oy: 0 }]
        });
      }

      // Optional cylindrical perch stick below entrance hole
      if (p.hasPerch && holeR > 4) {
        const perchY = Math.max(floorY + t + 18, holeWorldY - holeR - 20);
        const perchLen = perchOut + t + 10;
        addPart({
          name: "Apvali tupykla Ø12 mm", role: "rail", shape: "cylinder", cylAxis: "z",
          x: 0, y: perchY, z: zShift + boxD / 2 - t / 2 + perchLen / 2,
          sx: 12, sy: 12, sz: perchLen,
          grain: "z", cutL: perchLen, cutW: 12, cutT: 12,
          ex: 0, ey: -0.1, ez: 1.35, noCollide: true
        });
      }

      // Roof: Clock flat crown, Gable roof, or Sloped overhanging mono-pitch roof
      if (p.isClock) {
        addBounds("Laikrodžio karūnėlė", "top", -W / 2, W / 2, eaveY, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.9, ez: 0 });
      } else if (p.gableRoof) {
        const rise = gableRise;
        const rLen = Math.hypot(W / 2, rise);
        const rAng = Math.atan2(rise, W / 2);
        for (const sx of [-1, 1]) {
          addPart({
            name: "Dvišlaičio stogelio šlaitas", role: "roof",
            x: sx * (W / 4), y: eaveY + rise / 2 + t * 0.45, z: zShift + 4,
            sx: rLen, sy: t, sz: D - perchOut + 14, rz: -sx * rAng,
            grain: "z", ex: sx * 0.35, ey: 1.0, ez: 0, noCollide: true
          });
        }
      } else {
        const rise = Math.max(20, H - t * 2.0 - eaveY);
        const roofD = D - perchOut + 12;
        const rLen = Math.hypot(roofD, rise);
        const rAng = Math.atan2(rise, roofD);
        addPart({
          name: "Nuožulnus stogelis su užlaida", role: "roof",
          x: 0, y: eaveY + rise / 2 + t * 0.2, z: zShift + 6,
          sx: W, sy: t, sz: rLen, rx: rAng,
          grain: "x", ex: 0, ey: 1.0, ez: 0.15, noCollide: true
        });
      }

      if (holeR > 4) {
        addSubDim("front", "y", floorY + t, roundInt(holeWorldY), W / 2, `${roundInt(holeWorldY - (floorY + t))}`);
        addSubDim("side", "y", botY, eaveY, D / 2, `${eaveY - botY}`);
      }
    },

    birdhouse_open_front(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 14, 22);
      const boxW = W - 24;
      const boxD = D - 28;
      const botY = 14;
      const eaveY = Math.round(H * 0.78);
      const frontH = Math.round((eaveY - botY) * clamp(p.frontRatio || 0.45, 0.22, 0.62));

      addBounds("Galinė tvirtinimo sienelė", "back", -boxW / 2, boxW / 2, 0, H, -boxD / 2, -boxD / 2 + t, {
        grain: "y", ex: 0, ey: 0, ez: -0.95
      });
      addBounds("Drenažinis dugnas", "shelf", -boxW / 2 + t, boxW / 2 - t, botY, botY + t, -boxD / 2 + t, boxD / 2 - t, {
        grain: "x", ex: 0, ey: -0.75, ez: 0
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninė sienelė", "side", sx > 0 ? boxW / 2 - t : -boxW / 2, sx > 0 ? boxW / 2 : -boxW / 2 + t, botY, eaveY, -boxD / 2 + t, boxD / 2 - t, {
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
      }
      // Half-height breast wall leaving panoramic upper entrance open
      addBounds("Priekinis apatinis bortelis", "door", -boxW / 2, boxW / 2, botY, botY + frontH, boxD / 2 - t, boxD / 2, {
        grain: "x", ex: 0, ey: 0, ez: 0.95
      });

      if (p.balcony) {
        addPart({
          name: "Priekinė tūpimo kartelė Ø14 mm", role: "rail", shape: "cylinder", cylAxis: "x",
          x: 0, y: botY + frontH + 4, z: boxD / 2 + 4,
          sx: boxW, sy: 14, sz: 14,
          grain: "x", cutL: boxW, cutW: 14, cutT: 14,
          ex: 0, ey: 0.1, ez: 1.2, noCollide: true
        });
      }

      const rise = Math.max(20, H - t * 1.8 - eaveY);
      const rLen = Math.hypot(D, rise);
      const rAng = Math.atan2(rise, D);
      addPart({
        name: "Platus apsauginis stogelis", role: "roof",
        x: 0, y: eaveY + rise / 2 + t * 0.25, z: 8,
        sx: W, sy: t, sz: rLen, rx: rAng,
        grain: "x", ex: 0, ey: 1.0, ez: 0.2, noCollide: true
      });
      addSubDim("front", "y", botY + frontH, eaveY, W / 2, `Anga ${eaveY - (botY + frontH)}`);
    },

    birdhouse_wedge(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 15, 22);
      const backW = W - 20;
      const eaveY = Math.round(H * 0.80);
      const wedgeH = eaveY - 28;

      // Tree-bark rear mounting batten
      addBounds("Kamieno tvirtinimo lenta", "back", -backW / 2, backW / 2, 0, H, -D / 2, -D / 2 + t, {
        grain: "y", ex: 0, ey: 0, ez: -0.95
      });

      // Side cheeks, right side has side bark-entrance hole!
      const holeR = (p.holeDia || 30) / 2;
      for (const sx of [-1, 1]) {
        const holes = sx > 0 ? [{ face: "side", r: holeR, oz: 0, oy: wedgeH * 0.22 }] : [];
        addBounds(sx > 0 ? "Šoninė sienelė su šonine landa" : "Kairioji pleišto sienelė", "side",
          sx > 0 ? backW / 2 - t : -backW / 2, sx > 0 ? backW / 2 : -backW / 2 + t,
          28, eaveY, -D / 2 + t, D / 2 - 24, {
            grain: "y", ex: sx * 0.85, ey: 0, ez: 0, holes
          });
      }

      // Angled wedge front panel: wide at top (+Z) tapering down to tree trunk (-Z) at bottom (+tilt!)
      const dz = D - 24 - t;
      const fLen = Math.hypot(wedgeH, dz * 0.65);
      const tilt = Math.atan2(dz * 0.65, wedgeH);
      addPart({
        name: "Pleištinė priekinė lenta", role: "door",
        x: 0, y: 28 + wedgeH / 2, z: -D / 2 + t + dz * 0.62,
        sx: backW - 2 * t, sy: fLen, sz: t, rx: tilt,
        grain: "y", ex: 0, ey: -0.15, ez: 1.0, noCollide: true
      });

      // Sloped overhanging roof
      const rise = Math.max(20, H - t * 1.8 - eaveY);
      const rLen = Math.hypot(D, rise);
      addPart({
        name: "Viršutinis stogelis", role: "roof",
        x: 0, y: eaveY + rise / 2 + t * 0.2, z: 6,
        sx: W, sy: t, sz: rLen, rx: Math.atan2(rise, D),
        grain: "x", ex: 0, ey: 1.0, ez: 0.15, noCollide: true
      });
      addSubDim("side", "y", 28, eaveY, D / 2, `${wedgeH}`);
    },

    birdhouse_horizontal(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 20, 16, 24);
      const boxW = W - 24;
      const boxD = D - 24;
      const eaveY = H - t * 1.8;
      const holeR = (p.holeDia || 46) / 2;

      addBounds("Ilgoji dugno lenta", "shelf", -boxW / 2, boxW / 2, 0, t, -boxD / 2, boxD / 2, {
        grain: "x", ex: 0, ey: -0.8, ez: 0
      });
      addBounds("Galinė sienelė", "back", -boxW / 2, boxW / 2, t, eaveY + 12, -boxD / 2, -boxD / 2 + t, {
        grain: "x", ex: 0, ey: 0, ez: -0.85
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninis galas", "side", sx > 0 ? boxW / 2 - t : -boxW / 2, sx > 0 ? boxW / 2 : -boxW / 2 + t, t, eaveY, -boxD / 2 + t, boxD / 2 - t, {
          grain: "z", ex: sx * 0.85, ey: 0, ez: 0
        });
      }
      // Offset low entrance hole on front face (swift anti-predator layout)
      const frontH = eaveY - t;
      addBounds("Priekinis fasadas su šonine landa", "door", -boxW / 2, boxW / 2, t, eaveY, boxD / 2 - t, boxD / 2, {
        grain: "x", ex: 0, ey: 0, ez: 0.95,
        holes: [{ face: "front", r: holeR, ox: boxW * 0.26, oy: -frontH * 0.12 }]
      });

      const rLen = Math.hypot(D, 14);
      addPart({
        name: "Pastogės nuožulnus dangtis", role: "roof",
        x: 0, y: eaveY + t * 0.7, z: 4,
        sx: W, sy: t, sz: rLen, rx: Math.atan2(14, D),
        grain: "x", ex: 0, ey: 1.0, ez: 0, noCollide: true
      });
      addSubDim("front", "x", 0, roundInt(boxW * 0.26), H, `Ø${p.holeDia || 46}`);
    },

    bat_house(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 15, 22);
      const boxW = W - 24;
      const landH = 95;
      const eaveY = H - t * 2;

      // Full-height grooved rear landing + roosting board
      addBounds("Rievėta tūpimo ir nugaros lenta", "back", -boxW / 2, boxW / 2, 0, H, -D / 2, -D / 2 + t, {
        grain: "y", ex: 0, ey: 0, ez: -0.95
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninė kameros juosta", "side", sx > 0 ? boxW / 2 - t : -boxW / 2, sx > 0 ? boxW / 2 : -boxW / 2 + t, landH, eaveY, -D / 2 + t, D / 2 - t - 10, {
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
      }
      // Internal roosting partition (creates 2 narrow 19mm thermal chambers; bottom left open for bat entry!)
      addBounds("Vidinė rievėta kameros pertvara", "shelf", -boxW / 2 + t, boxW / 2 - t, landH + 22, eaveY - 14, -4, 6, {
        grain: "y", ex: 0, ey: 0.15, ez: 0.35
      });
      // Front solar faceplate + ventilation slot gap
      addBounds("Viršutinė priekinė plokštė", "door", -boxW / 2, boxW / 2, landH + 110, eaveY, D / 2 - t - 10, D / 2 - 10, {
        grain: "y", ex: 0, ey: 0.1, ez: 0.95
      });
      addBounds("Apatinė priekinė plokštė (vėdinimo plyšys)", "door", -boxW / 2, boxW / 2, landH, landH + 104, D / 2 - t - 10, D / 2 - 10, {
        grain: "x", ex: 0, ey: -0.1, ez: 0.95
      });

      const rLen = Math.hypot(D, 24);
      addPart({
        name: "Apsauginis stogelis", role: "roof",
        x: 0, y: eaveY + t * 0.85, z: 4,
        sx: W, sy: t, sz: rLen, rx: Math.atan2(24, D),
        grain: "x", ex: 0, ey: 1.0, ez: 0, noCollide: true
      });
      addSubDim("front", "y", 0, landH, -W / 2, `Tūpimas ${landH}`);
    },

    feeder_gazebo(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 16, 12, 22);
      const postT = clamp(p.postT || 26, 20, 40);
      const lipH = clamp(p.trayLip || 38, 28, 55);
      const trayW = W - 56;
      const trayD = D - 48;
      const eaveY = Math.round(H * 0.66);

      // Seed platform floor
      addBounds("Lesyklos dugno skydas", "shelf", -trayW / 2, trayW / 2, 0, t, -trayD / 2, trayD / 2, {
        grain: "x", ex: 0, ey: -0.75, ez: 0
      });

      const px = trayW / 2 - postT / 2;
      const pz = trayD / 2 - postT / 2;
      const lipSpanX = trayW - 2 * postT - 8; // 4mm snowmelt drainage gap next to each post
      const lipSpanZ = trayD - 2 * postT - 8;

      for (const sz of [-1, 1]) {
        addBounds("Išilginis sėklų bortelis", "apron", -lipSpanX / 2, lipSpanX / 2, t, t + lipH, sz > 0 ? trayD / 2 - t : -trayD / 2, sz > 0 ? trayD / 2 : -trayD / 2 + t, {
          grain: "x", ex: 0, ey: -0.2, ez: sz * 0.85
        });
        addPart({
          name: "Tūpimo lazdelė Ø12 mm", role: "rail", shape: "cylinder", cylAxis: "x",
          x: 0, y: t + lipH * 0.72, z: sz * (trayD / 2 + 5),
          sx: trayW - 24, sy: 12, sz: 12,
          grain: "x", cutL: trayW - 24, cutW: 12, cutT: 12,
          ex: 0, ey: 0, ez: sz * 1.15, noCollide: true
        });
      }
      for (const sx of [-1, 1]) {
        addBounds("Šoninis sėklų bortelis", "apron", sx > 0 ? trayW / 2 - t : -trayW / 2, sx > 0 ? trayW / 2 : -trayW / 2 + t, t, t + lipH, -lipSpanZ / 2, lipSpanZ / 2, {
          grain: "z", ex: sx * 0.85, ey: -0.2, ez: 0
        });
      }

      // 4 Corner Pavilion Posts
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Pavėsinės kolonėlė", "leg", sx * px - postT / 2, sx * px + postT / 2, t, eaveY, sz * pz - postT / 2, sz * pz + postT / 2, {
            grain: "y", ex: sx * 0.55, ey: 0, ez: sz * 0.55
          });
        }
        addBounds("Gegnės atraminė sija", "rail", sx * px - postT / 2, sx * px + postT / 2, eaveY - 22, eaveY, -trayD / 2, trayD / 2, {
          grain: "z", ex: sx * 0.45, ey: 0.35, ez: 0, noCollide: true
        });
      }

      // Pitched Gable Roof + Ridge Cap
      const rise = H - eaveY - t * 0.6;
      const slopeLen = Math.hypot(W / 2, rise);
      const slopeAng = Math.atan2(rise, W / 2);
      for (const sx of [-1, 1]) {
        addPart({
          name: "Dvišlaičio stogo plokštuma", role: "roof",
          x: sx * (W / 4), y: eaveY + rise / 2, z: 0,
          sx: slopeLen, sy: t, sz: D, rz: -sx * slopeAng,
          grain: "z", ex: sx * 0.35, ey: 1.0, ez: 0, noCollide: true
        });
      }
      addBounds("Kraigo jungiamoji juosta", "top", -18, 18, H - t * 1.2, H, -D / 2, D / 2, {
        grain: "z", ex: 0, ey: 1.25, ez: 0, noCollide: true
      });

      addSubDim("front", "y", 0, eaveY, -W / 2, `${eaveY}`);
      addSubDim("front", "y", 0, t + lipH, W / 2, `Bortas ${t + lipH}`);
    },

    feeder_hopper(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 16, 12, 20);
      const trayW = W - 36;
      const trayD = D - 24;
      const eaveY = Math.round(H * 0.70);
      const hopD = Math.round(trayD * 0.54);
      const lipH = 34;

      // Wide feeding tray floor + front/back seed lips + flush perches
      addBounds("Lesimo lovelio dugnas", "shelf", -trayW / 2, trayW / 2, 0, t, -trayD / 2, trayD / 2, {
        grain: "x", ex: 0, ey: -0.8, ez: 0
      });
      for (const sz of [-1, 1]) {
        addBounds("Lovelio priekinis bortelis", "apron", -trayW / 2, trayW / 2, t, t + lipH, sz > 0 ? trayD / 2 - t : -trayD / 2, sz > 0 ? trayD / 2 : -trayD / 2 + t, {
          grain: "x", ex: 0, ey: -0.25, ez: sz * 0.9
        });
        addPart({
          name: "Tūpimo lazdelė Ø10 mm", role: "rail", shape: "cylinder", cylAxis: "x",
          x: 0, y: t + lipH * 0.75, z: sz * (trayD / 2 + 4),
          sx: trayW - 20, sy: 10, sz: 10,
          grain: "x", cutL: trayW - 20, cutW: 10, cutT: 10,
          ex: 0, ey: 0, ez: sz * 1.15, noCollide: true
        });
      }

      // 2 Pointed 5-Sided Gable Hopper End Walls (±X) + Front/Back Pitched Roof shedding rain away from perches!
      const rise = H - t - eaveY;
      const shoulderHopY = Math.round(eaveY + rise * (1 - hopD / D));
      const peakHopY = eaveY + rise;
      const slopeAng = Math.atan2(rise, D / 2);
      const slopeDeg = Math.round((slopeAng * 180) / Math.PI);

      const hopW = trayW - 24;
      for (const sx of [-1, 1]) {
        addBounds("Bunkerio frontoninė šoninė sienelė", "side", sx > 0 ? hopW / 2 - t : -hopW / 2, sx > 0 ? hopW / 2 : -hopW / 2 + t, t, peakHopY, -hopD / 2, hopD / 2, {
          shape: "gable_wall", cylAxis: "z",
          eaveFrac: +((shoulderHopY - t) / (peakHopY - t)).toFixed(3),
          bevelDeg: slopeDeg,
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
      }
      if (p.dualChamber) {
        addBounds("Centrinė sėklų pertvara", "side", -t / 2, t / 2, t, peakHopY - 6, -hopD / 2 + 8, hopD / 2 - 8, {
          shape: "gable_wall", cylAxis: "z",
          eaveFrac: +((shoulderHopY - t) / (peakHopY - 6 - t)).toFixed(3),
          bevelDeg: slopeDeg,
          grain: "y", ex: 0, ey: 0.3, ez: 0
        });
      }

      // Inverted-V internal seed deflector (/\) directing seeds cleanly toward both side feeding trays!
      const inHopW = hopW - 2 * t;
      for (const sz of [-1, 1]) {
        addPart({
          name: "Sėklų piltuvo vidinė nuožulna", role: "shelf",
          x: 0, y: t + 26, z: sz * (hopD * 0.14),
          sx: inHopW, sy: 54, sz: 10, rx: -sz * 0.62,
          grain: "x", ex: 0, ey: -0.1, ez: sz * 0.3, noCollide: true
        });
        addBounds("Skaidrus organinio stiklo langelis (4 mm)", "door", -inHopW / 2 + 4, inHopW / 2 - 4, t + 20, shoulderHopY, sz * (hopD / 2 - 6) - 2, sz * (hopD / 2 - 6) + 2, {
          material: "acrylic", grain: "x", cutL: inHopW - 8, cutW: shoulderHopY - (t + 20), cutT: 4,
          ex: 0, ey: 0.15, ez: sz * 0.95
        });
      }

      // Removable Gable Roof pitching Front & Back (±Z) for Seed Refilling
      const slopeLen = Math.hypot(D / 2, rise);
      for (const sz of [-1, 1]) {
        addPart({
          name: "Nuimamo stogelio šlaitas (papildymui)", role: "roof",
          x: 0, y: eaveY + rise / 2 + t * 0.45, z: sz * (D / 4),
          sx: W, sy: t, sz: slopeLen, rx: sz * slopeAng,
          grain: "x", ex: 0, ey: 1.15, ez: sz * 0.25, noCollide: true
        });
      }
      addSubDim("side", "y", t, t + 20, D / 2, "Dozatorius 20");
      addSubDim("front", "y", 0, eaveY, -W / 2, `${eaveY}`);
    },

    feeder_pedestal(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 15, 24);
      const postT = clamp(p.postT || 70, 55, 90);
      const footH = 45;
      const houseBotY = H - 320;
      const eaveY = H - 110;
      const houseW = Math.round(W * 0.72);
      const houseD = Math.round(D * 0.68);

      // Cruciform Ground Base + 2 Diagonal Braces
      addBounds("Kryžminė pėda X", "leg", -W / 2, W / 2, 0, footH, -postT / 2, postT / 2, { grain: "x", ex: 0, ey: -0.6, ez: 0 });
      addBounds("Kryžminė pėda K", "leg", -postT / 2, postT / 2, 0, footH, postT / 2, D / 2, { grain: "z", ex: 0, ey: -0.6, ez: 0.5 });
      addBounds("Kryžminė pėda G", "leg", -postT / 2, postT / 2, 0, footH, -D / 2, -postT / 2, { grain: "z", ex: 0, ey: -0.6, ez: -0.5 });

      // Central Post
      addBounds("Centrinis stulpas", "leg", -postT / 2, postT / 2, footH, houseBotY, -postT / 2, postT / 2, {
        grain: "y", ex: 0, ey: -0.15, ez: 0
      });
      for (const sx of [-1, 1]) {
        addPart({
          name: "Apatinis stulpo spyris", role: "rail",
          x: sx * (postT / 2 + 65), y: footH + 65, z: 0,
          sx: 185, sy: 34, sz: 28, rz: -sx * 0.78,
          grain: "x", ex: sx * 0.5, ey: -0.3, ez: 0, noCollide: true
        });
      }

      // Anti-Cat Guard Collar midway up the post
      const guardY = Math.round(houseBotY * 0.62);
      addBounds("Apsauginis skydas nuo kačių", "shelf", -145, 145, guardY, guardY + t, -145, 145, {
        grain: "x", ex: 0, ey: 0, ez: 0.6, noCollide: true
      });

      // Top Feeder House
      addBounds("Lesyklos aikštelė", "shelf", -houseW / 2, houseW / 2, houseBotY, houseBotY + t, -houseD / 2, houseD / 2, {
        grain: "x", ex: 0, ey: 0.35, ez: 0
      });
      const cpx = houseW / 2 - 14, cpz = houseD / 2 - 14;
      for (const sz of [-1, 1]) {
        addBounds("Aikštelės bortelis", "apron", -cpx + 16, cpx - 16, houseBotY + t, houseBotY + t + 34, sz > 0 ? houseD / 2 - t : -houseD / 2, sz > 0 ? houseD / 2 : -houseD / 2 + t, {
          grain: "x", ex: 0, ey: 0.4, ez: sz * 0.7
        });
      }
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Kampinė kolonėlė", "side", sx * cpx - 13, sx * cpx + 13, houseBotY + t, eaveY, sz * cpz - 13, sz * cpz + 13, {
            grain: "y", ex: sx * 0.5, ey: 0.5, ez: sz * 0.5
          });
        }
      }
      const rise = H - eaveY;
      const rLen = Math.hypot(houseW * 0.58, rise);
      const rAng = Math.atan2(rise, houseW * 0.58);
      for (const sx of [-1, 1]) {
        addPart({
          name: "Viršutinio stogelio šlaitas", role: "roof",
          x: sx * (houseW * 0.29), y: eaveY + rise / 2, z: 0,
          sx: rLen, sy: t, sz: houseD + 44, rz: -sx * rAng,
          grain: "z", ex: sx * 0.35, ey: 1.1, ez: 0, noCollide: true
        });
      }
      addSubDim("front", "y", 0, houseBotY, -W / 2, `${houseBotY}`);
      addSubDim("front", "y", 0, guardY, W / 2, `Apsauga ${guardY}`);
    },

    feeder_suet(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 16, 14, 20);
      const trayW = W - 28;
      const eaveY = H - 52;

      addBounds("Apatinis trupinių padėklas", "shelf", -trayW / 2, trayW / 2, 0, t, -D / 2 + 12, D / 2 - 12, {
        grain: "x", ex: 0, ey: -0.75, ez: 0
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninė rėmo statramsčio juosta", "side", sx > 0 ? trayW / 2 - t : -trayW / 2, sx > 0 ? trayW / 2 : -trayW / 2 + t, t, eaveY, -24, 24, {
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
        addBounds("Taukinuko prilaikymo grotelė", "rail", sx * (trayW * 0.24) - 6, sx * (trayW * 0.24) + 6, t, t + 95, -26, -16, {
          grain: "y", ex: 0, ey: 0, ez: -0.75
        });
      }
      // Central fruit/suet dowel skewer + 2 flush perches
      addPart({
        name: "Obuolių ir kukulių smeigtukas Ø10 mm", role: "rail", shape: "cylinder", cylAxis: "x",
        x: 0, y: Math.round(eaveY * 0.52), z: 0,
        sx: trayW - 2 * t, sy: 10, sz: 10,
        grain: "x", cutL: trayW - 2 * t, cutW: 10, cutT: 10,
        ex: 0, ey: 0.2, ez: 0.6
      });
      for (const sz of [-1, 1]) {
        addPart({
          name: "Tūpimo lazdelė Ø12 mm", role: "rail", shape: "cylinder", cylAxis: "x",
          x: 0, y: t + 6, z: sz * (D / 2 - 12),
          sx: trayW, sy: 12, sz: 12,
          grain: "x", cutL: trayW, cutW: 12, cutT: 12,
          ex: 0, ey: -0.2, ez: sz * 0.95, noCollide: true
        });
      }

      const rise = H - eaveY;
      const rLen = Math.hypot(W / 2, rise);
      const rAng = Math.atan2(rise, W / 2);
      for (const sx of [-1, 1]) {
        addPart({
          name: "Dvišlaičio stogelio lentelė", role: "roof",
          x: sx * (W / 4), y: eaveY + rise / 2 - 4, z: 0,
          sx: rLen, sy: t, sz: D, rz: -sx * rAng,
          grain: "z", ex: sx * 0.35, ey: 1.0, ez: 0, noCollide: true
        });
      }
      addSubDim("front", "y", 0, eaveY, -W / 2, `${eaveY}`);
    },

    squirrel_feeder(ctx) {
      const { W, D, H, p, addBounds, addPart, addSubDim } = ctx;
      const t = clamp(p.boardT || 16, 14, 20);
      const boxD = Math.round(D * 0.56);
      const porchD = D - boxD;
      const boxZ0 = -D / 2;
      const boxZ1 = boxZ0 + boxD;
      const frontTopY = Math.round(H * 0.72);

      // Full base floor extending forward to form the squirrel sitting porch!
      addBounds("Bendra dugno ir verandos lenta", "shelf", -W / 2 + 10, W / 2 - 10, 0, t, -D / 2, D / 2, {
        grain: "z", ex: 0, ey: -0.8, ez: 0
      });
      addBounds("Galinė tvirtinimo sienelė", "back", -W / 2 + 10, W / 2 - 10, t, H - t, boxZ0, boxZ0 + t, {
        grain: "y", ex: 0, ey: 0, ez: -0.9
      });
      for (const sx of [-1, 1]) {
        addBounds("Šoninė sienelė", "side", sx > 0 ? W / 2 - 10 - t : -W / 2 + 10, sx > 0 ? W / 2 - 10 : -W / 2 + 10 + t, t, frontTopY + 24, boxZ0 + t, boxZ1, {
          grain: "y", ex: sx * 0.85, ey: 0, ez: 0
        });
        addBounds("Verandos šoninis bortelis", "rail", sx > 0 ? W / 2 - 10 - t : -W / 2 + 10, sx > 0 ? W / 2 - 10 : -W / 2 + 10 + t, t, t + 36, boxZ1, D / 2 - 10, {
          grain: "z", ex: sx * 0.75, ey: -0.2, ez: 0.3
        });
      }
      // Clear acrylic front shield leaving upper nose-entry gap under hinged lid!
      const inW = W - 20 - 2 * t;
      addBounds("Skaidrus riešutų langelis (4 mm)", "door", -inW / 2, inW / 2, t, frontTopY - 22, boxZ1 - 6, boxZ1 - 2, {
        material: "acrylic", grain: "x", cutL: inW, cutW: frontTopY - 22 - t, cutT: 4,
        ex: 0, ey: 0, ez: 0.85
      });
      addPart({
        name: "Sėdėjimo verandos skersinis Ø16 mm", role: "rail", shape: "cylinder", cylAxis: "x",
        x: 0, y: t + 22, z: D / 2 - 22,
        sx: inW, sy: 16, sz: 16,
        grain: "x", cutL: inW, cutW: 16, cutT: 16,
        ex: 0, ey: 0, ez: 1.0
      });

      // Hinged Flip-Top Lid
      const rise = H - t - frontTopY;
      const lidLen = Math.hypot(boxD + 32, rise);
      addPart({
        name: "Pakeliamas šarnyrinis dangtelis", role: "roof",
        x: 0, y: (frontTopY + H) / 2, z: boxZ0 + (boxD + 26) / 2,
        sx: W, sy: t, sz: lidLen, rx: Math.atan2(rise, boxD + 32),
        grain: "x", ex: 0, ey: 1.05, ez: 0.25, noCollide: true
      });
      addSubDim("side", "z", boxZ1, D / 2, 0, `Veranda ${porchD}`);
    },

    learning_tower(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 15, 22);
      const platH = clamp(p.platformH || 440, 360, 520);
      const stepH = Math.round(platH * 0.48);
      const railW = 68;
      const inW = W - 2 * t;

      // Side A/vertical ladder frames + anti-tip bottom feet
      for (const sx of [-1, 1]) {
        const x0 = sx > 0 ? W / 2 - t : -W / 2;
        const x1 = x0 + t;
        addBounds("Apatinė stabilumo pėda", "leg", x0, x1, 0, railW, -D / 2, D / 2, { grain: "z", ex: sx * 0.7, ey: -0.4, ez: 0 });
        addBounds("Priekinis statramstis", "side", x0, x1, railW, H, -D / 2, -D / 2 + railW, { grain: "y", ex: sx * 0.75, ey: 0, ez: -0.3 });
        addBounds("Galinis laipimo statramstis", "side", x0, x1, railW, H, D / 2 - railW - 25, D / 2 - 25, { grain: "y", ex: sx * 0.75, ey: 0, ez: 0.3 });
        addBounds("Viršutinė šoninė juosta", "rail", x0, x1, H - railW, H, -D / 2 + railW, D / 2 - railW - 25, { grain: "z", ex: sx * 0.75, ey: 0.4, ez: 0 });
      }

      // First step, Standing Platform, Front Guard Panel, Rear Safety Bar
      addBounds("Įlipimo laiptelis", "shelf", -inW / 2, inW / 2, stepH - t, stepH, D / 2 - 145, D / 2 - 15, {
        grain: "x", ex: 0, ey: -0.2, ez: 0.7
      });
      addBounds("Stovėjimo platforma", "top", -inW / 2, inW / 2, platH - t, platH, -D / 2 + t, D / 2 - 45, {
        grain: "x", ex: 0, ey: 0.3, ez: 0.4
      });
      addBounds("Priekinis apsauginis skydas", "back", -inW / 2, inW / 2, platH, H - 15, -D / 2, -D / 2 + t, {
        grain: "x", ex: 0, ey: 0.4, ez: -0.8
      });
      addBounds("Galinis saugos skersinis", "rail", -inW / 2, inW / 2, H - 65, H - 20, D / 2 - 45 - t, D / 2 - 45, {
        grain: "x", ex: 0, ey: 0.85, ez: 0.85
      });
      addSubDim("side", "y", 0, stepH, D / 2, `${stepH}`);
      addSubDim("side", "y", 0, platH, -D / 2, `${platH}`);
    },

    platform_bed(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 30, 22, 38);
      const sideH = clamp(p.sideH || 185, 140, 240);
      const legH = clamp(p.legH || 170, 90, 240);
      const postT = clamp(t * 1.9, 48, 72);
      const railTop = legH + sideH;

      // Headboard posts (-Z) + Footboard legs (+Z)
      const lx = W / 2 - postT / 2;
      const bz = -D / 2 + postT / 2;
      const fz = D / 2 - postT / 2;
      for (const sx of [-1, 1]) {
        addBounds("Galvūgalio kolona", "leg", sx * lx - postT / 2, sx * lx + postT / 2, 0, H - 75, bz - postT / 2, bz + postT / 2, {
          grain: "y", ex: sx * 0.5, ey: 0, ez: -0.6
        });
        addBounds("Kojūgalio koja", "leg", sx * lx - postT / 2, sx * lx + postT / 2, 0, railTop, fz - postT / 2, fz + postT / 2, {
          grain: "y", ex: sx * 0.5, ey: -0.25, ez: 0.6
        });
      }

      const inW = W - 2 * postT;
      const inD = D - 2 * postT;
      // Side rails, footboard, headboard lower & upper rails + slats
      for (const sx of [-1, 1]) {
        addBounds("Lovos šoninė sija", "apron", sx * (W / 2 - t / 2) - t / 2, sx * (W / 2 - t / 2) + t / 2, legH, railTop, -inD / 2, inD / 2, {
          grain: "z", ex: sx * 0.8, ey: 0, ez: 0
        });
      }
      addBounds("Kojūgalio sija", "apron", -inW / 2, inW / 2, legH, railTop, D / 2 - t, D / 2, {
        grain: "x", ex: 0, ey: 0, ez: 0.85
      });
      addBounds("Galvūgalio apatinė sija", "apron", -inW / 2, inW / 2, legH, railTop + 40, bz - t / 2, bz + t / 2, {
        grain: "x", ex: 0, ey: 0.1, ez: -0.6
      });
      addBounds("Galvūgalio viršutinė karūna", "top", -W / 2, W / 2, H - 75, H, bz - postT / 2, bz + postT / 2, {
        grain: "x", ex: 0, ey: 0.9, ez: -0.5
      });

      const hbSlats = clamp(Math.round(inW / 120), 6, 13);
      const hsw = (inW * 0.75) / hbSlats;
      const hgap = (inW - hbSlats * hsw) / (hbSlats + 1);
      for (let i = 0; i < hbSlats; i++) {
        const x0 = -inW / 2 + hgap * (i + 1) + i * hsw;
        addBounds("Galvūgalio tašelis", "slat", x0, x0 + hsw, railTop + 40, H - 75, bz - 10, bz + 10, {
          grain: "y", ex: 0, ey: 0.5, ez: -0.5
        });
      }

      // Central spine beam + center leg + mattress slats
      const slatBaseY = legH + 45;
      if (W > 1200) {
        addBounds("Centrinė atraminė sija", "rail", -22, 22, slatBaseY - 55, slatBaseY, -inD / 2, inD / 2, { grain: "z", ex: 0, ey: -0.2, ez: 0 });
        addBounds("Centrinė penktoji kojelė", "leg", -22, 22, 0, slatBaseY - 55, -22, 22, { grain: "y", ex: 0, ey: -0.6, ez: 0 });
      }
      const nSlats = clamp(p.slats || 12, 10, 15);
      for (let s = 0; s < nSlats; s++) {
        const sz = -inD / 2 + 45 + s * ((inD - 90) / (nSlats - 1));
        addBounds("Čiužinio grotelė", "shelf", -W / 2 + t, W / 2 - t, slatBaseY, slatBaseY + 18, sz - 35, sz + 35, {
          grain: "x", ex: 0, ey: 0.65, ez: 0
        });
      }
      addSubDim("side", "y", 0, railTop, D / 2, `${railTop}`);
    },

    baby_crib(ctx, proj) {
      const { W, D, H, p, addBounds, addJoint, addSubDim } = ctx;
      const postT = clamp(Math.round((p.boardT || 24) * 1.8), 36, 52);
      const railH = 44;
      const railT = clamp(p.boardT || 22, 18, 28);
      const legH = clamp(p.legH || 150, 90, 220);
      const topY = H - railH;
      const botY = legH;
      const mattY = clamp(p.mattressY || Math.round(legH + (H - legH) * 0.22), legH + 40, H - 320);

      // 4 corner posts
      const px = W / 2 - postT / 2;
      const pz = D / 2 - postT / 2;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBounds("Lovelės kampinė koja", "leg", sx * px - postT / 2, sx * px + postT / 2, 0, H, sz * pz - postT / 2, sz * pz + postT / 2, {
            grain: "y", ex: sx * 0.55, ey: 0, ez: sz * 0.55
          });
          addJoint(sx * (px - postT / 2), topY + railH / 2, sz * pz, "x", proj.joineryKey, 7, 45);
          addJoint(sx * (px - postT / 2), botY + railH / 2, sz * pz, "x", proj.joineryKey, 7, 45);
          addJoint(sx * px, topY + railH / 2, sz * (pz - postT / 2), "z", proj.joineryKey, 7, 45);
          addJoint(sx * px, botY + railH / 2, sz * (pz - postT / 2), "z", proj.joineryKey, 7, 45);
        }
      }

      const inW = W - 2 * postT;
      const inD = D - 2 * postT;

      // Long front/back rails (top + bottom) & vertical safety slats (gap <= 58 mm)
      for (const sz of [-1, 1]) {
        const rz = sz * (D / 2 - postT / 2);
        addBounds("Ilgasis viršutinis bėgis", "rail", -inW / 2, inW / 2, topY, H, rz - railT / 2, rz + railT / 2, {
          grain: "x", ex: 0, ey: 0.35, ez: sz * 0.85
        });
        addBounds("Ilgasis apatinis bėgis", "rail", -inW / 2, inW / 2, botY, botY + railH, rz - railT / 2, rz + railT / 2, {
          grain: "x", ex: 0, ey: -0.15, ez: sz * 0.85
        });

        const slatW = 16;
        const maxGap = 56;
        const count = clamp(Math.floor((inW - maxGap) / (slatW + maxGap)), 6, 18);
        const gap = (inW - count * slatW) / (count + 1);
        for (let i = 0; i < count; i++) {
          const x0 = -inW / 2 + gap * (i + 1) + i * slatW;
          addBounds("Šoninės grotelės strypas", "slat", x0, x0 + slatW, botY + railH, topY, rz - 7, rz + 7, {
            grain: "y", ex: 0, ey: 0.1, ez: sz * 0.85
          });
        }
      }

      // Short end rails & end slats
      for (const sx of [-1, 1]) {
        const rx = sx * (W / 2 - postT / 2);
        addBounds("Galinis viršutinis bėgis", "rail", rx - railT / 2, rx + railT / 2, topY, H, -inD / 2, inD / 2, {
          grain: "z", ex: sx * 0.85, ey: 0.35, ez: 0
        });
        addBounds("Galinis apatinis bėgis", "rail", rx - railT / 2, rx + railT / 2, botY, botY + railH, -inD / 2, inD / 2, {
          grain: "z", ex: sx * 0.85, ey: -0.15, ez: 0
        });

        const slatW = 16;
        const count = clamp(Math.floor((inD - 54) / (slatW + 54)), 4, 10);
        const gap = (inD - count * slatW) / (count + 1);
        for (let i = 0; i < count; i++) {
          const z0 = -inD / 2 + gap * (i + 1) + i * slatW;
          addBounds("Galinės grotelės strypas", "slat", rx - 7, rx + 7, botY + railH, topY, z0, z0 + slatW, {
            grain: "y", ex: sx * 0.85, ey: 0.1, ez: 0
          });
        }
      }

      // Mattress support frame & bed slats
      for (const sz of [-1, 1]) {
        const mz = sz * (D / 2 - postT - 12);
        addBounds("Čiužinio rėmo sija", "apron", -W / 2 + postT, W / 2 - postT, mattY - 32, mattY, mz - 12, mz + 12, {
          grain: "x", ex: 0, ey: 0.25, ez: sz * 0.3
        });
      }
      const nBaseSlats = clamp(Math.round(W / 125), 7, 12);
      const baseSlatW = 52;
      const baseSpan = inW - 20;
      for (let i = 0; i < nBaseSlats; i++) {
        const bx = -baseSpan / 2 + baseSlatW / 2 + i * ((baseSpan - baseSlatW) / (nBaseSlats - 1));
        addBounds("Čiužinio dugno grotelė", "shelf", bx - baseSlatW / 2, bx + baseSlatW / 2, mattY, mattY + 16, -inD / 2, inD / 2, {
          grain: "z", ex: 0, ey: 0.45, ez: 0
        });
      }
      addSubDim("front", "y", 0, mattY + 16, W / 2, `${mattY + 16}`);
    },

    plant_stand(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const lt = clamp(p.legT || 28, 22, 38);
      const crossY = Math.round(H * 0.42);
      const crossH = lt * 1.6;

      // 4 outer vertical dowel/square legs + Half-lap X crossbar
      addBounds("Šoninė stovo kojelė K", "leg", -W / 2, -W / 2 + lt, 0, H, -lt / 2, lt / 2, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
      addBounds("Šoninė stovo kojelė D", "leg", W / 2 - lt, W / 2, 0, H, -lt / 2, lt / 2, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
      addBounds("Šoninė stovo kojelė P", "leg", -lt / 2, lt / 2, 0, H, D / 2 - lt, D / 2, { grain: "y", ex: 0, ey: 0, ez: 0.8 });
      addBounds("Šoninė stovo kojelė G", "leg", -lt / 2, lt / 2, 0, H, -D / 2, -D / 2 + lt, { grain: "y", ex: 0, ey: 0, ez: -0.8 });

      addBounds("Pusės medžio kryžma X", "rail", -W / 2 + lt, W / 2 - lt, crossY, crossY + crossH, -lt / 2, lt / 2, {
        grain: "x", ex: 0, ey: 0.35, ez: 0
      });
      addBounds("Pusės medžio kryžma Z", "rail", -lt / 2, lt / 2, crossY, crossY + crossH, -D / 2 + lt, D / 2 - lt, {
        grain: "z", ex: 0, ey: -0.35, ez: 0, noCollide: true
      });
      addSubDim("front", "y", 0, crossY + crossH, -W / 2, `${crossY + roundInt(crossH)}`);
    },

    tripod_lamp(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const lt = clamp(p.legT || 28, 18, 38);
      const shadeH = Math.round(H * 0.22);
      const legTopY = H - shadeH + 20;
      const rBase = Math.min(W, D) * 0.53;
      const rTop = Math.min(W, D) * 0.12;
      const legLen = Math.hypot(legTopY, rBase - rTop);
      const tilt = Math.atan2(rBase - rTop, legTopY);

      for (let i = 0; i < 3; i++) {
        const ang = (i * 2 * Math.PI) / 3 + Math.PI / 6;
        const rMid = (rBase + rTop) / 2;
        addPart({
          name: "Trikojo pasvirusi koja", role: "leg",
          x: Math.cos(ang) * rMid, y: legTopY / 2, z: Math.sin(ang) * rMid,
          sx: lt, sy: legLen, sz: lt,
          ry: -ang, rz: tilt,
          grain: "y", ex: Math.cos(ang) * 0.7, ey: -0.2, ez: Math.sin(ang) * 0.7, noCollide: true
        });
      }
      const shelfW = rBase * 0.72;
      addBounds("Centrinė jungiamoji aikštelė", "shelf", -shelfW / 2, shelfW / 2, legTopY * 0.56, legTopY * 0.56 + 18, -shelfW / 2, shelfW / 2, {
        grain: "x", ex: 0, ey: 0.2, ez: 0, noCollide: true
      });
      const shW = Math.min(W, D) * 0.68;
      addBounds("Šviestuvo gaubto medinis rėmas", "top", -shW / 2, shW / 2, H - shadeH, H, -shW / 2, shW / 2, {
        grain: "x", ex: 0, ey: 1.0, ez: 0
      });
    },

    acoustic_panel(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const n = clamp(p.slats || 14, 8, 22);
      const backT = Math.min(16, Math.round(D * 0.38));
      const slatD = D - backT;

      // 3 Horizontal wall-mounting battens behind vertical slats
      for (const frac of [0.12, 0.5, 0.88]) {
        const by = Math.round(H * frac);
        addBounds("Tvirtinimo skersinis tašas", "back", -W / 2, W / 2, by - 25, by + 25, -D / 2, -D / 2 + backT, {
          grain: "x", ex: 0, ey: 0, ez: -0.9
        });
      }
      const gap = 13;
      const sw = (W - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const x0 = -W / 2 + i * (sw + gap);
        addBounds("Akustinis fasadinis tašelis", "slat", x0, x0 + sw, 0, H, -D / 2 + backT, D / 2, {
          grain: "y", ex: 0, ey: 0, ez: 0.6 + (i % 2) * 0.2
        });
      }
    },

    hex_shelf(ctx) {
      const { W, D, H, p, addBounds, addPart } = ctx;
      const t = clamp(p.boardT || 18, 14, 26);

      if (p.isFrame) {
        // Mitered Picture Frame
        const fw = 36;
        addBounds("Rėmo viršutinė juosta (45°)", "top", -W / 2, W / 2, H - fw, H, -D / 2, D / 2, { grain: "x", ex: 0, ey: 0.8, ez: 0 });
        addBounds("Rėmo apatinė juosta (45°)", "shelf", -W / 2, W / 2, 0, fw, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.8, ez: 0 });
        addBounds("Rėmo kairioji juosta (45°)", "side", -W / 2, -W / 2 + fw, fw, H - fw, -D / 2, D / 2, { grain: "y", ex: -0.8, ey: 0, ez: 0 });
        addBounds("Rėmo dešinioji juosta (45°)", "side", W / 2 - fw, W / 2, fw, H - fw, -D / 2, D / 2, { grain: "y", ex: 0.8, ey: 0, ez: 0 });
        return;
      }

      function addHexCell(cx, cy, radius) {
        const sideL = radius * 1.04;
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3;
          const dist = radius * Math.cos(Math.PI / 6) - t / 2;
          const px = cx + Math.sin(ang) * dist;
          const py = cy + Math.cos(ang) * dist;
          addPart({
            name: "Šešiakampio kraštinė (30° pjūvis)", role: i === 0 ? "top" : "side",
            x: px, y: py, z: 0,
            sx: sideL, sy: t, sz: D, rz: -ang,
            grain: "x", ex: Math.sin(ang) * 0.75, ey: Math.cos(ang) * 0.75, ez: 0, noCollide: true
          });
        }
        if (p.hasMid) {
          addBounds("Vidinė horizontali lentynėlė", "shelf", cx - radius * 0.86, cx + radius * 0.86, cy - t / 2, cy + t / 2, -D / 2 + 4, D / 2 - 4, {
            grain: "x", ex: 0, ey: 0, ez: 0.85, noCollide: true
          });
        }
      }

      if (p.triple) {
        const r = Math.min(W * 0.26, H * 0.29);
        const cyBot = r * 0.866;
        addHexCell(-r * 0.86, cyBot, r);
        addHexCell(r * 0.86, cyBot, r);
        addHexCell(0, cyBot + r * 1.48, r);
      } else {
        const r = Math.min(W / 2, H / 1.75);
        addHexCell(0, H / 2, r);
      }
    },

    pet_bowl_stand(ctx) {
      const { W, D, H, p, addBounds } = ctx;
      const t = clamp(p.boardT || 18, 14, 24);
      const bowlR = (p.bowlDia || Math.round(D * 0.65)) / 2;
      const apronH = Math.min(60, Math.round(H * 0.36));

      addBounds("Šoninė stovo kojelė K", "leg", -W / 2, -W / 2 + t, 0, H - t, -D / 2, D / 2, { grain: "y", ex: -0.8, ey: -0.2, ez: 0 });
      addBounds("Šoninė stovo kojelė D", "leg", W / 2 - t, W / 2, 0, H - t, -D / 2, D / 2, { grain: "y", ex: 0.8, ey: -0.2, ez: 0 });
      for (const sz of [-1, 1]) {
        addBounds("Išilginė briauna", "apron", -W / 2 + t, W / 2 - t, H - t - apronH, H - t, sz > 0 ? D / 2 - t : -D / 2, sz > 0 ? D / 2 : -D / 2 + t, {
          grain: "x", ex: 0, ey: 0.2, ez: sz * 0.7
        });
      }
      const holes = [
        { face: "top", r: bowlR, ox: -W * 0.24, oz: 0 },
        { face: "top", r: bowlR, ox: W * 0.24, oz: 0 },
      ];
      addBounds("Viršutinė plokštė su Ø išpjovomis", "top", -W / 2, W / 2, H - t, H, -D / 2, D / 2, {
        grain: "x", ex: 0, ey: 1.0, ez: 0, holes
      });
    },

    cat_tower(ctx) {
      const { W, D, H, p, addBounds, addSubDim } = ctx;
      const t = clamp(p.boardT || 18, 15, 24);
      const postT = 76;

      // Heavy base plate
      addBounds("Sunkus bazinis padas", "shelf", -W / 2, W / 2, 0, t * 1.4, -D / 2, D / 2, { grain: "x", ex: 0, ey: -0.6, ez: 0 });
      const y1 = Math.round(H * 0.34);
      const y2 = Math.round(H * 0.66);
      const condoH = 290;

      // Posts
      addBounds("Apatinis draskyklės stulpas K", "leg", -W * 0.26 - postT / 2, -W * 0.26 + postT / 2, t * 1.4, y1 - t, -postT / 2, postT / 2, {
        grain: "y", ex: -0.35, ey: -0.1, ez: 0
      });
      addBounds("Ilgasis draskyklės stulpas D", "leg", W * 0.24 - postT / 2, W * 0.24 + postT / 2, t * 1.4, y2 - t, -postT / 2, postT / 2, {
        grain: "y", ex: 0.35, ey: 0, ez: 0
      });
      addBounds("Viršutinis apžvalgos stulpas", "leg", -W * 0.16 - postT / 2, -W * 0.16 + postT / 2, y1 + condoH, H - t, -postT / 2, postT / 2, {
        grain: "y", ex: -0.25, ey: 0.4, ez: 0
      });

      // Level 1 platform + Cat Condo Cube
      addBounds("1 lygio aikštelė", "shelf", -W / 2, W * 0.08, y1 - t, y1, -D * 0.42, D * 0.42, { grain: "x", ex: -0.4, ey: 0.15, ez: 0 });
      const cw = W * 0.52, cd = D * 0.62, cx = -W * 0.16;
      addBounds("Namelio šonas K", "side", cx - cw / 2, cx - cw / 2 + t, y1, y1 + condoH - t, -cd / 2, cd / 2, { grain: "y", ex: -0.6, ey: 0.2, ez: 0 });
      addBounds("Namelio šonas D", "side", cx + cw / 2 - t, cx + cw / 2, y1, y1 + condoH - t, -cd / 2, cd / 2, { grain: "y", ex: 0.4, ey: 0.2, ez: 0 });
      addBounds("Namelio galas", "back", cx - cw / 2 + t, cx + cw / 2 - t, y1, y1 + condoH - t, -cd / 2, -cd / 2 + t, { grain: "x", ex: 0, ey: 0.2, ez: -0.7 });
      addBounds("Namelio priekis su landa", "door", cx - cw / 2 + t, cx + cw / 2 - t, y1, y1 + condoH - t, cd / 2 - t, cd / 2, {
        grain: "x", ex: 0, ey: 0.2, ez: 0.85, holes: [{ face: "front", r: 85, ox: 0, oy: -10 }]
      });
      addBounds("Namelio stogas", "shelf", cx - cw / 2, cx + cw / 2, y1 + condoH - t, y1 + condoH, -cd / 2, cd / 2, { grain: "x", ex: 0, ey: 0.35, ez: 0 });

      // Level 2 & Top Perch
      addBounds("2 lygio šuolio aikštelė", "shelf", -W * 0.02, W / 2, y2 - t, y2, -D * 0.38, D * 0.38, { grain: "x", ex: 0.5, ey: 0.3, ez: 0 });
      addBounds("Viršutinė apžvalgos aikštelė", "top", -W * 0.44, W * 0.16, H - t, H, -D * 0.38, D * 0.38, { grain: "x", ex: 0, ey: 1.0, ez: 0 });
      addSubDim("front", "y", 0, y1, -W / 2, `${y1}`);
      addSubDim("front", "y", 0, y2, W / 2, `${y2}`);
    },

    custom_parts(ctx, proj) {
      const { W, D, H, p, addPart, addJoint } = ctx;
      const rawParts = Array.isArray(p.customParts) ? p.customParts : [];
      const origW = Math.max(1, Number(p.origW) || proj.dims.w || W);
      const origD = Math.max(1, Number(p.origD) || proj.dims.d || D);
      const origH = Math.max(1, Number(p.origH) || proj.dims.h || H);
      const sw = W / origW;
      const sd = D / origD;
      const sh = H / origH;

      if (rawParts.length === 0) {
        BUILDERS.cabinet_doors(ctx, proj);
        return;
      }

      for (const rp of rawParts) {
        const sx = Math.max(3, (Number(rp.sx) || 18) * sw);
        const sy = Math.max(3, (Number(rp.sy) || 18) * sh);
        const sz = Math.max(3, (Number(rp.sz) || 18) * sd);
        addPart({
          name: rp.name || "AI Detalė",
          role: rp.role || "panel",
          shape: rp.shape === "cylinder" ? "cylinder" : "box",
          cylAxis: rp.cylAxis || rp.grain || "y",
          material: rp.material || proj.wood,
          x: (Number(rp.x) || 0) * sw,
          y: (Number(rp.y) || sy / 2) * sh,
          z: (Number(rp.z) || 0) * sd,
          sx,
          sy,
          sz,
          rx: Number(rp.rx) || 0,
          ry: Number(rp.ry) || 0,
          rz: Number(rp.rz) || 0,
          grain: rp.grain || undefined,
          bevelDeg: rp.bevelDeg || 0,
          stage: rp.stage || null,
        });
      }

      const rawJoints = Array.isArray(p.customJoints) ? p.customJoints : [];
      for (const rj of rawJoints) {
        addJoint(
          (Number(rj.x) || 0) * sw,
          (Number(rj.y) || 0) * sh,
          (Number(rj.z) || 0) * sd,
          rj.axis || "x",
          rj.type || proj.joineryKey || "confirmat",
          Number(rj.dia) || 7,
          Number(rj.len) || 45,
          rj.stage || null
        );
      }
    },
  };

  // ==================== CUT LIST, HARDWARE, INSTRUCTIONS & 2D NESTING ====================
  function codeFromIndex(idx) {
    let s = "";
    let n = idx;
    while (n >= 0) {
      s = String.fromCharCode(65 + (n % 26)) + s;
      n = Math.floor(n / 26) - 1;
    }
    return s;
  }

  function computeNesting(cutList, isSheet) {
    const kerf = 3;
    const woodItems = cutList.filter((c) => c.material !== "acrylic" && c.shape !== "cylinder");
    const maxPartL = Math.max(200, ...woodItems.map((c) => c.len));
    const maxPartW = Math.max(100, ...woodItems.map((c) => c.wid));
    const stockL = isSheet
      ? (maxPartL > 2500 ? Math.ceil(maxPartL / 100) * 100 : 2500)
      : (maxPartL <= 2400 ? 2400 : maxPartL <= 3000 ? 3000 : Math.ceil(maxPartL / 300) * 300);
    const defaultStockW = isSheet ? Math.max(1250, maxPartW + 10) : Math.max(200, maxPartW);

    const pieces = [];
    for (const item of cutList) {
      const cat = item.material === "acrylic" ? "acrylic" : item.shape === "cylinder" ? "dowel" : (isSheet ? "sheet" : "lumber");
      for (let q = 0; q < item.qty; q++) {
        pieces.push({
          code: item.code,
          name: item.name,
          role: item.role,
          shape: item.shape || "box",
          material: item.material,
          stockCat: cat,
          bevelDeg: item.bevelDeg || 0,
          holeDia: item.holeDia || 0,
          len: item.len,
          wid: item.wid,
          origLen: item.len,
          origWid: item.wid,
          thk: item.thk,
        });
      }
    }
    pieces.sort((a, b) => a.stockCat.localeCompare(b.stockCat) || b.thk - a.thk || b.wid - a.wid || b.len - a.len);

    const boards = [];
    function packPiece(pc) {
      for (const b of boards) {
        if (b.stockCat !== pc.stockCat) continue;
        // Group strictly by matching stock thickness (±3mm)
        if (Math.abs(b.thk - pc.thk) > 3) continue;
        for (const shelf of b.shelves) {
          if (pc.wid <= shelf.height && shelf.usedX + pc.len <= b.stockL) {
            const x = shelf.usedX;
            const y = shelf.y;
            shelf.usedX += pc.len + kerf;
            b.placed.push(Object.assign({ x, y }, pc));
            return;
          }
        }
        if (b.usedY + pc.wid <= b.stockW) {
          const shelf = { y: b.usedY, height: pc.wid, usedX: pc.len + kerf };
          b.shelves.push(shelf);
          b.placed.push(Object.assign({ x: 0, y: b.usedY }, pc));
          b.usedY += pc.wid + kerf;
          return;
        }
      }
      let bL = stockL;
      let bW = isSheet
        ? defaultStockW
        : Math.max(150, Math.min(defaultStockW, Math.max(200, Math.ceil(pc.wid / 25) * 25)));
      if (pc.stockCat === "dowel") {
        bL = Math.max(1000, Math.ceil(pc.len / 200) * 200);
        bW = pc.wid;
      } else if (pc.stockCat === "acrylic") {
        bL = Math.max(500, Math.ceil(pc.len / 100) * 100);
        bW = Math.max(500, Math.ceil(pc.wid / 100) * 100);
      }
      const nb = {
        index: boards.length + 1,
        stockCat: pc.stockCat,
        stockL: bL,
        stockW: Math.max(bW, pc.wid),
        thk: pc.thk,
        usedY: pc.wid + kerf,
        shelves: [{ y: 0, height: pc.wid, usedX: pc.len + kerf }],
        placed: [Object.assign({ x: 0, y: 0 }, pc)],
      };
      boards.push(nb);
    }

    for (const pc of pieces) packPiece(pc);

    let usedArea = 0;
    let totalStockArea = 0;
    for (const b of boards) {
      const bUsed = b.placed.reduce((acc, p) => acc + p.len * p.wid, 0);
      const bTotal = b.stockL * b.stockW;
      b.efficiency = Math.min(99, Math.max(12, Math.round((bUsed / bTotal) * 100)));
      usedArea += bUsed;
      totalStockArea += bTotal;
    }

    return {
      isSheet,
      kerf,
      stockLabel: isSheet ? `Faneros / skydo lakštas` : `Pjautinė ruošinio lenta`,
      boards,
      efficiency: totalStockArea > 0 ? Math.min(98, Math.round((usedArea / totalStockArea) * 100)) : 85,
    };
  }

  // ==================== PARAMETRIC 3D HARDWARE VISUALS GENERATOR ====================
  function generateHardwareVisuals(project, parts, dims, joints) {
    const items = [];
    const arch = project.archetype;
    const p = project.params || {};
    const addHw = (obj) => {
      items.push(Object.assign({
        uid: "HW" + (items.length + 1),
        kind: "bracket",
        name: "Furnitūra",
        finish: "steel",
        shape: "box",
        cylAxis: "x",
        rx: 0, ry: 0, rz: 0,
      }, obj));
    };

    // 1. Cabinet Doors: vertical bar pulls + concealed cup hinges (warm brass on dark wood, matte black iron on light wood)
    if (arch === "cabinet_doors" || arch === "custom_parts") {
      const darkWood = project.wood === "walnut" || project.wood === "thermo_pine" || project.wood === "lmdp_anthracite";
      const pullFinish = p.hwFinish || (darkWood ? "brass" : "black_iron");
      const doors = parts.filter((pt) => pt.role === "door" && pt.material !== "acrylic" && pt.z > 0);
      for (const d of doors) {
        const pullSide = d.x < 0 ? 1 : -1;
        const hx = d.x + pullSide * (d.sx / 2 - Math.min(34, d.sx * 0.14));
        const hLen = clamp(Math.round(d.sy * 0.28), 96, 160);
        const fz = d.z + d.sz / 2;
        addHw({ kind: "handle", name: "Baldinė rankenėlė", finish: pullFinish, shape: "cylinder", cylAxis: "y", x: hx, y: d.y, z: fz + 18, sx: 11, sy: hLen, sz: 11 });
        for (const sy of [-1, 1]) {
          addHw({ kind: "handle_post", name: "Rankenėlės kojelė", finish: pullFinish, shape: "cylinder", cylAxis: "z", x: hx, y: d.y + sy * (hLen * 0.38), z: fz + 9, sx: 8, sy: 8, sz: 18 });
        }
        const hingeX = d.x - pullSide * (d.sx / 2 - 14);
        for (const sy of [-1, 1]) {
          addHw({ kind: "hinge", name: "Soft-Close lankstas Ø35 mm", finish: "steel", shape: "box", x: hingeX, y: d.y + sy * (d.sy * 0.34), z: d.z - d.sz / 2 - 6, sx: 28, sy: 44, sz: 12 });
        }
      }
    }

    // 2. Drawers (chest_drawers, desk_with_drawers, custom_parts): ONLY front drawer faces get bar pulls + interior side ball-bearing slides
    if (arch === "chest_drawers" || arch === "desk_with_drawers" || arch === "custom_parts") {
      const drFinish = p.hwFinish || "brass";
      const drawers = parts.filter((pt) => pt.role === "drawer" && pt.sz <= 30 && pt.z > dims.d * 0.18);
      for (const dr of drawers) {
        const hLen = clamp(Math.round(dr.sx * 0.26), 96, 160);
        const fz = dr.z + dr.sz / 2;
        addHw({ kind: "handle", stage: dr.stage || null, name: "Stalčiaus rankenėlė", finish: drFinish, shape: "cylinder", cylAxis: "x", x: dr.x, y: dr.y, z: fz + 18, sx: hLen, sy: 11, sz: 11 });
        for (const sx of [-1, 1]) {
          addHw({ kind: "handle_post", stage: dr.stage || null, name: "Rankenėlės kojelė", finish: drFinish, shape: "cylinder", cylAxis: "z", x: dr.x + sx * (hLen * 0.38), y: dr.y, z: fz + 9, sx: 8, sy: 8, sz: 18 });
        }
        if (!p.noDrawerSlides) {
          const slideLen = Math.min(dims.d - 64, Math.max(160, Math.round(dims.d * 0.68)));
          const slideZ = Math.max(-dims.d / 2 + 26 + slideLen / 2, dr.z - dr.sz / 2 - slideLen / 2 - 6);
          for (const sx of [-1, 1]) {
            addHw({ kind: "slide", name: "Guolinis stalčiaus bėgelis", finish: "steel", shape: "box", x: dr.x + sx * Math.max(20, dr.sx / 2 - 22), y: dr.y, z: slideZ, sx: 10, sy: 32, sz: slideLen });
          }
        }
      }
    }

    // 3. Hinged Lids (storage_bench, bread_box, squirrel_feeder)
    if (arch === "storage_bench" || arch === "bread_box" || arch === "squirrel_feeder") {
      const topPt = parts.find((pt) => pt.role === "top" || pt.role === "roof");
      if (topPt) {
        const span = Math.min(dims.w * 0.34, topPt.sx * 0.34);
        const hy = arch === "squirrel_feeder" ? dims.h - 24 : topPt.y - topPt.sy / 2;
        const hz = -dims.d / 2 + 10;
        for (const sx of [-1, 1]) {
          addHw({ kind: "hinge", name: arch === "squirrel_feeder" ? "Lauko dangtelio lankstas (nerūd. pl.)" : "Dangčio lankstas su stabdžiu", finish: "brass", shape: "box", x: sx * span, y: hy, z: hz, sx: 34, sy: 14, sz: 18 });
        }
      }
    }

    // 4. Birdhouses & Bat Houses: top rear galvanized hanging bracket + cleaning side pivot screw
    if (["bird_house", "birdhouse_open_front", "birdhouse_wedge", "birdhouse_horizontal", "bat_house"].includes(arch) && !p.isClock) {
      const backPt = parts.find((pt) => pt.role === "back");
      if (backPt) {
        addHw({
          kind: "hook", name: "Cinkuota pakabinimo kilpa / kronšteinas", finish: "steel", shape: "box",
          x: 0, y: backPt.y + backPt.sy / 2 - 12, z: backPt.z - backPt.sz / 2 - 4,
          sx: 24, sy: 34, sz: 6,
        });
      }
      if (arch === "bird_house") {
        const rightWall = parts.find((pt) => pt.role === "side" && pt.x > 0);
        if (rightWall) {
          addHw({
            kind: "screw", name: "Valymo durelių ašinis sraigtas (nerūd. pl.)", finish: "steel", shape: "cylinder", cylAxis: "x",
            x: rightWall.x + rightWall.sx / 2 + 2, y: rightWall.y + rightWall.sy * 0.32, z: rightWall.z,
            sx: 6, sy: 8, sz: 8,
          });
          addHw({
            kind: "screw", name: "Fiksavimo kabliukas / sraigtas", finish: "brass", shape: "cylinder", cylAxis: "x",
            x: rightWall.x + rightWall.sx / 2 + 2, y: rightWall.y - rightWall.sy * 0.32, z: rightWall.z + rightWall.sz * 0.25,
            sx: 6, sy: 8, sz: 8,
          });
        }
      }
    }

    // 5. Hanging Bird Feeders: top stainless eye-hook ring on roof ridge
    if (["feeder_gazebo", "feeder_hopper", "feeder_suet"].includes(arch)) {
      addHw({
        kind: "hook", name: "Nerūdijančio plieno pakabinimo kilpa M6", finish: "steel", shape: "cylinder", cylAxis: "y",
        x: 0, y: dims.h + 10, z: 0, sx: 14, sy: 24, sz: 14,
      });
      addHw({
        kind: "hook_ring", name: "Pakabinimo žiedas / grandinė", finish: "steel", shape: "box",
        x: 0, y: dims.h + 24, z: 0, sx: 22, sy: 16, sz: 6,
      });
    }

    // 6. Pergola: 4 galvanized H/U post-base anchors + carriage bolts
    if (arch === "pergola") {
      const posts = parts.filter((pt) => pt.role === "leg");
      for (const post of posts) {
        addHw({
          kind: "anchor", name: "Cinkuotas stulpo pado inkaras (U-forma)", finish: "steel", shape: "box",
          x: post.x, y: 55, z: post.z, sx: post.sx + 16, sy: 110, sz: post.sz + 16,
        });
        addHw({
          kind: "bolt", name: "Konstrukcinis varžtas M12 su veržle", finish: "black_iron", shape: "cylinder", cylAxis: "z",
          x: post.x, y: dims.h - 210, z: post.z, sx: 22, sy: 22, sz: post.sz + 120,
        });
      }
    }

    // 7. Picnic Table: black-iron M10 carriage bolts through A-frame joints
    if (arch === "picnic_table") {
      const legs = parts.filter((pt) => pt.role === "leg");
      for (const lg of legs) {
        addHw({
          kind: "bolt", name: "Varžtas M10×100 su apvalia galvute ir poveržle", finish: "black_iron", shape: "cylinder", cylAxis: "x",
          x: lg.x, y: dims.h * 0.52, z: lg.z, sx: lg.sx + 22, sy: 18, sz: 18,
        });
      }
    }

    // 8. Roubo Workbench: steel/iron leg-vise spindle screw + T-handle + brass end-knobs
    if (arch === "roubo_workbench" && p.hasVise) {
      const chop = parts.find((pt) => pt.role === "door");
      if (chop) {
        const vy = chop.y + chop.sy * 0.14;
        const vz = chop.z + chop.sz / 2;
        addHw({
          kind: "vise_screw", name: "Spaustuvo trapecinis sraigtas Ø28 mm", finish: "black_iron", shape: "cylinder", cylAxis: "z",
          x: chop.x, y: vy, z: vz + 32, sx: 34, sy: 34, sz: 72,
        });
        addHw({
          kind: "vise_handle", name: "Spaustuvo sukimo rankena", finish: "steel", shape: "cylinder", cylAxis: "x",
          x: chop.x, y: vy, z: vz + 54, sx: 230, sy: 20, sz: 20,
        });
        for (const sx of [-1, 1]) {
          addHw({
            kind: "vise_knob", name: "Rankenos žalvarinis antgalis", finish: "brass", shape: "cylinder", cylAxis: "x",
            x: chop.x + sx * 118, y: vy, z: vz + 54, sx: 22, sy: 30, sz: 30,
          });
        }
      }
    }

    // 9. Rolling Carts & Wheeled Toy Boxes: 4 visible heavy-duty swivel casters under outer deck corners
    if (arch === "lumber_cart" || (arch === "raised_bed" && p.hasFloor && dims.h <= 550 && !p.capTrim)) {
      const cxOff = dims.w / 2 - 46;
      const czOff = arch === "lumber_cart" ? dims.d / 2 - 32 : dims.d / 2 - 50;
      const wheelH = arch === "lumber_cart" ? Math.min(75, Math.round(dims.h * 0.09)) : Math.min(60, Math.round(dims.h * 0.12));
      const wR = Math.max(18, Math.round((wheelH - 8) / 2));
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addHw({
            kind: "caster", name: "Pasukamas ratukas su stabdžiu Ø75 mm", finish: "rubber", shape: "cylinder", cylAxis: "x",
            x: sx * cxOff, y: wR, z: sz * czOff, sx: 28, sy: wR * 2, sz: wR * 2,
          });
          addHw({
            kind: "caster_plate", name: "Ratuko tvirtinimo plokštelė", finish: "steel", shape: "box",
            x: sx * cxOff, y: wR * 2 + 4, z: sz * czOff, sx: 54, sy: 8, sz: 50,
          });
        }
      }
    }

    // 10. Wall-Mounted Shelves & Organizers: rear steel mounting brackets / keyhole plates anchored directly to wood
    if (["floating_shelf", "hex_shelf", "acoustic_panel", "workshop_organizer"].includes(arch)) {
      const upperParts = parts
        .filter((pt) => pt.y >= dims.h * 0.45 && pt.material !== "acrylic")
        .sort((a, b) => b.y - a.y);
      const leftAnchor = upperParts.find((pt) => pt.x <= -10) || upperParts[0] || parts[0];
      const rightAnchor = upperParts.find((pt) => pt.x >= 10) || upperParts[0] || parts[0];
      const targets = leftAnchor === rightAnchor
        ? [{ pt: leftAnchor, sx: -Math.min(leftAnchor.sx * 0.34, dims.w * 0.30) }, { pt: rightAnchor, sx: Math.min(rightAnchor.sx * 0.34, dims.w * 0.30) }]
        : [{ pt: leftAnchor, sx: 0 }, { pt: rightAnchor, sx: 0 }];
      for (const { pt, sx } of targets) {
        addHw({
          kind: "bracket", name: "Paslėptas sieninis laikiklis / kilpa", finish: "steel", shape: "box",
          x: pt.x + sx, y: pt.y, z: pt.z - pt.sz / 2 - 3, sx: 34, sy: 22, sz: 6,
        });
      }
    }

    // 11. Tables, Chairs, Stools, Beds: interior steel corner Z-clips / L-brackets
    if (["apron_table", "trestle_table", "coffee_shelf_table", "chair_slat_back", "stool_bar", "bench_shoe_rack", "platform_bed"].includes(arch)) {
      const legs = parts.filter((pt) => pt.role === "leg").slice(0, 4);
      const topY = arch === "platform_bed" ? Math.round(dims.h * 0.32) : Math.max(80, dims.h - 65);
      for (const lg of legs) {
        addHw({
          kind: "bracket", name: "Plieninis kampinis laikiklis / Z-plokštelė", finish: "steel", shape: "box",
          x: lg.x - Math.sign(lg.x || 1) * (lg.sx / 2 + 10),
          y: Math.min(lg.y + lg.sy / 2 - 20, topY),
          z: lg.z - Math.sign(lg.z || 1) * (lg.sz / 2 + 10),
          sx: 24, sy: 24, sz: 24,
        });
      }
    }

    // 12. Structural fasteners (dowels, screws, confirmat bolts, minifix cams, shelf pins) for ALL projects
    const effectiveJoints = Array.isArray(joints) ? joints.slice() : [];
    if (effectiveJoints.length < 4 && parts.length >= 3) {
      const sides = parts.filter((pt) => pt.role === "side" && pt.sx <= 45);
      const horizontals = parts.filter((pt) => (pt.role === "top" || pt.role === "bottom" || pt.role === "shelf") && pt.sy <= 45);
      for (const sd of sides) {
        for (const hz of horizontals) {
          const touchesX = Math.abs(Math.abs(sd.x - hz.x) - (hz.sx / 2 + sd.sx / 2)) < 25 || (hz.sx >= dims.w * 0.7 && Math.abs(sd.x) > dims.w * 0.25);
          if (!touchesX) continue;
          const jx = sd.x;
          const jy = hz.y;
          const zSpan = Math.min(sd.sz, hz.sz) * 0.34;
          if (hz.role === "shelf") {
            for (const sz of [-1, 1]) {
              effectiveJoints.push({ x: jx - Math.sign(jx || 1) * (sd.sx / 2 + 2), y: jy - hz.sy / 2 - 4, z: hz.z + sz * zSpan, axis: "x", type: "pin", dia: 6, len: 18 });
            }
          } else {
            effectiveJoints.push({ x: jx, y: jy, z: hz.z - zSpan, axis: "x", type: project.joineryKey || "confirmat", dia: 7, len: 48 });
            effectiveJoints.push({ x: jx, y: jy, z: hz.z, axis: "x", type: "dowel", dia: 8, len: 36 });
            effectiveJoints.push({ x: jx, y: jy, z: hz.z + zSpan, axis: "x", type: project.joineryKey || "confirmat", dia: 7, len: 48 });
          }
        }
      }
    }

    if (effectiveJoints.length > 0) {
      const maxShown = Math.min(effectiveJoints.length, 120);
      for (let i = 0; i < maxShown; i++) {
        const j = effectiveJoints[i];
        const jType = j.type || project.joineryKey || "dowel";
        const isDowel = jType === "dowel" || jType === "mt" || jType === "biscuit";
        const isPin = jType === "pin";
        const isMinifix = jType === "minifix";
        const fName = isDowel ? "Medinis kaištis Ø8×40 mm"
          : isPin ? "Lentynos laikiklis / kaištis Ø5 mm"
          : isMinifix ? "Ekscentrikas Minifix Ø15 mm"
          : jType === "confirmat" ? "Konfirmatas Ø7×50 mm"
          : jType === "pocket" ? "Kišeninis medvaržtis Ø4×32 mm"
          : "Konstrukcinis medvaržtis Ø4.5×50 mm";
        const fFinish = isDowel ? "dowel_wood" : (isMinifix ? "brass" : (isPin ? "steel" : (p.hwFinish || "steel")));
        const fKind = isDowel ? "dowel" : (isMinifix ? "minifix" : (isPin ? "bracket" : "screw"));
        const dia = Math.max(7, j.dia || 8);
        const len = Math.max(18, Math.min(55, j.len || 40));
        const ax = j.axis || "x";
        addHw({
          kind: fKind,
          stage: j.stage || null,
          name: fName,
          finish: fFinish,
          shape: "cylinder",
          cylAxis: ax,
          x: j.x,
          y: j.y,
          z: j.z,
          sx: ax === "x" ? len : dia,
          sy: ax === "y" ? len : dia,
          sz: ax === "z" ? len : dia,
        });
      }
    }

    // 13. AI-designed custom hardware (casters, handles, brackets, hinges, rods, etc.)
    if (Array.isArray(p.customHardware)) {
      for (const hw of p.customHardware) {
        addHw({
          kind: hw.kind || "bracket",
          stage: hw.stage || null,
          name: hw.name || "AI Furnitūra",
          finish: hw.finish || p.hwFinish || "steel",
          shape: hw.shape === "cylinder" ? "cylinder" : "box",
          cylAxis: hw.cylAxis || "y",
          x: Number(hw.x) || 0,
          y: Number(hw.y) || 20,
          z: Number(hw.z) || 0,
          sx: Math.max(6, Number(hw.sx) || 20),
          sy: Math.max(6, Number(hw.sy) || 20),
          sz: Math.max(6, Number(hw.sz) || 20),
        });
      }
    }

    return items;
  }

  // ==================== COMPLETE STORE-READY SHOPPING LIST ====================
  function buildShoppingList(project, cutList, nesting, hardwareVisuals, stats) {
    const species = (typeof window !== "undefined" && window.WOOD_SPECIES && window.WOOD_SPECIES[project.wood]) || {
      label: project.woodLabel || "Mediena", eurM3: 1100, eurM2: 34, sheet: project.isSheet,
    };

    // 1. Lumber, Sheets, Dowel Rods & Acrylic Glass (100% synced with nesting.boards!)
    const stockGroups = new Map();
    for (const b of nesting.boards) {
      const key = `${b.stockCat}|${b.thk}|${b.stockW}|${b.stockL}`;
      if (!stockGroups.has(key)) {
        stockGroups.set(key, { stockCat: b.stockCat, thk: b.thk, stockW: b.stockW, stockL: b.stockL, qty: 0, effSum: 0 });
      }
      const g = stockGroups.get(key);
      g.qty += 1;
      g.effSum += b.efficiency;
    }

    const lumber = [];
    for (const g of stockGroups.values()) {
      const avgEff = Math.round(g.effSum / g.qty);
      if (g.stockCat === "dowel") {
        const eur = Math.max(2, Math.round(g.qty * (g.thk >= 24 ? 4.5 : 2.2)));
        const key = `dowel-${g.thk}-${g.stockL}`;
        lumber.push({
          id: key, key,
          name: `Apvali medinė lazdelė Ø${g.thk} × ${g.stockL} mm`,
          spec: `Išpjovimui: ${g.qty} vnt. (${(g.qty * g.stockL / 1000).toFixed(1)} bėg. m)`,
          qty: g.qty,
          qtyLabel: `${g.qty} vnt.`,
          estEur: eur,
        });
      } else if (g.stockCat === "acrylic") {
        const areaM2 = (g.qty * g.stockL * g.stockW) / 1e6;
        const eur = Math.max(4, Math.round(areaM2 * 38));
        const key = `acrylic-${g.thk}-${g.stockW}x${g.stockL}`;
        lumber.push({
          id: key, key,
          name: `Skaidrus organinis stiklas (PMMA) ${g.thk} mm`,
          spec: `Lakštas ${g.stockL} × ${g.stockW} mm (išeiga ${avgEff}%)`,
          qty: g.qty,
          qtyLabel: `${g.qty} vnt.`,
          estEur: eur,
        });
      } else if (g.stockCat === "sheet" && g.thk <= 40) {
        const areaM2 = (g.qty * g.stockL * g.stockW) / 1e6;
        const eur = Math.max(12, Math.round(areaM2 * (species.eurM2 || 34)));
        const key = `sheet-${g.thk}-${g.stockW}x${g.stockL}`;
        lumber.push({
          id: key, key,
          name: `${project.woodLabel} — lakštas ${g.thk} × ${g.stockW} × ${g.stockL} mm`,
          spec: `Plotas ${areaM2.toFixed(2)} m² • Vid. išeiga ${avgEff}%`,
          qty: g.qty,
          qtyLabel: `${g.qty} lakšt.`,
          estEur: eur,
        });
      } else {
        const isBackPanel = g.thk <= 12 && g.stockW >= 350;
        const isGluedPanel = !isBackPanel && g.stockW >= 320;
        const volM3 = (g.qty * Math.min(g.thk, 120) * Math.min(g.stockW, 300) * g.stockL) / 1e9;
        const areaM2 = (g.qty * g.stockL * g.stockW) / 1e6;
        const runM = (g.qty * g.stockL) / 1000;
        const eur = isBackPanel
          ? Math.max(8, Math.round(areaM2 * 14))
          : Math.max(5, Math.round(volM3 * (species.eurM3 || 1100)));
        const kindWord = isBackPanel
          ? "Fanera / HDF nugarėlė"
          : isGluedPanel
            ? "Klijuotas baldų skydas"
            : (g.thk >= 42 && g.stockW <= g.thk * 1.6 ? "Tašas" : "Lenta");
        const key = `lumber-${g.thk}-${g.stockW}x${g.stockL}`;
        lumber.push({
          id: key, key,
          name: isBackPanel
            ? `${kindWord} ${g.thk} × ${g.stockW} × ${g.stockL} mm`
            : `${project.woodLabel} — ${kindWord} ${g.thk} × ${g.stockW} × ${g.stockL} mm`,
          spec: isBackPanel || isGluedPanel
            ? `Plotas ${areaM2.toFixed(2)} m² • Vid. išeiga ${avgEff}%`
            : `Viso ${runM.toFixed(1)} bėg. m • Vid. išeiga ${avgEff}%`,
          qty: g.qty,
          qtyLabel: isBackPanel || isGluedPanel ? `${g.qty} skyd.` : `${g.qty} vnt.`,
          estEur: eur,
        });
      }
    }

    // 2. Hardware & Fasteners (exact counts from 3D hardwareVisuals + carpentry-matched screws/dowels)
    const hardware = [];
    const avgThk = Math.round(cutList.reduce((s, c) => s + c.thk, 0) / Math.max(1, cutList.length));
    const isOutdoor = project.category === "outdoor" || project.category === "birds";
    const screwLen = avgThk <= 18 ? 35 : avgThk <= 24 ? 45 : avgThk <= 36 ? 60 : 90;
    const screwDia = screwLen >= 80 ? "6,0" : screwLen >= 55 ? "5,0" : screwLen >= 45 ? "4,0" : "3,5";
    const jKey = project.joineryKey;
    const fastenerQty = Math.max(12, Math.ceil((stats.totalParts * 3) / 4) * 4);

    if (jKey === "dowel") {
      hardware.push({ id: "hw-dowel", key: "hw-dowel", name: `Rifliuoti buko kaiščiai Ø${avgThk >= 24 ? 10 : 8}×40 mm`, spec: "Klijuojamoms kaištinėms jungtims", qty: fastenerQty, qtyLabel: `${fastenerQty} vnt.`, estEur: Math.max(3, Math.round(fastenerQty * 0.08)) });
    } else if (jKey === "pocket") {
      hardware.push({ id: "hw-kreg", key: "hw-kreg", name: `Paslėptų jungčių sraigčiai Kreg ${screwLen} mm`, spec: "15° gręžimui su poveržlės galvute", qty: fastenerQty, qtyLabel: `${fastenerQty} vnt.`, estEur: Math.max(5, Math.round(fastenerQty * 0.14)) });
    } else if (jKey === "bolt" || isOutdoor) {
      hardware.push({ id: "hw-screw-out", key: "hw-screw-out", name: `Nerūdijančio plieno A2 / C4 sraigčiai TORX Ø${screwDia}×${screwLen} mm`, spec: "Atsparūs lauko drėgmei ir korozijai", qty: fastenerQty, qtyLabel: `${fastenerQty} vnt.`, estEur: Math.max(4, Math.round(fastenerQty * 0.12)) });
    } else {
      hardware.push({ id: "hw-screw-in", key: "hw-screw-in", name: `Medvaržčiai TORX Ø${screwDia}×${screwLen} mm`, spec: "Su daliniu sriegiu pritraukimui", qty: fastenerQty, qtyLabel: `${fastenerQty} vnt.`, estEur: Math.max(3, Math.round(fastenerQty * 0.08)) });
    }

    // Count real placed 3D hardware visuals cleanly by kind
    const countKind = (k) => hardwareVisuals.filter((h) => h.kind === k).length;
    const nHandles = countKind("handle");
    const nHinges = countKind("hinge");
    const nSlides = countKind("slide");
    const nHooks = countKind("hook");
    const nAnchors = countKind("anchor");
    const nBolts = countKind("bolt");
    const nCasters = countKind("caster");
    const nVise = countKind("vise_screw");
    const nBrackets = countKind("bracket");

    if (nHandles > 0) hardware.push({ id: "hw-handles", key: "hw-handles", in3D: true, name: "Baldinės rankenėlės (su M4 varžtais)", spec: "Matomos 3D modelyje ir 2D brėžinyje", qty: nHandles, qtyLabel: `${nHandles} vnt.`, estEur: nHandles * 4 });
    if (nHinges > 0) hardware.push({ id: "hw-hinges", key: "hw-hinges", in3D: true, name: isOutdoor ? "Nerūdijančio plieno dangtelio lankstai" : "Baldų lankstai Soft-Close (Ø35 mm)", spec: "Su tvirtinimo plokštelėmis", qty: nHinges, qtyLabel: `${nHinges} vnt.`, estEur: nHinges * 3 });
    if (nSlides > 0) hardware.push({ id: "hw-slides", key: "hw-slides", in3D: true, name: "Pilno ištraukimo guoliniai bėgeliai", spec: `Ilgis ~${Math.round(Math.max(250, project.dims.d * 0.72) / 50) * 50} mm`, qty: Math.ceil(nSlides / 2), qtyLabel: `${Math.ceil(nSlides / 2)} poros`, estEur: Math.ceil(nSlides / 2) * 9 });
    if (nHooks > 0) hardware.push({ id: "hw-hooks", key: "hw-hooks", in3D: true, name: project.archetype.startsWith("feeder") ? "Nerūdijančio plieno pakabinimo kilpa M6 + grandinėlė" : "Cinkuotas pakabinimo kronšteinas / kilpa", spec: "Tvirtinimui prie medžio ar šakos", qty: nHooks, qtyLabel: `${nHooks} vnt.`, estEur: nHooks * 3 });
    if (nAnchors > 0) hardware.push({ id: "hw-anchors", key: "hw-anchors", in3D: true, name: "Cinkuoti stulpų pado inkarai (U-forma)", spec: "Apsauga nuo grunto drėgmės", qty: nAnchors, qtyLabel: `${nAnchors} vnt.`, estEur: nAnchors * 12 });
    if (nBolts > 0) hardware.push({ id: "hw-bolts", key: "hw-bolts", in3D: true, name: "Konstrukciniai varžtai M10/M12 su poveržlėmis ir veržlėmis", spec: "Pagrindiniams apkrovos mazgams", qty: nBolts, qtyLabel: `${nBolts} vnt.`, estEur: Math.max(4, Math.round(nBolts * 1.5)) });
    if (nCasters > 0) hardware.push({ id: "hw-casters", key: "hw-casters", in3D: true, name: "Pasukami dirbtuvių ratukai su stabdžiu Ø75 mm", spec: "Guminė danga, apkrova po 50 kg", qty: nCasters, qtyLabel: `${nCasters} vnt.`, estEur: nCasters * 6 });
    if (nVise > 0) hardware.push({ id: "hw-vise", key: "hw-vise", in3D: true, name: "Staliaus kojų spaustuvo sraigto mechanizmas Ø28 mm", spec: "Trapecinis sriegis + sukimo rankena", qty: 1, qtyLabel: "1 kompl.", estEur: 48 });
    if (nBrackets > 0) hardware.push({ id: "hw-brackets", key: "hw-brackets", in3D: true, name: "Plieniniai tvirtinimo kampuočiai / Z-plokštelės", spec: "Paslėptam stalviršio ar sieniniam fiksavimui", qty: nBrackets, qtyLabel: `${nBrackets} vnt.`, estEur: Math.max(3, Math.round(nBrackets * 1.2)) });

    // 3. Glue, Sanding & Finishing Consumables
    const glueVol = stats.totalAreaM2 > 2.5 ? "500 ml" : "250 ml";
    const finishVol = stats.totalAreaM2 > 3.0 ? "1,0 L" : stats.totalAreaM2 > 1.2 ? "0,5 L" : "0,25 L";
    const finishEur = stats.totalAreaM2 > 3.0 ? 22 : stats.totalAreaM2 > 1.2 ? 14 : 9;
    const consumables = [
      { id: "con-glue", key: "con-glue", name: isOutdoor ? "Vandeniui atsparūs medienos klijai PVA D4 / PU" : "Medienos klijai PVA D3", spec: isOutdoor ? "Atsparūs lietui ir šalčiui" : "Vidaus baldų sujungimams", qty: 1, qtyLabel: glueVol, estEur: glueVol === "500 ml" ? 9 : 6 },
      { id: "con-sand", key: "con-sand", name: "Šlifavimo popierius / diskeliai P80 → P120 → P180 → P240", spec: "Paviršių ir briaunų paruošimui", qty: 1, qtyLabel: "1 kompl.", estEur: 5 },
      { id: "con-finish", key: "con-finish", name: project.finish, spec: `Padengimo plotas ~${stats.totalAreaM2} m² (2 sluoksniai)`, qty: 1, qtyLabel: finishVol, estEur: finishEur },
    ];

    const totalLumberEur = lumber.reduce((s, x) => s + x.estEur, 0);
    const totalHardwareEur = hardware.reduce((s, x) => s + x.estEur, 0);
    const totalConsumablesEur = consumables.reduce((s, x) => s + x.estEur, 0);

    return {
      lumber,
      hardware,
      consumables,
      totals: {
        lumberEur: Math.round(totalLumberEur),
        hardwareEur: Math.round(totalHardwareEur),
        consumablesEur: Math.round(totalConsumablesEur),
        grandEur: Math.round(totalLumberEur + totalHardwareEur + totalConsumablesEur),
      },
    };
  }

  function buildHardwareAndSteps(project, cutList, joints, totalParts, shoppingList) {
    const hw = shoppingList.hardware.concat(shoppingList.consumables).map((x) => ({
      item: x.name,
      qty: x.qtyLabel,
      spec: x.spec,
      estEur: x.estEur,
    }));

    const steps = [
      {
        title: "1. Ruošinių paruošimas ir aklimatizacija",
        detail: `Patikrinkite medienos drėgnį (${project.category === "outdoor" || project.category === "birds" ? "14–18 % lauko sąlygoms" : "8–10 % vidaus baldams"}). Supjaukite ${cutList.length} pozicijų ruošinius pagal pjovimo sąrašą palikdami 3 mm pjūklo taką ir sužymėkite raides (A–${cutList[cutList.length - 1].code}) pieštuku ant vidinių pusių.`,
      },
      {
        title: "2. Bazinės plokštumos ir kalibravimas",
        detail: `Suformuokite tikslius 90° kampus tarp bazinio paviršiaus ir briaunos. Patikrinkite vienodų porinių detalių (${cutList[0].name}) ilgius — nuokrypis neturi viršyti ±0,5 mm, kad gaminys neklibėtų.`,
      },
      {
        title: `3. Jungčių formavimas: ${project.joinery}`,
        detail: `Pažymėkite jungčių ašis naudodami žymėjimo rėžtuką. Atlikite bandomąjį sausą surinkimą („Dry-Fit“) be klijų ir įstrižainėmis patikrinkite rėmo statmenumą (įstrižainės turi sutapti 1 mm tikslumu).`,
      },
      {
        title: "4. Pirminis vidinių plokštumų šlifavimas",
        detail: "Nušlifuokite sunkiai prieinamas vidines briaunas ir kampus grūdėtumu P120 → P180 dar prieš galutinį klijavimą — tai sutaupys pusę apdailos laiko ir išvengsite klijų dėmių po alyva.",
      },
      {
        title: "5. Galutinis surinkimas ir furnitūros montavimas",
        detail: `Sujunkite mazgus naudodami lygiagrečius spaustuvus, drėgna šluoste nuvalykite klijus ir sumontuokite furnitūrą (${shoppingList.hardware.map((h) => h.name.split("(")[0].trim()).slice(0, 2).join(", ")}).`,
      },
      {
        title: `6. Briaunų nusklembimas ir apdaila (${project.finish})`,
        detail: "Švelniai suapvalinkite aštrias briaunas R2 freza arba P180 šlifavimo kaladėle, nuvalykite dulkes ir padenkite paviršių dviem plonais sluoksniais išilgai medienos pluošto.",
      },
    ];

    const finalSteps = Array.isArray(project.customSteps) && project.customSteps.length > 0 ? project.customSteps : steps;
    return { hw, steps: finalSteps };
  }

  function buildProjectAssembly(project, customDims) {
    const ctx = createBuilderContext(project, customDims);
    const fn = BUILDERS[project.archetype] || BUILDERS.apron_table;
    fn(ctx, project);

    // Normalize floor Y so minimum part bottom touches Y=0 cleanly
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of ctx.parts) {
      const halfY = (Math.abs(Math.cos(pt.rx)) * Math.abs(Math.cos(pt.rz)) * pt.sy + Math.abs(Math.sin(pt.rx)) * pt.sz + Math.abs(Math.sin(pt.rz)) * pt.sx) / 2;
      if (pt.y - halfY < minY) minY = pt.y - halfY;
      if (pt.y + halfY > maxY) maxY = pt.y + halfY;
    }
    if (isFinite(minY) && Math.abs(minY) > 0.5) {
      for (const pt of ctx.parts) pt.y = round1(pt.y - minY);
      for (const j of ctx.joints) j.y = round1(j.y - minY);
    }

    // Group identical parts into Cut List codes A, B, C...
    const groups = new Map();
    for (const pt of ctx.parts) {
      const key = `${pt.name}|${pt.cutL}|${pt.cutW}|${pt.cutT}|${pt.material}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          name: pt.name,
          role: pt.role,
          shape: pt.shape || "box",
          material: pt.material,
          len: pt.cutL,
          wid: pt.cutW,
          thk: pt.cutT,
          grain: pt.grain,
          bevelDeg: pt.bevelDeg || 0,
          holeDia: pt.holes && pt.holes.length > 0 ? Math.round(pt.holes[0].r * 2) : 0,
          qty: 0,
          partUids: [],
        });
      }
      const g = groups.get(key);
      if (pt.bevelDeg > g.bevelDeg) g.bevelDeg = pt.bevelDeg;
      if (pt.holes && pt.holes.length > 0 && !g.holeDia) g.holeDia = Math.round(pt.holes[0].r * 2);
      g.qty += 1;
      g.partUids.push(pt.uid);
    }

    // Sort Cut List: primary structural / largest pieces first
    const cutList = Array.from(groups.values()).sort((a, b) => b.len * b.wid * b.thk - a.len * a.wid * a.thk);
    const codeByKey = new Map();
    cutList.forEach((item, idx) => {
      item.code = codeFromIndex(idx);
      item.areaM2 = +(item.qty * (item.len / 1000) * (item.wid / 1000)).toFixed(3);
      item.volM3 = +(item.qty * (item.len / 1000) * (item.wid / 1000) * (item.thk / 1000)).toFixed(4);
      codeByKey.set(item.key, item.code);
    });

    for (const pt of ctx.parts) {
      const key = `${pt.name}|${pt.cutL}|${pt.cutW}|${pt.cutT}|${pt.material}`;
      pt.code = codeByKey.get(key) || "A";
    }

    const totalVolM3 = +cutList.reduce((s, c) => s + c.volM3, 0).toFixed(4);
    const totalAreaM2 = +cutList.reduce((s, c) => s + c.areaM2, 0).toFixed(2);
    const baseStats = {
      totalParts: ctx.parts.length,
      uniqueCodes: cutList.length,
      totalVolM3,
      totalAreaM2,
      weightKg: Math.max(0.4, +(totalVolM3 * (project.wood === "pine" ? 480 : 680)).toFixed(1)),
    };

    const nesting = computeNesting(cutList, project.isSheet);
    const hardwareVisuals = generateHardwareVisuals(project, ctx.parts, { w: ctx.W, d: ctx.D, h: ctx.H }, ctx.joints);
    const shoppingList = buildShoppingList(project, cutList, nesting, hardwareVisuals, baseStats);
    baseStats.estCostEur = shoppingList.totals.grandEur;
    const { hw, steps } = buildHardwareAndSteps(project, cutList, ctx.joints, ctx.parts.length, shoppingList);

    return {
      project,
      dims: { w: ctx.W, d: ctx.D, h: ctx.H },
      parts: ctx.parts,
      joints: ctx.joints,
      subDims: ctx.subDims,
      cutList,
      nesting,
      hardwareVisuals,
      shoppingList,
      hardware: hw,
      steps,
      stats: baseStats,
    };
  }

  const API = { buildProjectAssembly, BUILDERS };
  if (typeof window !== "undefined") window.GeometryEngine = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
