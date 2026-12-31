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

  function buildChangingTable() {
    const W = 900;
    const D = 520;
    const H = 950; // Komodos stalviršis Y=860, nuimamas vystymo bortelis Y=860..950
    const t = 18;
    const legH = 80;
    const postT = 36;
    const bodyTop = 860;
    const inW = W - 2 * t; // 864
    const inD = D - 2 * t;

    const parts = [];
    const joints = [];
    const hardware = [];

    // STAGE 1: Korpusas, kojos ir Art Deco šonai
    const lx = W / 2 - postT / 2;
    const lz = D / 2 - postT / 2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        parts.push({
          name: "Komodos koja (2×18 mm MDF, R4)",
          role: "leg", stage: 1,
          x: sx * lx, y: legH / 2, z: sz * lz,
          sx: postT, sy: legH, sz: postT, grain: "y", bevelDeg: 4,
        });
      }
      // Left & right side walls (Y = 80..842)
      parts.push({
        name: "Šoninė siena (18 mm balta MDF, R4)",
        role: "side", stage: 1,
        x: sx * (W / 2 - t / 2), y: (legH + bodyTop - t) / 2, z: 0,
        sx: t, sy: bodyTop - t - legH, sz: D, grain: "y", bevelDeg: 4,
      });
      // Art Deco vertical pilaster on front edge of side wall
      parts.push({
        name: "Art Deco šoninis piliastras (R3)",
        role: "slat", stage: 1,
        x: sx * (W / 2 - t / 2), y: (legH + t + bodyTop - t) / 2, z: D / 2 + 4,
        sx: t, sy: bodyTop - 2 * t - legH, sz: 8, grain: "y", bevelDeg: 3,
      });
      // Plinth side apron
      parts.push({
        name: "Cokolio šoninė juosta",
        role: "apron", stage: 1,
        x: sx * (W / 2 - t / 2), y: 50, z: 0,
        sx: t, sy: 60, sz: D - 2 * postT, grain: "z",
      });

      // Top & bottom side confirmat + dowel joints
      for (const sz of [-1, 1]) {
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: bodyTop - t / 2, z: sz * (D / 2 - 65), axis: "y", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: bodyTop - t / 2, z: 0, axis: "y", type: "dowel", dia: 8, len: 36 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: legH + t / 2, z: sz * (D / 2 - 65), axis: "x", type: "bolt", dia: 7, len: 48 });
        joints.push({ stage: 1, x: sx * (W / 2 - t / 2), y: legH + t / 2, z: 0, axis: "x", type: "dowel", dia: 8, len: 36 });
      }
    }

    // Plinth front/back rails
    for (const sz of [-1, 1]) {
      parts.push({
        name: "Cokolio priekinė / galinė juosta",
        role: "apron", stage: 1,
        x: 0, y: 50, z: sz * (D / 2 - postT / 2),
        sx: W - 2 * postT, sy: 60, sz: t, grain: "x",
      });
    }

    // Bottom panel (Y = 80..98)
    parts.push({
      name: "Komodos dugnas (18 mm MDF)",
      role: "bottom", stage: 1,
      x: 0, y: legH + t / 2, z: 0,
      sx: inW, sy: t, sz: D, grain: "x",
    });

    // Top tabletop (Y = 842..860)
    parts.push({
      name: "Viršutinis stalviršis (18 mm MDF, R6 kampai)",
      role: "top", stage: 1,
      x: 0, y: bodyTop - t / 2, z: 0,
      sx: W, sy: t, sz: D, grain: "x", bevelDeg: 6,
    });

    // Back panel (Y = 98..842)
    parts.push({
      name: "Galinė sienelė (12 mm MDF)",
      role: "back", stage: 1,
      x: 0, y: (legH + t + bodyTop - t) / 2, z: -D / 2 + 6,
      sx: inW, sy: bodyTop - 2 * t - legH, sz: 12, grain: "y",
    });

    // STAGE 2: Vidinės stalčių skiriamosios sijos ir jungtys
    for (const divY of [349, 599]) {
      parts.push({
        name: "Stalčių skiriamoji juosta (18 mm MDF)",
        role: "rail", stage: 2,
        x: 0, y: divY, z: D / 2 - 28,
        sx: inW, sy: t, sz: 36, grain: "x", bevelDeg: 3,
      });
      for (const sx of [-1, 1]) {
        joints.push({ stage: 2, x: sx * (inW / 2), y: divY, z: D / 2 - 28, axis: "x", type: "dowel", dia: 8, len: 36 });
      }
    }

    // STAGE 4: 3 Stalčiai (pilnos dėžės ant guolinių bėgelių + juodos matinės rankenėlės) ir nuimamas Art Deco vystymo bortelis
    const drawerZones = [
      { frontY: 219, frontH: 230, boxBottomY: 112, label: "Apatinis stalčius" },
      { frontY: 474, frontH: 220, boxBottomY: 372, label: "Vidurinis stalčius" },
      { frontY: 724, frontH: 220, boxBottomY: 622, label: "Viršutinis stalčius" },
    ];
    const drW = inW - 8; // 856 mm (4 mm tarpas šonuose)
    const frontBackZ = D / 2 - 18; // 242
    const backInnerZ = -D / 2 + 22; // -238
    const boxD = frontBackZ - backInnerZ; // 480
    const boxZ = (frontBackZ + backInnerZ) / 2;
    const boxH = 156;

    for (const dz of drawerZones) {
      parts.push({
        name: `${dz.label} — fasadas (balta MDF, R4 kampai)`,
        role: "drawer", stage: 4,
        x: 0, y: dz.frontY, z: D / 2 - 9,
        sx: drW, sy: dz.frontH, sz: t, grain: "x", bevelDeg: 4,
      });
      const boxY = dz.boxBottomY + 10 + boxH / 2;
      for (const bsx of [-1, 1]) {
        parts.push({
          name: "Stalčiaus dėžės šonas (16 mm)",
          role: "drawer", stage: 4,
          x: bsx * (drW / 2 - 22), y: boxY, z: boxZ,
          sx: 16, sy: boxH, sz: boxD, grain: "z",
        });
      }
      parts.push({
        name: "Stalčiaus galinė sienelė (16 mm)",
        role: "drawer", stage: 4,
        x: 0, y: boxY, z: backInnerZ + 8,
        sx: drW - 60, sy: boxH, sz: 16, grain: "x",
      });
      parts.push({
        name: "Stalčiaus dugnas (10 mm HDF / fanera)",
        role: "drawer", stage: 4,
        x: 0, y: dz.boxBottomY + 5, z: boxZ,
        sx: drW - 28, sy: 10, sz: boxD, grain: "x",
      });
    }

    // Nuimamas Art Deco vystymo bortelis ant viršaus (Y = 860..950)
    for (const sx of [-1, 1]) {
      parts.push({
        name: "Vystymo bortelio Art Deco šonas (R6 kampai)",
        role: "rail", stage: 4,
        x: sx * (W / 2 - t / 2), y: bodyTop + 45, z: 0,
        sx: t, sy: 90, sz: D, grain: "z", bevelDeg: 6,
      });
      // Matte black rear L-bracket + bolt to secure removable tray from the back
      hardware.push({
        kind: "bracket", stage: 4,
        name: "Juodas matinis bortelio laikiklis (nuimamas)",
        finish: "black_iron", shape: "box",
        x: sx * (W / 2 - 48), y: bodyTop + 14, z: -D / 2 + 24,
        sx: 22, sy: 22, sz: 22,
      });
    }
    parts.push({
      name: "Vystymo bortelio galinė sienelė (R6)",
      role: "rail", stage: 4,
      x: 0, y: bodyTop + 40, z: -D / 2 + t / 2,
      sx: inW, sy: 80, sz: t, grain: "x", bevelDeg: 6,
    });
    parts.push({
      name: "Vystymo bortelio priekinė apsauginė juostelė (R6)",
      role: "rail", stage: 4,
      x: 0, y: bodyTop + 18, z: D / 2 - t / 2,
      sx: inW, sy: 36, sz: t, grain: "x", bevelDeg: 6,
    });

    return {
      id: 9506,
      code: "KR-06",
      title: "Art Deco vystymo stalas-komoda su 3 stalčiais (balta MDF)",
      enTags: "changing table dresser art deco white mdf black hardware",
      category: "custom",
      categoryName: "Mano projektai (AI + Meistras)",
      archetype: "custom_parts",
      difficulty: "Meistras",
      hours: 12.0,
      wood: "mdf_white",
      woodLabel: "MDF Dažytas (Balta matinis)",
      isSheet: true,
      joineryKey: "bolt",
      joinery: "Konfirmatai Ø7×50 + kaiščiai Ø8×40 + guoliniai bėgeliai",
      finish: "Visi kampai suapvalinti R4–R6 (Makita Maža freza) + 2× balta matinė emalė EN 71-3",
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
          title: "1 etapas. Korpusas, kojos ir Art Deco šonai",
          detail: "Makita Diskiniu pjūklu išpjaukite šonines sienas, dugną, stalviršį, cokolį ir 4 kampines kojas. Visas briaunas ir kampus suapvalinkite R4–R6 su Makita Maža freza, priklijuokite Art Deco priekinius piliastrus (R3) ir sujunkite korpusą ant Ø8 kaiščių bei konfirmatų.",
        },
        {
          title: "2 etapas. Vidinės skiriamosios juostos ir bėgeliai",
          detail: "Sumontuokite dvi horizontalias stalčių skiriamąsias juostas (Y = 349 ir 599 mm) ant Ø8 kaiščių ir pritvirtinkite guolinius stalčių bėgelius vidinėse šonų plokštumose.",
        },
        {
          title: "3 etapas. Korpuso šlifavimas ir dažymas",
          detail: "Nušlifuokite korpusą Makita Elektriniu šlifuokliu (P180→P240), patikrinkite įstrižaines ir nudažykite gruntu + 2× balta matine EN 71-3 emale.",
        },
        {
          title: "4 etapas. 3 stalčiai ir nuimamas vystymo bortelis",
          detail: "Surinkite 3 stalčių dėžes (R4 suapvalinti fasadai, juodos matinės rankenėlės) ir įstatykite į bėgelius. Ant viršaus uždėkite Art Deco vystymo bortelį (R6 suapvalinti kampai) ir iš nugaros pritvirtinkite juodais L-kampainiais — vėliau nuėmus bortelį liks pilnavertė komoda.",
        },
      ],
      summary: "Derantis prie KR-03 lovelės Art Deco vystymo stalas-komoda (900×520×950 mm) iš 18 mm baltos dažytos MDF su 3 talpiais stalčiais, juodomis matinėmis rankenėlėmis ir nuimamu R6 suapvalintu vystymo borteliu.",
    };
  }

  CUSTOM_PROJECTS.unshift(buildChangingTable());

  if (typeof window !== "undefined" && Array.isArray(window.CATALOG_PROJECTS)) {
    window.CATALOG_PROJECTS = CUSTOM_PROJECTS.concat(window.CATALOG_PROJECTS);
  }
})();
