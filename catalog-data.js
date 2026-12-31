// Auto-verified 222 Woodworking Projects Database (Meistro Brėžiniai 222 — v3 Daylight + Birdhouses & Feeders)
window.CATALOG_CATEGORIES = [
  {
    "id": "custom",
    "name": "Mano projektai (AI + Meistras)",
    "short": "✨ Mano projektai",
    "icon": "spark"
  },
  {
    "id": "birds",
    "name": "Inkilai ir lesyklėlės",
    "short": "Inkilai ir lesyklos",
    "icon": "bird"
  },
  {
    "id": "tables",
    "name": "Stalai ir darbo vietos",
    "short": "Stalai",
    "icon": "table"
  },
  {
    "id": "seating",
    "name": "Sėdimieji baldai",
    "short": "Sėdimieji",
    "icon": "chair"
  },
  {
    "id": "storage",
    "name": "Lentynos ir spintos",
    "short": "Lentynos",
    "icon": "shelf"
  },
  {
    "id": "workshop",
    "name": "Dirbtuvių įranga",
    "short": "Dirbtuvės",
    "icon": "wrench"
  },
  {
    "id": "kitchen",
    "name": "Virtuvė ir stalo gaminiai",
    "short": "Virtuvė",
    "icon": "kitchen"
  },
  {
    "id": "outdoor",
    "name": "Lauko ir sodo projektai",
    "short": "Laukas",
    "icon": "tree"
  },
  {
    "id": "kids",
    "name": "Vaikams ir Montessori",
    "short": "Vaikams",
    "icon": "spark"
  },
  {
    "id": "bedroom",
    "name": "Miegamasis ir prieškambaris",
    "short": "Miegamasis",
    "icon": "bed"
  },
  {
    "id": "pets",
    "name": "Augintiniams",
    "short": "Augintiniai",
    "icon": "paw"
  },
  {
    "id": "decor",
    "name": "Dekoras ir apšvietimas",
    "short": "Dekoras",
    "icon": "lamp"
  }
];

window.WOOD_SPECIES = {
  oak: { id: "oak", name: "Ąžuolas", color: "#c9965b", ring: "#93622f", light: "#dfc195", endGrain: "#a4713c", rayStrength: 0.35, ringScale: 1.0, sheet: false, eurM3: 1450 },
  ash: { id: "ash", name: "Uosis", color: "#e3cfa9", ring: "#b59668", light: "#f2e5cb", endGrain: "#c2a579", rayStrength: 0.08, ringScale: 1.15, sheet: false, eurM3: 1180 },
  walnut: { id: "walnut", name: "Riešutmedis", color: "#6d4831", ring: "#3e2516", light: "#8f6549", endGrain: "#523421", rayStrength: 0.12, ringScale: 0.9, sheet: false, eurM3: 2400 },
  pine: { id: "pine", name: "Pušis / Eglė C24", color: "#e8c483", ring: "#ba8942", light: "#f6e3ba", endGrain: "#cb9d56", rayStrength: 0.04, ringScale: 1.35, sheet: false, eurM3: 460 },
  thermo_pine: { id: "thermo_pine", name: "Termomediena", color: "#98663d", ring: "#633d1f", light: "#b68358", endGrain: "#7a4e2c", rayStrength: 0.06, ringScale: 1.25, sheet: false, eurM3: 720 },
  birch_ply: { id: "birch_ply", name: "Beržo fanera", color: "#ead8b7", ring: "#cfa978", light: "#f5ead4", endGrain: "#b58d59", rayStrength: 0.0, ringScale: 0.65, sheet: true, eurM2: 34 },
  lmdp_white: { id: "lmdp_white", name: "LMDP Balta", color: "#f2f1ed", ring: "#e2e0da", light: "#ffffff", endGrain: "#d6d3cb", rayStrength: 0.0, ringScale: 0.12, sheet: true, eurM2: 18 },
  lmdp_oak: { id: "lmdp_oak", name: "LMDP Ąžuolas Craft", color: "#c89b66", ring: "#9c6f3e", light: "#deb887", endGrain: "#b0824f", rayStrength: 0.12, ringScale: 0.85, sheet: true, eurM2: 24 },
  lmdp_anthracite: { id: "lmdp_anthracite", name: "LMDP Antracitas", color: "#3b3f45", ring: "#2b2e33", light: "#4f545c", endGrain: "#272a2e", rayStrength: 0.0, ringScale: 0.15, sheet: true, eurM2: 22 },
  mdf_paint: { id: "mdf_paint", name: "MDF Dažytas (Kašmyras)", color: "#d8cfc2", ring: "#c7bdb0", light: "#e8e1d7", endGrain: "#bfb4a6", rayStrength: 0.0, ringScale: 0.08, sheet: true, eurM2: 32 },
  mdf_white: { id: "mdf_white", name: "MDF Dažytas (Balta matinis)", color: "#f4f4f2", ring: "#e6e6e3", light: "#ffffff", endGrain: "#dcdcd8", rayStrength: 0.0, ringScale: 0.05, sheet: true, eurM2: 34 },
  osb: { id: "osb", name: "OSB-3 Plokštė", color: "#c9a469", ring: "#9e773e", light: "#dec08a", endGrain: "#8f6a35", rayStrength: 0.25, ringScale: 1.8, sheet: true, eurM2: 15 },
  acrylic: { id: "acrylic", name: "Organinis stiklas (PMMA)", color: "#bfe4f7", ring: "#93c5fd", light: "#e0f2fe", endGrain: "#7dd3fc", rayStrength: 0.0, ringScale: 0.0, sheet: true, eurM2: 42, translucent: true }
};

