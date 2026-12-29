// Numbers deck controller: slide navigation, scaling, speaker notes, and interactive scenario views.
(function () {
  "use strict";

  const deck = document.querySelector("[data-deck]");
  if (!deck) return;

  const slides = [...deck.querySelectorAll(".slide")];
  const progress = deck.querySelector("[data-progress]");
  const count = deck.querySelector("[data-count]");
  const notesBtn = deck.querySelector("[data-notes-toggle]");
  const notesPanel = deck.querySelector("[data-notes-panel]");
  const W = 1600;
  const H = 900;
  let current = -1;

  function fit() {
    const s = Math.min(deck.clientWidth / W, deck.clientHeight / H);
    deck.style.setProperty("--s", String(s));
    slides.forEach((sl) => sl.style.setProperty("--s", String(s)));
  }

  const dots = slides.map((sl, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `${i + 1}. ${sl.dataset.title}`);
    b.title = sl.dataset.title;
    b.addEventListener("click", () => go(i));
    li.append(b);
    progress.append(li);
    return b;
  });

  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === current) return;
    current = n;
    slides.forEach((sl, i) => {
      sl.classList.toggle("on", i === n);
      sl.setAttribute("aria-hidden", String(i !== n));
      sl.inert = i !== n;
    });
    dots.forEach((d, i) => {
      d.classList.toggle("seen", i < n);
      if (i === n) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    count.textContent = `${n + 1} / ${slides.length}`;
    if (location.hash !== `#${n + 1}`) history.replaceState(null, "", `#${n + 1}`);
    renderNotes();
  }

  function renderNotes() {
    const note = slides[current].querySelector(".notes");
    notesPanel.innerHTML = "<b></b><p></p>";
    notesPanel.querySelector("b").textContent = `Notes · ${slides[current].dataset.title}`;
    notesPanel.querySelector("p").textContent = note ? note.textContent : "No notes for this slide.";
  }

  function toggleNotes() {
    notesPanel.hidden = !notesPanel.hidden;
    notesBtn.setAttribute("aria-pressed", String(!notesPanel.hidden));
  }

  deck.querySelector("[data-prev]").addEventListener("click", () => go(current - 1));
  deck.querySelector("[data-next]").addEventListener("click", () => go(current + 1));
  notesBtn.addEventListener("click", toggleNotes);

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && t.closest && t.matches("input, select, textarea")) return;
    if (["ArrowRight", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      go(current + 1);
    } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
      e.preventDefault();
      go(current - 1);
    } else if (e.key === "Home") go(0);
    else if (e.key === "End") go(slides.length - 1);
    else if (e.key === "n" || e.key === "N") toggleNotes();
    else if ((e.key === "f" || e.key === "F") && document.fullscreenEnabled) {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    }
  });

  // Touch swipe navigation
  let touchX = null;
  deck.addEventListener("touchstart", (e) => {
    touchX = e.touches[0].clientX;
  }, { passive: true });
  deck.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 60) go(current + (dx < 0 ? 1 : -1));
  });

  // Slide 3: Years 1-3 lens switcher (Base ARR / Municipality-adjusted / Mid-year recognised)
  const lensButtons = [...deck.querySelectorAll("[data-y13-btn]")];
  const lensPanels = [...deck.querySelectorAll("[data-y13-panel]")];
  lensButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.y13Btn;
      lensButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.y13Btn === target)));
      lensPanels.forEach((p) => {
        p.hidden = p.dataset.y13Panel !== target;
      });
    });
  });

  // Slide 10: 10-year scenario focus switcher (all / conservative / base / upside)
  const scButtons = [...deck.querySelectorAll("[data-sc-btn]")];
  const scSeries = [...deck.querySelectorAll("[data-sc-series]")];
  const scCards = [...deck.querySelectorAll("[data-sc-card]")];
  scButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.scBtn;
      scButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.scBtn === target)));
      scSeries.forEach((el) => {
        const match = target === "all" || el.dataset.scSeries === target;
        el.style.opacity = match ? "1" : "0.18";
      });
      scCards.forEach((card) => {
        const match = target === "all" || card.dataset.scCard === target;
        card.classList.toggle("dim", !match);
      });
    });
  });

  fit();
  window.addEventListener("resize", fit);

  const fromHash = () => {
    const n = parseInt(location.hash.slice(1), 10);
    go(Number.isFinite(n) ? n - 1 : 0);
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
