// Kūrimo Studija — Baldų ir medienos gaminių kūrimas pagal aprašą, nuotraukas ir turimus Makita įrankius
(function () {
  "use strict";

  const STORAGE_TOOLS_KEY = "ww222_tools_v1";
  const STORAGE_API_KEY = "ww222_gemini_key";
  const STORAGE_SAVED_KEY = "ww222_custom_projects_v1";

  const DEFAULT_TOOLS = [
    { id: "makita_driver", name: "Makita Suktukas", cat: "Sujungimas", cap: "driver", active: true, builtin: true },
    { id: "makita_drill", name: "Makita Gręžtuvas", cat: "Gręžimas", cap: "drill", active: true, builtin: true },
    { id: "makita_impact", name: "Makita Smūginis gręžtuvas", cat: "Sujungimas", cap: "impact", active: true, builtin: true },
    { id: "makita_circsaw", name: "Makita Diskinis pjūklas", cat: "Pjovimas", cap: "circsaw", active: true, builtin: true },
    { id: "makita_jigsaw", name: "Makita Elektrinis siaurapjūklis", cat: "Pjovimas", cap: "jigsaw", active: true, builtin: true },
    { id: "makita_planer", name: "Makita Elektrinis oblius", cat: "Kalibravimas", cap: "planer", active: true, builtin: true },
    { id: "makita_grinder", name: "Makita Kampinis šlifuoklis", cat: "Šlifavimas / Metalas", cap: "grinder", active: true, builtin: true },
    { id: "makita_router", name: "Makita Maža freza", cat: "Frezavimas", cap: "router", active: true, builtin: true },
    { id: "makita_sander", name: "Makita Elektrinis šlifuoklis", cat: "Šlifavimas", cap: "sander", active: true, builtin: true },
    { id: "hand_tools", name: "Rankiniai įvairūs įrankiai", cat: "Matavimas / Spaustuvai", cap: "hand", active: true, builtin: true },
  ];

  const MATERIAL_OPTIONS = [
    { id: "lmdp_oak", label: "LMDP Ąžuolas Craft (plokštė)", sheet: true, defaultT: 18 },
    { id: "lmdp_white", label: "LMDP Balta (plokštė)", sheet: true, defaultT: 18 },
    { id: "lmdp_anthracite", label: "LMDP Antracitas (plokštė)", sheet: true, defaultT: 18 },
    { id: "birch_ply", label: "Beržo fanera", sheet: true, defaultT: 18 },
    { id: "mdf_paint", label: "MDF Dažytas (Kašmyras)", sheet: true, defaultT: 18 },
    { id: "osb", label: "OSB-3 Plokštė", sheet: true, defaultT: 18 },
    { id: "oak", label: "Ąžuolo masyvas", sheet: false, defaultT: 24 },
    { id: "ash", label: "Uosio masyvas", sheet: false, defaultT: 24 },
    { id: "walnut", label: "Riešutmedžio masyvas", sheet: false, defaultT: 24 },
    { id: "pine", label: "Pušis / Eglė C24", sheet: false, defaultT: 20 },
    { id: "thermo_pine", label: "Termomediena", sheet: false, defaultT: 22 },
  ];

  const JOINERY_OPTIONS = [
    { key: "confirmat", label: "Konfirmatai Ø7×50 + kaiščiai Ø8" },
    { key: "bolt", label: "Konstrukciniai medvaržčiai Ø4.5×50" },
    { key: "minifix", label: "Ekscentrikai Minifix Ø15 + kaiščiai" },
    { key: "dowel", label: "Mediniai kaiščiai Ø8 + PVA klijai" },
    { key: "pocket", label: "Kišeniniai varžtai (Pocket-Hole) Ø4×32" },
  ];

  const ARCHETYPE_RULES = [
    {
      keywords: ["komod", "stalči", "chest", "drawer"],
      archetype: "chest_drawers",
      category: "storage",
      categoryName: "Spintelės ir komodos",
      defaultDims: { w: 900, d: 450, h: 850 },
      titleBase: "Komoda su stalčiais",
      defaultSheet: true,
    },
    {
      keywords: ["spintel", "spint", "durele", "durel", "cabinet", "prieškambar"],
      archetype: "cabinet_doors",
      category: "storage",
      categoryName: "Spintelės ir komodos",
      defaultDims: { w: 900, d: 400, h: 900 },
      titleBase: "Spintelė su durelėmis",
      defaultSheet: true,
    },
    {
      keywords: ["rašom", "darbo stal", "desk", "biuro stal"],
      archetype: "desk_with_drawers",
      category: "tables",
      categoryName: "Stalai ir rašomieji stalai",
      defaultDims: { w: 1400, d: 650, h: 750 },
      titleBase: "Rašomasis stalas su stalčiais",
      defaultSheet: true,
    },
    {
      keywords: ["kavos", "žurnal", "coffee", "svetain"],
      archetype: "coffee_shelf_table",
      category: "tables",
      categoryName: "Stalai ir rašomieji stalai",
      defaultDims: { w: 1000, d: 600, h: 450 },
      titleBase: "Kavos staliukas su lentyna",
      defaultSheet: false,
    },
    {
      keywords: ["valgomojo", "stalas", "stalo", "table"],
      archetype: "apron_table",
      category: "tables",
      categoryName: "Stalai ir rašomieji stalai",
      defaultDims: { w: 1500, d: 850, h: 750 },
      titleBase: "Medinis stalas",
      defaultSheet: false,
    },
    {
      keywords: ["batų", "batu", "prieškambario suol", "shoe"],
      archetype: "bench_shoe_rack",
      category: "seating",
      categoryName: "Kėdės, suolai ir taburetės",
      defaultDims: { w: 950, d: 350, h: 480 },
      titleBase: "Batų lentyna-suoliukas",
      defaultSheet: false,
    },
    {
      keywords: ["knyg", "lentyna", "lentyn", "etažer", "bookcase", "shelf"],
      archetype: "bookcase",
      category: "storage",
      categoryName: "Spintelės ir komodos",
      defaultDims: { w: 800, d: 320, h: 1600 },
      titleBase: "Lentynų stelažas",
      defaultSheet: true,
    },
    {
      keywords: ["kub", "kubin", "pertvar", "cube"],
      archetype: "cube_grid",
      category: "storage",
      categoryName: "Spintelės ir komodos",
      defaultDims: { w: 1100, d: 340, h: 1100 },
      titleBase: "Modulinė kubinė lentyna",
      defaultSheet: true,
    },
    {
      keywords: ["darbastal", "workbench", "garaž", "dirbtuv"],
      archetype: "roubo_workbench",
      category: "workshop",
      categoryName: "Dirbtuvių įranga",
      defaultDims: { w: 1600, d: 700, h: 880 },
      titleBase: "Dirbtuvių darbastalis",
      defaultSheet: false,
    },
    {
      keywords: ["suol", "skrynia", "daiktadėž", "storage bench"],
      archetype: "storage_bench",
      category: "seating",
      categoryName: "Kėdės, suolai ir taburetės",
      defaultDims: { w: 1100, d: 420, h: 480 },
      titleBase: "Suolas su daiktadėže",
      defaultSheet: true,
    },
    {
      keywords: ["taburet", "baro kėd", "stool"],
      archetype: "stool_bar",
      category: "seating",
      categoryName: "Kėdės, suolai ir taburetės",
      defaultDims: { w: 400, d: 400, h: 650 },
      titleBase: "Medinė taburetė",
      defaultSheet: false,
    },
    {
      keywords: ["kėdė", "kede", "chair"],
      archetype: "chair_slat_back",
      category: "seating",
      categoryName: "Kėdės, suolai ir taburetės",
      defaultDims: { w: 460, d: 480, h: 860 },
      titleBase: "Klasikinė kėdė",
      defaultSheet: false,
    },
    {
      keywords: ["kudik", "lovel", "lovyt", "lops", "crib", "cot"],
      archetype: "baby_crib",
      category: "kids",
      categoryName: "Vaikams ir Montessori",
      defaultDims: { w: 1250, d: 650, h: 880 },
      titleBase: "Kūdikio lovelė su grotelėmis",
      defaultSheet: false,
    },
    {
      keywords: ["lova", "lovos", "lovu", "bed"],
      archetype: "platform_bed",
      category: "bedroom",
      categoryName: "Miegamasis ir vaikų kambarys",
      defaultDims: { w: 1680, d: 2080, h: 850 },
      titleBase: "Platforminė lova",
      defaultSheet: false,
    },
    {
      keywords: ["inkil", "zyl", "bird"],
      archetype: "bird_house",
      category: "birds",
      categoryName: "Inkilai ir lesyklėlės",
      defaultDims: { w: 170, d: 190, h: 300 },
      titleBase: "Medinis inkilas",
      defaultSheet: false,
    },
    {
      keywords: ["lesykl", "feeder"],
      archetype: "feeder_gazebo",
      category: "birds",
      categoryName: "Inkilai ir lesyklėlės",
      defaultDims: { w: 280, d: 280, h: 320 },
      titleBase: "Paukščių lesyklėlė",
      defaultSheet: false,
    },
    {
      keywords: ["gėl", "augal", "vazon", "plant"],
      archetype: "plant_stand",
      category: "decor",
      categoryName: "Dekoras ir apšvietimas",
      defaultDims: { w: 360, d: 360, h: 680 },
      titleBase: "Stovas gėlėms",
      defaultSheet: false,
    },
    {
      keywords: ["pjaustym", "lentel", "virtuv", "cutting"],
      archetype: "cutting_board",
      category: "kitchen",
      categoryName: "Virtuvė ir namų apyvoka",
      defaultDims: { w: 420, d: 280, h: 32 },
      titleBase: "Pjaustymo lentelė",
      defaultSheet: false,
    },
  ];

  // ==================== TOOL PROFILE MANAGEMENT ====================
  function loadTools() {
    try {
      const raw = localStorage.getItem(STORAGE_TOOLS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_TOOLS.map((t) => Object.assign({}, t));
  }

  function saveTools(tools) {
    localStorage.setItem(STORAGE_TOOLS_KEY, JSON.stringify(tools));
  }

  function getToolCapabilities(tools) {
    const active = tools.filter((t) => t.active);
    const caps = new Set(active.map((t) => t.cap));
    const names = active.map((t) => t.name.toLowerCase()).join(" ");
    return {
      activeCount: active.length,
      hasCircSaw: caps.has("circsaw") || names.includes("diskin"),
      hasJigsaw: caps.has("jigsaw") || names.includes("siaurapj"),
      hasRouter: caps.has("router") || names.includes("frez"),
      hasPlaner: caps.has("planer") || names.includes("obli"),
      hasDrill: caps.has("drill") || caps.has("driver") || names.includes("gręžt") || names.includes("suktuk"),
      hasImpact: caps.has("impact") || names.includes("smūg"),
      hasSander: caps.has("sander") || names.includes("šlif"),
      hasGrinder: caps.has("grinder") || names.includes("kampin"),
      listText: active.map((t) => t.name).join(", "),
    };
  }

  // ==================== PHOTO COLOR & PROPORTION ANALYZER ====================
  function rgbToNearestMaterial(r, g, b) {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum > 215 && Math.abs(r - b) < 22) return "lmdp_white";
    if (lum < 78 && Math.abs(r - b) < 20) return "lmdp_anthracite";
    if (lum < 115 && r > g && g > b) return "walnut";
    if (lum > 185 && r > b + 15) return "birch_ply";
    if (lum > 165 && Math.abs(r - g) < 18 && g > b) return "ash";
    if (r > g + 22 && lum >= 115 && lum <= 185) return "lmdp_oak";
    return "oak";
  }

  function analyzeImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const w = 48;
          const h = Math.max(24, Math.round((img.height / Math.max(1, img.width)) * 48));
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let rSum = 0, gSum = 0, bSum = 0, count = 0;
          for (let i = 0; i < data.length; i += 4) {
            rSum += data[i];
            gSum += data[i + 1];
            bSum += data[i + 2];
            count++;
          }
          const avgR = Math.round(rSum / Math.max(1, count));
          const avgG = Math.round(gSum / Math.max(1, count));
          const avgB = Math.round(bSum / Math.max(1, count));
          const aspect = img.width / Math.max(1, img.height);
          resolve({
            name: file.name,
            dataUrl,
            width: img.width,
            height: img.height,
            aspect: +aspect.toFixed(2),
            avgRgb: [avgR, avgG, avgB],
            hex: "#" + [avgR, avgG, avgB].map((v) => v.toString(16).padStart(2, "0")).join(""),
            suggestedMaterial: rgbToNearestMaterial(avgR, avgG, avgB),
          });
        };
        img.onerror = () => resolve({ name: file.name, dataUrl, aspect: 1, suggestedMaterial: "lmdp_oak" });
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== DESCRIPTION PARSER ====================
  function parseDimensionsFromText(text) {
    const t = text.toLowerCase();
    // Match patterns like 120x40x85 cm or 1200x400x850 mm or 120*40*85
    const triple = t.match(/(\d+(?:[.,]\d+)?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?/);
    if (triple) {
      let w = parseFloat(triple[1].replace(",", "."));
      let d = parseFloat(triple[2].replace(",", "."));
      let h = parseFloat(triple[3].replace(",", "."));
      const unit = triple[4] || (w <= 250 && d <= 250 && h <= 250 ? "cm" : "mm");
      const mul = unit === "m" ? 1000 : unit === "cm" ? 10 : 1;
      return {
        w: Math.round(w * mul),
        d: Math.round(d * mul),
        h: Math.round(h * mul),
      };
    }

    const extractSingle = (regex) => {
      const m = t.match(regex);
      if (!m) return null;
      const val = parseFloat(m[1].replace(",", "."));
      const unit = m[2] || (val <= 250 ? "cm" : "mm");
      return Math.round(val * (unit === "m" ? 1000 : unit === "cm" ? 10 : 1));
    };

    const w = extractSingle(/plot(?:is|čio)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?/);
    const d = extractSingle(/gyl(?:is|io)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?/);
    const h = extractSingle(/aukšt(?:is|io)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?/);
    if (w || d || h) return { w, d, h };
    return null;
  }

  function parseMaterialFromText(text) {
    const t = text.toLowerCase();
    if (t.includes("lmdp") && (t.includes("balt") || t.includes("white"))) return "lmdp_white";
    if (t.includes("lmdp") && (t.includes("antracit") || t.includes("juod") || t.includes("tams"))) return "lmdp_anthracite";
    if (t.includes("lmdp") || t.includes("plokšt")) return "lmdp_oak";
    if (t.includes("mdf")) return "mdf_paint";
    if (t.includes("osb")) return "osb";
    if (t.includes("faner") || t.includes("plywood")) return "birch_ply";
    if (t.includes("riešut")) return "walnut";
    if (t.includes("uosi")) return "ash";
    if (t.includes("termo")) return "thermo_pine";
    if (t.includes("puš") || t.includes("egl")) return "pine";
    if (t.includes("ąžuol") || t.includes("azuol")) return "oak";
    return null;
  }

  function normalizeLt(str) {
    return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function parseDescription(text, images, tools) {
    const t = (text || "").toLowerCase();
    const normT = normalizeLt(t);
    const caps = getToolCapabilities(tools);

    let rule = ARCHETYPE_RULES[0];
    for (const r of ARCHETYPE_RULES) {
      if (r.keywords.some((kw) => normT.includes(normalizeLt(kw)))) {
        rule = r;
        break;
      }
    }

    // If photo uploaded and no explicit text archetype matched, adapt proportions from photo aspect
    const parsedDims = parseDimensionsFromText(t);
    const dims = Object.assign({}, rule.defaultDims);
    if (parsedDims) {
      if (parsedDims.w) dims.w = Math.max(120, Math.min(4000, parsedDims.w));
      if (parsedDims.d) dims.d = Math.max(80, Math.min(2000, parsedDims.d));
      if (parsedDims.h) dims.h = Math.max(25, Math.min(3000, parsedDims.h));
    } else if (images && images.length > 0) {
      const asp = images[0].aspect || 1;
      if (asp > 1.35) {
        dims.w = Math.round(dims.w * 1.2);
        dims.h = Math.round(dims.h * 0.85);
      } else if (asp < 0.78) {
        dims.w = Math.round(dims.w * 0.8);
        dims.h = Math.round(dims.h * 1.25);
      }
    }

    const textMat = parseMaterialFromText(t);
    const photoMat = images && images.length > 0 ? images[0].suggestedMaterial : null;
    const wood = textMat || photoMat || (rule.defaultSheet ? "lmdp_oak" : "oak");
    const matInfo = MATERIAL_OPTIONS.find((m) => m.id === wood) || MATERIAL_OPTIONS[0];

    const drawersMatch = t.match(/(\d+)\s*stalč/);
    const doorsMatch = t.match(/(\d+)\s*durel/);
    const shelvesMatch = t.match(/(\d+)\s*lentyn/);

    let hwFinish = "black_iron";
    if (t.includes("žalvar") || t.includes("auks")) hwFinish = "brass";
    else if (t.includes("chrom") || t.includes("plien") || t.includes("sidabr")) hwFinish = "steel";

    const joineryKey = caps.hasDrill
      ? (matInfo.sheet ? "confirmat" : "dowel")
      : "bolt";

    return {
      rule,
      dims,
      wood,
      isSheet: matInfo.sheet,
      boardT: matInfo.defaultT,
      hwFinish,
      joineryKey,
      drawers: drawersMatch ? Math.min(6, Math.max(1, parseInt(drawersMatch[1], 10))) : 3,
      doors: doorsMatch ? Math.min(4, Math.max(1, parseInt(doorsMatch[1], 10))) : 2,
      shelves: shelvesMatch ? Math.min(7, Math.max(1, parseInt(shelvesMatch[1], 10))) : 3,
      caps,
    };
  }

  // ==================== 5-ITERATION GENERATOR ====================
  function makeCustomProject(base, spec) {
    const matObj = (window.WOOD_SPECIES && window.WOOD_SPECIES[spec.wood]) || { name: spec.wood, sheet: spec.isSheet };
    const jObj = JOINERY_OPTIONS.find((j) => j.key === spec.joineryKey) || JOINERY_OPTIONS[0];
    const finishText = spec.isSheet
      ? "PVC 2 mm briaunų kantavimas (matinės / pusiau matinės plokštės)"
      : (base.caps.hasSander ? "Šlifavimas P120→P180 (Makita šlifuokliu) + kietoji alyva" : "Rankinis šlifavimas P150 + alyva / lakas");

    return {
      id: spec.id,
      code: spec.code,
      title: spec.title,
      iterName: spec.iterName,
      iterTag: spec.iterTag,
      iterNote: spec.iterNote,
      enTags: "custom studio furniture",
      category: base.rule.category,
      categoryName: base.rule.categoryName,
      archetype: spec.archetype,
      difficulty: spec.difficulty || "Vidutinis",
      hours: spec.hours || 4.5,
      wood: spec.wood,
      woodLabel: matObj.name,
      isSheet: !!matObj.sheet,
      joineryKey: spec.joineryKey,
      joinery: jObj.label,
      finish: finishText,
      dims: {
        w: Math.round(spec.dims.w),
        d: Math.round(spec.dims.d),
        h: Math.round(spec.dims.h),
      },
      params: Object.assign({
        boardT: spec.boardT || 18,
        topT: spec.boardT || 18,
        hwFinish: spec.hwFinish || base.hwFinish,
        showFasteners: true,
        drawers: spec.drawers || base.drawers,
        doors: spec.doors || base.doors,
        shelves: spec.shelves || base.shelves,
        hasBack: spec.hasBack !== false,
      }, spec.extraParams || {}),
      isCustomStudio: true,
      toolNotes: spec.toolNotes || [],
      summary: spec.iterNote,
    };
  }

  function buildToolNotes(caps, joineryKey, isSheet) {
    const notes = [];
    if (caps.hasCircSaw) notes.push("Diskinis pjūklas su liniuote: tikslūs tiesūs plokščių/lentų pjūviai.");
    else notes.push("⚠ Be diskinio pjūklu rekomenduojama detales užsakyti pjovimui.");
    if (caps.hasRouter) notes.push("Maža freza: tinka briaunų R2 suapvalinimui ir nugarėlės grioveliui.");
    if (caps.hasDrill) notes.push(`Suktukas + gręžtuvas: ${joineryKey === "confirmat" ? "konfirmatų" : "kaiščių/varžtų"} gręžimui.`);
    if (!isSheet && caps.hasPlaner) notes.push("Elektrinis oblius: masyvo lentų sulyginimui prieš klijavimą.");
    if (caps.hasSander) notes.push("Elektrinis šlifuoklis: greitas paruošimas P120 → P180 prieš alyvavimą.");
    return notes;
  }

  function generateFiveIterationsLocal(text, images, tools) {
    const base = parseDescription(text, images, tools);
    const stamp = Date.now() % 10000;
    const altWood = base.wood === "lmdp_oak" ? "lmdp_white" : (base.wood === "oak" ? "ash" : "lmdp_oak");
    const altMat = MATERIAL_OPTIONS.find((m) => m.id === altWood) || MATERIAL_OPTIONS[0];

    const specs = [
      {
        id: 9001 + stamp,
        code: "KR-01",
        iterName: "1. Tikslus pagal aprašą",
        iterTag: "Standartas",
        title: `${base.rule.titleBase} (Standartinis)`,
        archetype: base.rule.archetype,
        dims: Object.assign({}, base.dims),
        wood: base.wood,
        isSheet: base.isSheet,
        boardT: base.boardT,
        joineryKey: base.joineryKey,
        hwFinish: base.hwFinish,
        difficulty: "Vidutinis",
        hours: 5.0,
        iterNote: "Tiksliai atitinka jūsų aprašytus gabaritus ir pasirinktą medžiagą. Visi sujungimai ir furnitūra pritaikyti jūsų Makita įrankiams.",
      },
      {
        id: 9002 + stamp,
        code: "KR-02",
        iterName: "2. Ekonomiškas",
        iterTag: "Mažiausia kaina",
        title: `${base.rule.titleBase} (Ekonomiškas)`,
        archetype: base.rule.archetype,
        dims: {
          w: Math.max(200, Math.round(base.dims.w * 0.92)),
          d: Math.max(150, Math.round(base.dims.d * 0.92)),
          h: Math.max(150, Math.round(base.dims.h * 0.95)),
        },
        wood: "lmdp_white",
        isSheet: true,
        boardT: 16,
        joineryKey: "confirmat",
        hwFinish: "steel",
        difficulty: "Pradedantysis",
        hours: 3.5,
        iterNote: "Optimizuota 16 mm LMDP plokštei ir tiesiems pjūviams su konfirmatais — minimalios atraižos ir greičiausias surinkimas.",
      },
      {
        id: 9003 + stamp,
        code: "KR-03",
        iterName: "3. Funkcionalus (+ talpa)",
        iterTag: "Daugiau vietos",
        title: `${base.rule.titleBase} (Padidintos talpos)`,
        archetype: base.rule.archetype === "cabinet_doors" ? "chest_drawers" : base.rule.archetype,
        dims: {
          w: Math.round(base.dims.w * 1.12),
          d: Math.round(base.dims.d * 1.05),
          h: Math.round(base.dims.h * 1.08),
        },
        wood: base.wood,
        isSheet: base.isSheet,
        boardT: base.boardT,
        joineryKey: base.caps.hasRouter ? "minifix" : "confirmat",
        hwFinish: "black_iron",
        drawers: Math.min(5, base.drawers + 1),
        shelves: Math.min(6, base.shelves + 1),
        difficulty: "Vidutinis",
        hours: 6.5,
        iterNote: "Padidintas plotis ir vidinis skyrių/stalčių skaičius geresniam daiktų organizavimui su guoliniais bėgeliais.",
      },
      {
        id: 9004 + stamp,
        code: "KR-04",
        iterName: "4. Modernus / Kontrastinis",
        iterTag: "Dizaino",
        title: `${base.rule.titleBase} (Modernus)`,
        archetype: base.rule.archetype === "bookcase" ? "cube_grid" : base.rule.archetype,
        dims: {
          w: base.dims.w,
          d: Math.max(150, Math.round(base.dims.d * 0.94)),
          h: Math.round(base.dims.h * 1.04),
        },
        wood: altWood,
        isSheet: altMat.sheet,
        boardT: 18,
        joineryKey: "dowel",
        hwFinish: "brass",
        difficulty: "Vidutinis",
        hours: 5.5,
        iterNote: "Švaresnė estetika su paslėptais kaiščiais (be matomų varžtų galvučių išorėje) ir žalvarine furnitūra.",
      },
      {
        id: 9005 + stamp,
        code: "KR-05",
        iterName: "5. Tvirtintas Meistro",
        iterTag: "Maksimalus tvirtumas",
        title: `${base.rule.titleBase} (Sustiprintas)`,
        archetype: base.rule.archetype,
        dims: base.dims,
        wood: base.isSheet ? "birch_ply" : "oak",
        isSheet: base.isSheet,
        boardT: 24,
        joineryKey: "bolt",
        hwFinish: "black_iron",
        difficulty: "Meistras",
        hours: 7.0,
        iterNote: "Sustiprinta 24 mm konstrukcija su konstrukciniais medvaržčiais ir kampiniais laikikliais — didelėms apkrovoms.",
      },
    ];

    return specs.map((s) => {
      s.toolNotes = buildToolNotes(base.caps, s.joineryKey, s.isSheet);
      return makeCustomProject(base, s);
    });
  }

  function extractJsonPayload(rawText) {
    const cleaned = String(rawText || "").trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/, "")
      .trim();
    try {
      const direct = JSON.parse(cleaned);
      if (Array.isArray(direct)) return direct;
      if (direct && typeof direct === "object") {
        if (Array.isArray(direct.iterations)) return direct.iterations;
        if (Array.isArray(direct.variants)) return direct.variants;
        return direct;
      }
    } catch (_) {}
    const startArr = cleaned.indexOf("[");
    const endArr = cleaned.lastIndexOf("]");
    const startObj = cleaned.indexOf("{");
    const endObj = cleaned.lastIndexOf("}");
    if (startObj !== -1 && (startArr === -1 || startObj < startArr) && endObj > startObj) {
      const obj = JSON.parse(cleaned.slice(startObj, endObj + 1));
      if (Array.isArray(obj.iterations)) return obj.iterations;
      return obj;
    }
    if (startArr !== -1 && endArr > startArr) {
      return JSON.parse(cleaned.slice(startArr, endArr + 1));
    }
    throw new Error("AI negrąžino validaus JSON");
  }

  async function callAIProvider(prompt, images, apiKey) {
    if (apiKey.startsWith("sk-")) {
      const content = [{ type: "text", text: prompt }];
      for (const img of (images || []).slice(0, 3)) {
        if (img.dataUrl) content.push({ type: "image_url", image_url: { url: img.dataUrl } });
      }
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({ model: "gpt-4o-mini", temperature: 0.35, messages: [{ role: "user", content }] }),
      });
      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        throw new Error(`OpenAI ${res.status}: ${errBody.slice(0, 120)}`);
      }
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || "";
    }

    const parts = [{ text: prompt }];
    for (const img of (images || []).slice(0, 3)) {
      const m = String(img.dataUrl || "").match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
    }

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let lastErr = "Gemini klaida";
    for (const model of models) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.35, responseMimeType: "application/json" },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      }
      const errBody = await res.text().catch(() => "");
      lastErr = `Gemini ${res.status}: ${errBody.slice(0, 120)}`;
      if (res.status !== 404) break;
    }
    throw new Error(lastErr);
  }

  function buildAiProjectFromItem(base, item, idx, stamp) {
    const mat = MATERIAL_OPTIONS.find((m) => m.id === item.wood) ? item.wood : base.wood;
    const matObj = MATERIAL_OPTIONS.find((m) => m.id === mat) || MATERIAL_OPTIONS[0];
    const w = Math.max(120, Math.min(4000, Number(item.dims?.w) || base.dims.w));
    const d = Math.max(80, Math.min(2000, Number(item.dims?.d) || base.dims.d));
    const h = Math.max(30, Math.min(3000, Number(item.dims?.h) || base.dims.h));
    const hasCustomParts = Array.isArray(item.parts) && item.parts.length >= 2;
    const fallbackArch = window.GeometryEngine.BUILDERS[item.archetype] ? item.archetype : base.rule.archetype;

    return makeCustomProject(base, {
      id: 9100 + stamp + idx,
      code: `AI-0${idx + 1}`,
      iterName: item.iterName || `${idx + 1}. AI Brėžinys`,
      iterTag: item.iterTag || "AI CAD",
      title: item.title || `${base.rule.titleBase} #${idx + 1}`,
      archetype: hasCustomParts ? "custom_parts" : fallbackArch,
      wood: mat,
      isSheet: matObj.sheet,
      dims: { w, d, h },
      boardT: Number(item.boardT) || matObj.defaultT,
      joineryKey: item.joineryKey || base.joineryKey,
      hwFinish: item.hwFinish || base.hwFinish,
      hours: Number(item.hours) || 5,
      iterNote: item.iterNote || "Sugeneruota AI pagal jūsų aprašą, nuotraukas ir Makita įrankius.",
      toolNotes: buildToolNotes(base.caps, item.joineryKey || base.joineryKey, matObj.sheet),
      extraParams: hasCustomParts ? {
        customParts: item.parts,
        customJoints: Array.isArray(item.joints) ? item.joints : [],
        customHardware: Array.isArray(item.hardware) ? item.hardware : [],
        origW: w,
        origD: d,
        origH: h,
      } : {},
    });
  }

  // Real AI CAD Blueprint Generator (Gemini or OpenAI) — creates custom 3D parts, fasteners & hardware from scratch
  async function generateFiveIterations(text, images, tools) {
    const apiKey = (localStorage.getItem(STORAGE_API_KEY) || "").trim();
    const localIterations = generateFiveIterationsLocal(text, images, tools);
    if (!apiKey) {
      return { mode: "local_no_key", iterations: localIterations };
    }

    try {
      const caps = getToolCapabilities(tools);
      const validMaterials = MATERIAL_OPTIONS.map((m) => m.id).join(", ");
      const prompt = `Esi profesionalus baldų ir medienos gaminių CAD konstruktorius.
Vartotojo užduotis: "${text || "Sukurti baldą pagal nuotrauką"}"
Turimi įrankiai: ${caps.listText}

TAVO UŽDUOTIS: Sukurk 5 skirtingas konstrukcines iteracijas nuo nulio kaip tikrus 3D detalių, tvirtinimų ir furnitūros brėžinius (NE naudok jokių šablonų!).
Įtrauk VISAS vartotojo paminėtas papildomas dalis (pvz., stalčius, ratukus, groteles, vystymo lentą, lentynas, dureles, nugarėlę ir t. t.).

Koordinačių sistema (milimetrais):
- X: nuo -w/2 (kairė) iki +w/2 (dešinė)
- Y: nuo 0 (grindys) iki h (viršus) — kiekvienos detalės centro Y turi būti >= sy/2!
- Z: nuo -d/2 (galas/nugara) iki +d/2 (priekis)
- Kiekviena detalė (parts) turi: name, role, x, y, z, sx, sy, sz, grain ("x"|"y"|"z").

Grąžink TIK JSON masyvą su 5 objektais:
[
  {
    "iterName": "1. Standartinis variantas",
    "iterTag": "trumpa žyma",
    "title": "Pavadinimas lietuviškai",
    "wood": "vienas iš: ${validMaterials}",
    "dims": { "w": 1200, "d": 600, "h": 850 },
    "boardT": 18,
    "joineryKey": "confirmat" | "bolt" | "minifix" | "dowel" | "pocket",
    "hwFinish": "black_iron" | "brass" | "steel",
    "hours": 5.5,
    "iterNote": "Konstrukcijos paaiškinimas lietuviškai",
    "parts": [
      { "name": "Šoninė siena K", "role": "side", "x": -591, "y": 425, "z": 0, "sx": 18, "sy": 850, "sz": 600, "grain": "y" }
    ],
    "joints": [
      { "x": -591, "y": 841, "z": 250, "axis": "x", "dia": 7, "len": 50 }
    ],
    "hardware": [
      { "kind": "caster", "name": "Ratukas su stabdžiu", "finish": "rubber", "shape": "cylinder", "cylAxis": "x", "x": -550, "y": 25, "z": 250, "sx": 24, "sy": 50, "sz": 50 }
    ]
  }
]
Galimos role reikšmės: "top", "side", "shelf", "leg", "door", "drawer", "back", "rail", "slat", "apron", "panel".`;

      const rawText = await callAIProvider(prompt, images, apiKey);
      const parsed = extractJsonPayload(rawText);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      if (arr.length === 0) throw new Error("AI negrąžino iteracijų");

      const base = parseDescription(text, images, tools);
      const stamp = Date.now() % 10000;
      const aiIterations = arr.slice(0, 5).map((item, idx) => buildAiProjectFromItem(base, item, idx, stamp));
      while (aiIterations.length < 5) {
        aiIterations.push(buildAiProjectFromItem(base, arr[arr.length - 1], aiIterations.length, stamp));
      }
      return { mode: "ai", iterations: aiIterations };
    } catch (err) {
      console.warn("AI error:", err);
      return { mode: "local_error", iterations: localIterations, error: err.message };
    }
  }

  // Rethink and rebuild the entire active drawing from scratch with AI based on a follow-up instruction
  async function refineProjectWithAI(project, assembly, instruction, tools) {
    const apiKey = (localStorage.getItem(STORAGE_API_KEY) || "").trim();
    if (!apiKey) {
      throw new Error("Įveskite Gemini arba OpenAI API raktą Kūrimo studijoje, kad AI galėtų perdaryti brėžinį.");
    }
    const caps = getToolCapabilities(tools);
    const validMaterials = MATERIAL_OPTIONS.map((m) => m.id).join(", ");
    const currentParts = (assembly?.parts || []).slice(0, 45).map((pt) => ({
      name: pt.name, role: pt.role, x: pt.x, y: pt.y, z: pt.z, sx: pt.sx, sy: pt.sy, sz: pt.sz, grain: pt.grain
    }));

    const prompt = `Esi profesionalus baldų CAD konstruktorius. Permąstyk ir perkurk visą šį brėžinį iš naujo pagal naują vartotojo reikalavimą!
Dabartinis gaminys: "${project.title}" (${assembly.dims.w}×${assembly.dims.d}×${assembly.dims.h} mm, medžiaga: ${project.wood}).
Dabartinės detalės: ${JSON.stringify(currentParts)}
Turimi įrankiai: ${caps.listText}

NAUJAS VARTOTOJO REIKALAVIMAS (ką pridėti / pakeisti): "${instruction}"

Grąžink TIK vieną JSON objektą (be masyvo ir be papildomo teksto):
{
  "title": "Atnaujintas pavadinimas lietuviškai",
  "wood": "vienas iš: ${validMaterials}",
  "dims": { "w": skaičius_mm, "d": skaičius_mm, "h": skaičius_mm },
  "boardT": 18,
  "joineryKey": "confirmat" | "bolt" | "minifix" | "dowel" | "pocket",
  "hwFinish": "black_iron" | "brass" | "steel",
  "hours": 6.0,
  "iterNote": "Kas pakeista ir pridėta",
  "parts": [ { "name": "...", "role": "...", "x": 0, "y": 0, "z": 0, "sx": 18, "sy": 100, "sz": 100, "grain": "y" } ],
  "joints": [ { "x": 0, "y": 0, "z": 0, "axis": "x", "dia": 7, "len": 50 } ],
  "hardware": [ { "kind": "caster|handle|hinge|bracket", "name": "...", "finish": "steel|brass|black_iron|rubber", "shape": "box|cylinder", "cylAxis": "x|y|z", "x": 0, "y": 0, "z": 0, "sx": 20, "sy": 20, "sz": 20 } ]
}`;

    const rawText = await callAIProvider(prompt, [], apiKey);
    const parsed = extractJsonPayload(rawText);
    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    const base = parseDescription(instruction, [], tools);
    return buildAiProjectFromItem(base, item, 0, Date.now() % 10000);
  }

  window.StudioCreator = {
    DEFAULT_TOOLS,
    MATERIAL_OPTIONS,
    JOINERY_OPTIONS,
    STORAGE_API_KEY,
    STORAGE_SAVED_KEY,
    loadTools,
    saveTools,
    getToolCapabilities,
    analyzeImageFile,
    generateFiveIterations,
    refineProjectWithAI,
  };
})();
