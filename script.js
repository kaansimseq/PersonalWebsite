// Sound effects, synthesized with Web Audio (no asset files).
// Browsers block audio until the visitor has clicked/tapped/pressed a key once,
// so hover sounds start after the first interaction with the page.
let audio;
function tone(from, to, duration, volume, type = "sine") {
  const ua = navigator.userActivation;
  if (ua && !ua.hasBeenActive) return; // avoid the autoplay console warning before any gesture
  try {
    audio ||= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } catch (e) {} // no Web Audio: stay silent
}

// Unlock audio inside the visitor's first gesture: Safari only lets an AudioContext
// start from a click/tap/key handler, so creating it later on hover would stay muted.
function unlockAudio() {
  try {
    audio ||= new AudioContext();
    audio.resume();
  } catch (e) {}
  for (const type of ["pointerdown", "keydown", "touchend"]) removeEventListener(type, unlockAudio, true);
}
for (const type of ["pointerdown", "keydown", "touchend"]) addEventListener(type, unlockAudio, true);

// Theme toggle
const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");
toggle.setAttribute("aria-pressed", root.dataset.theme === "dark");

toggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  toggle.setAttribute("aria-pressed", next === "dark");
  // falling "click" into dark, rising into light
  if (next === "dark") tone(700, 260, 0.14, 0.12, "triangle");
  else tone(360, 900, 0.14, 0.12, "triangle");
  try {
    localStorage.setItem("theme", next);
  } catch (e) {} // private mode: theme still switches, just isn't remembered
});

// macOS-style dock magnification: tiles grow with pointer proximity.
const dock = document.querySelector(".dock");
const items = [...dock.querySelectorAll(".dock-item")];
const MAX_EXTRA = 0.6; // max scale 1.6 right under the cursor
const RANGE = 140; // px from cursor where growth fades to zero

// Soft tick when the pointer or keyboard reaches a tile, a "pop" when one is opened.
for (const item of items) {
  item.addEventListener("pointerenter", () => tone(1500, 1100, 0.04, 0.05));
  item.addEventListener("focus", () => tone(1500, 1100, 0.04, 0.05));
  item.addEventListener("click", () => tone(500, 1000, 0.09, 0.1));
}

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
