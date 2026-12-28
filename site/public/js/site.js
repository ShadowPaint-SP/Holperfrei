// Holperfrei pitch site behaviour. Each feature starts only if its element is on the page.
(function () {
  "use strict";

  const SVG = "http://www.w3.org/2000/svg";
  // Site root, derived from this script's own URL (<root>/js/site.js) so image paths work under a sub-path.
  const ROOT = new URL("..", document.currentScript.src).pathname;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // PostHog is loaded by the snippet in <head>; calls made before it finishes loading are queued.
  const track = (event, props) => {
    try { window.posthog?.capture(event, props); } catch (e) { /* analytics must never break the page */ }
  };
  // Dedicated structured-log helper for PostHog Logs. Only calls made through it are exported.
  // posthog.logger exists once the SDK has loaded, so calls made earlier are skipped.
  const log = (level, message, attrs) => {
    try { window.posthog?.logger?.[level]?.(message, attrs); } catch (e) { /* logging must never break the page */ }
  };
  const SEV_NAME = { 1: "Watch", 2: "Plan repair", 3: "Fix now" };
  // Photo shown for each damage kind in the map demo.
  const KIND_PHOTO = {
    "Pothole": ROOT + "img/pothole-lingner.jpg",
    "Crack network": ROOT + "img/stage-2-network.jpg",
    "Long crack": ROOT + "img/crack-long.jpg",
    "Edge break": ROOT + "img/crack-edge.jpg",
    "Sunken patch": ROOT + "img/pothole-leonhard.jpg",
  };
  const KIND_TEXT = {
    "Pothole": "Cut the edges and patch before frost deepens it.",
    "Crack network": "Water is getting in. Patch the surface before frost.",
    "Long crack": "Seal it with hot bitumen on the next crew run.",
    "Edge break": "The edge is crumbling. Patch and reinforce it.",
    "Sunken patch": "An old repair is sinking. Check it on the next pass.",
  };

  function el(name, attrs, parent) {
    const node = document.createElementNS(SVG, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function sevDot(sev) {
    const span = document.createElement("span");
    span.className = "sev sev-" + sev;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  // Draws the Neustadt street map into an <svg>. Returns handles used by the hero and the demo.
  function drawMap(svg, data, opts) {
    svg.setAttribute("viewBox", opts.viewBox || `0 0 ${data.w} ${data.h}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    // The first waterway is the Elbe. The smaller branches run through the district.
    const [elbe, ...branches] = data.river.split(/ (?=M)/);
    el("path", { d: elbe, class: "river elbe" }, svg);
    el("path", { d: branches.join(" "), class: "river" }, svg);
    el("path", { d: data.minor, class: "minor" }, svg);
    el("path", { d: data.major, class: "major" }, svg);
    const water = el("text", { x: 1170, y: 766, transform: "rotate(-30 1170 766)", class: "map-label water" }, svg);
    water.textContent = "Elbe";
    const area = el("text", { x: 670, y: 244, class: "map-label" }, svg);
    area.textContent = "Äußere Neustadt";

    const others = el("g", { class: "other" }, svg);
    data.others.forEach((o) => el("circle", { cx: o.x, cy: o.y, r: 6, fill: `var(--sev-${o.sev})`, class: "dmg-dot" }, others));

    const ghost = el("path", { d: data.route, class: "route-ghost" }, svg);
    const done = el("path", { d: data.route, class: "route-done" }, svg);
    const marks = data.damages.map((d) => {
      const g = el("g", { class: "dmg" }, svg);
      el("rect", { x: d.x - 18, y: d.y - 18, width: 36, height: 36, rx: 2, class: "dmg-ring", stroke: `var(--sev-${d.sev})` }, g);
      el("circle", { cx: d.x, cy: d.y, r: 7, class: "dmg-dot", fill: `var(--sev-${d.sev})` }, g);
      return g;
    });
    const truck = el("g", { class: "truck" }, svg);
    el("rect", { x: -20, y: -11, width: 40, height: 22, rx: 4, fill: "var(--truck)", stroke: "#2b2e30", "stroke-width": 3 }, truck);
    el("rect", { x: 8, y: -9, width: 10, height: 18, rx: 2, fill: "#2b2e30" }, truck);
    return { ghost, done, marks, truck, length: done.getTotalLength() };
  }

  function placeTruck(map, at) {
    const len = map.length * at;
    const p = map.done.getPointAtLength(len);
    const q = map.done.getPointAtLength(Math.min(map.length, len + 4));
    const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    map.truck.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
    map.done.style.strokeDasharray = `${map.length}`;
    map.done.style.strokeDashoffset = `${map.length - len}`;
  }

  function initHero() {
    const svg = document.querySelector("[data-hero-map]");
    if (!svg) return;
    const data = window.HOLPERFREI_MAP;
    const map = drawMap(svg, data, { viewBox: "240 130 1060 740" });
    const list = document.querySelector("[data-fix-list]");
    const km = document.querySelector("[data-km]");
    const replay = document.querySelector("[data-replay]");
    const preview = document.querySelector("[data-preview]");
    const samplePhotos = {
      "Katharinenstraße": ROOT + "img/pothole-water.jpg",
      "Sebnitzer Straße": ROOT + "img/stage-3-pothole.jpg",
      "Martin-Luther-Straße": ROOT + "img/pothole-leonhard.jpg",
    };
    const ranked = data.damages.map((d, i) => ({ ...d, i })).sort((a, b) => b.sev - a.sev);
    const count = document.querySelector("[data-count]");
    if (count) count.textContent = ranked.length + " findings";
    let raf;
    let selected;

    function render(at) {
      placeTruck(map, at);
      map.marks.forEach((mark, i) => {
        mark.classList.toggle("on", data.damages[i].at <= at);
        mark.classList.toggle("focus", at === 1 && selected && selected.i === i);
      });
      if (km) km.textContent = (data.routeKm * at).toFixed(1);
    }

    function inspect(d) {
      cancelAnimationFrame(raf);
      selected = d;
      rows.forEach((button, i) => button.setAttribute("aria-pressed", String(ranked[i] === d)));
      const photo = d.kind === "Pothole" && samplePhotos[d.street];
      if (preview) {
        preview.src = photo || KIND_PHOTO[d.kind];
        preview.alt = "Example of " + d.kind.toLowerCase();
      }
      const defect = document.querySelector("[data-defect]");
      if (defect) defect.textContent = d.kind + " · " + SEV_NAME[d.sev];
      const action = document.querySelector("[data-action]");
      if (action) action.textContent = KIND_TEXT[d.kind];
      map.marks[d.i].parentNode.append(map.marks[d.i]);
      render(1);
    }

    const rows = ranked.map((d) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      const street = document.createElement("b");
      street.textContent = d.street;
      const kind = document.createElement("span");
      kind.textContent = d.kind;
      button.append(sevDot(d.sev), street, kind);
      button.setAttribute("aria-label", [d.street, d.kind, SEV_NAME[d.sev]].join(", "));
      button.addEventListener("click", () => {
        track("damage_inspected", { damage_kind: d.kind, severity: SEV_NAME[d.sev], source: "hero_map" });
        inspect(d);
      });
      row.append(button);
      list.append(row);
      return button;
    });
    inspect(ranked[0]);

    function drive() {
      cancelAnimationFrame(raf);
      if (reduceMotion) {
        list.scrollTop = 0;
        return inspect(ranked[0]);
      }
      render(0);
      const start = performance.now();
      function tick(now) {
        const at = Math.min(1, Math.max(0, now - start) / 10000);
        render(at);
        if (at < 1) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }

    replay.addEventListener("click", (e) => {
      // Only count real clicks: the pitch deck triggers this button from code.
      if (e.isTrusted) track("route_replayed", { page_path: location.pathname });
      drive();
    });
    if (svg.hasAttribute("data-autoplay") && !reduceMotion) drive();
  }

  // How-it-works: the same map, fully driven, with a filterable ranked list.
  function initMapDemo() {
    const svg = document.querySelector("[data-demo-map]");
    if (!svg || !window.HOLPERFREI_MAP) return;
    const data = window.HOLPERFREI_MAP;
    const map = drawMap(svg, data, { viewBox: "300 120 900 700" });
    placeTruck(map, 1);
    map.truck.style.display = "none";
    map.marks.forEach((m) => m.classList.add("on"));

    const list = document.querySelector("[data-dmg-list]");
    const detail = document.querySelector("[data-dmg-detail]");
    const filters = document.querySelectorAll("[data-filter]");
    let minSev = 1;
    let selected = null;

    const ranked = data.damages.map((d, i) => ({ ...d, i })).sort((a, b) => b.sev - a.sev || a.at - b.at);

    function showDetail(d) {
      if (!d) {
        detail.innerHTML = "<p>Pick a damage from the list to see it on the map.</p>";
        detail.style.gridTemplateColumns = "1fr";
        return;
      }
      detail.style.gridTemplateColumns = "";
      detail.innerHTML = "";
      const img = document.createElement("img");
      img.src = KIND_PHOTO[d.kind];
      img.alt = "";
      const text = document.createElement("div");
      text.innerHTML = "<b></b><span></span>";
      text.querySelector("b").textContent = `${d.kind}, ${d.street}`;
      text.querySelector("span").textContent = `${SEV_NAME[d.sev]}. ${KIND_TEXT[d.kind]}`;
      detail.append(img, text);
    }

    function render() {
      list.replaceChildren(...ranked.filter((d) => d.sev >= minSev).map((d) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(selected === d.i));
        const where = document.createElement("span");
        where.className = "where";
        where.textContent = d.street;
        const what = document.createElement("span");
        what.className = "what";
        what.textContent = d.kind;
        btn.append(sevDot(d.sev), where, what);
        btn.addEventListener("click", () => {
          if (selected !== d.i) track("damage_inspected", { damage_kind: d.kind, severity: SEV_NAME[d.sev], source: "demo_map" });
          selected = selected === d.i ? null : d.i;
          render();
        });
        li.append(btn);
        return li;
      }));
      map.marks.forEach((m, i) => {
        const d = data.damages[i];
        m.style.display = d.sev >= minSev ? "" : "none";
        m.classList.toggle("focus", selected === i);
        if (selected === i) m.parentNode.appendChild(m);
      });
      showDetail(selected === null ? null : data.damages[selected]);
    }

    filters.forEach((b) => b.addEventListener("click", () => {
      minSev = Number(b.dataset.filter);
      track("damage_severity_filter_changed", { min_severity: SEV_NAME[minSev] });
      filters.forEach((f) => f.setAttribute("aria-pressed", String(f === b)));
      if (selected !== null && data.damages[selected].sev < minSev) selected = null;
      render();
    }));
    render();
  }

  function initWeeks() {
    const grid = document.querySelector("[data-years]");
    if (!grid) return;
    for (let year = 2021; year <= 2026; year++) {
      const column = document.createElement("div");
      column.className = "year";
      column.textContent = year;
      for (const mode of ["survey", "weekly"]) {
        const weeks = document.createElement("div");
        weeks.className = "weeks " + mode;
        weeks.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 52; i++) {
          const cell = document.createElement("i");
          if (i < 9 || i >= 48) cell.classList.add("winter");
          if ((year === 2021 || year === 2026) && i === 25) cell.classList.add("snapshot");
          weeks.append(cell);
        }
        column.append(weeks);
      }
      grid.append(column);
    }
  }

  const fmt = (n) => "€" + Math.round(n).toLocaleString("en-GB");
  const surveyRate = 208;

  function initPresets() {
    const sizes = document.querySelectorAll("[data-size]");
    if (!sizes.length) return;
    function select(button) {
      sizes.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      const km = Number(button.dataset.size);
      document.querySelector("[data-annual]").textContent = fmt(km * 75);
      document.querySelector("[data-weekly]").textContent = fmt(km * 75 / 52);
      document.querySelector("[data-survey]").textContent = fmt(km * surveyRate);
    }
    sizes.forEach(b => b.addEventListener("click", () => {
      track("size_preset_selected", { road_km: Number(b.dataset.size) });
      select(b);
    }));
    select(document.querySelector("[data-size][aria-pressed=true]"));
  }

  // Crack-to-pothole stages: pick a stage, see the photo, the effort and who notices.
  function initStages() {
    const root = document.querySelector("[data-stages]");
    if (!root) return;
    const buttons = root.querySelectorAll("[data-stage]");
    const photos = root.querySelectorAll(".stage-photo img");
    const marks = root.querySelectorAll(".stage-photo .boxes");
    const texts = root.querySelectorAll("[data-stage-text]");
    const bar = root.querySelector(".effort-bar i");
    const dot = root.querySelector("[data-curve-dot]");
    const toggle = root.querySelector("[data-overlay]");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const hidden = root.classList.toggle("raw");
        track("ai_overlay_toggled", { overlay_visible: !hidden });
        toggle.setAttribute("aria-pressed", String(!hidden));
      });
    }
    const EFFORT = ["8%", "22%", "52%", "100%"];
    const DOT_X = [150, 390, 640, 860];

    function show(n) {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
      photos.forEach((p, i) => {
        p.classList.toggle("on", i === n);
        p.setAttribute("aria-hidden", String(i !== n));
      });
      marks.forEach((m, i) => m.classList.toggle("on", i === n));
      texts.forEach((t, i) => (t.hidden = i !== n));
      if (bar) bar.style.setProperty("--w", EFFORT[n]);
      const path = root.querySelector(".curve .line");
      const x = DOT_X[n];
      // Find the curve's y at this x by walking the path.
      let lo = 0, hi = path.getTotalLength();
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).x < x) lo = mid; else hi = mid;
      }
      const p = path.getPointAtLength(lo);
      dot.setAttribute("cx", p.x);
      dot.setAttribute("cy", p.y);
    }

    buttons.forEach((b, i) => b.addEventListener("click", () => {
      track("crack_stage_selected", { stage_index: i, stage_name: b.textContent.trim() });
      show(i);
    }));
    root.addEventListener("keydown", (e) => {
      const cur = [...buttons].findIndex((b) => b.getAttribute("aria-pressed") === "true");
      if (e.key === "ArrowRight" && cur < 3) { show(cur + 1); buttons[cur + 1].focus(); }
      if (e.key === "ArrowLeft" && cur > 0) { show(cur - 1); buttons[cur - 1].focus(); }
    });
    show(0);
  }

  // Both calculators use the same annual rates and road length units.
  function initCalc() {
    const form = document.querySelector("[data-calc]");
    if (!form) return;

    const out = (k) => form.querySelector(`[data-out="${k}"]`);
    function update() {
      const km = Math.max(0, Number(form.km.value) || 0);
      const rate = Number(form.tier.value);
      const year = km * rate;
      out("year").textContent = fmt(year);
      if (out("first")) {
        out("first").textContent = km > 0 ? fmt(year + 2500) : "–";
        out("rate").textContent = fmt(rate);
        if (!km) out("year").textContent = "–";
        return;
      }
      out("week").textContent = fmt(year / 52);
      out("survey").textContent = fmt(km * surveyRate);
      out("checks").textContent = (km > 0 ? "52 a year" : "–");
    }
    const population = form.querySelector("[data-population]");
    population?.addEventListener("change", () => {
      if (population.value) form.km.value = population.value;
      else form.km.focus();
      update();
    });
    form.addEventListener("input", (event) => {
      if (population && event.target === form.km) population.value = "";
      update();
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    // "change" fires once the visitor commits a value, not on every keystroke.
    form.addEventListener("change", () => {
      const km = Math.max(0, Number(form.km.value) || 0);
      if (!km) {
        log("warn", "pricing calculator committed without a road length", { page_path: location.pathname });
        return;
      }
      log("info", "pricing calculator used", { road_km: km, rate_eur_per_km: Number(form.tier.value), page_path: location.pathname });
      track("pricing_calculator_used", {
        road_km: km,
        rate_eur_per_km: Number(form.tier.value),
        annual_cost_eur: Math.round(km * Number(form.tier.value)),
        page_path: location.pathname,
      });
    });
    update();
  }

  function initNav() {
    const btn = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".nav");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Close" : "Menu";
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        btn.click();
        btn.focus();
      }
    });
  }

  function initScanStrip() {
    const svg = document.querySelector("[data-scan-strip]");
    if (!svg) return;
    const wheelD = "M258.62 53.01C255.37 68.97 229.20 58.14 223.08 72.92L209.30 106.18C203.18 120.96 229.34 131.80 220.36 145.39A264 264 0 0 1 145.39 220.36C131.80 229.34 120.96 203.18 106.18 209.30L72.92 223.08C58.14 229.20 68.97 255.37 53.01 258.62A264 264 0 0 1 -53.01 258.62C-68.97 255.37 -58.14 229.20 -72.92 223.08L-106.18 209.30C-120.96 203.18 -131.80 229.34 -145.39 220.36A264 264 0 0 1 -220.36 145.39C-229.34 131.80 -203.18 120.96 -209.30 106.18L-223.08 72.92C-229.20 58.14 -255.37 68.97 -258.62 53.01A264 264 0 0 1 -258.62 -53.01C-255.37 -68.97 -229.20 -58.14 -223.08 -72.92L-209.30 -106.18C-203.18 -120.96 -229.34 -131.80 -220.36 -145.39A264 264 0 0 1 -145.39 -220.36C-131.80 -229.34 -120.96 -203.18 -106.18 -209.30L-72.92 -223.08C-58.14 -229.20 -68.97 -255.37 -53.01 -258.62A264 264 0 0 1 53.01 -258.62C68.97 -255.37 58.14 -229.20 72.92 -223.08L106.18 -209.30C120.96 -203.18 131.80 -229.34 145.39 -220.36A264 264 0 0 1 220.36 -145.39C229.34 -131.80 203.18 -120.96 209.30 -106.18L223.08 -72.92C229.20 -58.14 255.37 -68.97 258.62 -53.01A264 264 0 0 1 258.62 53.01ZM-125 0a125 125 0 1 0 250 0a125 125 0 1 0 -250 0Z";
    const roadD = "M116 609H169C288 609 310 726 448 726S608 609 727 609H780a43 43 0 0 1 0 86H727C635 695 605 812 448 812S261 695 169 695H116a43 43 0 0 1 0-86Z";
    const cols = 26, rows = 2, cellW = 54, cellH = 50, scale = 0.043;
    const startX = (1440 - cols * cellW) / 2;
    const startY = (108 - rows * cellH) / 2;
    const hits = new Set(["2,0", "6,1", "10,0", "13,1", "17,0", "21,1", "24,0"]);
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hit = hits.has(`${c},${r}`);
        const x = startX + c * cellW + (cellW - 896 * scale) / 2;
        const y = startY + r * cellH + (cellH - 896 * scale) / 2;
        const g = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})` });
        el("path", { "fill-rule": "evenodd", transform: "translate(448 335)", d: wheelD, fill: hit ? "#f2f2ec" : "#2c3135" }, g);
        el("path", { d: roadD, fill: hit ? "#f67324" : "#353b40" }, g);
        frag.appendChild(g);
      }
    }
    svg.appendChild(frag);
  }

  // Conversion and outbound links, tracked on one delegated listener.
  function initLinkTracking() {
    document.addEventListener("click", (event) => {
      const a = event.target.closest && event.target.closest("a[href]");
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) {
        track("outbound_link_clicked", { link_url: url.href, link_host: url.host, page_path: location.pathname });
      } else if (a.classList.contains("btn-truck") || url.hash === "#pilot" || url.hash === "#contact") {
        log("info", "pilot call to action clicked", { destination: url.pathname + url.hash, page_path: location.pathname });
        track("pilot_cta_clicked", {
          cta_text: a.textContent.trim(),
          destination: url.pathname + url.hash,
          page_path: location.pathname,
        });
      }
    });
  }

  // Which FAQ questions visitors open.
  function initFaqTracking() {
    document.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) track("faq_opened", { question: d.querySelector("summary")?.textContent.trim(), page_path: location.pathname });
    }));
  }

  // Concept video engagement on the landing page.
  function initVideoTracking() {
    const video = document.querySelector("[data-smoke-video]");
    if (!video) return;
    let started = false;
    video.addEventListener("play", () => {
      if (started) return;
      started = true;
      track("smoke_video_played", { page_path: location.pathname });
    });
    video.addEventListener("ended", () => {
      track("smoke_video_completed", { page_path: location.pathname });
    });
  }

  initFaqTracking();
  initVideoTracking();
  initLinkTracking();
  initNav();
  initHero();
  initMapDemo();
  initWeeks();
  initStages();
  initPresets();
  initCalc();
  initScanStrip();
})();
