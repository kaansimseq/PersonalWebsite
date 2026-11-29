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

// Chat: preset questions, answered with a typing effect.
const QA = [
  {
    q: "Ne iş yapıyorsun?",
    a: ["Yazılım geliştirmeyi yapay zekâ ile birlikte düşünen bir geliştiriciyim. Kodu AI ile yazıyorum, iş süreçlerini AI ile otomatikleştiriyorum. Odağım, bir fikri olabildiğince hızlı çalışan bir ürüne dönüştürmek."],
  },
  {
    q: "Yazılıma nasıl başladın?",
    a: ["Yeditepe Üniversitesi Yazılım Geliştirme bölümünden mezun oldum. Yazılıma geleneksel yoldan başladım, ama zamanla yapay zekâyı sürecimin merkezine aldım. Bugün kod yazmaktan otomasyon kurmaya kadar her işimde AI ile çalışıyorum."],
  },
  {
    q: "Neleri otomatikleştiriyorsun?",
    a: ["İnsanların elle yaptığı, tekrar eden işleri n8n ve AI agent'larla otomatikleştiriyorum. Böylece zaman asıl önemli işlere kalıyor."],
  },
  {
    q: "AI-Native geliştirme ne demek?",
    a: [
      "Claude Code gibi araçları yardımcı olarak değil, ekip arkadaşı olarak kullanıyorum. Ama bu \"AI ne yazdıysa kabul et\" demek değil.",
      "Mimariyi ben kuruyorum, kodu okuyorum, test ediyorum ve sonucun sorumluluğunu alıyorum. Böylece bir ekibin haftalarca süren işini tek başıma çok daha kısa sürede çıkarabiliyorum.",
    ],
  },
  {
    q: "Vibe coding herkesin yapabileceği bir şey değil mi?",
    a: [
      "Asıl beceri AI'ı kullanmak değil, doğru kullanmak. Hangi işi AI'a bırakacağımı bilmek, doğru context'i vermek, çıktıyı sorgulamak ve hatayı fark etmek gerekiyor.",
      "Yazılım temelim, AI'ın ürettiğini anlamamı ve gerektiğinde düzeltmemi sağlıyor.",
    ],
  },
  {
    q: "Birlikte çalışabilir miyiz?",
    a: ["Tekrar eden bir süreci otomatikleştirmek ya da aklındaki bir fikri hızlıca hayata geçirmek istiyorsan bana yazabilirsin."],
    links: true,
  },
];

const log = document.querySelector(".chat-log");
const questions = document.querySelector(".chat-questions");
const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((done) => setTimeout(done, instant ? 0 : ms));

function bubble(cls) {
  const el = document.createElement("p");
  el.className = "bubble " + cls;
  log.append(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

async function reply(text) {
  const typing = bubble("bubble-them bubble-typing");
  typing.setAttribute("aria-hidden", "true");
  typing.innerHTML = '<span class="dot"></span>'.repeat(3);
  await wait(600);
  typing.remove();

  // Screen readers get the whole answer at once; the typed copy is hidden from them.
  const el = bubble("bubble-them");
  const full = document.createElement("span");
  full.className = "sr-only";
  full.textContent = text;
  const typed = document.createElement("span");
  typed.setAttribute("aria-hidden", "true");
  el.append(full, typed);
  // Characters follow elapsed time, so throttled timers (background tabs) skip ahead instead of stalling.
  const chars = [...text];
  const start = performance.now();
  let shown = 0;
  let lastTick = 0;
  while (shown < chars.length) {
    shown = instant ? chars.length : Math.min(chars.length, Math.floor((performance.now() - start) / 18) + 1);
    typed.textContent = chars.slice(0, shown).join("");
    // Keyboard-like ticks, at most ~16 a second so fast typing doesn't turn into a buzz.
    const now = performance.now();
    if (now - lastTick > 60 && chars[shown - 1] !== " ") {
      lastTick = now;
      const pitch = 1800 + Math.random() * 600;
      tone(pitch, pitch * 0.8, 0.02, 0.03, "triangle");
    }
    log.scrollTop = log.scrollHeight;
    if (shown < chars.length) await wait(18);
  }
}

for (const item of QA) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.textContent = item.q;
  chip.addEventListener("click", async () => {
    const refocus = document.activeElement === chip;
    chip.remove();
    const rest = [...questions.children];
    for (const c of rest) c.disabled = true; // one answer at a time
    bubble("bubble-me").textContent = item.q;
    tone(600, 1300, 0.12, 0.1); // rising "send" swoosh
    for (const text of item.a) await reply(text);
    if (item.links) {
      await wait(300);
      const contact = bubble("bubble-them");
      contact.innerHTML = '📩 <a href="mailto:kaansimsek.dev@gmail.com">kaansimsek.dev@gmail.com</a> <span class="copied"></span>';
      // mailto does nothing without a default mail app (common for webmail users), so also copy the address.
      contact.querySelector("a").addEventListener("click", (e) => {
        navigator.clipboard?.writeText(e.currentTarget.textContent).then(
          () => {
            contact.querySelector(".copied").textContent = "· kopyalandı ✓";
            tone(900, 1400, 0.08, 0.08);
          },
          () => {}
        );
      });
      log.scrollTop = log.scrollHeight;
    }
    for (const c of rest) c.disabled = false;
    // The clicked chip is gone; keep keyboard users in the chip row.
    if (refocus) rest[0]?.focus({ preventScroll: true });
  });
  questions.append(chip);
}

// A plain mouse wheel only scrolls vertically; turn it sideways over the question row.
questions.addEventListener(
  "wheel",
  (e) => {
    if (!e.deltaY || questions.scrollWidth <= questions.clientWidth) return;
    e.preventDefault();
    questions.scrollLeft += e.deltaY;
  },
  { passive: false }
);
