const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function spiral(turns, r0, r1, cx, cy, steps = 360) {
  let d = ""; const max = turns * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * max, r = r0 + (r1 - r0) * Math.pow(i / steps, 1.12);
    d += (i ? "L" : "M") + (cx + r * Math.cos(t)).toFixed(2) + " " + (cy + r * Math.sin(t)).toFixed(2);
  }
  return d;
}
$("#sp1").setAttribute("d", spiral(2.75, 6, 262, 300, 300));
$("#sp2").setAttribute("d", spiral(3.4, 20, 290, 300, 300));
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("stuck", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const mm = $("#mm"), burger = $("#burger");
burger.addEventListener("click", () => { const o = mm.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
$$("#mm a").forEach(a => a.addEventListener("click", () => { mm.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));
const lm = $("#lang-menu"), lbtn = $("#lang-btn"), toast = $("#toast");
let tt;
lbtn.addEventListener("click", e => { e.stopPropagation(); const o = lm.classList.toggle("open"); lbtn.setAttribute("aria-expanded", o); });
document.addEventListener("click", () => { lm.classList.remove("open"); lbtn.setAttribute("aria-expanded", "false"); });
$$("[data-lang]").forEach(b => b.addEventListener("click", () => {
  lm.classList.remove("open");
  if (b.dataset.lang === "bs") return;
  toast.textContent = "Prevod teksta će biti nakon izrade sajta.";
  toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("show"), 3800);
}));
