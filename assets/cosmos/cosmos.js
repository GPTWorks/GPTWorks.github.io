(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  // Tree palette sampled from the GPTWorks logo (warm left → cool right).
  const palette = [
    [255, 77, 46],
    [255, 176, 32],
    [255, 79, 216],
    [124, 92, 255],
    [77, 183, 255],
    [46, 230, 199],
    [157, 255, 77]
  ];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function cssColor(rgb, alpha) {
    if (alpha == null) return "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
    return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + alpha + ")";
  }

  function sample(phase) {
    const scaled = ((phase % 1) + 1) % 1 * palette.length;
    const i = Math.floor(scaled) % palette.length;
    const next = (i + 1) % palette.length;
    return mix(palette[i], palette[next], scaled - Math.floor(scaled));
  }

  let raf = 0;
  function driveLight(time) {
    const t = time * 0.001;
    const phase = (t / 8.5) % 1;
    const phase2 = (t / 8.5 + 0.38) % 1;
    const c1 = sample(phase);
    const c2 = sample(phase2);
    const angle = 96 + Math.sin(t / 3.2) * 38 + Math.cos(t / 5.1) * 12;
    const intensity = 0.28 + (Math.sin(t / 2.4) * 0.5 + 0.5) * 0.22;
    const x = 26 + Math.sin(t / 4.6) * 4;
    const y = 16 + Math.cos(t / 5.8) * 3;

    root.style.setProperty("--light-color", cssColor(c1));
    root.style.setProperty("--light-color-2", cssColor(c2));
    root.style.setProperty("--light-angle", angle.toFixed(2) + "deg");
    root.style.setProperty("--light-angle-base", angle.toFixed(2) + "deg");
    root.style.setProperty("--light-intensity", intensity.toFixed(3));
    root.style.setProperty("--light-intensity-base", intensity.toFixed(3));
    root.style.setProperty("--light-x", x.toFixed(2) + "%");
    root.style.setProperty("--light-y", y.toFixed(2) + "%");

    if (!reduce) raf = requestAnimationFrame(driveLight);
  }

  if (reduce) {
    root.style.setProperty("--light-color", "#67e8f9");
    root.style.setProperty("--light-color-2", "#ff4fd8");
    root.style.setProperty("--light-angle", "118deg");
    root.style.setProperty("--light-angle-base", "118deg");
    root.style.setProperty("--light-intensity", "0.4");
    root.style.setProperty("--light-intensity-base", "0.4");
  } else {
    raf = requestAnimationFrame(driveLight);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(driveLight);
    });
  }

  // Animated logo video: play once, hold the final branded frame.
  const treeVideo = document.getElementById("tree-video");
  if (treeVideo) {
    treeVideo.muted = true;
    treeVideo.playsInline = true;
    treeVideo.loop = false;
    const tryPlay = () => {
      const play = treeVideo.play();
      if (play && typeof play.catch === "function") play.catch(() => {});
    };
    if (!reduce) {
      if (treeVideo.readyState >= 2) tryPlay();
      else treeVideo.addEventListener("loadeddata", tryPlay, { once: true });
      // Replay only when the visitor returns to the tab after it finished.
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) return;
        if (treeVideo.ended) {
          treeVideo.currentTime = 0;
          tryPlay();
        } else {
          tryPlay();
        }
      });
    } else {
      treeVideo.removeAttribute("autoplay");
      treeVideo.pause();
      treeVideo.classList.add("is-fallback");
      const fallback = document.querySelector(".tree-fallback");
      if (fallback) fallback.hidden = false;
    }
    treeVideo.addEventListener("error", () => {
      treeVideo.classList.add("is-fallback");
      const fallback = document.querySelector(".tree-fallback");
      if (fallback) fallback.hidden = false;
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    reveals.forEach((el) => observer.observe(el));
  }

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-open");
      });
    });
  }

  const phoneMotion = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  function bindSpheres(root) {
    if (reduce || !phoneMotion || !("IntersectionObserver" in window)) return;
    const spheres = (root || document).querySelectorAll(".sphere:not([data-motion])");
    if (!spheres.length) return;
    const motion = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-live", entry.isIntersecting);
      });
    }, { threshold: 0.45 });
    spheres.forEach((el) => {
      el.dataset.motion = "1";
      motion.observe(el);
    });
  }
  bindSpheres(document);
  document.addEventListener("spheres:ready", () => bindSpheres(document));

  // Record section turnstile: one large card in view, arrows step through the rest.
  document.querySelectorAll("[data-record-turnstile]").forEach((root) => {
    const track = root.querySelector("[data-record-track]");
    const viewport = root.querySelector("[data-record-viewport]");
    const cards = Array.from(root.querySelectorAll("[data-record-card]"));
    const prevBtn = root.querySelector("[data-record-prev]");
    const nextBtn = root.querySelector("[data-record-next]");
    const status = root.querySelector("[data-record-status]");
    if (!track || !viewport || !cards.length) return;

    let index = Math.max(0, cards.findIndex((card) => card.classList.contains("is-active")));
    if (index < 0) index = 0;
    let dragX = null;
    let dragDelta = 0;

    function labelFor(card) {
      return card.getAttribute("data-label") || (card.querySelector("figcaption") || {}).textContent || "";
    }

    function update() {
      cards.forEach((card, i) => {
        card.classList.toggle("is-active", i === index);
        card.classList.toggle("is-near", Math.abs(i - index) === 1);
        card.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === cards.length - 1;
      if (status) {
        status.textContent = (index + 1) + " / " + cards.length + " · " + labelFor(cards[index]);
      }

      const active = cards[index];
      const viewportWidth = viewport.clientWidth;
      const cardWidth = active.offsetWidth;
      const offsetLeft = active.offsetLeft;
      const x = Math.round((viewportWidth - cardWidth) / 2 - offsetLeft);
      track.style.transform = "translate3d(" + x + "px, 0, 0)";
    }

    function go(next) {
      const clamped = Math.max(0, Math.min(cards.length - 1, next));
      if (clamped === index) return;
      index = clamped;
      update();
    }

    if (prevBtn) prevBtn.addEventListener("click", () => go(index - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => go(index + 1));

    viewport.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        go(0);
      } else if (event.key === "End") {
        event.preventDefault();
        go(cards.length - 1);
      }
    });

    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragX = event.clientX;
      dragDelta = 0;
      viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener("pointermove", (event) => {
      if (dragX == null) return;
      dragDelta = event.clientX - dragX;
    });
    function endDrag(event) {
      if (dragX == null) return;
      const threshold = Math.min(72, viewport.clientWidth * 0.16);
      if (dragDelta <= -threshold) go(index + 1);
      else if (dragDelta >= threshold) go(index - 1);
      dragX = null;
      dragDelta = 0;
      if (viewport.hasPointerCapture(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
    }
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    cards.forEach((card) => {
      const img = card.querySelector("img");
      if (img && !img.complete) img.addEventListener("load", update, { once: true });
    });
    window.addEventListener("resize", update);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(update).catch(() => update());
    }
    requestAnimationFrame(update);
  });
})();
