// Theme toggle
const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");
toggle.setAttribute("aria-pressed", root.dataset.theme === "dark");

toggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  toggle.setAttribute("aria-pressed", next === "dark");
  try {
    localStorage.setItem("theme", next);
  } catch (e) {} // private mode: theme still switches, just isn't remembered
});

// macOS-style dock magnification: tiles grow with pointer proximity.
const dock = document.querySelector(".dock");
const items = [...dock.querySelectorAll(".dock-item")];
const MAX_EXTRA = 0.6; // max scale 1.6 right under the cursor
const RANGE = 140; // px from cursor where growth fades to zero

if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  let frame = 0;
  let pointerX = 0;
  let centers = [];

  // Resting centers (all tiles at scale 1), so growing tiles don't shift the distances and cause jitter.
  const measure = () => {
    centers = items.map((item) => {
      const r = item.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  };
  measure();
  addEventListener("resize", measure);

  const update = () => {
    frame = 0;
    items.forEach((item, i) => {
      const d = Math.abs(pointerX - centers[i]);
      item.style.setProperty("--scale", 1 + MAX_EXTRA * Math.max(0, 1 - d / RANGE));
    });
  };

  dock.addEventListener("pointermove", (e) => {
    pointerX = e.clientX;
    if (!frame) frame = requestAnimationFrame(update);
  });

  dock.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    // removeProperty (not "1") so the :focus-visible scale can still apply
    for (const item of items) item.style.removeProperty("--scale");
  });
}
