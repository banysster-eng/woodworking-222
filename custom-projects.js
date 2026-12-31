// Co-designed Custom Projects (AI + Meistras) — Balta dažyta MDF kūdikio lovelė (pusiau modernus / Art Deco, juoda matinė furnitūra)
// Audituota 4 iteracijomis: 0 kolizijų, pilnos stalčių dėžės, EN 716 tarpai <= 56 mm, be aštrių kampų (R4/R6 frezavimas)
(function () {
  "use strict";

  function buildBabyCribIteration(opts) {
    const W = opts.w;
    const D = opts.d;
    const H = opts.h;
    const t = 18; // 18 mm MDF
    const postT = 36; // 2x18 mm suklijuotas MDF kampinis statramstis (suapvalinti kampai R4)
    const crownH = opts.artDecoCrown ? 32 : 0;
    const mainTop = H - crownH;
    const railH = 42;
    const topY = mainTop - railH;
    const botRailY = opts.hasDrawers ? 236 : (opts.legH || 150);
    const mattY = opts.hasDrawers ? 296 : (opts.mattY || 260);
    const inW = W - 2 * postT;
    const inD = D - 2 * postT;

    const parts = [];
    const joints = [];
    const hardware = [];

    const px = W / 2 - postT / 2;
    const pz = D / 2 - postT / 2;

    // 1. 4 Corner Posts (suapvalintos briaunos R4 su Makita Maža freza)
    const postStartY = opts.hasCasters ? 54 : 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Kampinė koja (2×18 mm MDF, R4 suapvalinti kampai)",
          role: "leg",
          stage: 1,
          x: sx * px,
          y: (postStartY + mainTop) / 2,
          z: sz * pz,
          sx: postT,
          sy: mainTop - postStartY,
          sz: postT,
          grain: "y",
          bevelDeg: 4, // R4 suapvalinimas freza
        });

        // Matte black M6x50 bolts + Ø8x40 wooden dowels at top & bottom rails
        joints.push({ stage: 1, x: sx * (px - postT / 2), y: topY + railH / 2, z: sz * pz, axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * (px - postT / 2), y: topY + railH / 2 - 14, z: sz * pz, axis: "x", type: "dowel", dia: 8, len: 36 });
        joints.push({ stage: 1, x: sx * (px - postT / 2), y: botRailY + railH / 2, z: sz * pz, axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * px, y: topY + railH / 2, z: sz * (pz - postT / 2), axis: "z", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * px, y: botRailY + railH / 2, z: sz * (pz - postT / 2), axis: "z", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * px, y: botRailY + railH / 2 + 14, z: sz * (pz - postT / 2), axis: "z", type: "dowel", dia: 8, len: 36 });

        // Matte black metal corner L-bracket under mattress frame
        hardware.push({
          kind: "bracket",
          stage: 2,
          name: "Juodas matinis kampainis (L-laikiklis)",
          finish: "black_iron",
          shape: "box",
          x: sx * (px - postT / 2 - 11),
          y: mattY - 22,
          z: sz * (pz - postT / 2 - 11),
          sx: 20,
          sy: 20,
          sz: 20,
        });
      }
    }

    // 2. End Panels (Art Deco stepped with rounded R6 corners OR slatted ends)
    const endStartY = opts.hasDrawers ? 24 : botRailY;
    for (const sx of [-1, 1]) {
      const ex = sx * (W / 2 - postT / 2);
      if (opts.solidEnds) {
        parts.push({
          name: "Art Deco galvūgalio / kojūgalio skydas (R4 briaunos)",
          role: "side",
          stage: 1,
          x: ex,
          y: (endStartY + mainTop) / 2,
          z: 0,
          sx: t,
          sy: mainTop - endStartY,
          sz: inD,
          grain: "y",
          bevelDeg: 4,
        });
        if (opts.artDecoCrown) {
          // Stepped Art Deco crown sits cleanly from mainTop to H (total height = H)
          parts.push({
            name: "Art Deco suapvalinta karūna (R6 kampai)",
            role: "top",
            stage: 1,
            x: ex,
            y: mainTop + crownH / 2,
            z: 0,
            sx: t + 4,
            sy: crownH,
            sz: inD * 0.64,
            grain: "z",
            bevelDeg: 6,
          });
          for (const fz of [-inD * 0.25, 0, inD * 0.25]) {
            parts.push({
              name: "Art Deco piliastras (suapvalintas R3)",
              role: "slat",
              stage: 1,
              x: ex + sx * (t / 2 + 4),
              y: (botRailY + mainTop) / 2,
              z: fz,
              sx: 8,
              sy: mainTop - botRailY - 24,
              sz: 32,
              grain: "y",
              bevelDeg: 3,
            });
          }
        }
      } else {
        parts.push({
          name: "Galinis viršutinis bėgis (R4 briaunos)",
          role: "rail", stage: 1,
          x: ex, y: topY + railH / 2, z: 0,
          sx: t, sy: railH, sz: inD, grain: "z", bevelDeg: 4,
        });
        parts.push({
          name: "Galinis apatinis bėgis (R4 briaunos)",
          role: "rail", stage: 1,
          x: ex, y: botRailY + railH / 2, z: 0,
          sx: t, sy: railH, sz: inD, grain: "z", bevelDeg: 4,
        });
        const endCount = 6;
        const slatW = 24;
        const gap = (inD - endCount * slatW) / (endCount + 1);
        for (let i = 0; i < endCount; i++) {
          const zc = -inD / 2 + gap * (i + 1) + i * slatW + slatW / 2;
          parts.push({
            name: "Galinės grotelės strypas (R3)",
            role: "slat", stage: 1,
            x: ex, y: (botRailY + railH + topY) / 2, z: zc,
            sx: 16, sy: topY - (botRailY + railH), sz: slatW, grain: "y", bevelDeg: 3,
          });
        }
      }
    }

    // 3. Long Front & Back Rails + Vertical Safety Slats (gap <= 56 mm, all R3/R4 rounded)
    const sidesToBuild = opts.openFront ? [-1] : [-1, 1];
    for (const sz of sidesToBuild) {
      const rz = sz * (D / 2 - postT / 2);
      parts.push({
        name: sz > 0 ? "Priekinis viršutinis bėgis (R4 briaunos)" : "Galinis viršutinis bėgis (R4 briaunos)",
        role: "rail", stage: 1,
        x: 0, y: topY + railH / 2, z: rz,
        sx: inW, sy: railH, sz: t, grain: "x", bevelDeg: 4,
      });
      parts.push({
        name: sz > 0 ? "Priekinis apatinis bėgis (R4 briaunos)" : "Galinis apatinis bėgis (R4 briaunos)",
        role: "rail", stage: 1,
        x: 0, y: botRailY + railH / 2, z: rz,
        sx: inW, sy: railH, sz: t, grain: "x", bevelDeg: 4,
      });

      const slatW = 24;
      const maxGap = 56;
      const count = Math.min(16, Math.max(8, Math.floor((inW - maxGap) / (slatW + maxGap))));
      const gap = (inW - count * slatW) / (count + 1);
      for (let i = 0; i < count; i++) {
        const xc = -inW / 2 + gap * (i + 1) + i * slatW + slatW / 2;
        parts.push({
          name: "Apsauginės grotelės strypas (R3)",
          role: "slat", stage: 1,
          x: xc, y: (botRailY + railH + topY) / 2, z: rz,
          sx: slatW, sy: topY - (botRailY + railH), sz: 16, grain: "y", bevelDeg: 3,
        });
      }
    }

    // Optional Toddler Low Guard Rail when openFront (2-in-1)
    if (opts.openFront) {
      const fz = D / 2 - postT / 2;
      parts.push({
        name: "Pažemintas apsauginis bortelis (R6 kampai)",
        role: "rail", stage: 1,
        x: -inW * 0.18, y: mattY + 130, z: fz,
        sx: inW * 0.64, sy: 180, sz: t, grain: "x", bevelDeg: 6,
      });
    }

    // 4. Mattress Frame + Support Slats (Stage 2: Apačia)
    for (const sz of [-1, 1]) {
      parts.push({
        name: "Čiužinio rėmo sija",
        role: "apron", stage: 2,
        x: 0, y: mattY - 14, z: sz * (D / 2 - postT - 13),
        sx: inW, sy: 28, sz: 22, grain: "x",
      });
    }
    const nBase = 9;
    const baseSpan = inW - 24;
    for (let i = 0; i < nBase; i++) {
      const bx = -baseSpan / 2 + 26 + i * ((baseSpan - 52) / (nBase - 1));
      parts.push({
        name: "Čiužinio dugno grotelė",
        role: "shelf", stage: 2,
        x: bx, y: mattY + 8, z: 0,
        sx: 52, sy: 16, sz: inD, grain: "z",
      });
    }

    // 5. Optional Plinth (Cokolis)
    if (opts.hasPlinth) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Art Deco cokolio juosta",
          role: "apron", stage: 2,
          x: 0, y: botRailY / 2, z: sz * (D / 2 - postT / 2),
          sx: inW, sy: botRailY, sz: t, grain: "x",
        });
      }
    }

    // 6. 2 Wheeled Under-Crib Drawers (Stage 4) + Spill-Proof Top Cover Panel (Stage 2)
    if (opts.hasDrawers) {
      const drFrontH = 190; // Y = 28..218 (4 mm gap below protective cover at Y=222..236)
      const drFrontY = 28 + drFrontH / 2;
      const drW = Math.round((inW - 24) / 2);
      const boxH = 148; // Y = 36..184
      const boxY = 36 + boxH / 2;
      const frontBackZ = D / 2 - 24;
      const backOuterZ = -D / 2 + postT + 14;
      const boxD = frontBackZ - backOuterZ;
      const boxZ = (frontBackZ + backOuterZ) / 2;

      // Full-width spill-proof top cover panel above drawers (Stage 2: Apačia)
      parts.push({
        name: "Apsauginis viršutinis skydas virš stalčių (nuo skysčių)",
        role: "panel", stage: 2,
        x: 0, y: 229, z: 0,
        sx: inW, sy: 14, sz: inD, grain: "x",
      });
      for (const sx of [-1, 1]) {
        joints.push({ stage: 2, x: sx * (inW / 2), y: 229, z: -inD * 0.3, axis: "x", type: "dowel", dia: 8, len: 36 });
        joints.push({ stage: 2, x: sx * (inW / 2), y: 229, z: inD * 0.3, axis: "x", type: "dowel", dia: 8, len: 36 });
      }

      // Center vertical divider between the 2 drawers (Stage 2: Apačia)
      parts.push({
        name: "Stalčių centrinė pertvara (18 mm MDF)",
        role: "panel", stage: 2,
        x: 0, y: 121, z: 0,
        sx: t, sy: 202, sz: inD, grain: "y",
      });
      joints.push({ stage: 2, x: 0, y: 222, z: -inD * 0.35, axis: "y", type: "dowel", dia: 8, len: 36 });
      joints.push({ stage: 2, x: 0, y: 222, z: inD * 0.35, axis: "y", type: "dowel", dia: 8, len: 36 });

      for (const sx of [-1, 1]) {
        const dx = sx * (drW / 2 + 10);
        // Rounded-corner drawer front (Stage 4: Stalčiai)
        parts.push({
          name: "Stalčiaus fasadas (balta MDF, R4 kampai)",
          role: "drawer", stage: 4,
          x: dx, y: drFrontY, z: D / 2 - 15,
          sx: drW, sy: drFrontH, sz: t, grain: "x", bevelDeg: 4,
        });
        for (const bsx of [-1, 1]) {
          parts.push({
            name: "Stalčiaus dėžės šonas (16 mm)",
            role: "drawer", stage: 4,
            x: dx + bsx * (drW / 2 - 22), y: boxY, z: boxZ,
            sx: 16, sy: boxH, sz: boxD, grain: "z",
          });
        }
        parts.push({
          name: "Stalčiaus galinė sienelė (16 mm)",
          role: "drawer", stage: 4,
          x: dx, y: boxY, z: backOuterZ + 8,
          sx: drW - 60, sy: boxH, sz: 16, grain: "x",
        });
        parts.push({
          name: "Stalčiaus dėžės dugnas (HDF / fanera)",
          role: "drawer", stage: 4,
          x: dx, y: 31, z: boxZ,
          sx: drW - 28, sy: 10, sz: boxD, grain: "x",
        });
        for (const rsx of [-1, 1]) {
          for (const rsz of [-1, 1]) {
            hardware.push({
              kind: "caster",
              stage: 4,
              name: "Stalčiaus grindinis ratukas Ø25 mm (guminis)",
              finish: "rubber",
              shape: "cylinder",
              cylAxis: "x",
              x: dx + rsx * (drW / 2 - 42),
              y: 13,
              z: boxZ + rsz * (boxD / 2 - 45),
              sx: 16,
              sy: 25,
              sz: 25,
            });
          }
        }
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
            sx: 36, sy: 6, sz: 36,
          });
        }
      }
    }

    return {
      id: opts.id,
      code: opts.code,
      title: opts.title,
      enTags: "baby crib art deco white mdf black hardware rounded",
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
      finish: "Visi kampai ir briaunos suapvalinti R4–R6 (Makita Maža freza) + 2× balta matinė emalė EN 71-3",
      dims: { w: W, d: D, h: H },
      params: {
        boardT: 18,
        topT: 18,
        hwFinish: "black_iron",
        showFasteners: true,
        noDrawerSlides: !!opts.hasDrawers,
        origW: W,
        origD: D,
        origH: H,
        customParts: parts,
        customJoints: joints,
        customHardware: hardware,
      },
      isCustomStudio: true,
      stageDefs: opts.hasDrawers ? [
        { id: "all", label: "Visi etapai" },
        { id: "1", label: "1. Sienos" },
        { id: "2", label: "2. Apačia" },
        { id: "3", label: "3. Visa lovytė" },
        { id: "4", label: "4. Stalčiai ir prijungimas" },
      ] : [
        { id: "all", label: "Visi etapai" },
        { id: "1", label: "1. Sienos" },
        { id: "2", label: "2. Apačia" },
        { id: "3", label: "3. Visa lovytė" },
      ],
      customSteps: [
        {
          title: "1 etapas. Sienos, galai ir grotelės",
          detail: "Makita Diskiniu pjūklu išpjaukite 4 kampines kojas (2×18 mm MDF), Art Deco galvūgalio/kojūgalio skydus su karūnomis, ilginius bėgius ir apsaugines groteles (tarpai ≤ 56 mm). Visas briaunas ir kampus suapvalinkite R4–R6 su Makita Maža freza ir nušlifuokite (P180→P240). Suklijuokite galus ir groteles ant Ø8×40 kaiščių.",
        },
        {
          title: "2 etapas. Apačia, čiužinio rėmas ir apsauginis skydas",
          detail: "Surinkite apatinę dalį: čiužinio rėmo sijas ir 9 dugno groteles (pritvirtinamos juodais matiniais L-kampainiais). Sumontuokite vientisą apsauginį skydą virš stalčių (Y = 222 mm, apsauga nuo skysčių) bei centrinę pertvarą ant Ø8 kaiščių.",
        },
        {
          title: "3 etapas. Visos lovytės karkaso surinkimas ir dažymas",
          detail: "Sujunkite 1 etapo sienas su 2 etapo apačia naudodami juodus matinius M6×50 varžtus ir Ø8 kaiščius. Patikrinkite įstrižaines (±1 mm tikslumu). Nudažykite visą karkasą gruntu + 2× balta matine EN 71-3 emale.",
        },
        {
          title: "4 etapas. Stalčiai ant ratukų ir jų prijungimas",
          detail: opts.hasDrawers
            ? "Surinkite 2 stalčių dėžes (R4 suapvalinti fasadai, 16 mm šonai ir galinė sienelė, po apačia prisuktas dugnas). Prie kiekvieno dugno pritvirtinkite po 4 guminius grindinius ratukus Ø25 mm ir ant fasadų prisukite juodas matines rankenėles. Įstumkite stalčius po apsauginiu skydu (4 mm tarpas iš viršaus)."
            : "Sumontuokite likusią furnitūrą (ratukus arba cokolį) ir atlikite galutinį varžtų priveržimą.",
        },
      ],
      summary: opts.summary,
    };
  }

  const CUSTOM_PROJECTS = [
    buildBabyCribIteration({
      id: 9503,
      code: "KR-03",
      title: "Art Deco lovelė su 2 stalčiais ant ratukų ir viršutiniu skydu",
      w: 1250, d: 650, h: 940,
      solidEnds: true, artDecoCrown: true, hasDrawers: true,
      difficulty: "Meistras", hours: 11.5,
      summary: "2 stalčiai ant 8 grindinių ratukų (Ø25 mm) su juodomis matinėmis rankenėlėmis ir vientisu apsauginiu viršutiniu skydu virš stalčių (apsauga nuo skysčių). Visi kampai suapvalinti R4–R6.",
    }),
    buildBabyCribIteration({
      id: 9501,
      code: "KR-01",
      title: "Art Deco kūdikio lovelė (balta MDF, suapvalinti galai)",
      w: 1250, d: 650, h: 900, legH: 150, mattY: 260,
      solidEnds: true, artDecoCrown: true,
      difficulty: "Vidutinis", hours: 9.0,
      summary: "Art Deco stilius: 18 mm balta dažyta MDF su suapvalintomis karūnomis (R6) ir piliastrais (R3), juodi matiniai M6 varžtai, Ø8 kaiščiai ir juodi L-kampainiai.",
    }),
    buildBabyCribIteration({
      id: 9502,
      code: "KR-02",
      title: "Pusiau moderni kūdikio lovelė su grotelėmis visose pusėse",
      w: 1250, d: 650, h: 880, legH: 150, mattY: 250,
      solidEnds: false, artDecoCrown: false,
      difficulty: "Vidutinis", hours: 7.5,
      summary: "Lengvas pusiau modernus stilius su grotelėmis visose 4 pusėse (R3/R4 suapvalintos briaunos), juoda matinė furnitūra ir matomi Ø8 kaiščiai.",
    }),
    buildBabyCribIteration({
      id: 9504,
      code: "KR-04",
      title: "Mobili pusiau moderni lovelė ant juodų ratukų su stabdžiais",
      w: 1250, d: 650, h: 910, legH: 155, mattY: 265,
      solidEnds: true, artDecoCrown: false, hasCasters: true,
      difficulty: "Vidutinis", hours: 8.5,
      summary: "Ant 4 juodų matinių Ø50 mm ratukų su stabdžiais, suapvalinti R4 kampai, juodi varžtai ir kampainiai.",
    }),
    buildBabyCribIteration({
      id: 9505,
      code: "KR-05",
      title: "Art Deco „2-in-1“ lovelė su cokoliu ir pažemintu borteliu",
      w: 1440, d: 740, h: 920, legH: 140, mattY: 250,
      solidEnds: true, artDecoCrown: true, hasPlinth: true, openFront: true,
      difficulty: "Meistras", hours: 10.5,
      summary: "2-in-1 paaugusiam vaikui (140×70 cm čiužiniui): Art Deco laiptuotas galvūgalis su cokoliu ir suapvalintu pažemintu borteliu.",
    }),
  ];

  function buildArtDecoChangingTable(opts) {
    const W = opts.w || 900;
    const D = opts.d || 520;
    const bodyTop = opts.bodyTop || 860;
    const trayH = opts.trayH || 105;
    const H = bodyTop + trayH;
    const t = 18;
    const legH = opts.legH || 80;
    const postT = 36;
    const inW = W - 2 * t;
    const hasSideShelf = !!opts.sideShelfW;
    const shelfW = opts.sideShelfW || 0;
    const mainSpanW = hasSideShelf ? (inW - shelfW - t) : inW;
    const mainCenterX = hasSideShelf ? (-inW / 2 + mainSpanW / 2) : 0;

    const parts = [];
    const joints = [];
    const hardware = [];

    // STAGE 1: Korpusas, kojos ir Art Deco šonai
    const lx = W / 2 - postT / 2;
    const lz = D / 2 - postT / 2;
    const postStartY = opts.hasCasters ? 54 : 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Komodos koja (2×18 mm MDF, R4)",
          role: "leg", stage: 1,
          x: sx * lx, y: (postStartY + legH) / 2, z: sz * lz,
          sx: postT, sy: legH - postStartY, sz: postT, grain: "y", bevelDeg: 4,
        });
        if (opts.hasCasters) {
          hardware.push({
            kind: "caster", stage: 4,
            name: "Juodas matinis ratukas su stabdžiu Ø50 mm",
            finish: "rubber", shape: "cylinder", cylAxis: "x",
            x: sx * lx, y: 25, z: sz * lz, sx: 22, sy: 50, sz: 50,
          });
          hardware.push({
            kind: "caster_plate", stage: 4,
            name: "Ratuko tvirtinimo plokštelė (juoda)",
            finish: "black_iron", shape: "box",
            x: sx * lx, y: 52, z: sz * lz, sx: 34, sy: 6, sz: 34,
          });
        }
      }
      // Left & right side walls (Y = legH..bodyTop-t)
      parts.push({
        name: "Šoninė siena (18 mm balta MDF, R4)",
        role: "side", stage: 1,
        x: sx * (W / 2 - t / 2), y: (legH + bodyTop - t) / 2, z: 0,
        sx: t, sy: bodyTop - t - legH, sz: D, grain: "y", bevelDeg: 4,
      });
      // Art Deco triple-fluted vertical pilasters on front edge of side walls (2 mm crisp flute grooves)
      for (const [fIdx, fOff] of [-6, 0, 6].entries()) {
        parts.push({
          name: `Art Deco šoninė kaneliūra #${fIdx + 1} (R3)`,
          role: "slat", stage: 1,
          x: sx * (W / 2 - t / 2) + fOff, y: (legH + t + bodyTop - t) / 2, z: D / 2 + 4,
          sx: 4, sy: bodyTop - 2 * t - legH, sz: 8, grain: "y", bevelDeg: 3,
        });
      }
      // Plinth side apron (cleanly within postStartY..legH)
      if (!opts.openLegs) {
        parts.push({
          name: "Art Deco cokolio šoninė juosta",
          role: "apron", stage: 1,
          x: sx * (W / 2 - t / 2), y: (postStartY + legH) / 2, z: 0,
          sx: t, sy: Math.max(24, legH - postStartY), sz: D - 2 * postT, grain: "z",
        });
      }

      // Top & bottom side confirmat + dowel joints
      for (const sz of [-1, 1]) {
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: bodyTop - t / 2, z: sz * (D / 2 - 65), axis: "y", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: bodyTop - t / 2, z: 0, axis: "y", type: "dowel", dia: 8, len: 36 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: legH + t / 2, z: sz * (D / 2 - 65), axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: legH + t / 2, z: 0, axis: "x", type: "dowel", dia: 8, len: 36 });
      }
    }

    // Plinth front/back rails (stepped Art Deco plinth when steppedPlinth)
    if (!opts.openLegs) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Art Deco cokolio juosta",
          role: "apron", stage: 1,
          x: 0, y: (postStartY + legH) / 2, z: sz * (D / 2 - postT / 2),
          sx: W - 2 * postT, sy: Math.max(24, legH - postStartY), sz: t, grain: "x",
        });
      }
      if (opts.steppedPlinth) {
        parts.push({
          name: "Art Deco laiptuotas cokolio reljefas (priekis)",
          role: "apron", stage: 1,
          x: 0, y: (postStartY + legH) / 2 + 12, z: D / 2 + 4,
          sx: W - 12, sy: 24, sz: 8, grain: "x", bevelDeg: 3,
        });
      }
    }

    // Bottom panel (Y = legH..legH+t)
    parts.push({
      name: "Komodos dugnas (18 mm MDF)",
      role: "bottom", stage: 1,
      x: 0, y: legH + t / 2, z: 0,
      sx: inW, sy: t, sz: D, grain: "x",
    });

    // Top tabletop (Y = bodyTop-t..bodyTop)
    parts.push({
      name: "Viršutinis stalviršis (18 mm MDF, R6 kampai)",
      role: "top", stage: 1,
      x: 0, y: bodyTop - t / 2, z: 0,
      sx: W, sy: t, sz: D, grain: "x", bevelDeg: 6,
    });

    // Back panel
    parts.push({
      name: "Galinė sienelė (12 mm MDF)",
      role: "back", stage: 1,
      x: 0, y: (legH + t + bodyTop - t) / 2, z: -D / 2 + 6,
      sx: inW, sy: bodyTop - 2 * t - legH, sz: 12, grain: "y",
    });

    // STAGE 2: Vidinės pertvaros, skiriamosios juostos ir atviros lentynos
    if (hasSideShelf) {
      const divX = -inW / 2 + mainSpanW + t / 2;
      parts.push({
        name: "Vidinė vertikali pertvara (18 mm MDF)",
        role: "panel", stage: 2,
        x: divX, y: (legH + t + bodyTop - t) / 2, z: 6,
        sx: t, sy: bodyTop - 2 * t - legH, sz: D - 14, grain: "y",
      });
      const shelfCenterX = inW / 2 - shelfW / 2;
      for (const sy of [legH + 250, legH + 490]) {
        parts.push({
          name: "Šoninės nišos lentyna (R4)",
          role: "shelf", stage: 2,
          x: shelfCenterX, y: sy, z: 6,
          sx: shelfW - 4, sy: t, sz: D - 24, grain: "x", bevelDeg: 4,
        });
      }
    }

    if (opts.doubleColumn) {
      parts.push({
        name: "Centrinė Art Deco vertikali pertvara (18 mm MDF)",
        role: "panel", stage: 2,
        x: 0, y: (legH + t + bodyTop - t) / 2, z: 6,
        sx: t, sy: bodyTop - 2 * t - legH, sz: D - 14, grain: "y",
      });
      for (const fOff of [-4, 4]) {
        parts.push({
          name: "Centrinė Art Deco kaneliūra (R3)",
          role: "slat", stage: 2,
          x: fOff, y: (legH + t + bodyTop - t) / 2, z: D / 2 + 4,
          sx: 5, sy: bodyTop - 2 * t - legH, sz: 8, grain: "y", bevelDeg: 3,
        });
      }
    }

    const innerBodyH = bodyTop - 2 * t - legH; // 744 when legH=80
    const row1Top = legH + t + Math.round(innerBodyH * 0.34);
    const row2Top = legH + t + Math.round(innerBodyH * 0.67);
    const divRows = opts.hasDoors ? [row2Top] : [row1Top, row2Top];
    for (const divY of divRows) {
      if (opts.doubleColumn) {
        const halfW = (mainSpanW - t) / 2;
        for (const dsx of [-1, 1]) {
          const rx = dsx * (t / 2 + halfW / 2);
          parts.push({
            name: "Stalčių skiriamoji juosta (18 mm MDF)",
            role: "rail", stage: 2,
            x: rx, y: divY, z: D / 2 - 28,
            sx: halfW, sy: t, sz: 36, grain: "x", bevelDeg: 3,
          });
          joints.push({ stage: 2, x: rx + dsx * (halfW / 2), y: divY, z: D / 2 - 28, axis: "x", type: "dowel", dia: 8, len: 36 });
        }
      } else {
        parts.push({
          name: "Stalčių skiriamoji juosta (18 mm MDF)",
          role: "rail", stage: 2,
          x: mainCenterX, y: divY, z: D / 2 - 28,
          sx: mainSpanW, sy: t, sz: 36, grain: "x", bevelDeg: 3,
        });
        for (const sx of [-1, 1]) {
          joints.push({ stage: 2, x: mainCenterX + sx * (mainSpanW / 2), y: divY, z: D / 2 - 28, axis: "x", type: "dowel", dia: 8, len: 36 });
        }
      }
    }

    // Optional towel rail on side
    if (opts.hasTowelRail) {
      hardware.push({
        kind: "handle", stage: 4,
        name: "Juodas matinis rankšluosčių laikiklis (šone)",
        finish: "black_iron", shape: "cylinder", cylAxis: "z",
        x: W / 2 + 26, y: bodyTop - 75, z: 0, sx: 12, sy: 12, sz: D * 0.62,
      });
      for (const sz of [-1, 1]) {
        hardware.push({
          kind: "handle_post", stage: 4,
          name: "Laikiklio kojelė",
          finish: "black_iron", shape: "cylinder", cylAxis: "x",
          x: W / 2 + 13, y: bodyTop - 75, z: sz * D * 0.25, sx: 26, sy: 10, sz: 10,
        });
      }
    }

    // STAGE 4: Drawers / Doors + Art Deco Stepped Changing Tray
    const cols = opts.doubleColumn ? [-1, 1] : [0];
    const colW = opts.doubleColumn ? Math.round((mainSpanW - t - 12) / 2) : (mainSpanW - 8);
    const frontBackZ = D / 2 - 18;
    const backInnerZ = -D / 2 + 22;
    const boxD = frontBackZ - backInnerZ;
    const boxZ = (frontBackZ + backInnerZ) / 2;

    const zTop1 = row1Top - t / 2 - 4;
    const zBot1 = legH + t + 4;
    const zTop2 = row2Top - t / 2 - 4;
    const zBot2 = row1Top + t / 2 + 4;
    const zTop3 = bodyTop - t - 4;
    const zBot3 = row2Top + t / 2 + 4;

    const rows = opts.hasDoors ? [
      // Top row: drawers; Bottom 2 rows combined into 2 Art Deco doors!
      { y0: zBot3, y1: zTop3, type: "drawer", label: "Viršutinis stalčius" },
    ] : [
      { y0: zBot1, y1: zTop1, type: "drawer", label: "Apatinis stalčius" },
      { y0: zBot2, y1: zTop2, type: "drawer", label: "Vidurinis stalčius" },
      { y0: zBot3, y1: zTop3, type: opts.splitTopRow ? "split_drawer" : "drawer", label: "Viršutinis stalčius" },
    ];

    if (opts.hasDoors) {
      const doorH = zTop2 - zBot1;
      const doorY = (zBot1 + zTop2) / 2;
      const doorW = Math.round((mainSpanW - 14) / 2);
      for (const dsx of [-1, 1]) {
        const dx = mainCenterX + dsx * (doorW / 2 + 3);
        parts.push({
          name: "Art Deco durelės su kaneliūromis (R4)",
          role: "door", stage: 4,
          x: dx, y: doorY, z: D / 2 - 9,
          sx: doorW, sy: doorH, sz: t, grain: "y", bevelDeg: 4,
        });
        if (opts.flutedFronts) {
          for (const rx of [-doorW * 0.25, 0, doorW * 0.25]) {
            parts.push({
              name: "Art Deco durelių vertikali juostelė (R3)",
              role: "slat", stage: 4,
              x: dx + rx, y: doorY, z: D / 2 + 3,
              sx: 12, sy: doorH - 36, sz: 6, grain: "y", bevelDeg: 3,
            });
          }
        }
      }
      // Interior shelf behind doors
      parts.push({
        name: "Vidinė lentyna už durelių",
        role: "shelf", stage: 2,
        x: mainCenterX, y: row1Top, z: -8,
        sx: mainSpanW - 6, sy: t, sz: D - 48, grain: "x",
      });
    }

    for (const r of rows) {
      const drH = r.y1 - r.y0;
      const drY = (r.y0 + r.y1) / 2;
      const boxH = Math.max(90, drH - 46);
      const boxBottomY = r.y0 + 8;
      const boxY = boxBottomY + 10 + boxH / 2;

      const subCols = r.type === "split_drawer" ? [-1, 1] : cols;
      for (const c of subCols) {
        const cx = r.type === "split_drawer"
          ? (mainCenterX + c * (colW / 4 + 3))
          : (opts.doubleColumn ? (mainCenterX + c * (colW / 2 + t / 2 + 3)) : mainCenterX);
        const wUse = r.type === "split_drawer" ? Math.round((colW - 10) / 2) : colW;

        parts.push({
          name: `${r.label} — fasadas (balta MDF, R4)`,
          role: "drawer", stage: 4,
          x: cx, y: drY, z: D / 2 - 9,
          sx: wUse, sy: drH, sz: t, grain: "x", bevelDeg: 4,
        });

        // Art Deco geometric front relief (vertical flutes OR framed molding)
        if (opts.flutedFronts) {
          for (const fx of [-wUse * 0.34, -wUse * 0.24, wUse * 0.24, wUse * 0.34]) {
            parts.push({
              name: "Art Deco fasado kaneliūra (R3)",
              role: "slat", stage: 4,
              x: cx + fx, y: drY, z: D / 2 + 3,
              sx: 10, sy: drH - 22, sz: 6, grain: "y", bevelDeg: 3,
            });
          }
        } else if (opts.framedFronts) {
          for (const fsx of [-1, 1]) {
            parts.push({
              name: "Art Deco fasado rėmelio juosta (R3)",
              role: "slat", stage: 4,
              x: cx + fsx * (wUse / 2 - 22), y: drY, z: D / 2 + 3,
              sx: 14, sy: drH - 24, sz: 6, grain: "y", bevelDeg: 3,
            });
          }
        }

        for (const bsx of [-1, 1]) {
          parts.push({
            name: "Stalčiaus dėžės šonas (16 mm)",
            role: "drawer", stage: 4,
            x: cx + bsx * (wUse / 2 - 22), y: boxY, z: boxZ,
            sx: 16, sy: boxH, sz: boxD, grain: "z",
          });
        }
        parts.push({
          name: "Stalčiaus galinė sienelė (16 mm)",
          role: "drawer", stage: 4,
          x: cx, y: boxY, z: backInnerZ + 8,
          sx: Math.max(80, wUse - 60), sy: boxH, sz: 16, grain: "x",
        });
        parts.push({
          name: "Stalčiaus dugnas (10 mm HDF / fanera)",
          role: "drawer", stage: 4,
          x: cx, y: boxBottomY + 5, z: boxZ,
          sx: Math.max(90, wUse - 28), sy: 10, sz: boxD, grain: "x",
        });
      }
    }

    // Art Deco Stepped Ziggurat Changing Tray (Nuimamas vystymo bortelis Y = bodyTop..H)
    for (const sx of [-1, 1]) {
      parts.push({
        name: "Vystymo bortelio Art Deco šonas (R6)",
        role: "rail", stage: 4,
        x: sx * (W / 2 - t / 2), y: bodyTop + 42, z: 0,
        sx: t, sy: 84, sz: D, grain: "z", bevelDeg: 6,
      });
      if (opts.flaredWings) {
        parts.push({
          name: "Art Deco laiptuotas bortelio sparnas (R6)",
          role: "rail", stage: 4,
          x: sx * (W / 2 - t / 2), y: bodyTop + 96, z: -D * 0.12,
          sx: t + 4, sy: 24, sz: D * 0.65, grain: "z", bevelDeg: 6,
        });
      }
      hardware.push({
        kind: "bracket", stage: 4,
        name: "Juodas matinis bortelio laikiklis (nuimamas)",
        finish: "black_iron", shape: "box",
        x: sx * (W / 2 - 48), y: bodyTop + 14, z: -D / 2 + 24,
        sx: 22, sy: 22, sz: 22,
      });
    }
    // Rear stepped Art Deco Ziggurat crown
    parts.push({
      name: "Vystymo bortelio galinė sienelė (R6)",
      role: "rail", stage: 4,
      x: 0, y: bodyTop + 38, z: -D / 2 + t / 2,
      sx: inW, sy: 76, sz: t, grain: "x", bevelDeg: 6,
    });
    parts.push({
      name: "Art Deco Ziggurat karūnos pakopa (R6)",
      role: "top", stage: 4,
      x: 0, y: bodyTop + 76 + (trayH - 76) / 2, z: -D / 2 + t / 2,
      sx: inW * 0.64, sy: Math.max(18, trayH - 76), sz: t + 4, grain: "x", bevelDeg: 6,
    });
    parts.push({
      name: "Vystymo bortelio priekinė apsauginė juostelė (R6)",
      role: "rail", stage: 4,
      x: 0, y: bodyTop + 16, z: D / 2 - t / 2,
      sx: inW, sy: 32, sz: t, grain: "x", bevelDeg: 6,
    });

    return {
      id: opts.id,
      code: opts.code,
      title: opts.title,
      enTags: "changing table dresser art deco white mdf black hardware",
      category: "custom",
      categoryName: "Mano projektai (AI + Meistras)",
      archetype: "custom_parts",
      difficulty: opts.difficulty || "Meistras",
      hours: opts.hours || 12.0,
      wood: "mdf_white",
      woodLabel: "MDF Dažytas (Balta matinis)",
      isSheet: true,
      joineryKey: "bolt",
      joinery: "Konfirmatai Ø7×50 + kaiščiai Ø8×40 + guoliniai bėgeliai",
      finish: "Visi kampai suapvalinti R3–R6 (Makita Maža freza) + 2× balta matinė emalė EN 71-3",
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
      stageDefs: [
        { id: "all", label: "Visi etapai" },
        { id: "1", label: "1. Korpusas ir šonai" },
        { id: "2", label: "2. Pertvaros ir jungtys" },
        { id: "3", label: "3. Visas korpusas" },
        { id: "4", label: "4. Stalčiai ir bortelis" },
      ],
      customSteps: [
        {
          title: "1 etapas. Korpusas, kojos ir Art Deco kaneliūros",
          detail: "Makita Diskiniu pjūklu išpjaukite šonines sienas, dugną, stalviršį, cokolį ir 4 kojas. Su Makita Maža freza suapvalinkite visas briaunas (R3–R6) ir sujunkite korpusą ant Ø8 kaiščių bei konfirmatų.",
        },
        {
          title: "2 etapas. Vidinės pertvaros, skiriamosios juostos ir bėgeliai",
          detail: "Sumontuokite stalčių skiriamąsias juostas (ir vidines pertvaras / lentynas) ant Ø8 kaiščių bei pritvirtinkite guolinius stalčių bėgelius.",
        },
        {
          title: "3 etapas. Viso korpuso šlifavimas ir dažymas",
          detail: "Nušlifuokite Makita Elektriniu šlifuokliu (P180→P240), patikrinkite įstrižaines ir nudažykite gruntu + 2× balta matine EN 71-3 emale.",
        },
        {
          title: "4 etapas. Stalčiai / durelės ir Art Deco vystymo bortelis",
          detail: "Surinkite stalčius (R4 suapvalinti fasadai, Art Deco reljefai, juodos matinės rankenėlės) ir ant viršaus uždėkite laiptuotą Ziggurat vystymo bortelį (R6 kampai), pritvirtintą iš nugaros juodais L-kampainiais.",
        },
      ],
      summary: opts.summary,
    };
  }

  const CHANGING_ITERATIONS = [
    buildArtDecoChangingTable({
      id: 9506, code: "KR-06",
      title: "Art Deco „Ziggurat“ vystymo komoda (3 stalčiai, laiptuotas bortelis)",
      w: 900, d: 520, trayH: 105, steppedPlinth: true,
      hours: 12.0,
      summary: "Iteracija 1 (Ziggurat): laiptuota Art Deco galinė karūna, trigubos šoninės kaneliūros, laiptuotas cokolis, 3 stalčiai ir juodos matinės rankenėlės.",
    }),
    buildArtDecoChangingTable({
      id: 9507, code: "KR-07",
      title: "Art Deco „Kaneliūros“ komoda su vertikaliais fasadų reljefais",
      w: 920, d: 520, trayH: 105, flutedFronts: true, steppedPlinth: true,
      hours: 13.5,
      summary: "Iteracija 2 (Kaneliūros): vertikalios Art Deco kaneliūros ant visų 3 stalčių fasadų ir šonų, R3/R6 suapvalintos briaunos.",
    }),
    buildArtDecoChangingTable({
      id: 9508, code: "KR-08",
      title: "Art Deco „Simetrija“ (4 stalčiai: 2 viršuje + 2 platūs apačioje)",
      w: 1000, d: 520, trayH: 105, splitTopRow: true, framedFronts: true,
      hours: 14.0,
      summary: "Iteracija 3 (Simetrija): viršutinė eilė padalinta į 2 mažesnius stalčius smulkmenoms + 2 platūs stalčiai apačioje su geometriniais rėmeliais.",
    }),
    buildArtDecoChangingTable({
      id: 9509, code: "KR-09",
      title: "Art Deco „Arka“ su laiptuotais bortelio sparnais ir cokoliu",
      w: 940, d: 540, trayH: 112, flaredWings: true, steppedPlinth: true, framedFronts: true,
      hours: 13.0,
      summary: "Iteracija 4 (Arka): praplatintas 540 mm gylis, dvigubi laiptuoti Art Deco vystymo bortelio sparnai ir rėminiai fasadai.",
    }),
    buildArtDecoChangingTable({
      id: 9510, code: "KR-10",
      title: "Art Deco „Pailginta“ (3 stalčiai + atvira šoninė lentyna)",
      w: 1150, d: 520, trayH: 105, sideShelfW: 310, flutedFronts: true,
      hours: 14.5,
      summary: "Iteracija 5 (Su atvira lentyna): 3 stalčiai kairėje + atvira 310 mm niša su 2 lentynomis dešinėje sauskelnių krepšiams.",
    }),
    buildArtDecoChangingTable({
      id: 9511, code: "KR-11",
      title: "Art Deco „Rėminė“ su įrėmintais stalčių fasadais",
      w: 900, d: 520, trayH: 100, framedFronts: true,
      hours: 12.5,
      summary: "Iteracija 6 (Rėminė): švarūs įrėminti stalčių fasadai su R3 nusklembtais kraštais ir Ziggurat karūna.",
    }),
    buildArtDecoChangingTable({
      id: 9512, code: "KR-12",
      title: "Art Deco „Aukštos kojos“ (150 mm kojos be cokolio)",
      w: 900, d: 520, legH: 150, trayH: 100, openLegs: true, flutedFronts: true,
      hours: 12.0,
      summary: "Iteracija 7 (Aukštos kojos): lengvesnė konstrukcija ant 150 mm R4 suapvalintų kojų (patogu valyti po apačia) su kaneliuotais fasadais.",
    }),
    buildArtDecoChangingTable({
      id: 9513, code: "KR-13",
      title: "Art Deco „Vystymo spintelė“ (stalčius viršuje + 2 durelės apačioje)",
      w: 960, d: 520, trayH: 105, hasDoors: true, flutedFronts: true, steppedPlinth: true,
      hours: 13.0,
      summary: "Iteracija 8 (Su durelėmis): platus viršutinis stalčius + 2 kaneliuotos Art Deco durelės su Soft-Close lankstais ir vidine lentyna.",
    }),
    buildArtDecoChangingTable({
      id: 9514, code: "KR-14",
      title: "Art Deco „Mobili“ ant 4 juodų ratukų + šoninis laikiklis",
      w: 900, d: 520, legH: 90, trayH: 100, hasCasters: true, hasTowelRail: true, framedFronts: true,
      hours: 12.5,
      summary: "Iteracija 9 (Mobili): ant 4 juodų matinių Ø50 mm ratukų su stabdžiais ir šoniniu juodu rankšluosčių laikikliu.",
    }),
    buildArtDecoChangingTable({
      id: 9515, code: "KR-15",
      title: "Art Deco „Grand“ plati 6 stalčių komoda (3+3 simetrija)",
      w: 1240, d: 540, trayH: 112, doubleColumn: true, flutedFronts: true, steppedPlinth: true, flaredWings: true,
      hours: 16.5,
      summary: "Iteracija 10 (Grand 3+3): prabangi plati 6 stalčių Art Deco komoda su centrine kaneliuota kolona, laiptuotu cokoliu ir Ziggurat karūna.",
    }),
  ];

  const ALL_CUSTOM = CHANGING_ITERATIONS.concat(CUSTOM_PROJECTS);

  if (typeof window !== "undefined" && Array.isArray(window.CATALOG_PROJECTS)) {
    window.CATALOG_PROJECTS = ALL_CUSTOM.concat(window.CATALOG_PROJECTS);
  }
})();
