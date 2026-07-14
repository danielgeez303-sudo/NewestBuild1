// MillionaireMindset™ — parody interactions

const prefersReducedMotion =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Reveal on scroll ----------
// Single observer, rootMargin pre-triggers slightly before entry so the
// animation feels natural instead of popping in at the fold.
const revealEls = document.querySelectorAll(".reveal, .reveal-stagger");

// Assign a stagger index to children of any .reveal-stagger container
document.querySelectorAll(".reveal-stagger").forEach((group) => {
  Array.from(group.children).forEach((child, i) => {
    child.style.setProperty("--i", i);
  });
});

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("in"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
}


// ---------- Fake countdown (resets so it never actually ends) ----------
function startCountdown() {
  const el = document.querySelector("[data-countdown]");
  if (!el) return;
  const h = el.querySelector("[data-h]");
  const m = el.querySelector("[data-m]");
  const s = el.querySelector("[data-s]");
  let end = Date.now() + 1000 * 60 * 47;
  let lastSec = -1;
  function tick() {
    let diff = end - Date.now();
    if (diff <= 0) { end = Date.now() + 1000 * 60 * 47; diff = end - Date.now(); }
    const sec = Math.floor(diff / 1000);
    if (sec !== lastSec) {
      lastSec = sec;
      h.textContent = String(Math.floor(diff / 3600000)).padStart(2, "0");
      m.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      s.textContent = String(sec % 60).padStart(2, "0");
    }
  }
  tick();
  let timer = setInterval(tick, 1000);
  // Pause when tab hidden to avoid wasted work
  document.addEventListener("visibilitychange", () => {
    clearInterval(timer);
    if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
  });
}
startCountdown();


// ---------- Fake "just bought" notifications ----------
const buyers = [
  "Kevin from Ohio", "Jessica in Miami", "Anonymous", "Ryan from Toronto",
  "Someone in your area", "Mike from Vegas", "A verified genius", "Priya in Austin",
];
function popToast() {
  const packs = ["Dropship Dynasty", "Crypto Cashflow", "AI Side-Hustle Supreme"];
  const who = buyers[Math.floor(Math.random() * buyers.length)];
  const p = packs[Math.floor(Math.random() * packs.length)];
  const toast = document.createElement("div");
  toast.className = "mm-toast";
  toast.innerHTML = `
    <div style="font-weight:600;">${who} just bought ${p} 🎉</div>
    <div style="color:#8b8ba1; font-size:11px; margin-top:4px;">🚩 This notification is fake. It's called "manufactured social proof."</div>
  `;
  document.body.appendChild(toast);
  // Fade out via CSS class so the exit is smooth & interruptible
  setTimeout(() => toast.classList.add("out"), 5000);
  setTimeout(() => toast.remove(), 5600);
}
if (!document.body.dataset.noToast && !prefersReducedMotion) {
  setTimeout(popToast, 4000);
  setInterval(popToast, 12000);
}
const style = document.createElement("style");
style.textContent = `
  .mm-toast {
    position: fixed; bottom: 20px; left: 20px; z-index: 90;
    background: #14141c; border: 1px solid #26263a; border-left: 3px solid #ff2d95;
    padding: 12px 16px; border-radius: 10px; max-width: 300px;
    font-size: 13px; color: #ececf1; line-height: 1.45;
    box-shadow: 0 20px 40px rgba(0,0,0,0.5);
    transform: translate3d(0, 20px, 0); opacity: 0;
    animation: mmToastIn .4s cubic-bezier(.22,.61,.36,1) forwards;
    cursor: help; will-change: transform, opacity;
  }
  .mm-toast.out { animation: mmToastOut .5s cubic-bezier(.4,0,.2,1) forwards; }
  @keyframes mmToastIn  { to { transform: translate3d(0,0,0); opacity: 1; } }
  @keyframes mmToastOut { to { transform: translate3d(0,10px,0); opacity: 0; } }
`;
document.head.appendChild(style);


// ---------- Modal ----------
function openModal(id) {
  document.getElementById(id)?.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeModal(el) {
  el.closest(".modal-backdrop").classList.remove("open");
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    openModal(btn.dataset.openModal);
  });
});
document.querySelectorAll(".modal-backdrop").forEach((bd) => {
  bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.querySelector(".close") || bd); });
});
document.querySelectorAll(".modal .close").forEach((c) => c.addEventListener("click", () => closeModal(c)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach((bd) => {
      bd.classList.remove("open");
      document.body.style.overflow = "";
    });
  }
});


// ---------- Checkout ----------
const form = document.querySelector("[data-checkout-form]");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("checkout-view").style.display = "none";
    document.getElementById("reveal-view").style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ---------- Pack selection persistence for checkout ----------
document.querySelectorAll("[data-select-pack]").forEach((btn) => {
  btn.addEventListener("click", () => {
    try { localStorage.setItem("mm_selected_pack", btn.dataset.selectPack); } catch (e) {}
  });
});
const packLabel = document.querySelector("[data-selected-pack]");
if (packLabel) {
  try {
    const p = localStorage.getItem("mm_selected_pack");
    if (p) packLabel.textContent = p;
  } catch (e) {}
}
