// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The parts fly out of the box, the key turns, the last screw rolls away and the cat sits down
  const pz = [...document.querySelectorAll(".pz")], FR = [[-260, 80, -90], [260, 80, 90], [0, -460, 0], [-420, 0, 0], [420, -120, 30], [-380, -160, -60], [380, -160, 60]];
  function scene(p) {
    const k = part(p, 0.17, 0.68) * 7, op = part(p, 0.13, 0.2), s = part(p, 0.72, 0.84), c = part(p, 0.84, 0.95);
    pz.forEach((g, i) => { const t = part(k, i, i + 0.75), e = 1 - Math.pow(1 - t, 3), [x, y, r] = FR[i]; g.setAttribute("transform", `translate(${(1 - e) * x} ${(1 - e) * y}) rotate(${(1 - e) * r} 300 340)`); g.style.opacity = Math.min(1, t * 4); });
    $("bx").setAttribute("transform", `translate(0 ${op * 20}) scale(1 1)`); $("bx").style.opacity = 1 - op;
    const i = Math.min(6, Math.floor(k)), t = k - i, KX = [190, 410, 300, 200, 390, 170, 430]; $("key").setAttribute("transform", `translate(${KX[i]} 452) rotate(${t * 540})`); $("key").style.opacity = k > 0.2 && k < 6.95 && t > 0.7 ? 1 : 0; $("pg").textContent = Math.min(24, 1 + Math.floor(k * 3.4));
    $("scr").setAttribute("transform", `translate(${250 + s * 270} ${s < 0.45 ? 330 + s / 0.45 * 168 : 498}) rotate(${s * 810})`); $("scr").style.opacity = p > 0.71 ? 1 : 0;
    $("cat").setAttribute("transform", `translate(${660 - c * 360} ${516 - c * 176 - Math.sin(c * Math.PI) * 150})`); $("cat").style.opacity = p > 0.83 ? 1 : 0;
  }
  const AT = [0, 0.26, 0.55, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
