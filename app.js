// Main Controller for Meistro Brėžiniai 222 (Catalog, Mobile 2D Blueprints, 3D Studio, Cut Optimizer)
(function () {
  "use strict";

  const state = {
    category: "all",
    search: "",
    difficulty: "all",
    wood: "all",
    sort: "id",
    favOnly: false,
    favorites: new Set(JSON.parse(localStorage.getItem("ww222_favs") || "[]")),
    filteredProjects: [],
    activeProject: null,
    customDims: null,
    activeAssembly: null,
    activeTab: "bp",
    bpView: "front",
    bpShowHidden: true,
    bpShowCallouts: true,
    bpShowHardware: true,
    bpPaper: true,
    darkTheme: localStorage.getItem("ww222_theme") === "dark",
    bpZoom: 1,
    bpPanX: 0,
    bpPanY: 0,
    selectedCode: null,
    activeStage: "all",
  };

  const assemblyCache = new Map();
  let viewer3D = null;

  function getCachedAssembly(proj) {
    if (!assemblyCache.has(proj.id)) {
      assemblyCache.set(proj.id, window.GeometryEngine.buildProjectAssembly(proj, null));
    }
    return assemblyCache.get(proj.id);
  }

  function saveFavs() {
    localStorage.setItem("ww222_favs", JSON.stringify(Array.from(state.favorites)));
    document.getElementById("fav-count-badge").textContent = String(state.favorites.size);
    document.getElementById("btn-fav-filter").dataset.active = String(state.favOnly);
  }

  function renderCategoryStrip() {
    const strip = document.getElementById("category-strip");
    const counts = { all: window.CATALOG_PROJECTS.length };
    for (const p of window.CATALOG_PROJECTS) counts[p.category] = (counts[p.category] || 0) + 1;

    const allChip = `<button type="button" class="cat-chip" data-cat="all" data-active="${state.category === "all"}">
      <span>Visi projektai</span><span class="cat-count mono">${counts.all}</span>
    </button>`;

    const catChips = window.CATALOG_CATEGORIES.map((c) => `
      <button type="button" class="cat-chip" data-cat="${c.id}" data-active="${state.category === c.id}">
        <span>${c.short}</span><span class="cat-count mono">${counts[c.id] || 0}</span>
      </button>
    `).join("");

    strip.innerHTML = allChip + catChips;
  }

  function filterAndRenderCatalog() {
    const q = state.search.trim().toLowerCase();
    let list = window.CATALOG_PROJECTS.filter((p) => {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (state.difficulty !== "all" && p.difficulty !== state.difficulty) return false;
      if (state.wood !== "all" && p.wood !== state.wood) return false;
      if (state.favOnly && !state.favorites.has(p.id)) return false;
      if (q) {
        const hay = `${p.code} ${p.title} ${p.enTags} ${p.categoryName} ${p.woodLabel} ${p.joinery}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === "hours_asc") list.sort((a, b) => a.hours - b.hours);
    else if (state.sort === "hours_desc") list.sort((a, b) => b.hours - a.hours);
    else if (state.sort === "size_asc") list.sort((a, b) => a.dims.w * a.dims.d * a.dims.h - b.dims.w * b.dims.d * b.dims.h);
    else if (state.sort === "size_desc") list.sort((a, b) => b.dims.w * b.dims.d * b.dims.h - a.dims.w * a.dims.d * a.dims.h);
    else list.sort((a, b) => a.id - b.id);

    state.filteredProjects = list;
    document.getElementById("results-summary").textContent = `Rodoma ${list.length} iš ${window.CATALOG_PROJECTS.length} projektų`;

    const grid = document.getElementById("catalog-grid");
    if (list.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;padding:42px 18px;text-align:center;color:var(--ink-muted);border:1px dashed var(--border);border-radius:12px;">
        Pagal pasirinktus filtrus projektų nerasta. Pabandykite pakeisti paiešką arba išvalyti filtrus.
      </div>`;
      return;
    }

    grid.innerHTML = list.map((p) => {
      const asm = getCachedAssembly(p);
      const isFav = state.favorites.has(p.id);
      const svgThumb = window.Blueprint2D.renderCardThumbnailSVG(asm);
      return `<article class="project-card" data-id="${p.id}">
        <div class="card-preview">
          ${svgThumb}
          <span class="card-code-badge mono">${p.code}</span>
          <button type="button" class="card-fav-btn" data-fav-id="${p.id}" data-fav="${isFav}" aria-label="Įsiminti ${p.title}">${isFav ? "★" : "☆"}</button>
        </div>
        <div class="card-body">
          <div class="card-cat-row">
            <span>${p.categoryName}</span>
            <span class="diff-tag diff-${p.difficulty}">${p.difficulty}</span>
          </div>
          <h3 class="card-title">${p.title}</h3>
          <div class="card-meta-strip">
            <span>${p.woodLabel}</span>
            <span class="mono">⏱ ${p.hours} val. • ${asm.stats.totalParts} det.</span>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  // ==================== PROJECT STUDIO MODAL ====================
  function openProjectStudio(projectId) {
    const proj = window.CATALOG_PROJECTS.find((p) => p.id === Number(projectId));
    if (!proj) return;
    openProjectObject(proj);
  }

  function openProjectObject(proj) {
    if (!proj) return;
    state.activeProject = proj;
    state.customDims = null;
    state.selectedCode = null;
    state.activeStage = "all";
    state.bpZoom = 1;
    state.bpPanX = 0;
    state.bpPanY = 0;

    document.getElementById("input-dim-w").value = proj.dims.w;
    document.getElementById("input-dim-d").value = proj.dims.d;
    document.getElementById("input-dim-h").value = proj.dims.h;
    document.getElementById("slider-explode").value = "0";
    document.getElementById("label-explode").textContent = "0%";

    document.getElementById("studio-backdrop").classList.add("open");
    document.body.classList.add("modal-open");

    rebuildActiveAssembly(false);
  }

  function closeProjectStudio() {
    document.getElementById("studio-backdrop").classList.remove("open");
    document.body.classList.remove("modal-open");
  }

  function getStagedAssembly(asm) {
    if (!asm || state.activeStage === "all" || !asm.project || !Array.isArray(asm.project.stageDefs)) {
      return asm;
    }
    const st = state.activeStage;
    const matchPart = (pt) => {
      if (st === "1") return pt.stage === 1;
      if (st === "2") return pt.stage === 2;
      if (st === "3") return pt.stage === 1 || pt.stage === 2;
      if (st === "4") return pt.stage === 4 || (pt.stage === 2 && pt.role === "panel");
      return true;
    };
    const matchHw = (hw) => {
      if (st === "1") return hw.stage === 1;
      if (st === "2") return hw.stage === 2;
      if (st === "3") return hw.stage === 1 || hw.stage === 2;
      if (st === "4") return hw.stage === 4 || hw.kind === "handle" || hw.kind === "handle_post" || (hw.stage === 2 && hw.kind === "dowel");
      return true;
    };
    return Object.assign({}, asm, {
      parts: asm.parts.filter(matchPart),
      joints: asm.joints.filter(matchPart),
      hardwareVisuals: (asm.hardwareVisuals || []).filter(matchHw),
    });
  }

  function renderStagePills(proj) {
    const defs = proj && Array.isArray(proj.stageDefs) ? proj.stageDefs : null;
    ["bp-stage-pills", "3d-stage-pills"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (!defs) {
        el.hidden = true;
        el.innerHTML = "";
        return;
      }
      el.hidden = false;
      el.innerHTML = defs.map((d) => `
        <button type="button" class="pill-btn" data-stage="${d.id}" data-active="${state.activeStage === d.id}">${d.label}</button>
      `).join("");
    });
  }

  function syncBpEditorInputs(proj, asm) {
    const wEl = document.getElementById("bp-edit-w");
    if (!wEl) return;
    wEl.value = asm.dims.w;
    document.getElementById("bp-edit-d").value = asm.dims.d;
    document.getElementById("bp-edit-h").value = asm.dims.h;
    const matEl = document.getElementById("bp-edit-material");
    if (matEl.querySelector(`option[value="${proj.wood}"]`)) matEl.value = proj.wood;
    const thk = (proj.params && (proj.params.boardT || proj.params.topT)) || 18;
    const thkEl = document.getElementById("bp-edit-thickness");
    const closestThk = [16, 18, 20, 24, 28, 40].reduce((a, b) => (Math.abs(b - thk) < Math.abs(a - thk) ? b : a), 18);
    thkEl.value = String(closestThk);
    const hwEl = document.getElementById("bp-edit-hwfinish");
    hwEl.value = (proj.params && proj.params.hwFinish) || "black_iron";
    const jEl = document.getElementById("bp-edit-joinery");
    if (jEl.querySelector(`option[value="${proj.joineryKey}"]`)) jEl.value = proj.joineryKey;
  }

  function rebuildActiveAssembly(keep3DCam) {
    const proj = state.activeProject;
    if (!proj) return;

    state.activeAssembly = state.customDims
      ? window.GeometryEngine.buildProjectAssembly(proj, state.customDims)
      : getCachedAssembly(proj);

    const asm = state.activeAssembly;
    document.getElementById("studio-code").textContent = proj.code;
    document.getElementById("studio-cat").textContent = proj.categoryName;
    document.getElementById("studio-dims-pill").textContent = `${asm.dims.w}×${asm.dims.d}×${asm.dims.h} mm`;
    document.getElementById("studio-project-title").textContent = proj.title;

    const isFav = state.favorites.has(proj.id);
    const favBtn = document.getElementById("btn-studio-fav");
    favBtn.textContent = isFav ? "★" : "☆";
    favBtn.style.color = isFav ? "#fbbf24" : "";

    renderStagePills(proj);
    syncBpEditorInputs(proj, asm);
    renderBlueprintPane();
    renderCutAndNestPane();
    renderShopPane();
    renderGuidePane();

    if (viewer3D) {
      viewer3D.selectedCode = state.selectedCode;
      viewer3D.setAssembly(getStagedAssembly(asm), keep3DCam);
      if (state.activeTab === "3d") viewer3D.resize();
    }
  }

  function selectPartCode(code, partInstance) {
    state.selectedCode = state.selectedCode === code && !partInstance ? null : code;
    renderBlueprintPane();
    renderCutAndNestPane();

    if (viewer3D) {
      viewer3D.selectedCode = state.selectedCode;
      if (!state.selectedCode) viewer3D.selectedUid = null;
      viewer3D.requestRender();
    }

    const hud = document.getElementById("hud-3d-info");
    if (state.selectedCode && state.activeAssembly) {
      const item = state.activeAssembly.cutList.find((c) => c.code === state.selectedCode);
      if (item) {
        hud.innerHTML = `<strong>Poz. ${item.code} — ${item.name}</strong> • <span class="mono">${item.len}×${item.wid}×${item.thk} mm</span> (${item.qty} vnt.)`;
      }
    } else {
      hud.textContent = "1 pirštas — sukimas 360° • 2 pirštai — priartinimas • Bakstelėkite detalę matmenims";
    }
  }

  function renderBlueprintPane() {
    const asm = state.activeAssembly;
    if (!asm) return;
    const stagedAsm = getStagedAssembly(asm);
    const isMobile = window.innerWidth <= 768;
    const panLayer = document.getElementById("bp-pan-layer");
    const viewport = document.getElementById("bp-viewport");
    viewport.style.background = state.bpPaper ? "#fbfaf6" : "#0b1622";

    const opts = {
      selectedCode: state.selectedCode,
      showHidden: state.bpShowHidden,
      showCallouts: state.bpShowCallouts,
      showHardware: state.bpShowHardware,
      isMobile,
      paperTheme: state.bpPaper,
    };

    if (state.bpView === "quad") {
      panLayer.style.transform = "none";
      panLayer.innerHTML = window.Blueprint2D.renderQuadSheetSVG(stagedAsm, opts);
    } else {
      panLayer.innerHTML = window.Blueprint2D.renderSingleProjectionSVG(stagedAsm, state.bpView, opts);
      applyBpTransform();
    }

    const p = asm.project;
    document.getElementById("bp-spec-summary").innerHTML = `
      <div style="display:grid;gap:4px;">
        <div><strong>Jungtis:</strong> ${p.joinery}</div>
        <div><strong>Mediena:</strong> ${p.woodLabel}</div>
        <div><strong>Detalių:</strong> <span class="mono">${asm.stats.totalParts} vnt. (${asm.stats.uniqueCodes} poz.)</span></div>
        <div><strong>Svoris / Kaina:</strong> <span class="mono">~${asm.stats.weightKg} kg • ~${asm.stats.estCostEur} €</span></div>
      </div>
    `;

    const selItem = state.selectedCode ? asm.cutList.find((c) => c.code === state.selectedCode) : null;
    const listHeading = document.querySelector("#bp-parts-list")?.previousElementSibling;
    if (listHeading) {
      listHeading.innerHTML = selItem
        ? `<span style="color:var(--bp-amber);">Poz. ${selItem.code}: ${selItem.name} (${selItem.len}×${selItem.wid}×${selItem.thk} mm • ${selItem.qty} vnt.)</span>`
        : "Detalės — bakstelėkite brėžinyje arba juostoje";
    }

    document.getElementById("bp-parts-list").innerHTML = asm.cutList.map((c) => `
      <button type="button" class="part-mini-row" data-part-code="${c.code}" data-selected="${state.selectedCode === c.code}">
        <span style="display:flex;align-items:center;gap:6px;min-width:0;">
          <span class="part-code-pill mono">${c.code}</span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px;">${c.name}</span>
        </span>
        <span class="mono" style="color:var(--ink-muted);font-size:0.73rem;flex-shrink:0;">${c.qty}× ${c.len}×${c.wid}</span>
      </button>
    `).join("");
  }

  function applyBpTransform() {
    if (state.bpView === "quad") return;
    const panLayer = document.getElementById("bp-pan-layer");
    panLayer.style.transform = `translate(${state.bpPanX.toFixed(1)}px, ${state.bpPanY.toFixed(1)}px) scale(${state.bpZoom.toFixed(3)})`;
  }

  function renderCutAndNestPane() {
    const asm = state.activeAssembly;
    if (!asm) return;

    const projId = asm.project.id;
    const cutChecks = JSON.parse(localStorage.getItem("ww222_cuts") || "{}");
    const doneCodes = new Set(cutChecks[projId] || []);

    document.getElementById("cut-stats-strip").innerHTML = `
      <div class="stat-tile"><div class="lbl">Gabaritai (P×G×A)</div><div class="val mono">${asm.dims.w}×${asm.dims.d}×${asm.dims.h}</div></div>
      <div class="stat-tile"><div class="lbl">Detalių / Supjauta</div><div class="val mono">${asm.stats.totalParts} vnt. • ${doneCodes.size}/${asm.stats.uniqueCodes} ✓</div></div>
      <div class="stat-tile"><div class="lbl">Medienos plotas / tūris</div><div class="val mono">${asm.stats.totalAreaM2} m² • ${asm.stats.totalVolM3} m³</div></div>
      <div class="stat-tile"><div class="lbl">Preliminari savikaina</div><div class="val mono">~${asm.stats.estCostEur} €</div></div>
    `;

    document.getElementById("cut-table-body").innerHTML = asm.cutList.map((c) => {
      const isDone = doneCodes.has(c.code);
      const ops = [];
      if (c.bevelDeg > 0) ops.push(`<span class="op-tag op-bevel">∠${c.bevelDeg}°</span>`);
      if (c.holeDia > 0) ops.push(`<span class="op-tag op-hole">Ø${c.holeDia} mm</span>`);
      if (c.material === "acrylic") ops.push(`<span class="op-tag op-glass">Stiklas</span>`);
      else if (c.shape === "cylinder") ops.push(`<span class="op-tag op-cyl">Cilindras</span>`);
      const opsHtml = ops.length > 0 ? ops.join(" ") : `<span style="color:var(--ink-muted);">90° pjūvis</span>`;
      return `<tr class="${isDone ? "cut-row-done" : ""}" data-part-code="${c.code}" data-selected="${state.selectedCode === c.code}" style="cursor:pointer;">
        <td style="text-align:center;">
          <button type="button" class="cut-check-btn" data-toggle-cut="${c.code}" data-done="${isDone}" aria-label="Pažymėti ${c.code} kaip supjautą">${isDone ? "✓" : ""}</button>
        </td>
        <td><span class="part-code-pill mono">${c.code}</span></td>
        <td><strong>${c.name}</strong></td>
        <td class="mono">${c.qty} vnt.</td>
        <td class="mono">${c.len}×${c.wid}×${c.thk}</td>
        <td class="mono">${opsHtml}</td>
      </tr>`;
    }).join("");

    document.getElementById("nesting-container").innerHTML = window.Blueprint2D.renderNestingSVG(asm, state.selectedCode, doneCodes);
  }

  function renderShopPane() {
    const asm = state.activeAssembly;
    if (!asm || !asm.shoppingList) return;
    const sl = asm.shoppingList;
    const projId = asm.project.id;
    const shopChecks = JSON.parse(localStorage.getItem("ww222_shop") || "{}");
    const doneSet = new Set(shopChecks[projId] || []);

    const allItems = [...sl.lumber, ...sl.hardware, ...sl.consumables];
    const checkedCount = allItems.filter((it) => doneSet.has(it.key)).length;
    document.getElementById("shop-progress-text").textContent =
      `Nupirkta ${checkedCount} iš ${allItems.length} pozicijų • Ruošiniai sinchronizuoti su 2D išklotine ir 3D furnitūra`;

    document.getElementById("shop-stats-strip").innerHTML = `
      <div class="stat-tile"><div class="lbl">Mediena / plokštės</div><div class="val mono">~${sl.totals.lumberEur} €</div></div>
      <div class="stat-tile"><div class="lbl">Furnitūra ir tvirtinimas</div><div class="val mono">~${sl.totals.hardwareEur} €</div></div>
      <div class="stat-tile"><div class="lbl">Klijai ir apdaila</div><div class="val mono">~${sl.totals.consumablesEur} €</div></div>
      <div class="stat-tile"><div class="lbl">Viso orientacinė suma</div><div class="val mono" style="color:var(--accent);">~${sl.totals.grandEur} €</div></div>
    `;

    const renderRows = (list) => list.map((it) => {
      const isDone = doneSet.has(it.key);
      const badge = it.in3D ? `<span class="shop-badge-3d">2D/3D</span>` : "";
      return `<tr class="${isDone ? "shop-row-done" : ""}">
        <td style="text-align:center;">
          <button type="button" class="cut-check-btn" data-toggle-shop="${it.key}" data-done="${isDone}" aria-label="Pažymėti ${it.name} kaip nupirktą">${isDone ? "✓" : ""}</button>
        </td>
        <td>
          <strong>${it.name}</strong>${badge}
          ${it.spec ? `<span class="shop-item-spec">${it.spec}</span>` : ""}
        </td>
        <td class="mono">${it.qtyLabel}</td>
        <td class="mono" style="text-align:right;">~${it.estEur} €</td>
      </tr>`;
    }).join("");

    document.getElementById("shop-lumber-body").innerHTML = renderRows(sl.lumber);
    document.getElementById("shop-hardware-body").innerHTML = renderRows(sl.hardware);
    document.getElementById("shop-consumables-body").innerHTML = renderRows(sl.consumables);
  }

  function buildShoppingListText(asm) {
    const sl = asm.shoppingList;
    const p = asm.project;
    const lines = [
      `PIRKINIŲ SĄRAŠAS — ${p.code}: ${p.title} (${asm.dims.w}×${asm.dims.d}×${asm.dims.h} mm)`,
      `Mediena: ${p.woodLabel} • Preliminari suma: ~${sl.totals.grandEur} €`,
      "",
      "🪵 MEDIENA, PLOKŠTĖS IR STIKLAS:",
      ...sl.lumber.map((it) => `  [ ] ${it.name} (${it.spec}) — ${it.qtyLabel} (~${it.estEur} €)`),
      "",
      "🔩 FURNITŪRA IR TVIRTINIMAS:",
      ...sl.hardware.map((it) => `  [ ] ${it.name}${it.spec ? ` (${it.spec})` : ""} — ${it.qtyLabel} (~${it.estEur} €)`),
      "",
      "🧴 KLIJAI, ŠLIFAVIMAS IR APDAILA:",
      ...sl.consumables.map((it) => `  [ ] ${it.name} — ${it.qtyLabel} (~${it.estEur} €)`),
    ];
    return lines.join("\n");
  }

  function renderGuidePane() {
    const asm = state.activeAssembly;
    if (!asm) return;
    document.getElementById("guide-summary-text").textContent = asm.project.summary;
    document.getElementById("guide-steps-grid").innerHTML = asm.steps.map((s) => `
      <div class="step-card">
        <h4>${s.title}</h4>
        <p>${s.detail}</p>
      </div>
    `).join("");

    document.getElementById("hardware-table-body").innerHTML = asm.hardware.map((h) => `
      <tr>
        <td>${h.item}</td>
        <td class="mono">${h.qty}</td>
      </tr>
    `).join("");
  }

  function switchStudioTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll(".studio-tab").forEach((btn) => {
      btn.dataset.active = String(btn.dataset.tab === tab);
    });
    document.querySelectorAll(".tab-pane").forEach((pane) => {
      pane.classList.toggle("active", pane.id === `pane-${tab}`);
    });
    if (tab === "3d" && viewer3D) {
      requestAnimationFrame(() => viewer3D.resize());
    }
  }

  // ==================== 2D BLUEPRINT TOUCH PAN & PINCH-ZOOM ====================
  function bindBlueprintTouchGestures() {
    const vp = document.getElementById("bp-viewport");
    const ptrs = new Map();
    let pinchDist = 0;
    let startTap = null;

    vp.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".bp-floating-controls") || state.bpView === "quad") return;
      vp.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        startTap = { x: e.clientX, y: e.clientY, target: e.target, t: performance.now() };
      } else if (ptrs.size === 2) {
        startTap = null;
        const arr = Array.from(ptrs.values());
        pinchDist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
      }
    });

    vp.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId) || state.bpView === "quad") return;
      const prev = ptrs.get(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        state.bpPanX += e.clientX - prev.x;
        state.bpPanY += e.clientY - prev.y;
        applyBpTransform();
      } else if (ptrs.size === 2) {
        const arr = Array.from(ptrs.values());
        const d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        if (pinchDist > 10) {
          state.bpZoom = Math.max(0.6, Math.min(4.5, state.bpZoom * (d / pinchDist)));
          applyBpTransform();
        }
        pinchDist = d;
      }
    });

    const endPtr = (e) => {
      if (ptrs.size === 1 && startTap) {
        const moved = Math.hypot(e.clientX - startTap.x, e.clientY - startTap.y);
        if (moved < 8 && performance.now() - startTap.t < 280) {
          const hitEl = document.elementFromPoint(e.clientX, e.clientY);
          const partNode = hitEl && hitEl.closest("[data-code]");
          if (partNode) selectPartCode(partNode.dataset.code);
        }
      }
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinchDist = 0;
    };
    vp.addEventListener("pointerup", endPtr);
    vp.addEventListener("pointercancel", endPtr);

    vp.addEventListener("wheel", (e) => {
      if (state.bpView === "quad") return;
      e.preventDefault();
      state.bpZoom = Math.max(0.6, Math.min(4.5, state.bpZoom * (e.deltaY < 0 ? 1.12 : 0.9)));
      applyBpTransform();
    }, { passive: false });
  }

  function applyTheme(dark, syncBlueprint) {
    state.darkTheme = !!dark;
    document.documentElement.dataset.theme = state.darkTheme ? "dark" : "light";
    localStorage.setItem("ww222_theme", state.darkTheme ? "dark" : "light");
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) btn.textContent = state.darkTheme ? "🌙" : "☀";
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", state.darkTheme ? "#0f161d" : "#f6f3ec");
    if (syncBlueprint) {
      state.bpPaper = !state.darkTheme;
      const bpBtn = document.getElementById("btn-bp-paper");
      if (bpBtn) bpBtn.dataset.active = String(state.bpPaper);
    }
  }

  function init() {
    applyTheme(state.darkTheme, false);
    const bpPaperBtn = document.getElementById("btn-bp-paper");
    if (bpPaperBtn) bpPaperBtn.dataset.active = String(state.bpPaper);

    saveFavs();
    renderCategoryStrip();
    filterAndRenderCatalog();

    viewer3D = new window.WoodworkingViewer3D(document.getElementById("canvas-3d"), {
      onSelectPart(pt) {
        selectPartCode(pt ? pt.code : null, pt);
      },
    });

    bindBlueprintTouchGestures();

    // Daylight / Dark Workshop Theme Toggle
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        applyTheme(!state.darkTheme, true);
        filterAndRenderCatalog();
        if (state.activeAssembly) {
          renderBlueprintPane();
          renderCutAndNestPane();
        }
        if (viewer3D) viewer3D.requestRender();
      });
    }

    // Category click
    document.getElementById("category-strip").addEventListener("click", (e) => {
      const chip = e.target.closest(".cat-chip");
      if (!chip) return;
      state.category = chip.dataset.cat;
      renderCategoryStrip();
      filterAndRenderCatalog();
    });

    // Search & Filters
    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("btn-clear-search");
    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      clearBtn.style.display = state.search ? "block" : "none";
      filterAndRenderCatalog();
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      state.search = "";
      clearBtn.style.display = "none";
      filterAndRenderCatalog();
    });

    document.getElementById("btn-toggle-filters").addEventListener("click", (e) => {
      const drw = document.getElementById("filters-drawer");
      const open = drw.classList.toggle("open");
      e.currentTarget.dataset.active = String(open);
    });
    document.getElementById("filter-difficulty").addEventListener("change", (e) => {
      state.difficulty = e.target.value;
      filterAndRenderCatalog();
    });
    document.getElementById("filter-wood").addEventListener("change", (e) => {
      state.wood = e.target.value;
      filterAndRenderCatalog();
    });
    document.getElementById("filter-sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      filterAndRenderCatalog();
    });
    document.getElementById("btn-fav-filter").addEventListener("click", () => {
      state.favOnly = !state.favOnly;
      saveFavs();
      filterAndRenderCatalog();
    });

    // Card grid click / Favorite toggle
    document.getElementById("catalog-grid").addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav-id]");
      if (favBtn) {
        e.stopPropagation();
        const id = Number(favBtn.dataset.favId);
        if (state.favorites.has(id)) state.favorites.delete(id);
        else state.favorites.add(id);
        saveFavs();
        filterAndRenderCatalog();
        return;
      }
      const card = e.target.closest(".project-card");
      if (card) openProjectStudio(card.dataset.id);
    });

    // Studio modal controls
    document.getElementById("btn-close-studio").addEventListener("click", closeProjectStudio);
    document.getElementById("studio-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "studio-backdrop") closeProjectStudio();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProjectStudio();
    });

    document.getElementById("btn-studio-fav").addEventListener("click", () => {
      if (!state.activeProject) return;
      const id = state.activeProject.id;
      if (state.favorites.has(id)) state.favorites.delete(id);
      else state.favorites.add(id);
      saveFavs();
      rebuildActiveAssembly(true);
      filterAndRenderCatalog();
    });

    const stepProject = (dir) => {
      if (!state.activeProject || state.filteredProjects.length === 0) return;
      const idx = state.filteredProjects.findIndex((p) => p.id === state.activeProject.id);
      const next = state.filteredProjects[(idx + dir + state.filteredProjects.length) % state.filteredProjects.length];
      openProjectStudio(next.id);
    };
    document.getElementById("btn-prev-project").addEventListener("click", () => stepProject(-1));
    document.getElementById("btn-next-project").addEventListener("click", () => stepProject(1));

    // Tabs
    document.querySelectorAll(".studio-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchStudioTab(btn.dataset.tab));
    });

    // 2D Blueprint Toolbar
    document.getElementById("bp-view-pills").addEventListener("click", (e) => {
      const pill = e.target.closest("[data-bpview]");
      if (!pill) return;
      state.bpView = pill.dataset.bpview;
      state.bpZoom = 1;
      state.bpPanX = 0;
      state.bpPanY = 0;
      document.querySelectorAll("#bp-view-pills .pill-btn").forEach((b) => {
        b.dataset.active = String(b === pill);
      });
      renderBlueprintPane();
    });

    document.getElementById("btn-bp-hw").addEventListener("click", (e) => {
      state.bpShowHardware = !state.bpShowHardware;
      e.currentTarget.dataset.active = String(state.bpShowHardware);
      renderBlueprintPane();
    });
    document.getElementById("btn-bp-hidden").addEventListener("click", (e) => {
      state.bpShowHidden = !state.bpShowHidden;
      e.currentTarget.dataset.active = String(state.bpShowHidden);
      renderBlueprintPane();
    });
    document.getElementById("btn-bp-callouts").addEventListener("click", (e) => {
      state.bpShowCallouts = !state.bpShowCallouts;
      e.currentTarget.dataset.active = String(state.bpShowCallouts);
      renderBlueprintPane();
    });
    document.getElementById("btn-bp-paper").addEventListener("click", (e) => {
      state.bpPaper = !state.bpPaper;
      e.currentTarget.dataset.active = String(state.bpPaper);
      renderBlueprintPane();
    });

    document.getElementById("btn-bp-zoom-in").addEventListener("click", () => {
      state.bpZoom = Math.min(4.5, state.bpZoom * 1.25);
      applyBpTransform();
    });
    document.getElementById("btn-bp-zoom-out").addEventListener("click", () => {
      state.bpZoom = Math.max(0.6, state.bpZoom / 1.25);
      applyBpTransform();
    });
    document.getElementById("btn-bp-zoom-reset").addEventListener("click", () => {
      state.bpZoom = 1; state.bpPanX = 0; state.bpPanY = 0;
      applyBpTransform();
    });

    ["bp-stage-pills", "3d-stage-pills"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-stage]");
        if (!btn || !state.activeAssembly) return;
        state.activeStage = btn.dataset.stage || "all";
        renderStagePills(state.activeProject);
        renderBlueprintPane();
        if (viewer3D) {
          viewer3D.setAssembly(getStagedAssembly(state.activeAssembly), true);
        }
      });
    });

    document.getElementById("bp-parts-list").addEventListener("click", (e) => {
      const row = e.target.closest("[data-part-code]");
      if (row) selectPartCode(row.dataset.partCode);
    });
    document.getElementById("cut-table-body").addEventListener("click", (e) => {
      const chk = e.target.closest("[data-toggle-cut]");
      if (chk && state.activeProject) {
        e.stopPropagation();
        const code = chk.dataset.toggleCut;
        const pid = state.activeProject.id;
        const map = JSON.parse(localStorage.getItem("ww222_cuts") || "{}");
        const set = new Set(map[pid] || []);
        if (set.has(code)) set.delete(code);
        else set.add(code);
        map[pid] = Array.from(set);
        localStorage.setItem("ww222_cuts", JSON.stringify(map));
        renderCutAndNestPane();
        return;
      }
      const row = e.target.closest("[data-part-code]");
      if (row) selectPartCode(row.dataset.partCode);
    });
    document.getElementById("nesting-container").addEventListener("click", (e) => {
      const g = e.target.closest("[data-code]");
      if (g) selectPartCode(g.dataset.code);
    });

    // Shopping List checkboxes, copy-to-clipboard & clear
    document.getElementById("pane-shop").addEventListener("click", (e) => {
      const chk = e.target.closest("[data-toggle-shop]");
      if (!chk || !state.activeProject) return;
      const key = chk.dataset.toggleShop;
      const pid = state.activeProject.id;
      const map = JSON.parse(localStorage.getItem("ww222_shop") || "{}");
      const set = new Set(map[pid] || []);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      map[pid] = Array.from(set);
      localStorage.setItem("ww222_shop", JSON.stringify(map));
      renderShopPane();
    });

    document.getElementById("btn-copy-shop").addEventListener("click", (e) => {
      if (!state.activeAssembly) return;
      const btn = e.currentTarget;
      const text = buildShoppingListText(state.activeAssembly);
      const done = () => {
        const orig = btn.textContent;
        btn.textContent = "✓ Nukopijuota!";
        setTimeout(() => { btn.textContent = orig; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        ta.remove();
        done();
      }
    });

    document.getElementById("btn-clear-shop").addEventListener("click", () => {
      if (!state.activeProject) return;
      const map = JSON.parse(localStorage.getItem("ww222_shop") || "{}");
      delete map[state.activeProject.id];
      localStorage.setItem("ww222_shop", JSON.stringify(map));
      renderShopPane();
    });

    // 3D Toolbar
    document.getElementById("cam-preset-pills").addEventListener("click", (e) => {
      const pill = e.target.closest("[data-cam]");
      if (!pill) return;
      document.querySelectorAll("#cam-preset-pills .pill-btn").forEach((b) => {
        b.dataset.active = String(b === pill);
      });
      viewer3D.setPreset(pill.dataset.cam);
    });
    document.getElementById("btn-3d-hw").addEventListener("click", (e) => {
      viewer3D.showHardware = !viewer3D.showHardware;
      e.currentTarget.dataset.active = String(viewer3D.showHardware);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-badges").addEventListener("click", (e) => {
      viewer3D.showBadges = !viewer3D.showBadges;
      e.currentTarget.dataset.active = String(viewer3D.showBadges);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-xray").addEventListener("click", (e) => {
      viewer3D.xray = !viewer3D.xray;
      e.currentTarget.dataset.active = String(viewer3D.xray);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-dims").addEventListener("click", (e) => {
      viewer3D.showDims = !viewer3D.showDims;
      e.currentTarget.dataset.active = String(viewer3D.showDims);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-spin").addEventListener("click", (e) => {
      viewer3D.autoSpin = !viewer3D.autoSpin;
      e.currentTarget.dataset.active = String(viewer3D.autoSpin);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-zoom-in").addEventListener("click", () => {
      viewer3D.zoom = Math.min(4.2, viewer3D.zoom * 1.25);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-zoom-out").addEventListener("click", () => {
      viewer3D.zoom = Math.max(0.45, viewer3D.zoom / 1.25);
      viewer3D.requestRender();
    });
    document.getElementById("btn-3d-zoom-reset").addEventListener("click", () => {
      viewer3D.setPreset("iso");
    });
    document.getElementById("select-3d-wood").addEventListener("change", (e) => {
      viewer3D.woodOverride = e.target.value || null;
      viewer3D.requestRender();
    });
    document.getElementById("slider-explode").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      document.getElementById("label-explode").textContent = `${v}%`;
      viewer3D.explode = v / 100;
      viewer3D.requestRender();
    });

    // Live Custom Dimensions
    document.getElementById("btn-apply-dims").addEventListener("click", () => {
      if (!state.activeProject) return;
      const w = Math.max(60, Math.min(6000, Number(document.getElementById("input-dim-w").value) || state.activeProject.dims.w));
      const d = Math.max(20, Math.min(6000, Number(document.getElementById("input-dim-d").value) || state.activeProject.dims.d));
      const h = Math.max(15, Math.min(4000, Number(document.getElementById("input-dim-h").value) || state.activeProject.dims.h));
      state.customDims = { w, d, h };
      rebuildActiveAssembly(true);
    });
    document.getElementById("btn-reset-dims").addEventListener("click", () => {
      if (!state.activeProject) return;
      state.customDims = null;
      document.getElementById("input-dim-w").value = state.activeProject.dims.w;
      document.getElementById("input-dim-d").value = state.activeProject.dims.d;
      document.getElementById("input-dim-h").value = state.activeProject.dims.h;
      rebuildActiveAssembly(true);
    });

    document.getElementById("btn-print-sheet").addEventListener("click", () => {
      state.bpPaper = true;
      state.bpView = "quad";
      switchStudioTab("bp");
      renderBlueprintPane();
      setTimeout(() => window.print(), 120);
    });

    // Live Blueprint, Material & Fastener Editor
    const btnApplyBpEdit = document.getElementById("btn-bp-apply-edit");
    if (btnApplyBpEdit) {
      btnApplyBpEdit.addEventListener("click", () => {
        const proj = state.activeProject;
        if (!proj) return;
        const w = Math.max(60, Math.min(6000, Number(document.getElementById("bp-edit-w").value) || proj.dims.w));
        const d = Math.max(20, Math.min(6000, Number(document.getElementById("bp-edit-d").value) || proj.dims.d));
        const h = Math.max(15, Math.min(4000, Number(document.getElementById("bp-edit-h").value) || proj.dims.h));
        const matId = document.getElementById("bp-edit-material").value;
        const thk = Number(document.getElementById("bp-edit-thickness").value) || 18;
        const hwFinish = document.getElementById("bp-edit-hwfinish").value || "black_iron";
        const jKey = document.getElementById("bp-edit-joinery").value || "confirmat";

        proj.dims.w = w;
        proj.dims.d = d;
        proj.dims.h = h;
        proj.wood = matId;
        const sp = window.WOOD_SPECIES && window.WOOD_SPECIES[matId];
        if (sp) {
          proj.woodLabel = sp.name;
          proj.isSheet = !!sp.sheet;
        }
        proj.joineryKey = jKey;
        const jOpt = window.StudioCreator && window.StudioCreator.JOINERY_OPTIONS.find((j) => j.key === jKey);
        if (jOpt) proj.joinery = jOpt.label;
        proj.params = Object.assign({}, proj.params || {}, {
          boardT: thk,
          topT: thk,
          hwFinish,
          showFasteners: true,
        });
        state.customDims = null;
        document.getElementById("input-dim-w").value = w;
        document.getElementById("input-dim-d").value = d;
        document.getElementById("input-dim-h").value = h;
        assemblyCache.delete(proj.id);
        rebuildActiveAssembly(true);
      });
    }

    const btnAiRefine = document.getElementById("btn-bp-ai-refine");
    if (btnAiRefine) {
      btnAiRefine.addEventListener("click", async () => {
        const proj = state.activeProject;
        const asm = state.activeAssembly;
        const SC = window.StudioCreator;
        if (!proj || !asm || !SC) return;
        const instr = document.getElementById("bp-ai-refine-input").value.trim();
        const statusEl = document.getElementById("bp-ai-refine-status");
        if (!instr) {
          statusEl.textContent = "Įrašykite, ką pridėti ar pakeisti.";
          return;
        }
        statusEl.textContent = "🤖 AI permąsto ir perkuria brėžinį…";
        btnAiRefine.disabled = true;
        try {
          const updatedProj = await SC.refineProjectWithAI(proj, asm, instr, SC.loadTools());
          state.activeProject = updatedProj;
          state.customDims = null;
          assemblyCache.delete(updatedProj.id);
          rebuildActiveAssembly(false);
          statusEl.textContent = "✓ Brėžinys perkurtas per AI!";
        } catch (err) {
          statusEl.textContent = "⚠ " + (err.message || "AI klaida");
        } finally {
          btnAiRefine.disabled = false;
        }
      });
    }

    initCreatorStudio();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  // ==================== KŪRIMO STUDIJA CONTROLLER ====================
  function initCreatorStudio() {
    const SC = window.StudioCreator;
    if (!SC) return;

    const creatorWs = document.getElementById("creator-workspace");
    const catalogView = document.getElementById("catalog-view");
    const btnToggleCreator = document.getElementById("btn-toggle-creator");
    const btnBackCatalog = document.getElementById("btn-back-to-catalog");

    let tools = SC.loadTools();
    let uploadedImages = [];
    let generatedIterations = [];

    function setCreatorOpen(open) {
      creatorWs.hidden = !open;
      catalogView.hidden = open;
      btnToggleCreator.textContent = open ? "📚 Katalogas 222" : "✨ Kūrimo studija";
    }

    btnToggleCreator.addEventListener("click", () => {
      setCreatorOpen(creatorWs.hidden);
    });
    btnBackCatalog.addEventListener("click", () => setCreatorOpen(false));

    function renderTools() {
      const listEl = document.getElementById("creator-tools-list");
      const caps = SC.getToolCapabilities(tools);
      document.getElementById("creator-tools-summary").textContent = `${caps.activeCount} iš ${tools.length} aktyvūs`;
      listEl.innerHTML = tools.map((t, idx) => `
        <div class="tool-chip" data-tool-idx="${idx}" data-active="${t.active}">
          <span>${t.active ? "✓" : "○"} ${t.name}</span>
          <span class="tool-chip-cat">${t.cat}</span>
          ${t.builtin ? "" : `<button type="button" class="tool-chip-del" data-del-tool="${idx}" title="Pašalinti">✕</button>`}
        </div>
      `).join("");
    }

    document.getElementById("creator-tools-list").addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-del-tool]");
      if (delBtn) {
        const idx = Number(delBtn.dataset.delTool);
        tools.splice(idx, 1);
        SC.saveTools(tools);
        renderTools();
        return;
      }
      const chip = e.target.closest(".tool-chip");
      if (chip) {
        const idx = Number(chip.dataset.toolIdx);
        tools[idx].active = !tools[idx].active;
        SC.saveTools(tools);
        renderTools();
      }
    });

    document.getElementById("form-add-tool").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("input-new-tool-name");
      const catEl = document.getElementById("select-new-tool-cat");
      const name = nameEl.value.trim();
      if (!name) return;
      const lower = name.toLowerCase();
      const cap = lower.includes("frez") ? "router"
        : lower.includes("pjūkl") ? "circsaw"
        : lower.includes("gręž") ? "drill"
        : lower.includes("šlif") ? "sander"
        : lower.includes("obli") ? "planer"
        : "custom";
      tools.push({ id: "custom_" + Date.now(), name, cat: catEl.value, cap, active: true, builtin: false });
      SC.saveTools(tools);
      nameEl.value = "";
      renderTools();
    });

    // Presets
    document.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("creator-prompt-input").value = btn.dataset.preset || "";
      });
    });

    // Photos
    const photoInput = document.getElementById("creator-photo-input");
    const dropzone = document.getElementById("creator-dropzone");
    document.getElementById("btn-pick-photos").addEventListener("click", () => photoInput.click());

    async function handleFiles(fileList) {
      const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
      for (const f of files.slice(0, 4)) {
        const info = await SC.analyzeImageFile(f);
        uploadedImages.push(info);
      }
      renderPhotoPreviews();
    }

    function renderPhotoPreviews() {
      const wrap = document.getElementById("creator-photo-previews");
      wrap.innerHTML = uploadedImages.map((im, idx) => `
        <div class="photo-thumb">
          <img src="${im.dataUrl}" alt="${im.name}" />
          <button type="button" class="photo-thumb-remove" data-rm-photo="${idx}" title="Pašalinti">✕</button>
          <div style="padding:2px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${im.hex};vertical-align:middle;"></span>
            ${(window.WOOD_SPECIES[im.suggestedMaterial]?.name || "").split(" ")[0]}
          </div>
        </div>
      `).join("");
    }

    document.getElementById("creator-photo-previews").addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm-photo]");
      if (rm) {
        uploadedImages.splice(Number(rm.dataset.rmPhoto), 1);
        renderPhotoPreviews();
      }
    });

    photoInput.addEventListener("change", (e) => handleFiles(e.target.files));
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      handleFiles(e.dataTransfer.files);
    });

    // AI API Key (Gemini or OpenAI)
    const apiKeyInput = document.getElementById("input-gemini-key");
    const aiPill = document.getElementById("ai-key-status-pill");
    function refreshAiPill() {
      const k = (localStorage.getItem(SC.STORAGE_API_KEY) || "").trim();
      if (!aiPill) return;
      if (!k) {
        aiPill.textContent = "Be rakto: tik šablonai";
        aiPill.style.color = "var(--bp-amber)";
      } else {
        aiPill.textContent = k.startsWith("sk-") ? "✓ AI Aktyvus (OpenAI)" : "✓ AI Aktyvus (Gemini)";
        aiPill.style.color = "var(--ok)";
      }
    }
    apiKeyInput.value = localStorage.getItem(SC.STORAGE_API_KEY) || "";
    refreshAiPill();
    document.getElementById("btn-save-api-key").addEventListener("click", () => {
      localStorage.setItem(SC.STORAGE_API_KEY, apiKeyInput.value.trim());
      refreshAiPill();
      document.getElementById("creator-gen-status").textContent = apiKeyInput.value.trim()
        ? "AI API raktas išsaugotas ir aktyvuotas!"
        : "API raktas išvalytas.";
    });

    // Generate 5 Iterations
    document.getElementById("btn-generate-iterations").addEventListener("click", async () => {
      const text = document.getElementById("creator-prompt-input").value.trim();
      if (!text && uploadedImages.length === 0) {
        document.getElementById("creator-gen-status").textContent = "Įveskite aprašą arba įkelkite nuotrauką.";
        return;
      }
      const statusEl = document.getElementById("creator-gen-status");
      const hasKey = !!(localStorage.getItem(SC.STORAGE_API_KEY) || "").trim();
      statusEl.textContent = hasKey
        ? "🤖 AI kuria 5 unikalius CAD brėžinius ir furnitūrą…"
        : "Generuojami 5 šabloniniai variantai (įveskite AI raktą tikram AI brėžinių kūrimui)…";

      const result = await SC.generateFiveIterations(text, uploadedImages, tools);
      generatedIterations = result.iterations;
      statusEl.textContent = result.mode === "ai"
        ? "✓ AI sukūrė 5 unikalius brėžinius!"
        : result.mode === "local_error"
          ? `⚠ AI klaida (${result.error}) — parodyti šablonai`
          : "Paruošta (šabloninis režimas — įveskite AI raktą viršuje, kad brėžinius kurtų AI).";
      document.getElementById("creator-mode-badge").textContent =
        result.mode === "ai" ? "🤖 AI CAD Brėžiniai + Makita profilis" : "⚡ Šabloninis režimas (be AI rakto)";

      const resultsWrap = document.getElementById("creator-results-wrap");
      resultsWrap.hidden = false;

      const grid = document.getElementById("creator-iterations-grid");
      grid.innerHTML = generatedIterations.map((proj, idx) => {
        const asm = window.GeometryEngine.buildProjectAssembly(proj, null);
        const svgThumb = window.Blueprint2D.renderCardThumbnailSVG(asm);
        return `
          <article class="iter-card">
            <div class="iter-card-head">
              <span class="iter-badge">${proj.iterName}</span>
              <span class="iter-tag">${proj.iterTag}</span>
            </div>
            <div class="iter-svg-box">${svgThumb}</div>
            <div class="iter-card-body">
              <h4>${proj.title}</h4>
              <p class="iter-note">${proj.iterNote}</p>
              <div class="iter-specs mono">
                <div>📏 ${asm.dims.w} × ${asm.dims.d} × ${asm.dims.h} mm (${proj.params.boardT} mm)</div>
                <div>🪵 ${proj.woodLabel}</div>
                <div>🔩 ${proj.joinery}</div>
                <div>💶 ~${asm.stats.estCostEur} € • ${asm.stats.totalParts} det. • ⏱ ${proj.hours} val.</div>
              </div>
              <button type="button" class="btn btn-primary" data-open-iter="${idx}" style="margin-top:auto;">
                📐 Atidaryti brėžinį, 3D ir koreguoti
              </button>
            </div>
          </article>
        `;
      }).join("");
    });

    document.getElementById("creator-iterations-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-iter]");
      if (!btn) return;
      const proj = generatedIterations[Number(btn.dataset.openIter)];
      if (proj) openProjectObject(proj);
    });

    renderTools();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
