// Co-designed Custom Projects (AI + Meistras) — Balta dažyta MDF kūdikio lovelė (pusiau modernus / Art Deco, juoda matinė furnitūra)
(function () {
  "use strict";

  function buildBabyCribIteration(opts) {
    const W = opts.w;
    const D = opts.d;
    const H = opts.h;
    const t = 18; // 18 mm MDF
    const postT = 36; // 2x18 mm suklijuotas MDF kampinis statramstis
    const legH = opts.legH || 150;
    const mattY = opts.mattY || 260;
    const railH = 42;
    const topY = H - railH;
    const inW = W - 2 * postT;
    const inD = D - 2 * postT;

    const parts = [];
    const joints = [];
    const hardware = [];

    const px = W / 2 - postT / 2;
    const pz = D / 2 - postT / 2;

    // 1. 4 Corner Posts (or raised above casters)
    const postStartY = opts.hasCasters ? 54 : 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Kampinė koja (2×18 mm MDF)",
          role: "leg",
          x: sx * px,
          y: (postStartY + H) / 2,
          z: sz * pz,
          sx: postT,
          sy: H - postStartY,
          sz: postT,
          grain: "y",
        });

        // Matte black M6x50 bolts + Ø8 wooden dowels at top & bottom rails
        joints.push({ x: sx * (px - postT / 2), y: topY + railH / 2, z: sz * pz, axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ x: sx * (px - postT / 2), y: topY + railH / 2 - 14, z: sz * pz, axis: "x", type: "dowel", dia: 8, len: 36 });
        joints.push({ x: sx * (px - postT / 2), y: legH + railH / 2, z: sz * pz, axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ x: sx * px, y: topY + railH / 2, z: sz * (pz - postT / 2), axis: "z", type: "bolt", dia: 7, len: 48 });
        joints.push({ x: sx * px, y: legH + railH / 2, z: sz * (pz - postT / 2), axis: "z", type: "bolt", dia: 7, len: 48 });
        joints.push({ x: sx * px, y: legH + railH / 2 + 14, z: sz * (pz - postT / 2), axis: "z", type: "dowel", dia: 8, len: 36 });

        // Matte black metal corner L-bracket under mattress frame
        hardware.push({
          kind: "bracket",
          name: "Juodas matinis kampainis (L-laikiklis)",
          finish: "black_iron",
          shape: "box",
          x: sx * (px - postT / 2 - 10),
          y: mattY - 18,
          z: sz * (pz - postT / 2 - 10),
          sx: 22,
          sy: 22,
          sz: 22,
        });
      }
    }

    // 2. End Panels (Art Deco stepped or slatted ends)
    for (const sx of [-1, 1]) {
      const ex = sx * (W / 2 - postT / 2);
      if (opts.solidEnds) {
        const endTop = H + (opts.artDecoCrown ? 45 : 0);
        parts.push({
          name: "Art Deco galvūgalio / kojūgalio skydas",
          role: "side",
          x: ex,
          y: (legH + H) / 2,
          z: 0,
          sx: t,
          sy: H - legH,
          sz: inD,
          grain: "y",
        });
        // Art Deco stepped crown + vertical fluted pilasters
        if (opts.artDecoCrown) {
          parts.push({
            name: "Art Deco laiptuota karūna",
            role: "top",
            x: ex,
            y: H + 18,
            z: 0,
            sx: t + 8,
            sy: 36,
            sz: inD * 0.62,
            grain: "z",
          });
          for (const fz of [-inD * 0.24, 0, inD * 0.24]) {
            parts.push({
              name: "Art Deco vertikalus piliastras",
              role: "slat",
              x: ex + sx * 6,
              y: (legH + H) / 2,
              z: fz,
              sx: 10,
              sy: H - legH - 24,
              sz: 34,
              grain: "y",
            });
          }
        }
      } else {
        // Slatted ends
        parts.push({
          name: "Galinis viršutinis bėgis",
          role: "rail",
          x: ex, y: topY + railH / 2, z: 0,
          sx: t, sy: railH, sz: inD, grain: "z",
        });
        parts.push({
          name: "Galinis apatinis bėgis",
          role: "rail",
          x: ex, y: legH + railH / 2, z: 0,
          sx: t, sy: railH, sz: inD, grain: "z",
        });
        const endCount = 6;
        const slatW = 24;
        const gap = (inD - endCount * slatW) / (endCount + 1);
        for (let i = 0; i < endCount; i++) {
          const zc = -inD / 2 + gap * (i + 1) + i * slatW + slatW / 2;
          parts.push({
            name: "Galinės grotelės strypas",
            role: "slat",
            x: ex, y: (legH + railH + topY) / 2, z: zc,
            sx: 16, sy: topY - (legH + railH), sz: slatW, grain: "y",
          });
        }
      }
    }

    // 3. Long Front & Back Rails + Vertical Safety Slats (gap <= 56 mm)
    const sidesToBuild = opts.openFront ? [-1] : [-1, 1];
    for (const sz of sidesToBuild) {
      const rz = sz * (D / 2 - postT / 2);
      parts.push({
        name: sz > 0 ? "Priekinis viršutinis bėgis" : "Galinis ilginis viršutinis bėgis",
        role: "rail",
        x: 0, y: topY + railH / 2, z: rz,
        sx: inW, sy: railH, sz: t, grain: "x",
      });
      parts.push({
        name: sz > 0 ? "Priekinis apatinis bėgis" : "Galinis ilginis apatinis bėgis",
        role: "rail",
        x: 0, y: legH + railH / 2, z: rz,
        sx: inW, sy: railH, sz: t, grain: "x",
      });

      const slatW = 24;
      const maxGap = 56;
      const count = Math.min(16, Math.max(8, Math.floor((inW - maxGap) / (slatW + maxGap))));
      const gap = (inW - count * slatW) / (count + 1);
      for (let i = 0; i < count; i++) {
        const xc = -inW / 2 + gap * (i + 1) + i * slatW + slatW / 2;
        parts.push({
          name: "Apsauginės grotelės strypas",
          role: "slat",
          x: xc, y: (legH + railH + topY) / 2, z: rz,
          sx: slatW, sy: topY - (legH + railH), sz: 16, grain: "y",
        });
      }
    }

    // Optional Toddler Low Guard Rail when openFront (2-in-1)
    if (opts.openFront) {
      const fz = D / 2 - postT / 2;
      parts.push({
        name: "Pažemintas apsauginis bortelis (2-in-1)",
        role: "rail",
        x: -inW * 0.18, y: mattY + 135, z: fz,
        sx: inW * 0.64, sy: 180, sz: t, grain: "x",
      });
    }

    // 4. Mattress Frame + Support Slats
    for (const sz of [-1, 1]) {
      parts.push({
        name: "Čiužinio rėmo sija",
        role: "apron",
        x: 0, y: mattY - 16, z: sz * (D / 2 - postT - 12),
        sx: inW, sy: 32, sz: 22, grain: "x",
      });
    }
    const nBase = 9;
    const baseSpan = inW - 24;
    for (let i = 0; i < nBase; i++) {
      const bx = -baseSpan / 2 + 26 + i * ((baseSpan - 52) / (nBase - 1));
      parts.push({
        name: "Čiužinio dugno grotelė",
        role: "shelf",
        x: bx, y: mattY + 8, z: 0,
        sx: 52, sy: 16, sz: inD, grain: "z",
      });
    }

    // 5. Optional Plinth (Cokolis)
    if (opts.hasPlinth) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Art Deco cokolio juosta",
          role: "apron",
          x: 0, y: legH / 2, z: sz * (D / 2 - postT / 2),
          sx: inW, sy: legH, sz: t, grain: "x",
        });
      }
    }

    // 6. Optional 2 Under-Crib Drawers with Matte Black Handles & Steel Slides
    if (opts.hasDrawers) {
      const drH = legH + 45;
      const drW = Math.round((inW - 18) / 2);
      const drY = drH / 2 + 12;
      for (const sx of [-1, 1]) {
        const dx = sx * (drW / 2 + 4);
        parts.push({
          name: "Apatinio stalčiaus fasadas (balta MDF)",
          role: "drawer",
          x: dx, y: drY, z: D / 2 - 12,
          sx: drW, sy: drH, sz: t, grain: "x",
        });
        parts.push({
          name: "Stalčiaus dėžės dugnas",
          role: "drawer",
          x: dx, y: 22, z: 0,
          sx: drW - 24, sy: 12, sz: D - 90, grain: "x",
        });
      }
    }

    // 7. Optional 4 Matte Black Swivel Casters with Brakes
    if (opts.hasCasters) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          hardware.push({
            kind: "caster",
            name: "Juodas matinis ratukas su stabdžiu Ø50 mm",
            finish: "rubber",
            shape: "cylinder",
            cylAxis: "x",
            x: sx * px, y: 25, z: sz * pz,
            sx: 24, sy: 50, sz: 50,
          });
          hardware.push({
            kind: "caster_plate",
            name: "Ratuko tvirtinimo plokštelė (juoda)",
            finish: "black_iron",
            shape: "box",
            x: sx * px, y: 52, z: sz * pz,
            sx: 38, sy: 6, sz: 38,
          });
        }
      }
    }

    return {
      id: opts.id,
      code: opts.code,
      title: opts.title,
      enTags: "baby crib art deco white mdf black hardware",
      category: "custom",
      categoryName: "Mano projektai (AI + Meistras)",
      archetype: "custom_parts",
      difficulty: opts.difficulty || "Vidutinis",
      hours: opts.hours,
      wood: "mdf_white",
      woodLabel: "MDF Dažytas (Balta matinis)",
      isSheet: true,
      joineryKey: "bolt",
      joinery: "Juodi matiniai M6×50 baldų varžtai + kaiščiai Ø8×40",
      finish: "Gruntuotas MDF + 2× balta matinė poliuretaninė emalė (saugūs dažai EN 71-3)",
      dims: { w: W, d: D, h: H },
      params: {
        boardT: 18,
        topT: 18,
        hwFinish: "black_iron",
        showFasteners: true,
        origW: W,
        origD: D,
        origH: H,
        customParts: parts,
        customJoints: joints,
        customHardware: hardware,
      },
      isCustomStudio: true,
      summary: opts.summary,
    };
  }

  const CUSTOM_PROJECTS = [
    buildBabyCribIteration({
      id: 9501,
      code: "KR-01",
      title: "Art Deco kūdikio lovelė (balta MDF, laiptuoti galai)",
      w: 1250, d: 650, h: 900, legH: 150, mattY: 260,
      solidEnds: true, artDecoCrown: true,
      difficulty: "Vidutinis", hours: 9.0,
      summary: "Iteracija 1 (Art Deco): 18 mm balta dažyta MDF su laiptuotomis Art Deco karūnomis ir vertikaliais piliastrais (frezuota Makita Maža freza R2). Tvirtinimas: juodi matiniai M6 varžtai, Ø8 kaiščiai ir juodi kampainiai.",
    }),
    buildBabyCribIteration({
      id: 9502,
      code: "KR-02",
      title: "Pusiau moderni kūdikio lovelė su grotelėmis visose pusėse",
      w: 1250, d: 650, h: 880, legH: 150, mattY: 250,
      solidEnds: false, artDecoCrown: false,
      difficulty: "Vidutinis", hours: 7.5,
      summary: "Iteracija 2 (Lengvas pusiau modernus): lengvesnė konstrukcija su grotelėmis visose 4 pusėse, siaurapjūkliu ir diskiniu pjūklu išpjautos detalės, juoda matinė furnitūra ir matomi Ø8 kaiščiai.",
    }),
    buildBabyCribIteration({
      id: 9503,
      code: "KR-03",
      title: "Art Deco lovelė su 2 apatiniais stalčiais ir juodomis rankenėlėmis",
      w: 1250, d: 650, h: 940, legH: 185, mattY: 310,
      solidEnds: true, artDecoCrown: true, hasDrawers: true,
      difficulty: "Meistras", hours: 12.5,
      summary: "Iteracija 3 (Funkcionali su stalčiais): paaukštintas čiužinio pagrindas ir 2 talpūs stalčiai ant guolinių bėgelių su juodomis matinėmis rankenėlėmis.",
    }),
    buildBabyCribIteration({
      id: 9504,
      code: "KR-04",
      title: "Mobili pusiau moderni lovelė ant juodų ratukų su stabdžiais",
      w: 1250, d: 650, h: 910, legH: 155, mattY: 265,
      solidEnds: true, artDecoCrown: false, hasCasters: true,
      difficulty: "Vidutinis", hours: 8.5,
      summary: "Iteracija 4 (Mobili ant ratukų): ant 4 juodų matinių Ø50 mm ratukų su stabdžiais — patogu perstumti tarp kambarių, pilnai dažyta balta MDF su juodais varžtais.",
    }),
    buildBabyCribIteration({
      id: 9505,
      code: "KR-05",
      title: "Art Deco „2-in-1“ lovelė su cokoliu ir pažemintu borteliu",
      w: 1440, d: 740, h: 920, legH: 140, mattY: 250,
      solidEnds: true, artDecoCrown: true, hasPlinth: true, openFront: true,
      difficulty: "Meistras", hours: 10.5,
      summary: "Iteracija 5 (2-in-1 paaugusiam vaikui, 140×70 cm čiužiniui): Art Deco laiptuotas galvūgalis su cokoliu ir pažemintu apsauginiu borteliu.",
    }),
  ];

  if (typeof window !== "undefined" && Array.isArray(window.CATALOG_PROJECTS)) {
    window.CATALOG_PROJECTS = CUSTOM_PROJECTS.concat(window.CATALOG_PROJECTS);
  }
})();
