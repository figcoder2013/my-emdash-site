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

const type = $("#f-type"), cw = $("#country-wrap");
const sync = () => { cw.hidden = type.value !== "inostranstvo"; };
type.addEventListener("change", sync);
$$("[data-intl]").forEach(a => a.addEventListener("click", () => { type.value = "inostranstvo"; sync(); }));
const t0 = Date.now();
$("#form").addEventListener("submit", async e => {
  e.preventDefault();
  const st = $("#status"), btn = e.target.querySelector("button[type=submit]");
  const show = m => { st.textContent = m; st.classList.add("show"); };
  if (!$("#f-name").value.trim() || !$("#f-contact").value.trim() || !$("#f-ok").checked) {
    show("Unesite ime, kontakt i potvrdite saglasnost, pa pošaljite ponovo."); return;
  }
  btn.disabled = true; show("Šaljem...");
  try {
    const r = await fetch("/api/kontakt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      name: $("#f-name").value, contact: $("#f-contact").value, type: type.value, country: $("#f-country").value,
      msg: $("#f-msg").value, ok: $("#f-ok").checked, website: $("#f-hp").value, ms: Date.now() - t0 }) });
    if (!r.ok) throw new Error();
    e.target.reset(); sync();
    show("Hvala, poruka je poslana. Javit ćemo vam se uskoro.");
  } catch { show("Poruka nije poslana. Pokušajte ponovo ili nazovite ordinaciju."); }
  btn.disabled = false;
});