window.CATALOG_PROJECTS = [
  {
    "id": 1,
    "code": "MB-001",
    "title": "Didžiosios zylės klasikinis inkilas (Ø32 mm)",
    "enTags": "great tit classic birdhouse 32mm",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 170,
      "d": 190,
      "h": 300
    },
    "params": {
      "boardT": 20,
      "holeDia": 32,
      "hasPerch": true,
      "guardPlate": true
    },
    "summary": "Ornitologų patvirtintų proporcijų zylės inkilas: vidus 120×120 mm, įleistas drenažinis dugnas, Ø32 mm landa 180 mm aukštyje nuo dugno ir atidaromas šonas rudens valymui."
  },
  {
    "id": 2,
    "code": "MB-002",
    "title": "Mėlynosios zylės ir musinukės inkilas (Ø28 mm)",
    "enTags": "blue tit pied flycatcher birdhouse 28mm",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 155,
      "d": 175,
      "h": 275
    },
    "params": {
      "boardT": 20,
      "holeDia": 28,
      "hasPerch": false,
      "guardPlate": true
    },
    "summary": "Ø28 mm landa apsaugo smulkiųjų zylių lizdą nuo didžiųjų zylių ir žvirblių konkurencijos; su ąžuoline apsauga nuo genio."
  },
  {
    "id": 3,
    "code": "MB-003",
    "title": "Varnėno sodybos inkilas dvišlaičiu stogu (Ø48 mm)",
    "enTags": "starling gable roof birdhouse 48mm",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 215,
      "d": 235,
      "h": 380
    },
    "params": {
      "boardT": 22,
      "holeDia": 48,
      "gableRoof": true,
      "hasPerch": true
    },
    "summary": "Klasikinis lietuviškos sodybos pavasario šauklių inkilas su Ø48 mm landa, tupykla ir plačiu dvišlaičiu stogeliu."
  },
  {
    "id": 4,
    "code": "MB-004",
    "title": "Varnėno vienšlaitis miško inkilas (Ø50 mm)",
    "enTags": "starling sloped roof forest nesting box",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 210,
      "d": 230,
      "h": 360
    },
    "params": {
      "boardT": 22,
      "holeDia": 50,
      "hasPerch": true
    },
    "summary": "Paprastos ir itin patvarios konstrukcijos vienšlaitis inkilas kabinimui 4–6 m aukštyje sode ar pamiškėje."
  },
  {
    "id": 5,
    "code": "MB-005",
    "title": "Raudonuodegės ir baltosios kielės pusiau atviras inkilas",
    "enTags": "black redstart wagtail open front robin box",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "birdhouse_open_front",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 190,
      "d": 210,
      "h": 250
    },
    "params": {
      "boardT": 20,
      "frontRatio": 0.48,
      "balcony": true
    },
    "summary": "Pusiau atviras fasadas pritaikytas paukščiams, nemėgstantiems tamsių drevinių landų; gilus stogelis saugo nuo kačių ir varnų."
  },
  {
    "id": 6,
    "code": "MB-006",
    "title": "Pilkosios musinukės pastogės atviras lizdas",
    "enTags": "spotted flycatcher open nestingledge box",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "birdhouse_open_front",
    "difficulty": "Pradedantysis",
    "hours": 1.5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 175,
      "d": 185,
      "h": 220
    },
    "params": {
      "boardT": 18,
      "frontRatio": 0.42,
      "balcony": false
    },
    "summary": "Tvirtinamas ant sodo namelio sienos vijoklių apsuptyje — atvira viršutinė dalis leidžia paukščiams laisvai stebėti aplinką."
  },
  {
    "id": 7,
    "code": "MB-007",
    "title": "Lipučio pleištinis inkilas kamienui (Šoninė landa)",
    "enTags": "treecreeper wedge bark birdhouse",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "birdhouse_wedge",
    "difficulty": "Vidutinis",
    "hours": 3.0,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 170,
      "d": 185,
      "h": 340
    },
    "params": {
      "boardT": 18,
      "holeDia": 30
    },
    "summary": "Trikampio pleišto profilio inkilas su šonine anga prie pat medžio žievės, kad liputis įropotų tiesiai išilgai kamieno."
  },
  {
    "id": 8,
    "code": "MB-008",
    "title": "Čiurlio horizontalus pastogės inkilas",
    "enTags": "common swift horizontal under eave box",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "birdhouse_horizontal",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 420,
      "d": 195,
      "h": 185
    },
    "params": {
      "boardT": 20,
      "holeDia": 46
    },
    "summary": "Ilgas horizontalus lizdas kabinimui po stogo karnizu (>=5 m aukštyje); šoninė pažeminta landa apsaugo jauniklius nuo iškritimo."
  },
  {
    "id": 9,
    "code": "MB-009",
    "title": "Klykuolės ir dančiasnapio paupio inkilas (Ø85 mm)",
    "enTags": "goldeneye duck riverside large nesting box",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Vidutinis",
    "hours": 3.5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 285,
      "d": 310,
      "h": 540
    },
    "params": {
      "boardT": 24,
      "holeDia": 85,
      "hasPerch": false
    },
    "summary": "Didelio tūrio storasienis (24 mm) inkilas vandens paukščiams su vidiniais horizontalių įpjovų laipteliais jaunikliams išlipti."
  },
  {
    "id": 10,
    "code": "MB-010",
    "title": "Naminės pelėdos didysis miško inkilas (Ø115 mm)",
    "enTags": "tawny owl large nesting box 115mm",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Vidutinis",
    "hours": 4.0,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 320,
      "d": 340,
      "h": 580
    },
    "params": {
      "boardT": 25,
      "holeDia": 115,
      "hasPerch": true
    },
    "summary": " masyvus pelėdinių paukščių inkilas su plačia tūpimo kartele ir vėdinimo tarpeliais po stogu."
  },
  {
    "id": 11,
    "code": "MB-011",
    "title": "Kukučio ir žalvarnio stepinis inkilas (Ø62 mm)",
    "enTags": "hoopoe roller nesting box 62mm",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bird_house",
    "difficulty": "Pradedantysis",
    "hours": 2.8,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 240,
      "d": 260,
      "h": 410
    },
    "params": {
      "boardT": 22,
      "holeDia": 62,
      "gableRoof": true,
      "guardPlate": true
    },
    "summary": "Sustiprinta konstrukcija retiesiems Lietuvos paukščiams su metaline arba ąžuoline landos apsauga nuo kiaunių."
  },
  {
    "id": 12,
    "code": "MB-012",
    "title": "Šikšnosparnių dviejų kamerų rievėtas inkilas",
    "enTags": "two chamber grooved bat roost house",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "bat_house",
    "difficulty": "Vidutinis",
    "hours": 3.0,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 290,
      "d": 115,
      "h": 560
    },
    "params": {
      "boardT": 18,
      "chambers": 2
    },
    "summary": "Tamsios termomedienos saulėje įšylantis inkilas su apatine tūpimo lenta ir dviem 19 mm pločio rievėtomis kameromis."
  },
  {
    "id": 13,
    "code": "MB-013",
    "title": "Klasikinė dvišlaitė sodo lesyklėlė ant 4 kolonėlių",
    "enTags": "classic 4 post gable garden bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_gazebo",
    "difficulty": "Pradedantysis",
    "hours": 3.0,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 360,
      "d": 300,
      "h": 310
    },
    "params": {
      "boardT": 16,
      "postT": 26,
      "trayLip": 38
    },
    "summary": "Atvira iš visų keturių pusių pavėsinės stiliaus lesyklėlė su aukštais sėklų borteliais, vandens nutekėjimo kampais ir dviem tupyklomis."
  },
  {
    "id": 14,
    "code": "MB-014",
    "title": "Didžioji sodybos parko lesyklėlė-pavėsinė (XL)",
    "enTags": "large estate gazebo bird feeder pavilion",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_gazebo",
    "difficulty": "Vidutinis",
    "hours": 4.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 480,
      "d": 400,
      "h": 380
    },
    "params": {
      "boardT": 18,
      "postT": 34,
      "trayLip": 45
    },
    "summary": "Reprezentacinė ąžuolinė lesyklėlė su didele stogo užlaida, apsauganti grūdus net per pūgą."
  },
  {
    "id": 15,
    "code": "MB-015",
    "title": "Bunkerinė sėklų dozuojanti lesyklėlė su stiklu",
    "enTags": "gravity hopper seed bird feeder acrylic window",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_hopper",
    "difficulty": "Vidutinis",
    "hours": 4.0,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 340,
      "d": 280,
      "h": 330
    },
    "params": {
      "boardT": 16,
      "hopperCapL": 2.5
    },
    "summary": "Savaime byrančių saulėgrąžų bunkeris su skaidriais organinio stiklo langeliais iš abiejų pusių ir pakeliamu stogeliu papildymui."
  },
  {
    "id": 16,
    "code": "MB-016",
    "title": "Kompaktiška kabinama bunkerinė lesyklėlė balkonui",
    "enTags": "compact hanging hopper bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_hopper",
    "difficulty": "Pradedantysis",
    "hours": 3.0,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 260,
      "d": 230,
      "h": 270
    },
    "params": {
      "boardT": 15,
      "hopperCapL": 1.4
    },
    "summary": "Švari ir ekonomiška lesyklėlė — paukščiai neiškapsto sėklų ant žemės, užtenka papildyti kartą per savaitę."
  },
  {
    "id": 17,
    "code": "MB-017",
    "title": "Pastatoma sodo lesyklėlė ant stulpo (1500 mm)",
    "enTags": "freestanding pedestal pole bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_pedestal",
    "difficulty": "Vidutinis",
    "hours": 5.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 540,
      "d": 540,
      "h": 1500
    },
    "params": {
      "boardT": 18,
      "postT": 70
    },
    "summary": "Pilnas pastatomas sodo kompleksas su kryžmine pėda, apsaugine apkaba nuo kačių ir dvišlaite lesykla viršuje."
  },
  {
    "id": 18,
    "code": "MB-018",
    "title": "Žiemos taukinukų ir obuolių stotelė su stogeliu",
    "enTags": "winter suet cake and apple bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_suet",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 240,
      "d": 180,
      "h": 290
    },
    "params": {
      "boardT": 16
    },
    "summary": "Vertikalus rėmas riebaliniams kukuliams ir centrinis smeigtukas obuoliui su dviem patogiomis uosinėmis tupyklomis."
  },
  {
    "id": 19,
    "code": "MB-019",
    "title": "Langinė panoraminė lesyklėlė prie stiklo",
    "enTags": "window mount panoramic bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "birdhouse_open_front",
    "difficulty": "Pradedantysis",
    "hours": 2.0,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 300,
      "d": 160,
      "h": 210
    },
    "params": {
      "boardT": 15,
      "frontRatio": 0.24,
      "balcony": true
    },
    "summary": "Žemas priekinis sėklų bortelis ir plati apžvalgos anga leidžia iš arti stebėti zyles tiesiai pro kambario langą."
  },
  {
    "id": 20,
    "code": "MB-020",
    "title": "Voveraičių lesyklėlė su pakeliamu dangteliu",
    "enTags": "wooden squirrel picnic flip top feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "squirrel_feeder",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 240,
      "d": 310,
      "h": 270
    },
    "params": {
      "boardT": 16
    },
    "summary": "Priekinė sėdėjimo aikštelė, skaidrus priekinis langelis riešutams matyti ir lengvas šarnyrinis dangtelis, kurį voverė pakelia pati."
  },
  {
    "id": 21,
    "code": "MB-021",
    "title": "Dvipusė riešutų ir saulėgrąžų lesyklėlė-namelis",
    "enTags": "dual chamber peanut sunflower hopper feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_hopper",
    "difficulty": "Vidutinis",
    "hours": 4.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 380,
      "d": 290,
      "h": 350
    },
    "params": {
      "boardT": 16,
      "dualChamber": true
    },
    "summary": "Vidinė pertvara leidžia vienoje pusėje pilti juodąsias saulėgrąžas, kitoje — skaldytus žemės riešutus."
  },
  {
    "id": 22,
    "code": "MB-022",
    "title": "Šešiakampė kabinama sodo lesyklėlė-žibintas",
    "enTags": "hexagonal hanging lantern bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "feeder_gazebo",
    "difficulty": "Meistras",
    "hours": 5.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 340,
      "d": 320,
      "h": 330
    },
    "params": {
      "boardT": 16,
      "postT": 24,
      "trayLip": 36
    },
    "summary": "Elegantiškos simetrijos lesyklėlė su šešiomis atramėlėmis ir vario / nerūdijančio plieno kabinimo kilpa."
  },
  {
    "id": 23,
    "code": "MB-023",
    "title": "Kombinuota vasaros girdyklėlė ir žiemos lesyklėlė",
    "enTags": "combo bird bath bowl and seed platform feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "pet_bowl_stand",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 420,
      "d": 240,
      "h": 140
    },
    "params": {
      "boardT": 18,
      "bowls": 2,
      "bowlDia": 150
    },
    "summary": "Dvi Ø150 mm išpjovos: vienam dubenėliui su švariu vandeniu karštą vasarą, kitam — grūdų mišiniui."
  },
  {
    "id": 24,
    "code": "MB-024",
    "title": "Atvira platforminė lesyklėlė ant terasos turėklo",
    "enTags": "deck railing tray platform bird feeder",
    "category": "birds",
    "categoryName": "Inkilai ir lesyklėlės",
    "archetype": "serving_tray",
    "difficulty": "Pradedantysis",
    "hours": 1.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 440,
      "d": 280,
      "h": 65
    },
    "params": {
      "boardT": 18,
      "isTote": false
    },
    "summary": "Žemo profilio atvira lesimo aikštelė su drenažiniu dugnu strazdams, bukučiams ir kikiliams."
  },
  {
    "id": 25,
    "code": "MB-025",
    "title": "Klasikinis 6 vietų ąžuolinis valgomojo stalas",
    "enTags": "oak dining table 6 person apron",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 18,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1800,
      "d": 900,
      "h": 750
    },
    "params": {
      "boardT": 32,
      "legT": 75,
      "apronH": 95,
      "overhang": 70,
      "planks": 5
    },
    "summary": "Tvirtas šeimos valgomojo stalas su 75×75 mm kojomis ir tradiciniu rėmu (apron), tvirtinamu Z formos plokštelėmis."
  },
  {
    "id": 26,
    "code": "MB-026",
    "title": "Skandinaviškas uosinis valgomojo stalas (8 vietų)",
    "enTags": "scandinavian ash dining table large",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 22,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 2200,
      "d": 960,
      "h": 750
    },
    "params": {
      "boardT": 34,
      "legT": 80,
      "apronH": 100,
      "overhang": 80,
      "planks": 6,
      "stretcher": true
    },
    "summary": "Erdvus šviesaus uosio stalas su centriniu skersiniu stabilumui ir švelniai nusklembtomis briaunomis."
  },
  {
    "id": 27,
    "code": "MB-027",
    "title": "Kompaktiškas virtuvės stalas mažam butui",
    "enTags": "compact apartment kitchen table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Pradedantysis",
    "hours": 9,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1100,
      "d": 720,
      "h": 750
    },
    "params": {
      "boardT": 26,
      "legT": 55,
      "apronH": 80,
      "overhang": 45,
      "planks": 4
    },
    "summary": "Ergonomiškas 2–4 asmenų stalas siaurai virtuvei su greitu paslėptų varžtų surinkimu."
  },
  {
    "id": 28,
    "code": "MB-028",
    "title": "Kaimiškas ožių (Trestle) valgomojo stalas",
    "enTags": "farmhouse trestle dining table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "trestle_table",
    "difficulty": "Meistras",
    "hours": 26,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 2000,
      "d": 920,
      "h": 760
    },
    "params": {
      "boardT": 40,
      "legT": 85,
      "overhang": 180,
      "planks": 5
    },
    "summary": "Storas 40 mm stalviršis ant dviejų masyvių koloninių atramų, sujungtų pleištu fiksuojamu apatiniu skersiniu."
  },
  {
    "id": 29,
    "code": "MB-029",
    "title": "Kvadratinis pjedestalinis pusryčių staliukas",
    "enTags": "square pedestal bistro breakfast table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "pedestal_table",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 850,
      "d": 850,
      "h": 750
    },
    "params": {
      "boardT": 28,
      "postT": 110,
      "baseSpan": 620
    },
    "summary": "Centrinė kolona su kryžmine pėda palieka laisvą vietą keliams iš visų keturių pusių."
  },
  {
    "id": 30,
    "code": "MB-030",
    "title": "Žemas svetainės kavos staliukas su lentyna",
    "enTags": "coffee table with lower slatted shelf",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "coffee_shelf_table",
    "difficulty": "Pradedantysis",
    "hours": 8,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1150,
      "d": 600,
      "h": 430
    },
    "params": {
      "boardT": 24,
      "legT": 48,
      "apronH": 65,
      "shelfSlats": 5
    },
    "summary": "Klasikinių proporcijų žurnalinis staliukas su apatine groteline lentyna knygoms ir pulteliams."
  },
  {
    "id": 31,
    "code": "MB-031",
    "title": "Riešutmedžio Mid-Century kavos staliukas",
    "enTags": "mid century walnut coffee table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1200,
      "d": 560,
      "h": 410
    },
    "params": {
      "boardT": 24,
      "legT": 44,
      "apronH": 60,
      "overhang": 60,
      "planks": 4
    },
    "summary": "Elegantiškas tamsaus riešutmedžio staliukas su lengvu išsikišimu ir subtiliu 45° apatiniu nuožulnumu."
  },
  {
    "id": 32,
    "code": "MB-032",
    "title": "Kvadratinis Lounge staliukas svetainei",
    "enTags": "square low lounge coffee table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "coffee_shelf_table",
    "difficulty": "Pradedantysis",
    "hours": 9,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 820,
      "d": 820,
      "h": 390
    },
    "params": {
      "boardT": 26,
      "legT": 54,
      "apronH": 70,
      "shelfSlats": 6
    },
    "summary": "Platus kvadratinis kavos staliukas prie kampinės sofos su tvirta apatine lentyna."
  },
  {
    "id": 33,
    "code": "MB-033",
    "title": "Pristumiamas C formos sofos staliukas kompiuteriui",
    "enTags": "c shaped sofa laptop side table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "c_side_table",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 320,
      "h": 630
    },
    "params": {
      "boardT": 22,
      "frameT": 38
    },
    "summary": "Pakišama apatinė pėda leidžia prisitraukti stalviršį tiesiai virš sofos sėdynės darbui su nešiojamu kompiuteriu."
  },
  {
    "id": 34,
    "code": "MB-034",
    "title": "Siaura prieškambario konsolė su dviem stalčiais",
    "enTags": "narrow entryway console table drawers",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 15,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1150,
      "d": 340,
      "h": 820
    },
    "params": {
      "boardT": 22,
      "legT": 42,
      "apronH": 120,
      "drawers": 2,
      "lowerStretcher": true
    },
    "summary": "Tik 340 mm gylio konsolė koridoriui su dviem stalčiais raktams ir apatine atrama."
  },
  {
    "id": 35,
    "code": "MB-035",
    "title": "Konsolinis staliukas už sofos (Sofa Bar)",
    "enTags": "behind sofa console bar table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1800,
      "d": 280,
      "h": 780
    },
    "params": {
      "boardT": 28,
      "legT": 45,
      "apronH": 75,
      "overhang": 30,
      "planks": 2,
      "stretcher": true
    },
    "summary": "Ilgas siauras staliukas tarp sofos ir sienos šviestuvams, knygoms ar įkrovikliams."
  },
  {
    "id": 36,
    "code": "MB-036",
    "title": "Namų biuro rašomasis stalas su 2 stalčiais",
    "enTags": "home office writing desk drawers",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 16,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1400,
      "d": 680,
      "h": 750
    },
    "params": {
      "boardT": 26,
      "legT": 50,
      "apronH": 115,
      "drawers": 2,
      "lowerStretcher": true
    },
    "summary": "Ergonomiškas darbo stalas su plačiu stalviršiu dviem monitoriams ir dviem integruotais stalčiais."
  },
  {
    "id": 37,
    "code": "MB-037",
    "title": "Kompaktiškas studento rašomasis stalas",
    "enTags": "compact student study desk",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "desk_with_drawers",
    "difficulty": "Pradedantysis",
    "hours": 10,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1050,
      "d": 560,
      "h": 740
    },
    "params": {
      "boardT": 18,
      "legT": 42,
      "apronH": 105,
      "drawers": 1,
      "lowerStretcher": true
    },
    "summary": "Lengvas ir racionalus beržo faneros rašomasis stalas mažam kambariui."
  },
  {
    "id": 38,
    "code": "MB-038",
    "title": "Architekto braižymo ir kūrybos stalas (Trestle)",
    "enTags": "architect drafting trestle desk",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "trestle_table",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1500,
      "d": 780,
      "h": 760
    },
    "params": {
      "boardT": 24,
      "legT": 60,
      "overhang": 150,
      "planks": 1
    },
    "summary": "Platus studijinis stalas ant dviejų stabilių atramų su apatine lentyna rulonams."
  },
  {
    "id": 39,
    "code": "MB-039",
    "title": "Japoniškas žemas arbatos staliukas (Chabudai)",
    "enTags": "japanese low tea table chabudai",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 900,
      "d": 650,
      "h": 320
    },
    "params": {
      "boardT": 24,
      "legT": 46,
      "apronH": 60,
      "overhang": 55,
      "planks": 4
    },
    "summary": "Tradicinių japoniškų proporcijų žemas grindų staliukas meditacijai ir arbatos ceremonijai."
  },
  {
    "id": 40,
    "code": "MB-040",
    "title": "Šachmatų ir stalo žaidimų staliukas",
    "enTags": "chess game side table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "pedestal_table",
    "difficulty": "Meistras",
    "hours": 20,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 620,
      "d": 620,
      "h": 700
    },
    "params": {
      "boardT": 26,
      "postT": 90,
      "baseSpan": 480
    },
    "summary": "Kompaktiškas dvikovų staliukas su pjedestaline koja ir rėmu inkrustuotai šachmatų lentai."
  },
  {
    "id": 41,
    "code": "MB-041",
    "title": "Aukštas baro stalas virtuvei (Counter Height)",
    "enTags": "high pub bar table kitchen",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1200,
      "d": 600,
      "h": 1020
    },
    "params": {
      "boardT": 30,
      "legT": 60,
      "apronH": 90,
      "overhang": 45,
      "planks": 4,
      "stretcher": true
    },
    "summary": "1020 mm aukščio baro stalas su apatiniu pakoju skersiniu patogiam sėdėjimui ant baro kėdžių."
  },
  {
    "id": 42,
    "code": "MB-042",
    "title": "Šoninis staliukas prie fotelio su žurnalų lentyna",
    "enTags": "armchair end table with shelf",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "coffee_shelf_table",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 500,
      "d": 450,
      "h": 560
    },
    "params": {
      "boardT": 22,
      "legT": 40,
      "apronH": 55,
      "shelfSlats": 4
    },
    "summary": "Patogaus ranktūrio aukščio staliukas kavos puodeliui ir skaitomai knygai."
  },
  {
    "id": 43,
    "code": "MB-043",
    "title": "Sudėtinis lizdinis staliukas – Didysis modulis",
    "enTags": "nesting table large module",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "c_side_table",
    "difficulty": "Vidutinis",
    "hours": 7,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 520,
      "d": 440,
      "h": 500
    },
    "params": {
      "boardT": 22,
      "frameT": 40
    },
    "summary": "Atviros U/C konstrukcijos staliukas, po kuriuo telpa mažesnis lizdinis staliukas."
  },
  {
    "id": 44,
    "code": "MB-044",
    "title": "Sudėtinis lizdinis staliukas – Mažasis modulis",
    "enTags": "nesting table small module",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "c_side_table",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 440,
      "d": 380,
      "h": 440
    },
    "params": {
      "boardT": 20,
      "frameT": 36
    },
    "summary": "Kompaktiškas antrasis lizdinio komplekto staliukas, tiksliai telpantis po didžiuoju."
  },
  {
    "id": 45,
    "code": "MB-045",
    "title": "Muzikos prodiuserio ir sintezatoriaus stalas",
    "enTags": "music studio desk keyboard shelf",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 17,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1550,
      "d": 740,
      "h": 770
    },
    "params": {
      "boardT": 24,
      "legT": 55,
      "apronH": 130,
      "drawers": 2,
      "lowerStretcher": true
    },
    "summary": "Gilus darbo stalas garso kolonėlėms, garso plokštei ir MIDI klaviatūrai."
  },
  {
    "id": 46,
    "code": "MB-046",
    "title": "Masyvus ąžuolinis pasitarimų stalas (2400 mm)",
    "enTags": "boardroom conference table oak",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "trestle_table",
    "difficulty": "Meistras",
    "hours": 30,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 2400,
      "d": 1000,
      "h": 750
    },
    "params": {
      "boardT": 42,
      "legT": 95,
      "overhang": 220,
      "planks": 6
    },
    "summary": "Reprezentacinis 8–10 vietų stalas su masyviomis atramomis ir išilginiu ryšiu."
  },
  {
    "id": 47,
    "code": "MB-047",
    "title": "Virtuvės salos stacionarus darbastalis-stalas",
    "enTags": "butcher block kitchen island table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "coffee_shelf_table",
    "difficulty": "Meistras",
    "hours": 24,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 1300,
      "d": 750,
      "h": 900
    },
    "params": {
      "boardT": 40,
      "legT": 70,
      "apronH": 95,
      "shelfSlats": 6
    },
    "summary": "900 mm darbinio aukščio virtuvės sala su 40 mm stalviršiu ir groteline lentyna puodams."
  },
  {
    "id": 48,
    "code": "MB-048",
    "title": "Minimalistinis pusės medžio (Half-Lap) kavos staliukas",
    "enTags": "minimalist half lap coffee table",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 9,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1000,
      "d": 520,
      "h": 400
    },
    "params": {
      "boardT": 24,
      "legT": 45,
      "apronH": 55,
      "overhang": 35,
      "planks": 3
    },
    "summary": "Švarios skandinaviškos linijos su tiksliais pusės medžio suleidimais kampuose."
  },
  {
    "id": 49,
    "code": "MB-049",
    "title": "Dviejų darbo vietų ilgasis stalas (Tandem Desk)",
    "enTags": "double workstation tandem desk",
    "category": "tables",
    "categoryName": "Stalai ir darbo vietos",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 19,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 2100,
      "d": 650,
      "h": 750
    },
    "params": {
      "boardT": 28,
      "legT": 55,
      "apronH": 110,
      "drawers": 3,
      "lowerStretcher": true
    },
    "summary": "2,1 metro ilgio rašomasis stalas dviem žmonėms su trimis stalčiais po stalviršiu."
  },
  {
    "id": 50,
    "code": "MB-050",
    "title": "Klasikinė valgomojo kėdė su tašelių atlošu",
    "enTags": "classic slat back dining chair",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "chair_slat_back",
    "difficulty": "Meistras",
    "hours": 16,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 490,
      "h": 880
    },
    "params": {
      "seatH": 450,
      "legT": 40,
      "boardT": 22,
      "backSlats": 4
    },
    "summary": "Ergonomiška valgomojo kėdė su vientisomis galinėmis kojomis ir keturiais vertikaliais atlošo tašeliais."
  },
  {
    "id": 51,
    "code": "MB-051",
    "title": "Skandinaviška uosinė kėdė plačiu atlošu",
    "enTags": "scandinavian wide back dining chair",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "chair_slat_back",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 480,
      "d": 500,
      "h": 830
    },
    "params": {
      "seatH": 450,
      "legT": 38,
      "boardT": 22,
      "backSlats": 2,
      "horizBack": true
    },
    "summary": "Lengva šiaurietiško stiliaus kėdė su dviem plačiomis horizontaliomis nugaros juostomis."
  },
  {
    "id": 52,
    "code": "MB-052",
    "title": "Tvirta ąžuolinė virtuvės taburetė",
    "enTags": "solid oak kitchen stool",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "stool_bar",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 360,
      "d": 360,
      "h": 460
    },
    "params": {
      "legT": 40,
      "boardT": 28,
      "rungs": true
    },
    "summary": "Kompaktiška 460 mm aukščio keturkojė taburetė su sutvirtinančiais skersiniais."
  },
  {
    "id": 53,
    "code": "MB-053",
    "title": "Aukšta baro kėdė prie virtuvės salos (650 mm)",
    "enTags": "counter height bar stool 650mm",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "stool_bar",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 390,
      "d": 390,
      "h": 650
    },
    "params": {
      "legT": 42,
      "boardT": 30,
      "rungs": true
    },
    "summary": "Idealiai pritaikyta prie 900 mm aukščio virtuvės salos; skirtingame aukštyje įleisti pakojai saugo kojas nuo susilpninimo."
  },
  {
    "id": 54,
    "code": "MB-054",
    "title": "Aukšta pubo baro taburetė (760 mm)",
    "enTags": "tall pub bar stool 760mm",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "stool_bar",
    "difficulty": "Vidutinis",
    "hours": 9,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 400,
      "d": 400,
      "h": 760
    },
    "params": {
      "legT": 42,
      "boardT": 30,
      "rungs": true
    },
    "summary": "Aukšta baro taburetė 1050–1100 mm baro stalviršiams su tvirta pėdų atrama."
  },
  {
    "id": 55,
    "code": "MB-055",
    "title": "Prieškambario suoliukas su batų lentyna",
    "enTags": "entryway bench with shoe rack",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1050,
      "d": 360,
      "h": 460
    },
    "params": {
      "boardT": 24,
      "legT": 44,
      "shelfSlats": 4,
      "shelves": 1
    },
    "summary": "Patogus atsisėsti apsiaunant batus; apatinė grotelinė lentyna leidžia batams vėdintis."
  },
  {
    "id": 56,
    "code": "MB-056",
    "title": "Dviejų aukštų batų suoliukas šeimai",
    "enTags": "two tier shoe rack hallway bench",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1200,
      "d": 370,
      "h": 480
    },
    "params": {
      "boardT": 24,
      "legT": 44,
      "shelfSlats": 4,
      "shelves": 2
    },
    "summary": "Talpina iki 10–12 batų porų ant dviejų apatinių lentynų neprarandant tvirto sėdimo paviršiaus."
  },
  {
    "id": 57,
    "code": "MB-057",
    "title": "Valgomojo suolas prie 1800 mm stalo",
    "enTags": "dining table bench 1500mm",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "apron_table",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1500,
      "d": 370,
      "h": 450
    },
    "params": {
      "boardT": 30,
      "legT": 55,
      "apronH": 70,
      "overhang": 45,
      "planks": 3,
      "stretcher": true
    },
    "summary": "Pasislenka tiesiai tarp 1800 mm valgomojo stalo kojų, kai nenaudojamas."
  },
  {
    "id": 58,
    "code": "MB-058",
    "title": "Klasikinis Adirondack sodo krėslas",
    "enTags": "classic adirondack lounge chair",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "adirondack_chair",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 780,
      "d": 920,
      "h": 940
    },
    "params": {
      "boardT": 22,
      "backSlats": 5,
      "seatSlats": 5
    },
    "summary": "Ikoniškas pasviręs poilsio krėslas su plačiais porankiais gėrimo taurei padėti."
  },
  {
    "id": 59,
    "code": "MB-059",
    "title": "Suoliukas-skrynia su atlenkiamu dangčiu",
    "enTags": "storage chest bench hallway",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "storage_bench",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1100,
      "d": 420,
      "h": 500
    },
    "params": {
      "boardT": 18,
      "hasBack": false
    },
    "summary": "Uždara daiktadėžė pirštinėms, šalikams ar pledams su minkštų vyrių sėdyne."
  },
  {
    "id": 60,
    "code": "MB-060",
    "title": "Virtuvės kampo suolas su nugarėle ir dėže",
    "enTags": "kitchen nook storage bench with back",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "storage_bench",
    "difficulty": "Vidutinis",
    "hours": 17,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1350,
      "d": 480,
      "h": 860
    },
    "params": {
      "boardT": 20,
      "hasBack": true
    },
    "summary": "Jaukus pusryčių zonos suolas su nugaros atrama ir paslėpta erdve po sėdyne."
  },
  {
    "id": 61,
    "code": "MB-061",
    "title": "Dviejų pakopų virtuvinis laiptelis-kėdutė",
    "enTags": "two step kitchen helper stool",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 440,
      "d": 430,
      "h": 460
    },
    "params": {
      "boardT": 22,
      "steps": 2
    },
    "summary": "Tvirta dviejų pakopų kėdutė pasiekti aukštoms virtuvės ar bibliotekos lentynoms."
  },
  {
    "id": 62,
    "code": "MB-062",
    "title": "Trijų pakopų bibliotekos laipteliai",
    "enTags": "three step library ladder stool",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "step_stool",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 580,
      "h": 660
    },
    "params": {
      "boardT": 24,
      "steps": 3
    },
    "summary": "Aukšti trijų pakopų laipteliai su įleistomis pakopomis maksimaliam saugumui."
  },
  {
    "id": 63,
    "code": "MB-063",
    "title": "Pirties ir priešpirčio uosio suolas",
    "enTags": "sauna bathhouse slatted bench",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1400,
      "d": 440,
      "h": 450
    },
    "params": {
      "boardT": 26,
      "legT": 50,
      "shelfSlats": 4,
      "shelves": 1
    },
    "summary": "Atsparus drėgmei pirties suolas su tarpais vandens nutekėjimui ir oro cirkuliacijai."
  },
  {
    "id": 64,
    "code": "MB-064",
    "title": "Japoniškas meditacijos suoliukas (Seiza)",
    "enTags": "japanese meditation kneeling bench seiza",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "apron_table",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 440,
      "d": 190,
      "h": 185
    },
    "params": {
      "boardT": 20,
      "legT": 28,
      "apronH": 36,
      "overhang": 30,
      "planks": 1
    },
    "summary": "Ergonomiškas žemas klūpėjimo suoliukas taisyklingai stuburo laikysenai."
  },
  {
    "id": 65,
    "code": "MB-065",
    "title": "Terasos dvivietis Lounge suolas su atlošu",
    "enTags": "two seater patio lounge bench",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "chair_slat_back",
    "difficulty": "Vidutinis",
    "hours": 15,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1220,
      "d": 580,
      "h": 860
    },
    "params": {
      "seatH": 430,
      "legT": 55,
      "boardT": 26,
      "backSlats": 7
    },
    "summary": "Platus dvivietis terasos suolas iš termomedienos su vėdinama tašelių nugarėle."
  },
  {
    "id": 66,
    "code": "MB-066",
    "title": "Dirbtuvių meistro taburetė prie staklių",
    "enTags": "workshop craftsman shop stool",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "stool_bar",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 380,
      "d": 380,
      "h": 620
    },
    "params": {
      "legT": 44,
      "boardT": 28,
      "rungs": true
    },
    "summary": "620 mm aukščio meistro kėdutė tiksliam drožybos, litavimo ar šlifavimo darbui."
  },
  {
    "id": 67,
    "code": "MB-067",
    "title": "Maža vonios kambario termomedienos kėdutė",
    "enTags": "compact spa shower wood stool",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 480,
      "d": 310,
      "h": 440
    },
    "params": {
      "boardT": 22,
      "legT": 40,
      "shelfSlats": 3,
      "shelves": 1
    },
    "summary": "Drėgmei nebijanti kompaktiška SPA kėdutė rankšluosčiams ir vonios reikmenims."
  },
  {
    "id": 68,
    "code": "MB-068",
    "title": "Pianino / fortepijono koncertinis suoliukas",
    "enTags": "piano duet bench solid walnut",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 760,
      "d": 360,
      "h": 490
    },
    "params": {
      "boardT": 26,
      "legT": 46,
      "apronH": 75,
      "overhang": 25,
      "planks": 2
    },
    "summary": "Klasikinių proporcijų stabilus 490 mm aukščio suoliukas muzikavimui."
  },
  {
    "id": 69,
    "code": "MB-069",
    "title": "Galerijos lankytojų suolas (Minimalistinis)",
    "enTags": "museum gallery minimalist bench",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "trestle_table",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1650,
      "d": 400,
      "h": 440
    },
    "params": {
      "boardT": 38,
      "legT": 70,
      "overhang": 160,
      "planks": 3
    },
    "summary": "Architektūriškas masyvaus ąžuolo suolas švariomis linijomis erdviam holui."
  },
  {
    "id": 70,
    "code": "MB-070",
    "title": "Aukšta kėdė su atlošu pusryčių barui",
    "enTags": "high back counter chair",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "chair_slat_back",
    "difficulty": "Meistras",
    "hours": 18,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 440,
      "d": 460,
      "h": 980
    },
    "params": {
      "seatH": 650,
      "legT": 40,
      "boardT": 22,
      "backSlats": 3
    },
    "summary": "Sujungia baro taburetės aukštį su pilnu nugaros palaikymu ilgesniems pokalbiams."
  },
  {
    "id": 71,
    "code": "MB-071",
    "title": "Šeimyninis ilgas prieškambario suolas",
    "enTags": "family entryway long bench",
    "category": "seating",
    "categoryName": "Sėdimieji baldai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Vidutinis",
    "hours": 9,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1450,
      "d": 360,
      "h": 450
    },
    "params": {
      "boardT": 26,
      "legT": 48,
      "shelfSlats": 4,
      "shelves": 1
    },
    "summary": "Ilgas koridoriaus suolas, ant kurio vienu metu patogiai telpa trys žmonės."
  },
  {
    "id": 72,
    "code": "MB-072",
    "title": "Aukšta 5 lentynų ąžuolinė knygų spinta",
    "enTags": "tall 5 shelf oak bookcase",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 850,
      "d": 320,
      "h": 1920
    },
    "params": {
      "boardT": 22,
      "shelves": 5,
      "plinthH": 80,
      "hasBack": true
    },
    "summary": "Klasikinė knygų lentyna su įleistomis lentynomis, kurios neišlinksta net nuo sunkių tomų."
  },
  {
    "id": 73,
    "code": "MB-073",
    "title": "Žema horizontali knygų lentyna po langu",
    "enTags": "low under window bookcase",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 8,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1300,
      "d": 300,
      "h": 780
    },
    "params": {
      "boardT": 20,
      "shelves": 2,
      "plinthH": 70,
      "hasBack": true
    },
    "summary": "Puikiai telpa po žema palange ar palėpės šlaitu, tarnauja ir kaip ekspozicijos paviršius."
  },
  {
    "id": 74,
    "code": "MB-074",
    "title": "Vinilinių plokštelių ir patefono spintelė (LP)",
    "enTags": "vinyl record player stand cabinet",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1040,
      "d": 380,
      "h": 780
    },
    "params": {
      "boardT": 20,
      "cols": 3,
      "rows": 2,
      "legH": 160
    },
    "summary": "340 mm vidinio aukščio kubai idealiai pritaikyti 12 colių LP vinilų kolekcijai, viršus — patefonui."
  },
  {
    "id": 75,
    "code": "MB-075",
    "title": "Modulinė 3×3 kubų lentyna kambario pertvarai",
    "enTags": "3x3 modular cube room divider shelf",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 15,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 1120,
      "d": 350,
      "h": 1180
    },
    "params": {
      "boardT": 18,
      "cols": 3,
      "rows": 3,
      "legH": 80
    },
    "summary": "Atvira iš abiejų pusių erdvės zonavimo lentyna svetainei arba studijai."
  },
  {
    "id": 76,
    "code": "MB-076",
    "title": "Modulinė 2×4 kubų lentyna knygoms ir krepšiams",
    "enTags": "2x4 cube storage organizer",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cube_grid",
    "difficulty": "Pradedantysis",
    "hours": 11,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 760,
      "d": 360,
      "h": 1480
    },
    "params": {
      "boardT": 18,
      "cols": 2,
      "rows": 4,
      "legH": 60
    },
    "summary": "Pastatoma vertikaliai arba horizontaliai, tinka standartinėms 33×33 cm daiktų dėžėms."
  },
  {
    "id": 77,
    "code": "MB-077",
    "title": "Svetainės TV komoda su dviem durelėmis ir niša",
    "enTags": "mid century tv media console cabinet",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 18,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1650,
      "d": 420,
      "h": 540
    },
    "params": {
      "boardT": 20,
      "doors": 2,
      "legH": 160,
      "openCenter": true
    },
    "summary": "Žema medijos spintelė iki 65 colių televizoriui su atvira centrine lentyna garso aparatūrai."
  },
  {
    "id": 78,
    "code": "MB-078",
    "title": "Indauja / Sideboard komoda valgomajam",
    "enTags": "dining room sideboard credenza",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cabinet_doors",
    "difficulty": "Meistras",
    "hours": 26,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1600,
      "d": 440,
      "h": 800
    },
    "params": {
      "boardT": 20,
      "doors": 3,
      "legH": 180,
      "openCenter": false
    },
    "summary": "Talpi trijų durelių komoda stalo indams ir staltiesėms su vidinėmis lentynomis."
  },
  {
    "id": 79,
    "code": "MB-079",
    "title": "4 stalčių miegamojo ar svetainės komoda",
    "enTags": "4 drawer wooden chest dresser",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "chest_drawers",
    "difficulty": "Meistras",
    "hours": 24,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 900,
      "d": 460,
      "h": 960
    },
    "params": {
      "boardT": 20,
      "drawers": 4,
      "legH": 120
    },
    "summary": "Klasikinė keturių gilių stalčių komoda ant paaukštintų kojelių lengvam grindų valymui."
  },
  {
    "id": 80,
    "code": "MB-080",
    "title": "Siaura 5 stalčių aukšta komoda (Tallboy)",
    "enTags": "narrow 5 drawer tallboy chest",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "chest_drawers",
    "difficulty": "Meistras",
    "hours": 26,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 580,
      "d": 440,
      "h": 1180
    },
    "params": {
      "boardT": 20,
      "drawers": 5,
      "legH": 110
    },
    "summary": "Užima vos 58 cm pločio, bet suteikia penkis pilno ištraukimo stalčius."
  },
  {
    "id": 81,
    "code": "MB-081",
    "title": "Plaukiojanti ąžuolinė sieninė lentyna (1000 mm)",
    "enTags": "floating oak wall shelf concealed",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1000,
      "d": 220,
      "h": 54
    },
    "params": {
      "boardT": 18,
      "hasLip": false,
      "hooks": 0
    },
    "summary": "Tuščiavidurė dėžinė lentyna, užmaunama ant prie sienos tvirtinamo tašo be matomų laikiklių."
  },
  {
    "id": 82,
    "code": "MB-082",
    "title": "Paveikslų ir knygų karnizinė lentynėlė (Picture Ledge)",
    "enTags": "wall picture frame ledge shelf",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1150,
      "d": 115,
      "h": 75
    },
    "params": {
      "boardT": 18,
      "hasLip": true,
      "hooks": 0
    },
    "summary": "Priekinis bortelis saugo rėmelius ir knygas nuo nuslydimo, lengva keisti ekspoziciją."
  },
  {
    "id": 83,
    "code": "MB-083",
    "title": "Prieškambario sieninė lentyna su 5 kabliukais",
    "enTags": "coat rack wall shelf with pegs",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 900,
      "d": 180,
      "h": 220
    },
    "params": {
      "boardT": 20,
      "hasLip": true,
      "hooks": 5
    },
    "summary": "Viršutinė lentyna kepurėms ir penki tvirti mediniai kaiščiai striukėms bei krepšiams."
  },
  {
    "id": 84,
    "code": "MB-084",
    "title": "12 butelių stalinė vyno lentyna",
    "enTags": "12 bottle countertop wine rack",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "wine_rack",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 280,
      "h": 360
    },
    "params": {
      "boardT": 20,
      "cols": 4,
      "rows": 3
    },
    "summary": "Kompaktiška grotelinė vyno lentyna, laikanti butelius teisingoje horizontalioje padėtyje."
  },
  {
    "id": 85,
    "code": "MB-085",
    "title": "24 butelių pastatoma vyno ir taurių spintelė",
    "enTags": "24 bottle floor wine rack bar",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "wine_rack",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 620,
      "d": 320,
      "h": 920
    },
    "params": {
      "boardT": 20,
      "cols": 4,
      "rows": 6
    },
    "summary": "Pastatomas namų baro modulis su viršutiniu stalviršiu dekanteriui ir taurėms."
  },
  {
    "id": 86,
    "code": "MB-086",
    "title": "Vonios kambario spintelė virš praustuvo",
    "enTags": "bathroom wall medicine cabinet",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 650,
      "d": 190,
      "h": 720
    },
    "params": {
      "boardT": 18,
      "doors": 2,
      "legH": 0,
      "openCenter": false
    },
    "summary": "Negili kabinama vonios spintelė kosmetikai su drėgmei atsparia lako apdaila."
  },
  {
    "id": 87,
    "code": "MB-087",
    "title": "Siauras vonios ar virtuvės tarpų bokštelis",
    "enTags": "slim bathroom storage tower",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 320,
      "d": 340,
      "h": 1450
    },
    "params": {
      "boardT": 18,
      "shelves": 4,
      "plinthH": 60,
      "hasBack": true
    },
    "summary": "Išnaudoja siaurą 35 cm nišą šalia skalbyklės ar šaldytuvo rankšluosčiams bei priemonėms."
  },
  {
    "id": 88,
    "code": "MB-088",
    "title": "Aukšta batų lentyna 18 porų koridoriui",
    "enTags": "tall 6 tier shoe storage rack",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 9,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 780,
      "d": 330,
      "h": 1120
    },
    "params": {
      "boardT": 18,
      "shelves": 5,
      "plinthH": 60,
      "hasBack": false
    },
    "summary": "Atvira gerai vėdinama šešių lygių avalynės lentyna gausiai šeimai."
  },
  {
    "id": 89,
    "code": "MB-089",
    "title": "Biuro dokumentų ir segtuvų spinta (A4)",
    "enTags": "office binder bookcase cabinet",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 820,
      "d": 360,
      "h": 1220
    },
    "params": {
      "boardT": 18,
      "shelves": 3,
      "plinthH": 70,
      "hasBack": true
    },
    "summary": "350 mm tarpatramis tarp lentynų tiksliai pritaikytas standartiniams A4 archyviniams segtuvams."
  },
  {
    "id": 90,
    "code": "MB-090",
    "title": "Kavos stotelės spintelė (Coffee Bar)",
    "enTags": "kitchen coffee bar station cabinet",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 16,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 920,
      "d": 440,
      "h": 880
    },
    "params": {
      "boardT": 20,
      "doors": 2,
      "legH": 130,
      "openCenter": false
    },
    "summary": "Stacionari vieta kavos aparatui, malūnėliui ir puodelių atsargoms už durelių."
  },
  {
    "id": 91,
    "code": "MB-091",
    "title": "Sieninė raktų ir laiškų dėžutė prie durų",
    "enTags": "entryway mail and key holder rack",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 420,
      "d": 110,
      "h": 240
    },
    "params": {
      "boardT": 16,
      "hasLip": true,
      "hooks": 6
    },
    "summary": "Laiškų ir piniginės skyrelis viršuje bei 6 kabliukai namų ir automobilio raktams."
  },
  {
    "id": 92,
    "code": "MB-092",
    "title": "Sandėliuko stiklainių ir atsargų stelažas",
    "enTags": "pantry heavy duty storage rack",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 10,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1000,
      "d": 420,
      "h": 1850
    },
    "params": {
      "boardT": 24,
      "shelves": 5,
      "plinthH": 80,
      "hasBack": false
    },
    "summary": "Tvirtas 24 mm pušies lentų stelažas konservams, kruopoms ir buitinei technikai."
  },
  {
    "id": 93,
    "code": "MB-093",
    "title": "Stalinis monitoriaus paaukštinimas su lentyna",
    "enTags": "wooden dual monitor desk riser",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 950,
      "d": 240,
      "h": 125
    },
    "params": {
      "boardT": 20,
      "hasLip": false,
      "hooks": 0,
      "isRiser": true
    },
    "summary": "Pakelia ekraną į akių lygį, o po apačia pasislepia klaviatūra ir užrašų knygutė."
  },
  {
    "id": 94,
    "code": "MB-094",
    "title": "Malkų lentyna prie židinio svetainėje",
    "enTags": "indoor fireplace firewood rack",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cube_grid",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 480,
      "d": 360,
      "h": 960
    },
    "params": {
      "boardT": 22,
      "cols": 1,
      "rows": 2,
      "legH": 60
    },
    "summary": "Tvarkinga vertikali malkinė su atskiru viršutiniu skyriumi prakuroms."
  },
  {
    "id": 95,
    "code": "MB-095",
    "title": "Kolekcininko vitrinos lentyna su 6 skyriais",
    "enTags": "collectors display grid shelf",
    "category": "storage",
    "categoryName": "Lentynos ir spintos",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 780,
      "d": 200,
      "h": 560
    },
    "params": {
      "boardT": 16,
      "cols": 3,
      "rows": 2,
      "legH": 0
    },
    "summary": "Sekli sieninė eksponavimo lentyna keramikai, suvenyrams ar fotoaparatams."
  },
  {
    "id": 96,
    "code": "MB-096",
    "title": "Klasikinis prancūziškas Roubo darbastalis",
    "enTags": "classic french roubo workbench",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "roubo_workbench",
    "difficulty": "Meistras",
    "hours": 36,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1950,
      "d": 650,
      "h": 880
    },
    "params": {
      "topT": 75,
      "legT": 100,
      "hasVise": true
    },
    "summary": "Sunkiasvoris staliaus darbastalis su 75 mm klijuotu stalviršiu vienoje plokštumoje su kojomis, kurpiumi ir įrankių loveliu."
  },
  {
    "id": 97,
    "code": "MB-097",
    "title": "Kompaktiškas garažo darbastalis (1400 mm)",
    "enTags": "compact garage woodworking workbench",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "roubo_workbench",
    "difficulty": "Vidutinis",
    "hours": 16,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1400,
      "d": 600,
      "h": 880
    },
    "params": {
      "topT": 45,
      "legT": 85,
      "hasVise": true
    },
    "summary": "Tvirtas C24 medienos ir faneros darbastalis nedidelėms dirbtuvėms ar garažui."
  },
  {
    "id": 98,
    "code": "MB-098",
    "title": "Mobilus surinkimo ir šlifavimo stalas",
    "enTags": "mobile assembly outfeed table",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "coffee_shelf_table",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1220,
      "d": 800,
      "h": 850
    },
    "params": {
      "boardT": 24,
      "legT": 65,
      "apronH": 95,
      "shelfSlats": 6
    },
    "summary": "Tarnauja kaip surinkimo stalas ir diskinio pjūklo priėmimo (outfeed) stalas su apatine lentyna."
  },
  {
    "id": 99,
    "code": "MB-099",
    "title": "Staliaus ožys sunkiems kroviniams (Sawhorse)",
    "enTags": "heavy duty carpenter sawhorse",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "sawhorse",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1000,
      "d": 480,
      "h": 760
    },
    "params": {
      "beamH": 95,
      "boardT": 42
    },
    "summary": "I-sijos principo viršutinis tašas ir išskėstos kojos atlaiko iki 400 kg apkrovą."
  },
  {
    "id": 100,
    "code": "MB-100",
    "title": "Žemas obliavimo ir pjovimo oželis (Japanese Sawhorse)",
    "enTags": "low japanese carpentry sawhorse",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "sawhorse",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 720,
      "d": 420,
      "h": 520
    },
    "params": {
      "beamH": 80,
      "boardT": 38
    },
    "summary": "520 mm aukščio oželis patogiam lentų prilaikymui keliu pjaunant rankiniu pjūklu."
  },
  {
    "id": 101,
    "code": "MB-101",
    "title": "Diskinio pjūklo skersinio pjovimo rogės (Crosscut Sled)",
    "enTags": "table saw crosscut sled",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "crosscut_sled",
    "difficulty": "Vidutinis",
    "hours": 5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 800,
      "d": 620,
      "h": 135
    },
    "params": {
      "baseT": 18,
      "fenceH": 115
    },
    "summary": "Tikslaus 90° kampo pjovimo rogės su dviem kreipiančiosiomis ir apsauginiu ašmenų bloku."
  },
  {
    "id": 102,
    "code": "MB-102",
    "title": "Mažų detalių pjovimo rogės (Mini Miter Sled)",
    "enTags": "small parts table saw sled",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "crosscut_sled",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 480,
      "d": 380,
      "h": 95
    },
    "params": {
      "baseT": 15,
      "fenceH": 80
    },
    "summary": "Lengvos rogės smulkių dėžučių, kaiščių ir rėmelių saugiam pjovimui."
  },
  {
    "id": 103,
    "code": "MB-103",
    "title": "Frezerio stalas su kreipiančiąja liniuote (Router Table)",
    "enTags": "cabinetmakers router table fence",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "cabinet_doors",
    "difficulty": "Meistras",
    "hours": 18,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 820,
      "d": 600,
      "h": 880
    },
    "params": {
      "boardT": 21,
      "doors": 2,
      "legH": 90,
      "openCenter": false
    },
    "summary": "Stabili faneros spintelė frezeriui su dulkių nusiurbimo erdve ir antgalių stalčiais."
  },
  {
    "id": 104,
    "code": "MB-104",
    "title": "Stalinis frezerio staliukas mažoms dirbtuvėms",
    "enTags": "benchtop portable router table",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "crosscut_sled",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 600,
      "d": 420,
      "h": 340
    },
    "params": {
      "baseT": 24,
      "fenceH": 110
    },
    "summary": "Pastatomas ant darbastalio ir lengvai nukeliamas į lentyną po darbo."
  },
  {
    "id": 105,
    "code": "MB-105",
    "title": "French Cleat įrankių sienelės bazinis modulis",
    "enTags": "french cleat wall tool organizer",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1100,
      "d": 180,
      "h": 680
    },
    "params": {
      "boardT": 18,
      "bays": 5
    },
    "summary": "45° įstrižų kabinimo juostų sistema su keičiamais laikikliais plaktukams, replėms ir liniuotėms."
  },
  {
    "id": 106,
    "code": "MB-106",
    "title": "Akumuliatorinių suktukų įkrovimo stotelė (5 vietų)",
    "enTags": "cordless drill charging station wall rack",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 4.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 640,
      "d": 250,
      "h": 380
    },
    "params": {
      "boardT": 15,
      "bays": 5
    },
    "summary": "Apatiniai lizdai penkiems suktukams, vidurinė lentyna akumuliatoriams ir viršus įkrovikliams."
  },
  {
    "id": 107,
    "code": "MB-107",
    "title": "Kaltų ir dildžių sieninis laikiklis (12 vietų)",
    "enTags": "chisel and rasp wall rack",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 520,
      "d": 95,
      "h": 70
    },
    "params": {
      "boardT": 22,
      "hasLip": false,
      "hooks": 0
    },
    "summary": "Kietmedžio juosta su išpjautomis lizdinėmis angomis kaltų ašmenų apsaugai."
  },
  {
    "id": 108,
    "code": "MB-108",
    "title": "Spaustuvų (Clamps) sieninis laikiklis",
    "enTags": "parallel bar clamp wall rack",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 780,
      "d": 240,
      "h": 260
    },
    "params": {
      "boardT": 18,
      "bays": 8
    },
    "summary": "Atlaiko sunkius lygiagrečius ir F tipo spaustuvus vienoje tvarkingoje eilėje."
  },
  {
    "id": 109,
    "code": "MB-109",
    "title": "Mobilus faneros lakštų ir lentų vežimėlis",
    "enTags": "mobile lumber and plywood sheet cart",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "lumber_cart",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1250,
      "d": 640,
      "h": 980
    },
    "params": {
      "boardT": 18
    },
    "summary": "A formos pasvirusi atrama lakštams vienoje pusėje ir lentynos likučiams kitoje."
  },
  {
    "id": 110,
    "code": "MB-110",
    "title": "125 mm šlifavimo diskelių rūšiavimo dėžutė",
    "enTags": "orbital sanding disc organizer rack",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 180,
      "d": 165,
      "h": 420
    },
    "params": {
      "boardT": 12,
      "shelves": 6,
      "plinthH": 0,
      "hasBack": true
    },
    "summary": "Atskiri skyriai P60, P80, P120, P180, P240 ir P320 šlifavimo popieriui su piršto išpjova."
  },
  {
    "id": 111,
    "code": "MB-111",
    "title": "Obliavimo galų lenta (Shooting Board)",
    "enTags": "hand plane miter shooting board",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "crosscut_sled",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 580,
      "d": 280,
      "h": 48
    },
    "params": {
      "baseT": 18,
      "fenceH": 30
    },
    "summary": "Būtinas rankinio oblio priedas idealiai statmeniems 90° ir 45° galams priderinti."
  },
  {
    "id": 112,
    "code": "MB-112",
    "title": "Torcinio pjūklo mobilus stovas su sparnais",
    "enTags": "miter saw mobile station cabinet",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 16,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 1500,
      "d": 580,
      "h": 880
    },
    "params": {
      "boardT": 18,
      "doors": 2,
      "legH": 90,
      "openCenter": true
    },
    "summary": "Centrinė pažeminta niša skersiniam pjūklui, kad pjūklo stalas sutaptų su šoniniais stalviršiais."
  },
  {
    "id": 113,
    "code": "MB-113",
    "title": "Staliaus medinis plaktukas (Joiner's Mallet)",
    "enTags": "woodworkers joiners mallet",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "pedestal_table",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 155,
      "d": 70,
      "h": 310
    },
    "params": {
      "boardT": 70,
      "postT": 32,
      "baseSpan": 155,
      "isMallet": true
    },
    "summary": "Masyvi ąžuolinė galva su pleištu įtvirtintu uosiniu kotu darbui su kaltais."
  },
  {
    "id": 114,
    "code": "MB-114",
    "title": "Nešiojama atvira staliaus įrankių dėžė (Tote)",
    "enTags": "traditional carpenter tool tote box",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "serving_tray",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 560,
      "d": 260,
      "h": 300
    },
    "params": {
      "boardT": 16,
      "isTote": true
    },
    "summary": "Klasikinė nešiojama dėžė su aukšta centrine rankena montavimo darbams objekte."
  },
  {
    "id": 115,
    "code": "MB-115",
    "title": "4 stalčių matavimo įrankių spintelė",
    "enTags": "machinist woodworker 4 drawer tool chest",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "chest_drawers",
    "difficulty": "Meistras",
    "hours": 18,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dovetail",
    "joinery": "Kregžduodegė (Dovetail jungtis)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 520,
      "d": 280,
      "h": 380
    },
    "params": {
      "boardT": 15,
      "drawers": 4,
      "legH": 0
    },
    "summary": "Tiksli stalinė spintelė slankmačiams, kampainiams, žymėjimo peiliams ir grąžtams."
  },
  {
    "id": 116,
    "code": "MB-116",
    "title": "Dulkių siurblio ir ciklono dviaukštis vežimėlis",
    "enTags": "shop vac cyclone dust cart",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "bookcase",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 520,
      "d": 480,
      "h": 1080
    },
    "params": {
      "boardT": 18,
      "shelves": 1,
      "plinthH": 80,
      "hasBack": false
    },
    "summary": "Apatinėje dalyje stovi dirbtuvių siurblys, viršuje — cikloninis pjuvenų separatorius."
  },
  {
    "id": 117,
    "code": "MB-117",
    "title": "Veržliarakčių ir atsuktuvų stalinis stovas",
    "enTags": "benchtop screwdriver chisel organizer",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 420,
      "d": 160,
      "h": 220
    },
    "params": {
      "boardT": 15,
      "bays": 4
    },
    "summary": "Pakopinis organizatorius ant darbastalio dažniausiai naudojamiems rankiniams įrankiams."
  },
  {
    "id": 118,
    "code": "MB-118",
    "title": "Gręžimo staklių staliukas su T-grioveliais",
    "enTags": "drill press table with fence",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "crosscut_sled",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 560,
      "d": 380,
      "h": 85
    },
    "params": {
      "baseT": 24,
      "fenceH": 60
    },
    "summary": "Praplečia gręžimo staklių atramą, turi reguliuojamą atraminę liniuotę ir keičiamą centrinį įdėklą."
  },
  {
    "id": 119,
    "code": "MB-119",
    "title": "Klijų ir alyvų sieninė dirbtuvių lentynėlė",
    "enTags": "workshop finish glue bottle wall shelf",
    "category": "workshop",
    "categoryName": "Dirbtuvių įranga",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Natūrali neobliuota / sėmenų aliejus išorei",
    "dims": {
      "w": 680,
      "d": 150,
      "h": 540
    },
    "params": {
      "boardT": 15,
      "shelves": 2,
      "plinthH": 0,
      "hasBack": true
    },
    "summary": "Negili dviejų aukštų lentynėlė, kad kiekvienas klijų ar aliejaus buteliukas stovėtų pirmoje eilėje."
  },
  {
    "id": 120,
    "code": "MB-120",
    "title": "Skersinio pluošto (End-Grain) mėsininko pjaustymo lenta",
    "enTags": "end grain oak walnut butcher block",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cutting_board",
    "difficulty": "Vidutinis",
    "hours": 7,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 420,
      "d": 300,
      "h": 42
    },
    "params": {
      "strips": 9,
      "groove": true
    },
    "summary": "Stora 42 mm skersinio pluošto lenta, tausojanti virtuvinių peilių ašmenis, su sulčių grioveliu."
  },
  {
    "id": 121,
    "code": "MB-121",
    "title": "Kasdienė uosinė pjaustymo lentelė su rankenėlėmis",
    "enTags": "edge grain ash cutting board",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cutting_board",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 380,
      "d": 250,
      "h": 28
    },
    "params": {
      "strips": 6,
      "groove": true
    },
    "summary": "Lengvesnė išilginio pluošto lentelė su patogiomis išfrezuotomis šoninėmis įdubomis pirštams."
  },
  {
    "id": 122,
    "code": "MB-122",
    "title": "Riešutmedžio šachmatinė pjaustymo lenta",
    "enTags": "checkerboard walnut butcher block",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cutting_board",
    "difficulty": "Meistras",
    "hours": 9,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 400,
      "d": 320,
      "h": 45
    },
    "params": {
      "strips": 10,
      "groove": true
    },
    "summary": "Dekoratyvi ir ilgaamžė šachmatinio rašto lenta ant neslystančių guminių kojelių."
  },
  {
    "id": 123,
    "code": "MB-123",
    "title": "Ilgas užkandžių ir sūrių serviravimo lėkštas (Charcuterie)",
    "enTags": "long charcuterie cheese board",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cutting_board",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 680,
      "d": 190,
      "h": 22
    },
    "params": {
      "strips": 4,
      "groove": false
    },
    "summary": "Įspūdinga 68 cm serviravimo lenta šventiniam stalui iš tamsaus riešutmedžio."
  },
  {
    "id": 124,
    "code": "MB-124",
    "title": "Pusryčių padėklas į lovą su rankenomis",
    "enTags": "wooden breakfast serving tray",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "serving_tray",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 500,
      "d": 340,
      "h": 65
    },
    "params": {
      "boardT": 14,
      "isTote": false
    },
    "summary": "Klasikinis serviravimo padėklas su paaukštintais borteliais ir patogiomis šoninėmis rankenomis."
  },
  {
    "id": 125,
    "code": "MB-125",
    "title": "Pusryčių padėklas su atlenkiamomis kojelėmis",
    "enTags": "bed breakfast tray with legs",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "apron_table",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 560,
      "d": 350,
      "h": 240
    },
    "params": {
      "boardT": 16,
      "legT": 26,
      "apronH": 40,
      "overhang": 20,
      "planks": 3
    },
    "summary": "Stabilus mini staliukas-padėklas darbui ar pusryčiams lovoje."
  },
  {
    "id": 126,
    "code": "MB-126",
    "title": "Klasikinė stalviršio duoninė su nuožulniu dangčiu",
    "enTags": "countertop wooden bread box",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "bread_box",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 400,
      "d": 270,
      "h": 220
    },
    "params": {
      "boardT": 15
    },
    "summary": "Natūralaus medžio duoninė palaiko optimalią drėgmę, kad duona ilgiau išliktų minkšta."
  },
  {
    "id": 127,
    "code": "MB-127",
    "title": "Dviejų aukštų duoninė su pjaustymo dugnu",
    "enTags": "double bread box bakery keeper",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "bread_box",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 420,
      "d": 280,
      "h": 310
    },
    "params": {
      "boardT": 15
    },
    "summary": "Erdvesnė duoninė kepiniams ir bandelėms su išimama apatine trupinių lentele."
  },
  {
    "id": 128,
    "code": "MB-128",
    "title": "Stalinis magnetinis peilių stovas (6 peiliams)",
    "enTags": "countertop magnetic knife block stand",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "knife_stand",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 280,
      "d": 120,
      "h": 245
    },
    "params": {
      "boardT": 22,
      "baseT": 28
    },
    "summary": "Pasviręs riešutmedžio skydas su paslėptais neodimo magnetais — higieniška alternatyva plyšiniam blokui."
  },
  {
    "id": 129,
    "code": "MB-129",
    "title": "Sieninė magnetinė peilių juosta (450 mm)",
    "enTags": "wall magnetic knife strip walnut",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 450,
      "d": 24,
      "h": 62
    },
    "params": {
      "boardT": 24,
      "hasLip": false,
      "hooks": 0
    },
    "summary": "Minimalistinė riešutmedžio juosta su iš galo įfrezuotais galingais magnetais."
  },
  {
    "id": 130,
    "code": "MB-130",
    "title": "Prieskonių indelių trijų pakopų stovelis stalčiui",
    "enTags": "3 tier spice jar rack organizer",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 380,
      "d": 260,
      "h": 120
    },
    "params": {
      "boardT": 12,
      "steps": 3
    },
    "summary": "Pakopinis prieskonių stovas stalviršiui ar spintelei, kad matytųsi visos etiketės."
  },
  {
    "id": 131,
    "code": "MB-131",
    "title": "Sieninė dviejų aukštų prieskonių lentynėlė",
    "enTags": "wall mounted kitchen spice rack",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 440,
      "d": 115,
      "h": 360
    },
    "params": {
      "boardT": 14,
      "shelves": 2,
      "plinthH": 0,
      "hasBack": false
    },
    "summary": "Kompaktiška virtuvės prieskonių ir alyvuogių aliejaus lentynėlė prie viryklės."
  },
  {
    "id": 132,
    "code": "MB-132",
    "title": "Arbatos pakelių dėžutė su 6 skyreliais",
    "enTags": "wooden tea bag organizer box 6 compartment",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 4.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 270,
      "d": 190,
      "h": 90
    },
    "params": {
      "boardT": 10,
      "cols": 3,
      "rows": 2,
      "legH": 0
    },
    "summary": "Tvarkinga stalo dėžutė skirtingoms arbatos rūšims su tiksliomis vidinėmis pertvaromis."
  },
  {
    "id": 133,
    "code": "MB-133",
    "title": "Virtuvės stalo įrankių dėklas į stalčių",
    "enTags": "cutlery drawer organizer tray",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cube_grid",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 420,
      "d": 340,
      "h": 60
    },
    "params": {
      "boardT": 10,
      "cols": 4,
      "rows": 1,
      "legH": 0
    },
    "summary": "Ilgaamžis medinis įdėklas šaukštams, šakutėms ir peiliams vietoj plastikinio."
  },
  {
    "id": 134,
    "code": "MB-134",
    "title": "Popierinio rankšluosčio vertikalus laikiklis",
    "enTags": "wooden paper towel holder stand",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "pedestal_table",
    "difficulty": "Pradedantysis",
    "hours": 1.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 170,
      "d": 170,
      "h": 330
    },
    "params": {
      "boardT": 24,
      "postT": 28,
      "baseSpan": 170,
      "isHolder": true
    },
    "summary": "Sunkus ąžuolinis pagrindas ir centrinis strypas vienos rankos nuplėšimui."
  },
  {
    "id": 135,
    "code": "MB-135",
    "title": "Šventinis torto ir desertų stovas ant kojos",
    "enTags": "wooden pedestal cake stand",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "pedestal_table",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 300,
      "d": 300,
      "h": 150
    },
    "params": {
      "boardT": 22,
      "postT": 65,
      "baseSpan": 180
    },
    "summary": "Pakeltas serviravimo postamentas tortui, pyragams ar vaisių kompozicijai."
  },
  {
    "id": 136,
    "code": "MB-136",
    "title": "Plona uosinė picos ližė (Pizza Peel)",
    "enTags": "wooden pizza peel paddle",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "cutting_board",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 520,
      "d": 320,
      "h": 14
    },
    "params": {
      "strips": 5,
      "groove": false
    },
    "summary": "Nuožulnus priekinis kraštas lengvai palenda po picos ar duonos kepalu krosnyje."
  },
  {
    "id": 137,
    "code": "MB-137",
    "title": "Karštų puodų grotelinis padėkliukas (Trivet)",
    "enTags": "wooden slatted hot pot trivet",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "wine_rack",
    "difficulty": "Pradedantysis",
    "hours": 1.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 220,
      "d": 220,
      "h": 24
    },
    "params": {
      "boardT": 12,
      "cols": 3,
      "rows": 1
    },
    "summary": "Kryžminio pusės medžio suleidimo padėkliukas apsaugo stalviršį nuo įkaitusio ketaus puodo."
  },
  {
    "id": 138,
    "code": "MB-138",
    "title": "Receptų knygos ir planšetės stovas virtuvei",
    "enTags": "kitchen cookbook tablet stand",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "knife_stand",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 280,
      "d": 180,
      "h": 260
    },
    "params": {
      "boardT": 16,
      "baseT": 20
    },
    "summary": "Patogiu kampu laiko atverstą kulinarinę knygą arba planšetę gaminimo metu."
  },
  {
    "id": 139,
    "code": "MB-139",
    "title": "Pour-Over kavos ruošimo medinis stovas",
    "enTags": "pour over coffee dripper stand",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "c_side_table",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 180,
      "d": 170,
      "h": 230
    },
    "params": {
      "boardT": 18,
      "frameT": 24
    },
    "summary": "Elegantiškas C formos kavos piltuvėlio laikiklis virš puodelio ar kavinuko."
  },
  {
    "id": 140,
    "code": "MB-140",
    "title": "Vaisių ir daržovių vėdinama dviejų aukštų dėžė",
    "enTags": "two tier wooden fruit vegetable basket",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Pradedantysis",
    "hours": 4.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 380,
      "d": 280,
      "h": 360
    },
    "params": {
      "boardT": 15,
      "legT": 28,
      "shelfSlats": 5,
      "shelves": 2
    },
    "summary": "Grotelinės lentynėlės užtikrina oro srautą obuoliams, svogūnams ir bulvėms."
  },
  {
    "id": 141,
    "code": "MB-141",
    "title": "Virtuvinių pjaustymo lentelių džiovinimo stovas",
    "enTags": "countertop cutting board drying rack",
    "category": "kitchen",
    "categoryName": "Virtuvė ir stalo gaminiai",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Maistinis mineralinis aliejus + bičių vaškas",
    "dims": {
      "w": 260,
      "d": 190,
      "h": 140
    },
    "params": {
      "boardT": 18,
      "bays": 3
    },
    "summary": "Laiko 3 pjaustymo lenteles vertikaliai su oro tarpais, kad jos neišsikreiptų džiūdamos."
  },
  {
    "id": 142,
    "code": "MB-142",
    "title": "Sodo pavėsinė – Pergolė terasai (3×3 m)",
    "enTags": "outdoor timber garden pergola 3x3m",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "pergola",
    "difficulty": "Meistras",
    "hours": 28,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 3000,
      "d": 3000,
      "h": 2500
    },
    "params": {
      "postT": 100,
      "beamH": 145,
      "rafters": 9
    },
    "summary": "Tvirta 100×100 mm kolonų pergolė su dvigubomis sijomis, gegnėmis ir kampiniais spyriais vėjo apkrovoms."
  },
  {
    "id": 143,
    "code": "MB-143",
    "title": "Siaura takelio arkos pergolė vijokliams",
    "enTags": "garden walkway arbor pergola",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "pergola",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1500,
      "d": 900,
      "h": 2300
    },
    "params": {
      "postT": 90,
      "beamH": 120,
      "rafters": 5
    },
    "summary": "Sodo vartelių ir rožių ar vynuogių atramos arka virš pėsčiųjų takelio."
  },
  {
    "id": 144,
    "code": "MB-144",
    "title": "Klasikinis pikniko stalas su integruotais suolais",
    "enTags": "classic a frame outdoor picnic table",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "picnic_table",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1800,
      "d": 1520,
      "h": 750
    },
    "params": {
      "boardT": 38,
      "planks": 5
    },
    "summary": "Stabilus šešiavietis sodybos pikniko stalas, neapvirstantis net sėdint tik vienoje pusėje."
  },
  {
    "id": 145,
    "code": "MB-145",
    "title": "Vaikiškas kiemo pikniko staliukas su suoliukais",
    "enTags": "kids outdoor picnic table",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "picnic_table",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1050,
      "d": 980,
      "h": 520
    },
    "params": {
      "boardT": 26,
      "planks": 4
    },
    "summary": "Sumažintų proporcijų saugus lauko staliukas vaikų žaidimams ir užkandžiams kieme."
  },
  {
    "id": 146,
    "code": "MB-146",
    "title": "Pakelta daržo lysvė su apdailos borteliu (2000×1000)",
    "enTags": "raised wooden garden bed 2x1m",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 2000,
      "d": 1000,
      "h": 420
    },
    "params": {
      "boardT": 28,
      "postT": 70,
      "hasFloor": false,
      "capTrim": true
    },
    "summary": "Patogi ravėti pakelta lysvė daržovėms ir prieskoninėms žolelėms su viršutiniu sėdimu apvadu."
  },
  {
    "id": 147,
    "code": "MB-147",
    "title": "Aukšta ergonomiška lysvė ant kojų terasai",
    "enTags": "elevated standing planter box table",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "raised_bed",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1200,
      "d": 550,
      "h": 820
    },
    "params": {
      "boardT": 24,
      "postT": 65,
      "hasFloor": true,
      "legH": 440,
      "capTrim": true
    },
    "summary": "Pakelta iki juosmens lygio — nereikia lankstytis, puikiai tinka salotoms ir braškėms."
  },
  {
    "id": 148,
    "code": "MB-148",
    "title": "Kvadratinis terasos vazonas dekoratyviniams augalams",
    "enTags": "square wooden patio planter box",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 520,
      "d": 520,
      "h": 500
    },
    "params": {
      "boardT": 22,
      "postT": 55,
      "hasFloor": true,
      "legH": 40,
      "capTrim": true
    },
    "summary": "Klasikinis medinis vazonas su drenažiniu groteliniu dugnu tujoms ar hortenzijoms."
  },
  {
    "id": 149,
    "code": "MB-149",
    "title": "Ilgas terasos atitvarinis vazonas (1200 mm)",
    "enTags": "long patio privacy trough planter",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 5.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1200,
      "d": 400,
      "h": 480
    },
    "params": {
      "boardT": 22,
      "postT": 55,
      "hasFloor": true,
      "legH": 40,
      "capTrim": true
    },
    "summary": "Zonuoja terasos kraštą ir sukuria žalią užuolaidą su smilgomis ar levandomis."
  },
  {
    "id": 150,
    "code": "MB-150",
    "title": "Malkinė su nuožulniu stogu (2,5 erdm.)",
    "enTags": "outdoor firewood storage shed",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1900,
      "d": 850,
      "h": 1850
    },
    "params": {
      "boardT": 22,
      "postT": 75,
      "monoPitch": true,
      "slatted": true
    },
    "summary": "Pakeltos grindys ir grotelinės šoninės sienelės užtikrina greitą malkų džiūvimą po stogu."
  },
  {
    "id": 151,
    "code": "MB-151",
    "title": "Kompaktiška malkinė prie namo sienos",
    "enTags": "compact porch firewood shelter",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "gable_shed",
    "difficulty": "Pradedantysis",
    "hours": 8,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1200,
      "d": 650,
      "h": 1550
    },
    "params": {
      "boardT": 20,
      "postT": 65,
      "monoPitch": true,
      "slatted": true
    },
    "summary": "Tvarkinga vienos žiemos atsargų malkinė šalia įėjimo ar pirties."
  },
  {
    "id": 152,
    "code": "MB-152",
    "title": "Dviejų šiukšliadėžių medinė slėptuvė",
    "enTags": "double wheelie bin wooden storage cover",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1480,
      "d": 860,
      "h": 1260
    },
    "params": {
      "boardT": 20,
      "postT": 65,
      "monoPitch": true,
      "slatted": true
    },
    "summary": "Estetiškai paslepia du 240 L buitinių atliekų konteinerius kiemo priekyje."
  },
  {
    "id": 153,
    "code": "MB-153",
    "title": "Sodo komposto dėžė iš vėdinamų lentelių (800 L)",
    "enTags": "slatted wooden garden compost bin",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 4.5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1000,
      "d": 1000,
      "h": 850
    },
    "params": {
      "boardT": 24,
      "postT": 70,
      "hasFloor": false,
      "capTrim": false,
      "slatted": true
    },
    "summary": "Tarpai tarp lentų aprūpina kompostą deguonimi greitam humuso susidarymui."
  },
  {
    "id": 154,
    "code": "MB-154",
    "title": "Terasos šezlongas su plačiu gultu",
    "enTags": "wooden patio sun lounger bed",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "coffee_shelf_table",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1950,
      "d": 680,
      "h": 360
    },
    "params": {
      "boardT": 26,
      "legT": 60,
      "apronH": 80,
      "shelfSlats": 0,
      "slatTop": 14
    },
    "summary": "Tvirtas saulės gultas prie baseino ar pirties tvenkinio iš vandenį atstumiančios medienos."
  },
  {
    "id": 155,
    "code": "MB-155",
    "title": "Lauko kepsninės (Kamado / BBQ) darbastalis",
    "enTags": "kamado grill outdoor bbq table",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "coffee_shelf_table",
    "difficulty": "Vidutinis",
    "hours": 15,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1500,
      "d": 760,
      "h": 860
    },
    "params": {
      "boardT": 28,
      "legT": 75,
      "apronH": 95,
      "shelfSlats": 6
    },
    "summary": "Patogus lauko virtuvės stalas su apatine lentyna anglims, grotelėms ir indams."
  },
  {
    "id": 156,
    "code": "MB-156",
    "title": "Sodo persodinimo stalas (Potting Bench)",
    "enTags": "garden potting bench with upper shelf",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1150,
      "d": 560,
      "h": 920
    },
    "params": {
      "boardT": 24,
      "legT": 55,
      "apronH": 95,
      "drawers": 1,
      "lowerStretcher": true
    },
    "summary": "Aukštas sodo darbastalis daigų sodinimui, žemių maišymui ir sodo įrankių laikymui."
  },
  {
    "id": 157,
    "code": "MB-157",
    "title": "Dekoratyvus sodo tiltelis per upelį (1800 mm)",
    "enTags": "garden stream wooden footbridge",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "bench_shoe_rack",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1800,
      "d": 820,
      "h": 420
    },
    "params": {
      "boardT": 32,
      "legT": 75,
      "shelfSlats": 0,
      "isBridge": true
    },
    "summary": "Tvirtos išilginės sijos su skersinėmis pakloto lentomis ir apsauginiais borteliais."
  },
  {
    "id": 158,
    "code": "MB-158",
    "title": "Trijų pakopų lauko laipteliai terasai ar kubilui",
    "enTags": "outdoor hot tub deck 3 step stairs",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "step_stool",
    "difficulty": "Vidutinis",
    "hours": 7,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 780,
      "d": 760,
      "h": 580
    },
    "params": {
      "boardT": 28,
      "steps": 3
    },
    "summary": "Platūs neslidūs 780 mm pločio laiptai patogiam įlipimui į kubilą ar aukštą terasą."
  },
  {
    "id": 159,
    "code": "MB-159",
    "title": "Trijų pakopų vazonų ekspozicijos stovas",
    "enTags": "3 tier outdoor plant display stand",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "pocket",
    "joinery": "Paslėpti varžtai (Kreg Pocket Hole)",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 920,
      "d": 680,
      "h": 660
    },
    "params": {
      "boardT": 22,
      "steps": 3
    },
    "summary": "Kaskadinis stovas gėlėms ir prieskoniniams vazonėliams, kad kiekvienas gautų saulės."
  },
  {
    "id": 160,
    "code": "MB-160",
    "title": "Balkono pristumiamas lauko baro staliukas",
    "enTags": "balcony railing narrow bar table",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "c_side_table",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 900,
      "d": 340,
      "h": 760
    },
    "params": {
      "boardT": 24,
      "frameT": 42
    },
    "summary": "Kompaktiškas lauko kavos staliukas rytiniam puodeliui net ir mažame balkone."
  },
  {
    "id": 161,
    "code": "MB-161",
    "title": "Lauko dušo grotelinis pagrindas (900×900)",
    "enTags": "outdoor shower wooden duckboard mat",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "cutting_board",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 900,
      "d": 900,
      "h": 56
    },
    "params": {
      "strips": 11,
      "groove": false,
      "slatted": true
    },
    "summary": "Pakeltos termomedienos grotelės pėdoms prie lauko dušo, pirties ar kubilo."
  },
  {
    "id": 162,
    "code": "MB-162",
    "title": "Šiltnamio daigų stelažas (3 pakopų)",
    "enTags": "greenhouse 3 shelf seedling rack",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1200,
      "d": 420,
      "h": 1350
    },
    "params": {
      "boardT": 22,
      "shelves": 3,
      "plinthH": 80,
      "hasBack": false
    },
    "summary": "Atsparus drėgmei šiltnamio stelažas daigykloms ankstyvą pavasarį."
  },
  {
    "id": 163,
    "code": "MB-163",
    "title": "Lauko baro stacionari spintelė terasai",
    "enTags": "outdoor patio bar counter",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "bookcase",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1250,
      "d": 480,
      "h": 1040
    },
    "params": {
      "boardT": 24,
      "shelves": 2,
      "plinthH": 80,
      "hasBack": true
    },
    "summary": "1040 mm aukščio lauko baras su viršutiniu stalviršiu ir vidinėmis lentynomis iš barmenio pusės."
  },
  {
    "id": 164,
    "code": "MB-164",
    "title": "Dviračių priekinio rato stovas (3 dviračiams)",
    "enTags": "wooden 3 bike floor parking rack",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "workshop_organizer",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1050,
      "d": 380,
      "h": 280
    },
    "params": {
      "boardT": 28,
      "bays": 3
    },
    "summary": "Tvarkinga medinė dviračių parkavimo stotelė kieme ar stoginėje."
  },
  {
    "id": 165,
    "code": "MB-165",
    "title": "Sodo vabzdžių ir laukinės faunos viešbutis",
    "enTags": "wooden garden insect bee hotel",
    "category": "outdoor",
    "categoryName": "Lauko ir sodo projektai",
    "archetype": "gable_shed",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 380,
      "d": 160,
      "h": 520
    },
    "params": {
      "boardT": 18,
      "postT": 24,
      "monoPitch": false,
      "slatted": false,
      "isDollhouse": true
    },
    "summary": "Skyriai nendrėms, kankorėžiams ir išgręžtoms kietmedžio kaladėlėms laukinėms bitėms."
  },
  {
    "id": 166,
    "code": "MB-166",
    "title": "Montessori virtuvės pagalbininko bokštelis (Learning Tower)",
    "enTags": "montessori kitchen helper learning tower",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "learning_tower",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 440,
      "d": 460,
      "h": 900
    },
    "params": {
      "boardT": 18,
      "platformH": 440
    },
    "summary": "Saugus bokštelis su apsauginiu skersiniu ir reguliuojamo aukščio platforma, kad vaikas pasiektų virtuvės stalviršį."
  },
  {
    "id": 167,
    "code": "MB-167",
    "title": "Sulankstomas Piklerio laipiojimo trikampis",
    "enTags": "pikler climbing triangle montessori",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "sawhorse",
    "difficulty": "Vidutinis",
    "hours": 7,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 780,
      "d": 680,
      "h": 740
    },
    "params": {
      "beamH": 70,
      "boardT": 21,
      "isPikler": true
    },
    "summary": "Motoriką lavinantis laipynės rėmas su Ø28 mm uosio skersiniais saugiam lipimui namuose."
  },
  {
    "id": 168,
    "code": "MB-168",
    "title": "Vaikiška namelio formos lova ant grindų (160×80)",
    "enTags": "kids montessori house floor bed",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 1680,
      "d": 880,
      "h": 1450
    },
    "params": {
      "boardT": 24,
      "postT": 55,
      "monoPitch": false,
      "slatted": false,
      "isHouseBed": true
    },
    "summary": "Žema savarankiškumą skatinanti Montessori namelio rėmo lova su dvišlaičiu stogelio siluetu."
  },
  {
    "id": 169,
    "code": "MB-169",
    "title": "Knygų vitrina vaikams viršeliais į priekį",
    "enTags": "front facing montessori kids bookshelf",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 680,
      "d": 320,
      "h": 720
    },
    "params": {
      "boardT": 15,
      "steps": 4
    },
    "summary": "Keturių pakopų ekspozicinė lentynėlė — vaikas pats mato knygelių iliustracijas ir lengvai pasirenka."
  },
  {
    "id": 170,
    "code": "MB-170",
    "title": "Žaislų dėžė ant ratukų su virveline rankena",
    "enTags": "rolling wooden kids toy box",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 620,
      "d": 420,
      "h": 380
    },
    "params": {
      "boardT": 15,
      "postT": 32,
      "hasFloor": true,
      "legH": 50,
      "capTrim": false
    },
    "summary": "Suapvalintais kampais lengvai riedanti dėžė konstruktoriams ir pliušiniams žaislams."
  },
  {
    "id": 171,
    "code": "MB-171",
    "title": "Vaikiškas kūrybos ir piešimo staliukas",
    "enTags": "kids play and art table",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "apron_table",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 760,
      "d": 540,
      "h": 520
    },
    "params": {
      "boardT": 18,
      "legT": 40,
      "apronH": 55,
      "overhang": 25,
      "planks": 1
    },
    "summary": "520 mm aukščio staliukas 2–6 metų vaikams piešimui, lipdymui ir dėlionių dėliojimui."
  },
  {
    "id": 172,
    "code": "MB-172",
    "title": "Vaikiška uosinė kėdutė prie staliuko",
    "enTags": "toddler wooden play chair",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "chair_slat_back",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 310,
      "d": 320,
      "h": 560
    },
    "params": {
      "seatH": 290,
      "legT": 30,
      "boardT": 18,
      "backSlats": 3
    },
    "summary": "Tvirta nesvyranti vaikiška kėdutė su užapvalintomis briaunomis prie 520 mm staliuko."
  },
  {
    "id": 173,
    "code": "MB-173",
    "title": "Trijų aukštų medinis lėlių namelis",
    "enTags": "3 story wooden dollhouse",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 660,
      "d": 300,
      "h": 920
    },
    "params": {
      "boardT": 12,
      "postT": 24,
      "monoPitch": false,
      "slatted": false,
      "isDollhouse": true
    },
    "summary": "Atviras trijų aukštų namelis su mansarda ir kambarių pertvaromis kūrybiniams žaidimams."
  },
  {
    "id": 174,
    "code": "MB-174",
    "title": "Jaunojo meistro vaikiškas darbastalis",
    "enTags": "kids wooden toy workbench",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "roubo_workbench",
    "difficulty": "Vidutinis",
    "hours": 9,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 780,
      "d": 420,
      "h": 620
    },
    "params": {
      "topT": 24,
      "legT": 48,
      "hasVise": true
    },
    "summary": "Tikro darbastalio sumažinta versija su spaustuvu, įrankių sienele ir apatine lentyna."
  },
  {
    "id": 175,
    "code": "MB-175",
    "title": "Vaikiška žaislinė medinė virtuvėlė",
    "enTags": "wooden kids play kitchen",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 780,
      "d": 360,
      "h": 880
    },
    "params": {
      "boardT": 15,
      "doors": 2,
      "legH": 60,
      "openCenter": false
    },
    "summary": "Kaitlentės stalviršis, dubenėlio kriauklės vieta, orkaitės durelės ir viršutinė lentynėlė."
  },
  {
    "id": 176,
    "code": "MB-176",
    "title": "Dvipusis vaikų piešimo molbertas",
    "enTags": "double sided kids art easel",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "sawhorse",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 600,
      "d": 560,
      "h": 1120
    },
    "params": {
      "beamH": 50,
      "boardT": 22
    },
    "summary": "A formos stabilus stovas su kreidos lenta vienoje pusėje ir popieriaus rulonu."
  },
  {
    "id": 177,
    "code": "MB-177",
    "title": "Montessori žema drabužių spinta vaikui",
    "enTags": "montessori toddler wardrobe rack",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 840,
      "d": 380,
      "h": 1050
    },
    "params": {
      "boardT": 18,
      "cols": 2,
      "rows": 2,
      "legH": 60
    },
    "summary": "Vaiko ūgiui pritaikyta spintelė, kad mažylis pats pasiektų pakabintus drabužėlius ir batus."
  },
  {
    "id": 178,
    "code": "MB-178",
    "title": "Vaikiškas žaislų ir kaladėlių stelažas (6 skyriai)",
    "enTags": "montessori open toy shelf",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "bookcase",
    "difficulty": "Pradedantysis",
    "hours": 6,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 1000,
      "d": 320,
      "h": 640
    },
    "params": {
      "boardT": 18,
      "shelves": 2,
      "plinthH": 50,
      "hasBack": true
    },
    "summary": "Žema atvira dviejų lentynų spintelė tvarkingai Montessori priemonių rotacijai."
  },
  {
    "id": 179,
    "code": "MB-179",
    "title": "Prausyklės dviejų pakopų laiptelis vaikui",
    "enTags": "kids bathroom sink step stool",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 400,
      "d": 410,
      "h": 380
    },
    "params": {
      "boardT": 18,
      "steps": 2
    },
    "summary": "Su šoninėmis rankenėlėmis lengvam pernešimui prie vonios kriauklės dantukų valymui."
  },
  {
    "id": 180,
    "code": "MB-180",
    "title": "Medinis stumdukas – kaladėlių vežimėlis",
    "enTags": "wooden baby push walker wagon",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "lumber_cart",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 480,
      "d": 340,
      "h": 500
    },
    "params": {
      "boardT": 15
    },
    "summary": "Plati ratų bazė ir pasvirusi rankena saugiems pirmiesiems žingsniams."
  },
  {
    "id": 181,
    "code": "MB-181",
    "title": "Kiemo smėlio dėžė su atsisėdimo bortais (140×140)",
    "enTags": "backyard kids wooden sandbox",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "raised_bed",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1400,
      "d": 1400,
      "h": 260
    },
    "params": {
      "boardT": 26,
      "postT": 60,
      "hasFloor": false,
      "capTrim": true
    },
    "summary": "Platus šlifuotas viršutinis rėmas atstoja suoliuką visame smėlio dėžės perimetre."
  },
  {
    "id": 182,
    "code": "MB-182",
    "title": "Mokyklinio amžiaus vaiko darbo stalas",
    "enTags": "kids study desk with drawer",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 1100,
      "d": 580,
      "h": 680
    },
    "params": {
      "boardT": 21,
      "legT": 45,
      "apronH": 95,
      "drawers": 1,
      "lowerStretcher": true
    },
    "summary": "Tarpinio 680 mm aukščio pradinuko rašomasis stalas su stalčiumi sąsiuviniams."
  },
  {
    "id": 183,
    "code": "MB-183",
    "title": "Sieninė vaiko Lego ir trofėjų lentynėlė",
    "enTags": "kids lego display wall shelf",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 800,
      "d": 160,
      "h": 180
    },
    "params": {
      "boardT": 18,
      "hasLip": true,
      "hooks": 4
    },
    "summary": "Apsauginis bortelis surinktiems konstruktoriams ir kabliukai kuprinei ar medaliams."
  },
  {
    "id": 184,
    "code": "MB-184",
    "title": "Balansavimo sija aktyviems žaidimams",
    "enTags": "kids indoor wooden balance beam",
    "category": "kids",
    "categoryName": "Vaikams ir Montessori",
    "archetype": "bench_shoe_rack",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 1200,
      "d": 220,
      "h": 110
    },
    "params": {
      "boardT": 21,
      "legT": 36,
      "shelfSlats": 0
    },
    "summary": "Žema 11 cm pusiausvyros sija saugiam koordinacijos lavinimui kambaryje."
  },
  {
    "id": 185,
    "code": "MB-185",
    "title": "Dvigulės ąžuolinės lovos rėmas 160×200 su galvūgaliu",
    "enTags": "queen size solid oak platform bed frame",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "platform_bed",
    "difficulty": "Meistras",
    "hours": 26,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1680,
      "d": 2080,
      "h": 920
    },
    "params": {
      "boardT": 32,
      "sideH": 190,
      "legH": 180,
      "slats": 13
    },
    "summary": "Masyvus girgždėjimui atsparus lovos rėmas su centrine sija, 13 grotelių ir tašelių galvūgaliu."
  },
  {
    "id": 186,
    "code": "MB-186",
    "title": "Plati Karališka lova 180×200 (King Size)",
    "enTags": "king size walnut platform bed",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "platform_bed",
    "difficulty": "Meistras",
    "hours": 30,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1880,
      "d": 2080,
      "h": 940
    },
    "params": {
      "boardT": 34,
      "sideH": 200,
      "legH": 170,
      "slats": 14
    },
    "summary": "Prabangaus riešutmedžio rėmas 180×200 cm čiužiniui su tvirtomis plieninėmis lovos kabėmis."
  },
  {
    "id": 187,
    "code": "MB-187",
    "title": "Japoniško stiliaus žema platforminė lova (Tatami)",
    "enTags": "low japanese minimalist platform bed",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "platform_bed",
    "difficulty": "Vidutinis",
    "hours": 18,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1760,
      "d": 2140,
      "h": 580
    },
    "params": {
      "boardT": 32,
      "sideH": 160,
      "legH": 110,
      "slats": 13
    },
    "summary": "Žemo profilio minimalistinė lova su plačiu perimetriniu apvadu."
  },
  {
    "id": 188,
    "code": "MB-188",
    "title": "Viengulė jaunuolio ar svečių lova 90×200",
    "enTags": "single guest bed frame 90x200",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "platform_bed",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "pine",
    "woodLabel": "Kalibruota pušis / eglė C24",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 980,
      "d": 2080,
      "h": 820
    },
    "params": {
      "boardT": 28,
      "sideH": 180,
      "legH": 200,
      "slats": 12
    },
    "summary": "Tvirta 90×200 cm lova, po kuria lieka 20 cm erdvė patalynės dėžėms."
  },
  {
    "id": 189,
    "code": "MB-189",
    "title": "Naktinis staliukas su stalčiumi ir atvira lentyna",
    "enTags": "bedside nightstand drawer and shelf",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "chest_drawers",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 380,
      "h": 560
    },
    "params": {
      "boardT": 18,
      "drawers": 1,
      "legH": 220
    },
    "summary": "Aukštos kojelės, atvira apatinė niša knygai ir uždaras viršutinis stalčius smulkmenoms."
  },
  {
    "id": 190,
    "code": "MB-190",
    "title": "Kabinamas plaukiojantis naktinis staliukas",
    "enTags": "floating wall mounted nightstand",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "cube_grid",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 440,
      "d": 320,
      "h": 220
    },
    "params": {
      "boardT": 18,
      "cols": 1,
      "rows": 1,
      "legH": 0
    },
    "summary": "Tvirtinamas prie sienos šalia lovos — grindys po juo lieka visiškai laisvos robotui siurbliui."
  },
  {
    "id": 191,
    "code": "MB-191",
    "title": "Dviejų stalčių klasikinė miegamojo spintelė",
    "enTags": "2 drawer solid ash nightstand",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "chest_drawers",
    "difficulty": "Vidutinis",
    "hours": 13,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 500,
      "d": 400,
      "h": 580
    },
    "params": {
      "boardT": 20,
      "drawers": 2,
      "legH": 140
    },
    "summary": "Talpi dviejų stalčių spintelė patogaus čiužinio aukštyje."
  },
  {
    "id": 192,
    "code": "MB-192",
    "title": "Sieninis vertikalių tašelių lovos galvūgalis",
    "enTags": "slatted oak wall mounted headboard",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "acoustic_panel",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1720,
      "d": 48,
      "h": 760
    },
    "params": {
      "slats": 19,
      "slatW": 55
    },
    "summary": "Montuojamas ant sienos už bet kokio bazinio lovos rėmo, suteikia šilumos ir akustikos."
  },
  {
    "id": 193,
    "code": "MB-193",
    "title": "Tualetinis kosmetikos staliukas su stalčiais",
    "enTags": "bedroom vanity dressing table",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "desk_with_drawers",
    "difficulty": "Vidutinis",
    "hours": 15,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1050,
      "d": 440,
      "h": 760
    },
    "params": {
      "boardT": 22,
      "legT": 42,
      "apronH": 110,
      "drawers": 2,
      "lowerStretcher": false
    },
    "summary": "Elegantiškas miegamojo grožio staliukas su dviem skyreliniais stalčiais kosmetikai."
  },
  {
    "id": 194,
    "code": "MB-194",
    "title": "Patalynės ir pledų skrynia lovos kojūgalyje",
    "enTags": "end of bed blanket hope chest",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "storage_bench",
    "difficulty": "Vidutinis",
    "hours": 12,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1250,
      "d": 420,
      "h": 470
    },
    "params": {
      "boardT": 20,
      "hasBack": false
    },
    "summary": "Klasikinė kojūgalio skrynia su lėtai nusileidžiančiu dangčio laikikliu."
  },
  {
    "id": 195,
    "code": "MB-195",
    "title": "Džentelmeno drabužių stovas (Valet Stand)",
    "enTags": "wooden suit valet clothes stand",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "pedestal_table",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 460,
      "d": 340,
      "h": 1180
    },
    "params": {
      "boardT": 22,
      "postT": 45,
      "baseSpan": 360
    },
    "summary": "Stovas rytdienos švarkui, kelnėms ir laikrodžio bei sąsagų dėkliukui."
  },
  {
    "id": 196,
    "code": "MB-196",
    "title": "Atvira drabužių kabykla su batų lentyna",
    "enTags": "open wooden garment clothes rack",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "lumber_cart",
    "difficulty": "Pradedantysis",
    "hours": 7,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1050,
      "d": 460,
      "h": 1620
    },
    "params": {
      "boardT": 24
    },
    "summary": "Skandinaviškas A formos drabužių stovas kapsulinei spintai su Ø30 mm skersiniu pakaboms."
  },
  {
    "id": 197,
    "code": "MB-197",
    "title": "Miegamojo kojūgalio suoliukas",
    "enTags": "end of bed slatted bedroom bench",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "bench_shoe_rack",
    "difficulty": "Vidutinis",
    "hours": 8,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 1300,
      "d": 380,
      "h": 450
    },
    "params": {
      "boardT": 24,
      "legT": 44,
      "shelfSlats": 4,
      "shelves": 1
    },
    "summary": "Lengvo silueto kojūgalio suoliukas drabužiams pasidėti ir apatine lentyna šlepetėms."
  },
  {
    "id": 198,
    "code": "MB-198",
    "title": "Prieškambario paltų kabykla-medis (Coat Tree)",
    "enTags": "freestanding wooden coat rack tree",
    "category": "bedroom",
    "categoryName": "Miegamasis ir prieškambaris",
    "archetype": "pedestal_table",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 480,
      "d": 480,
      "h": 1780
    },
    "params": {
      "boardT": 28,
      "postT": 60,
      "baseSpan": 480
    },
    "summary": "Stabilus kryžminio pagrindo stovas su viršutiniais kaiščiais paltams ir kepurėms."
  },
  {
    "id": 199,
    "code": "MB-199",
    "title": "Apšiltinama dvišlaitė šuns būda vidutiniam šuniui",
    "enTags": "insulated gable roof dog house",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 14,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1050,
      "d": 820,
      "h": 920
    },
    "params": {
      "boardT": 22,
      "postT": 50,
      "monoPitch": false,
      "slatted": false,
      "doorOpen": true
    },
    "summary": "Pakelta nuo žemės drėgmės, su dvišlaičiu nuimamu stogu lengvam vidaus išvalymui."
  },
  {
    "id": 200,
    "code": "MB-200",
    "title": "Moderni vienšlaitė terasos šuns būda (XL)",
    "enTags": "modern mono pitch large dog house",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 16,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 1280,
      "d": 920,
      "h": 880
    },
    "params": {
      "boardT": 24,
      "postT": 60,
      "monoPitch": true,
      "slatted": false,
      "doorOpen": true
    },
    "summary": "Šiuolaikiškos architektūros erdvi būda didelės veislės šuniui su stogelio užlaida virš įėjimo."
  },
  {
    "id": 201,
    "code": "MB-201",
    "title": "Pakeltas dviejų dubenėlių stovas dideliam šuniui",
    "enTags": "elevated double dog bowl feeder stand",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "pet_bowl_stand",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 540,
      "d": 270,
      "h": 280
    },
    "params": {
      "boardT": 20,
      "bowls": 2,
      "bowlDia": 200
    },
    "summary": "280 mm aukštis mažina kaklo apkrovą ėdant; dvi Ø200 mm išpjovos nerūdijančio plieno dubenims."
  },
  {
    "id": 202,
    "code": "MB-202",
    "title": "Žemas dubenėlių stovas katei ar mažam šuniukui",
    "enTags": "small pet cat double bowl stand",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "pet_bowl_stand",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 380,
      "d": 190,
      "h": 115
    },
    "params": {
      "boardT": 18,
      "bowls": 2,
      "bowlDia": 135
    },
    "summary": "Kompaktiškas drėgmei atsparus stovelis dviem mažiems dubenėliams, kad jie neslidinėtų virtuvėje."
  },
  {
    "id": 203,
    "code": "MB-203",
    "title": "Trijų lygių modernus medinis kačių bokštas",
    "enTags": "modern wooden 3 level cat tree tower",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "cat_tower",
    "difficulty": "Vidutinis",
    "hours": 11,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 620,
      "d": 560,
      "h": 1320
    },
    "params": {
      "boardT": 18,
      "levels": 3
    },
    "summary": "Stabilus sunkus pagrindas, stulpai sizalio virvei apvynioti, trys apžvalgos aikštelės ir namelio kubas."
  },
  {
    "id": 204,
    "code": "MB-204",
    "title": "Kačių kraiko dėžutės paslėpimo spintelė-staliukas",
    "enTags": "hidden cat litter box enclosure cabinet",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "cabinet_doors",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 760,
      "d": 520,
      "h": 560
    },
    "params": {
      "boardT": 18,
      "doors": 2,
      "legH": 80,
      "openCenter": false
    },
    "summary": "Šoninė kačių įėjimo anga ir priekinės durelės valymui — atrodo kaip tvarkingas koridoriaus baldas."
  },
  {
    "id": 205,
    "code": "MB-205",
    "title": "Sieninių kačių laipiojimo lentynėlių rinkinys",
    "enTags": "cat wall climbing steps shelf",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "floating_shelf",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "EN 71-3 sertifikuotas saugus vaškas žaislams",
    "dims": {
      "w": 420,
      "d": 240,
      "h": 120
    },
    "params": {
      "boardT": 18,
      "hasLip": false,
      "hooks": 0
    },
    "summary": "Tvirtos sieninės pakopos aktyvioms katėms keliauti aukščiau grindų lygio."
  },
  {
    "id": 206,
    "code": "MB-206",
    "title": "Augintinio 3 pakopų laipteliai prie sofos ar lovos",
    "enTags": "wooden 3 step dog pet sofa stairs",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "step_stool",
    "difficulty": "Pradedantysis",
    "hours": 4.5,
    "wood": "birch_ply",
    "woodLabel": "Beržo fanera BB/BB",
    "isSheet": true,
    "joineryKey": "dado",
    "joinery": "Išdroža (Dado) + medsraigčiai",
    "finish": "Matinis vandens pagrindo poliuretano lakas",
    "dims": {
      "w": 400,
      "d": 520,
      "h": 420
    },
    "params": {
      "boardT": 18,
      "steps": 3
    },
    "summary": "Tausoja vyresnių ar trumpakojų šuniukų sąnarius lipant ant aukštos lovos."
  },
  {
    "id": 207,
    "code": "MB-207",
    "title": "Šuns guolio paaukštinta medinė lova su borteliais",
    "enTags": "raised wooden dog bed frame",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "serving_tray",
    "difficulty": "Pradedantysis",
    "hours": 4.0,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 880,
      "d": 640,
      "h": 180
    },
    "params": {
      "boardT": 20,
      "isTote": false
    },
    "summary": "Tvirta čiužinuko lova augintiniui su žemesniu priekiniu įlipimu ir oro cirkuliacija iš apačios."
  },
  {
    "id": 208,
    "code": "MB-208",
    "title": "Lauko triušio ar jūrų kiaulytės dviaukštis namelis",
    "enTags": "wooden outdoor rabbit hutch shelter",
    "category": "pets",
    "categoryName": "Augintiniams",
    "archetype": "gable_shed",
    "difficulty": "Vidutinis",
    "hours": 10,
    "wood": "thermo_pine",
    "woodLabel": "Impregnuota / termo pušis",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Lauko terasų aliejus su UV apsauga",
    "dims": {
      "w": 960,
      "d": 580,
      "h": 780
    },
    "params": {
      "boardT": 18,
      "postT": 45,
      "monoPitch": true,
      "slatted": true
    },
    "summary": "Pakeltas nuo žolės drėgmės saugus namelis su nuožulniu stogeliu ir vėdinamu fasadu."
  },
  {
    "id": 209,
    "code": "MB-209",
    "title": "Mid-Century kryžminis vazono stovas",
    "enTags": "mid century cross lap indoor plant stand",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "plant_stand",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 320,
      "d": 320,
      "h": 420
    },
    "params": {
      "legT": 28,
      "potDia": 250
    },
    "summary": "Keturios kojelės ir pusės medžio kryžma; apvertus stovą aukštyn kojomis gaunamas antras vazono aukštis."
  },
  {
    "id": 210,
    "code": "MB-210",
    "title": "Aukštas kambarinio augalo postamentas (680 mm)",
    "enTags": "tall indoor wooden plant stand",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "plant_stand",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 340,
      "d": 340,
      "h": 680
    },
    "params": {
      "legT": 30,
      "potDia": 270
    },
    "summary": "Pakelia svyrančius ar stambius augalus į šviesos zoną prie lango."
  },
  {
    "id": 211,
    "code": "MB-211",
    "title": "Trikojis skandinaviškas toršeras (Floor Lamp)",
    "enTags": "scandinavian wooden tripod floor lamp",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "tripod_lamp",
    "difficulty": "Vidutinis",
    "hours": 7,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 540,
      "d": 540,
      "h": 1480
    },
    "params": {
      "legT": 32
    },
    "summary": "Trijų pasvirusių kojų architektūrinis stovas su paslėptu laidu ir centrine lentyna."
  },
  {
    "id": 212,
    "code": "MB-212",
    "title": "Stalinė medinio rėmo vakaro lempa (Lantern Lamp)",
    "enTags": "wooden lantern bedside table lamp",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "tripod_lamp",
    "difficulty": "Pradedantysis",
    "hours": 4,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 220,
      "d": 220,
      "h": 380
    },
    "params": {
      "legT": 22
    },
    "summary": "Šiltą jaukią šviesą sklaidantis minimalistinis naktinės lempos korpusas."
  },
  {
    "id": 213,
    "code": "MB-213",
    "title": "Akustinė ąžuolinių tašelių sienos panelė (2400×600)",
    "enTags": "oak acoustic wood slat wall panel",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "acoustic_panel",
    "difficulty": "Pradedantysis",
    "hours": 5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "bolt",
    "joinery": "Konstrukciniai medsraigčiai Ø5–8 mm",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 600,
      "d": 38,
      "h": 2400
    },
    "params": {
      "slats": 15,
      "slatW": 27
    },
    "summary": "Slopina kambario aidą ir tampa išraiškingu svetainės ar miegamojo akcentu."
  },
  {
    "id": 214,
    "code": "MB-214",
    "title": "Šešiakampė korio sieninė lentynėlė (Hexagon)",
    "enTags": "hexagon honeycomb wooden wall shelf",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "hex_shelf",
    "difficulty": "Pradedantysis",
    "hours": 3,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 420,
      "d": 140,
      "h": 364
    },
    "params": {
      "boardT": 18,
      "hasMid": true
    },
    "summary": "Tikslūs 30° įstriži pjūviai su vidine horizontalia lentynėle augalams ir suvenyrams."
  },
  {
    "id": 215,
    "code": "MB-215",
    "title": "Triguba korio šešiakampių kompozicija",
    "enTags": "triple honeycomb hexagon wall unit",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "hex_shelf",
    "difficulty": "Vidutinis",
    "hours": 6,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 740,
      "d": 140,
      "h": 620
    },
    "params": {
      "boardT": 16,
      "hasMid": true,
      "triple": true
    },
    "summary": "Trijų sujungtų šešiakampių sienos kompozicija moderniam interjerui."
  },
  {
    "id": 216,
    "code": "MB-216",
    "title": "Papuošalų ir laikrodžių dėžutė su įdėklu",
    "enTags": "dovetail walnut jewelry keepsake box",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "serving_tray",
    "difficulty": "Meistras",
    "hours": 10,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "dovetail",
    "joinery": "Kregžduodegė (Dovetail jungtis)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 290,
      "d": 200,
      "h": 115
    },
    "params": {
      "boardT": 12,
      "isTote": false,
      "hasLid": true
    },
    "summary": "Juvelyriškai tiksli kietmedžio dėžutė su kregžduodegės kampais ir išimamu viršutiniu padėklu."
  },
  {
    "id": 217,
    "code": "MB-217",
    "title": "Pastatomas akustinės ir elektrinės gitaros stovas",
    "enTags": "wooden a frame acoustic guitar stand",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "sawhorse",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "halflap",
    "joinery": "Pusės medžio suleidimas (Half-Lap)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 360,
      "d": 380,
      "h": 420
    },
    "params": {
      "beamH": 45,
      "boardT": 22
    },
    "summary": "Kompaktiškas A formos instrumentų stovas su kamštine / veltinio apsauga briaunose."
  },
  {
    "id": 218,
    "code": "MB-218",
    "title": "Ausinių ir išmaniojo telefono stalo stovelis",
    "enTags": "wooden desk headphone and phone stand",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "pedestal_table",
    "difficulty": "Pradedantysis",
    "hours": 2,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "mt",
    "joinery": "Dygis ir išdroža (Mortise & Tenon)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 150,
      "d": 150,
      "h": 275
    },
    "params": {
      "boardT": 22,
      "postT": 28,
      "baseSpan": 150
    },
    "summary": "Tvarkinga vieta studijinėms ar darbo ausinėms ant rašomojo stalo."
  },
  {
    "id": 219,
    "code": "MB-219",
    "title": "Žurnalų ir knygų nešiojamas dėklas prie fotelio",
    "enTags": "wooden floor magazine rack holder",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "lumber_cart",
    "difficulty": "Pradedantysis",
    "hours": 3.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "dowel",
    "joinery": "Kaiščiai Ø8 mm + PVA D3 klijai",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 400,
      "d": 240,
      "h": 360
    },
    "params": {
      "boardT": 16
    },
    "summary": "Pasvirusių šonų krepšys spaudai, katalogams ir vinilinėms plokštelėms."
  },
  {
    "id": 220,
    "code": "MB-220",
    "title": "Stalinis švytuoklinio laikrodžio korpusas",
    "enTags": "mantel wooden desk clock case",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "bird_house",
    "difficulty": "Vidutinis",
    "hours": 5,
    "wood": "walnut",
    "woodLabel": "Amerikietiškas riešutmedis",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 200,
      "d": 110,
      "h": 280
    },
    "params": {
      "boardT": 16,
      "holeDia": 110,
      "isClock": true
    },
    "summary": "Klasikinis židinio ar lentynos laikrodžio korpusas su Ø110 mm anga kvarciniam ciferblatui."
  },
  {
    "id": 221,
    "code": "MB-221",
    "title": "A3 ąžuolinis paveikslo rėmas su sustiprintais kampais",
    "enTags": "splined miter oak picture frame a3",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "hex_shelf",
    "difficulty": "Pradedantysis",
    "hours": 2.5,
    "wood": "oak",
    "woodLabel": "Ąžuolo masyvas",
    "isSheet": false,
    "joineryKey": "miter",
    "joinery": "45° įstrižas pjūvis su kaiščiais",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 350,
      "d": 28,
      "h": 470
    },
    "params": {
      "boardT": 24,
      "isFrame": true
    },
    "summary": "45° suleistas rėmas su kontrastingais riešutmedžio kampiniais įdėklais (splines)."
  },
  {
    "id": 222,
    "code": "MB-222",
    "title": "Trijų žvakių skandinaviškas stalo šviestuvas-žvakidė",
    "enTags": "minimalist wooden 3 candle centerpiece",
    "category": "decor",
    "categoryName": "Dekoras ir apšvietimas",
    "archetype": "cutting_board",
    "difficulty": "Pradedantysis",
    "hours": 1.5,
    "wood": "ash",
    "woodLabel": "Uosio masyvas",
    "isSheet": false,
    "joineryKey": "glue",
    "joinery": "Išilginis klijavimas (Titebond III)",
    "finish": "Kietasis vaško aliejus (2 sluoksniai)",
    "dims": {
      "w": 360,
      "d": 75,
      "h": 55
    },
    "params": {
      "strips": 2,
      "groove": false,
      "candles": 3
    },
    "summary": "Masyvus šviesaus uosio blokelis su trimis Ø40 mm lizdais arbatinėms ar stulpinėms žvakėms."
  }
];
