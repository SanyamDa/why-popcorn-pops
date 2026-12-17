/* The smaller interactives, the stage dock and the static pixel figures. */
(function () {
  "use strict";
  const M = window.PopModel, Px = window.Px, PAL = Px.PAL;
  const $ = (id) => document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SVGNS = "http://www.w3.org/2000/svg";
  const fmt1 = (v) => v.toFixed(1);
  const TYP = M.BURST.mean;                       // typical burst pressure, atm above outside
  const T_TYP = Math.round(M.popTemp(TYP));       // °C

  /* ------------------------------------------------------------ numbers in the prose */
  const CALC = {
    popTypical: () => String(T_TYP),
    burstMean: () => fmt1(TYP),
    p150: () => fmt1(M.steamAtm(150)),
    p180: () => fmt1(M.steamAtm(180))
  };
  document.querySelectorAll("[data-calc]").forEach((el) => { const f = CALC[el.dataset.calc]; if (f) el.textContent = f(); });

  /* ------------------------------------------------------------ sprite helpers */
  function spriteURL(name, swap) { return Px.sprite(name, swap).toDataURL(); }
  function fitScale(canvas, artW, artH, maxScale) {
    const avail = Math.max(100, canvas.parentElement.getBoundingClientRect().width - 8);
    const s = Math.max(1, Math.min(maxScale, Math.floor(avail / artW)));
    canvas.width = artW; canvas.height = artH;
    canvas.style.width = artW * s + "px"; canvas.style.height = "auto";
    const c = canvas.getContext("2d"); c.imageSmoothingEnabled = false;
    return c;
  }
  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function svgFor(box, w, h, label) {
    box.textContent = "";
    const s = el("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: "img", "aria-label": label, "shape-rendering": "crispEdges" }, box);
    return s;
  }

  /* ------------------------------------------------------------ the dock */
  const Dock = (function () {
    const cleared = new Set();
    const links = [...document.querySelectorAll(".dock-stages a")];
    const raw = spriteURL("kernel"), popped = spriteURL("butterfly");
    document.querySelector(".dock-chip").style.backgroundImage = `url(${raw})`;
    document.querySelector(".dock-chip").style.backgroundSize = "21px 27px";
    links.forEach((a) => { const i = a.querySelector(".dock-icon"); i.style.backgroundImage = `url(${raw})`; i.style.backgroundSize = "14px 18px"; });
    function clear(n) {
      if (cleared.has(n)) return;
      cleared.add(n);
      const a = links[n - 1]; if (!a) return;
      const i = a.querySelector(".dock-icon");
      i.style.backgroundImage = `url(${popped})`; i.style.backgroundSize = "28px 18px";
      if (!reduce.matches) { i.classList.remove("is-pop"); void i.offsetWidth; i.classList.add("is-pop"); }
      a.querySelector(".dock-state").textContent = "cleared";
      $("dock-n").textContent = String(cleared.size);
      $("foot-n").textContent = String(cleared.size);
    }
    // Reading stages clear when their figure has been on screen.
    const watch = { "cutaway": 2, "sizes": 4 };
    const io = new IntersectionObserver((ents) => {
      for (const e of ents) if (e.isIntersecting) { clear(watch[e.target.id]); io.unobserve(e.target); }
    }, { threshold: 0.6 });
    Object.keys(watch).forEach((id) => io.observe($(id)));
    return { clear };
  })();
  window.Dock = Dock;

  /* ------------------------------------------------------------ title art */
  (function titleArt() {
    const c = $("title-art").getContext("2d");
    c.imageSmoothingEnabled = false;
    // pan rim and oil
    c.fillStyle = PAL.plum; c.fillRect(0, 33, 48, 3);
    c.fillStyle = PAL.lilac; c.fillRect(0, 33, 48, 1);
    // kernels waiting their turn: cool, warm, about to go
    c.drawImage(Px.sprite("kernel"), 2, 24);
    c.drawImage(Px.sprite("kernel", "warm"), 10, 24);
    c.drawImage(Px.sprite("kernel", "hot"), 36, 24);
    // the one that just went
    c.drawImage(Px.sprite("mushroom"), 18, 10);
    c.drawImage(Px.sprite("butterfly"), 31, 2);
    // hull bits and steam
    c.fillStyle = PAL.husk; [[17, 21], [30, 19], [15, 15], [28, 8], [44, 14]].forEach(([x, y]) => c.fillRect(x, y, 1, 1));
    c.fillStyle = PAL.steam; [[16, 9], [14, 11], [31, 13], [33, 15], [22, 22], [26, 23]].forEach(([x, y]) => c.fillRect(x, y, 1, 1));
    // motion ticks under the flying flake
    c.fillStyle = PAL.plum; [[23, 23], [24, 25], [25, 27]].forEach(([x, y]) => c.fillRect(x, y, 2, 1));
    Px.text(c, "POP!", 2, 3, PAL.butter);
  })();

  /* ------------------------------------------------------------ cutaway */
  function drawCutaway() {
    const cv = $("cutaway"), W = 58, H = 66;
    const c = fitScale(cv, W, H, 5);
    const cx = 29, top = 3, mid = 27, tip = 62;
    const half = (y) => {           // half-width of the kernel at row y: round crown, tapering to a tip
      if (y < top || y > tip) return -1;
      if (y <= mid) return 25 * Math.sqrt(Math.max(0, 1 - ((mid - y) / (mid - top + 0.5)) ** 2));
      return 25 - (y - mid) * (22 / (tip - mid));
    };
    const inGerm = (x, y) => ((x - cx) ** 2) / 64 + ((y - 47) ** 2) / 110 < 1;
    for (let y = 0; y < H; y++) {
      const hw = half(y); if (hw < 0) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const edge = Math.min(x - (cx - hw), (cx + hw) - x, y - top, (tip - y) * 3);
        let col;
        if (edge < 1) col = PAL.char;
        else if (edge < 2.5) col = PAL.husk;
        else if (edge < 3.5) col = PAL.rust;
        else if (inGerm(x, y)) col = ((x - cx) ** 2 + (y - 45) ** 2 < 10) ? PAL.butter : PAL.gold;
        else col = ((x + y) % 2 === 0 && edge > 5 && edge < 8) ? PAL.mist : PAL.cream;
        c.fillStyle = col; c.fillRect(x, y, 1, 1);
      }
    }
    c.fillStyle = PAL.char; c.fillRect(cx - 2, tip, 5, 2); c.fillStyle = PAL.husk; c.fillRect(cx - 1, tip, 3, 1);
    // water held in the starch
    c.fillStyle = PAL.steam;
    [[18, 12], [26, 9], [36, 11], [42, 18], [13, 21], [22, 19], [33, 22], [40, 28], [16, 31], [27, 29], [36, 36], [20, 39]].forEach(([x, y]) => c.fillRect(x, y, 2, 2));
    // number tags with short leader lines
    const tag = (n, x, y) => { c.fillStyle = PAL.night; c.fillRect(x - 1, y - 1, 5, 7); Px.text(c, String(n), x, y, PAL.butter); };
    c.fillStyle = PAL.butter; c.fillRect(51, 16, 4, 1);
    tag(1, 54, 13); tag(2, 27, 15); tag(3, 45, 18 + 10); tag(4, 27, 50);
    c.fillStyle = PAL.butter; c.fillRect(42, 29, 2, 1);
  }

  /* ------------------------------------------------------------ before / after sizes */
  function drawSizes() {
    const cv = $("sizes"), W = 150, H = 70;
    const c = fitScale(cv, W, H, 3);
    const PXMM = 4;                                 // art pixels per millimetre
    const base = H - 10;
    const disc = (x0, y0, r, bump, fill, shade, hi) => {
      for (let y = Math.floor(y0 - r * 1.3); y <= y0 + r * 1.3; y++) for (let x = Math.floor(x0 - r * 1.3); x <= x0 + r * 1.3; x++) {
        const dx = x - x0, dy = y - y0, th = Math.atan2(dy, dx);
        const rr = r * (1 + bump * (0.6 * Math.sin(5 * th) + 0.4 * Math.sin(9 * th + 1)));
        const d = Math.hypot(dx, dy);
        if (d > rr) continue;
        let col = fill;
        if (d > rr - 1) col = PAL.char;
        else if (dx + dy > r * 0.55) col = shade;                                   // shaded lower right
        else if (dx + dy > r * 0.25 && (x + y) % 2 === 0) col = shade;              // dithered edge of the shade
        else if (dx + dy < -r * 0.7 && Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.28) col = hi;  // top-left highlight
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    };
    const rk = 3.1 * PXMM, rf = 6.5 * PXMM;
    disc(30, base - rk, rk, 0, PAL.gold, PAL.rust, PAL.butter);
    disc(100, base - rf, rf, 0.07, PAL.cream, PAL.mist, PAL.butter);
    c.fillStyle = PAL.husk; [[88, 36], [112, 44], [96, 54], [107, 28]].forEach(([x, y]) => c.fillRect(x, y, 2, 1));
    c.fillStyle = PAL.plum; c.fillRect(0, base + 1, W, 1);
    // arrow
    c.fillStyle = PAL.butter; c.fillRect(50, base - 14, 14, 2); c.fillRect(62, base - 16, 2, 6); c.fillRect(64, base - 15, 2, 4);
    Px.text(c, "KERNEL", 30 - Px.textWidth("KERNEL") / 2, base + 4, PAL.lilac);
    Px.text(c, "FLAKE", 100 - Px.textWidth("FLAKE") / 2, base + 4, PAL.lilac);
    // 5 mm scale bar
    c.fillStyle = PAL.cream; c.fillRect(4, 10, 5 * PXMM, 1); c.fillRect(4, 8, 1, 4); c.fillRect(4 + 5 * PXMM - 1, 8, 1, 4);
    Px.text(c, "5 MM", 4 + 5 * PXMM + 4, 8, PAL.lilac);
  }

  /* ------------------------------------------------------------ shapes */
  function drawShapes() {
    const cv = $("shapes"), W = 34, H = 15;
    const c = fitScale(cv, W, H, 8);
    c.drawImage(Px.sprite("butterfly"), 1, 4);
    c.drawImage(Px.sprite("mushroom"), 21, 3);
  }

  /* ------------------------------------------------------------ steam gauge */
  const hull = $("hull"), hullOut = $("hull-out");
  let curveDone = false;
  function curveChart() {
    const box = $("curve-chart");
    const w = Math.max(280, Math.floor(box.getBoundingClientRect().width));
    const narrow = w < 520;
    const h = narrow ? 300 : 360;
    const m = { l: narrow ? 40 : 52, r: 14, t: 18, b: 52 };
    const T0 = 100, T1 = 220, P1 = 24;
    const X = (t) => m.l + (t - T0) / (T1 - T0) * (w - m.l - m.r);
    const Y = (p) => m.t + (1 - p / P1) * (h - m.t - m.b);
    const hv = +hull.value, burstAbs = hv + 1, tPop = M.popTemp(hv);
    const s = svgFor(box, w, h, `Steam pressure rising with temperature, from 1 atm at 100 °C to ${fmt1(M.steamAtm(220))} atm at 220 °C. The hull's burst line sits at ${fmt1(burstAbs)} atm, crossing the curve at ${Math.round(tPop)} °C.`);
    // grid
    for (let t = T0; t <= T1; t += 20) {
      el("rect", { x: X(t), y: m.t, width: 1, height: h - m.t - m.b, fill: PAL.night3 }, s);
      el("text", { x: X(t), y: h - m.b + 20, fill: PAL.lilac, "font-size": 13, "text-anchor": "middle" }, s, t);
    }
    for (let p = 0; p <= P1; p += 4) {
      el("rect", { x: m.l, y: Y(p), width: w - m.l - m.r, height: 1, fill: PAL.night3 }, s);
      el("text", { x: m.l - 8, y: Y(p) + 4, fill: PAL.lilac, "font-size": 13, "text-anchor": "end" }, s, p);
    }
    el("text", { x: (m.l + w - m.r) / 2, y: h - 8, fill: PAL.mist, "font-size": 13, "text-anchor": "middle" }, s, "Temperature inside the kernel (°C)");
    el("text", { x: m.l, y: m.t - 6, fill: PAL.mist, "font-size": 13 }, s, "Steam pressure inside (atm)");
    // the 1 atm of air outside
    el("rect", { x: m.l, y: Y(1) - 1, width: w - m.l - m.r, height: 2, fill: PAL.plum }, s);
    // stepped steam curve
    let d = "";
    for (let t = T0; t <= T1; t += 2) {
      const p = Math.min(P1, M.steamAtm(t));
      d += (t === T0 ? "M" + X(t).toFixed(1) + " " + Y(p).toFixed(1) : "H" + X(t).toFixed(1) + " V" + Y(p).toFixed(1)) + " ";
      if (p >= P1) break;
    }
    el("path", { d, fill: "none", stroke: PAL.steam, "stroke-width": 4, "stroke-linejoin": "miter" }, s);
    // typical hull ghost
    if (Math.abs(hv - +TYP.toFixed(1)) > 0.05) {
      el("rect", { x: m.l, y: Y(TYP + 1) - 1, width: w - m.l - m.r, height: 2, fill: PAL.lilac, opacity: 0.6 }, s);
      el("text", { x: m.l + 6, y: Y(TYP + 1) - 6, fill: PAL.lilac, "font-size": 12 }, s, "typical hull");
    }
    // burst line
    const by = Y(burstAbs);
    for (let x = m.l; x < w - m.r; x += 12) el("rect", { x, y: by - 2, width: 8, height: 4, fill: PAL.butter }, s);
    const lbl = "Hull bursts: " + fmt1(burstAbs) + " atm";
    const px = X(tPop);
    const lblRight = px < (m.l + w) / 2;
    el("text", { x: lblRight ? w - m.r : m.l + 8, y: by - 10, fill: PAL.butter, "font-size": 14, "font-weight": 700, "text-anchor": lblRight ? "end" : "start" }, s, lbl);
    // crossing
    for (let y = by + 8; y < h - m.b; y += 8) el("rect", { x: px - 1, y, width: 2, height: 4, fill: PAL.cream }, s);
    el("rect", { x: px - 8, y: by - 8, width: 16, height: 16, fill: PAL.butter, stroke: PAL.char, "stroke-width": 3 }, s);
    const right = px > w * 0.62;
    el("text", { x: right ? px - 8 : px + 8, y: Y(1) - 8, fill: PAL.cream, "font-size": 15, "font-weight": 700, "text-anchor": right ? "end" : "start" }, s, "Pops at " + Math.round(tPop) + " °C");
  }
  function curveRead() {
    const hv = +hull.value, t = Math.round(M.popTemp(hv));
    hullOut.textContent = fmt1(hv) + " atm";
    hull.setAttribute("aria-valuetext", fmt1(hv) + " atm stronger than the air outside: pops at " + t + " °C");
    $("c-burst").textContent = fmt1(hv + 1);
    $("c-temp").textContent = String(t);
    const dd = t - T_TYP;
    $("c-diff").textContent = (dd >= 0 ? "+" : "−") + Math.abs(dd) + " °C";
    curveChart();
  }
  function curveAnswer(guess) {
    if (curveDone) return;
    curveDone = true;
    const t2 = Math.round(M.popTemp(2 * TYP)), d = t2 - T_TYP;
    document.querySelectorAll("#curve-predict .pbtn-choice").forEach((b) => {
      b.disabled = true;
      b.setAttribute("aria-pressed", String(b.dataset.guess === guess));
      if (b.dataset.guess === "200") b.classList.add("is-right");
    });
    $("curve-skip").hidden = true;
    hull.disabled = false;
    hull.value = (2 * TYP).toFixed(1);
    curveRead();
    const v = $("curve-verdict");
    const msg = {
      "345": ["Not that hot", `Steam pressure doesn't grow in step with temperature: around here it roughly doubles every 30 °C. A hull twice as strong pops at about ${t2} °C, only ${d} °C later.`],
      "200": ["Right", `The popping point moves from ${T_TYP} °C to about ${t2} °C, just ${d} °C, because the steam's pressure nearly doubles over that range.`],
      "175": ["Hotter than that", `Steam pressure climbs steeply, but it still takes about ${d} °C more to nearly double it. The kernel pops at about ${t2} °C.`],
      skip: ["Here it is", `With a hull twice as strong, the kernel pops at about ${t2} °C, only ${d} °C later than a typical one.`]
    }[guess];
    v.innerHTML = "";
    const b = document.createElement("span");
    b.className = "badge" + (guess === "200" ? "" : " is-miss"); b.textContent = msg[0];
    v.append(b, document.createTextNode(msg[1] + " Now try other strengths with the slider."));
    Dock.clear(3);
  }
  document.querySelectorAll("#curve-predict .pbtn-choice").forEach((b) => b.addEventListener("click", () => curveAnswer(b.dataset.guess)));
  $("curve-skip").addEventListener("click", () => curveAnswer("skip"));
  hull.addEventListener("input", curveRead);

  /* ------------------------------------------------------------ slow motion */
  const slowCv = $("slow"), slowR = $("slow-frame");
  let sc = null, SW = 160, SH = 80, playing = 0;
  const FPS = 2.9;                                   // frames per ms (2,900 per second)
  function slowLayout() {
    const avail = Math.max(200, slowCv.parentElement.getBoundingClientRect().width - 8);
    const scale = Math.max(2, Math.min(4, Math.floor(avail / 150)));
    SW = Math.min(220, Math.floor(avail / scale)); SH = 84;
    slowCv.width = SW; slowCv.height = SH;
    slowCv.style.width = SW * scale + "px"; slowCv.style.height = SH * scale + "px";
    sc = slowCv.getContext("2d"); sc.imageSmoothingEnabled = false;
  }
  function blob(c, x0, y0, rx, ry, fill, outline) {
    for (let y = Math.floor(y0 - ry - 1); y <= y0 + ry + 1; y++) for (let x = Math.floor(x0 - rx - 1); x <= x0 + rx + 1; x++) {
      const q = ((x - x0) / rx) ** 2 + ((y - y0) / ry) ** 2;
      if (q > 1) continue;
      c.fillStyle = q > 0.78 && outline ? outline : fill;
      c.fillRect(x, y, 1, 1);
    }
  }
  function capsule(c, ax, ay, bx, by, r, fill, edge) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) { const u = i / n; blob(c, ax + (bx - ax) * u, ay + (by - ay) * u, r, r, edge); }
    for (let i = 0; i <= n; i++) { const u = i / n; blob(c, ax + (bx - ax) * u, ay + (by - ay) * u, r - 1, r - 1, fill); }
  }
  function drawSlow(f) {
    const c = sc, W = SW, H = SH;
    const t = f / FPS;                                // ms
    c.fillStyle = PAL.night; c.fillRect(0, 0, W, H);
    for (let y = 3; y < H - 14; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < W; x += 8) { c.fillStyle = PAL.night2; c.fillRect(x, y, 1, 1); }
    const plate = H - 10;
    c.fillStyle = PAL.rust; c.fillRect(0, plate, W, 2);
    c.fillStyle = PAL.flame; for (let x = 0; x < W; x += 3) c.fillRect(x, plate + 2, 2, 1);
    c.fillStyle = PAL.husk; c.fillRect(0, plate + 3, W, H - plate - 3);
    Px.text(c, "350°C PLATE", 3, H - 6, PAL.mist);
    // Geometry: 1 mm ≈ 5 art px. Kernel about 6 mm by 4.5 mm, lying on its side.
    const MM = 5, rx = 15, ry = 11;
    const cx0 = Math.round(W / 2) - 4, rest = plate - ry - 1;
    // lift (px) and tilt (rad) through the phases
    let lift = 0, ang = 0;
    if (f > 30 && f <= 40) lift = (f - 30) / 10 * 2;
    else if (f > 40 && f <= 60) { const u = (f - 40) / 20; lift = 2 + u * u * 7; }
    if (f > 30) ang = Math.min(1, (f - 30) / 30) * 0.5;
    if (f > 60) {
      const tt = t - 60 / FPS;                        // ms since lift-off
      const v0 = Math.sqrt(2 * 9.81 * 0.01) * MM;     // px per ms for a ~1 cm hop (0.44 m/s)
      lift = 9 + v0 * tt - 0.5 * 9.81e-3 * MM * tt * tt;
      ang = 0.5 + 0.1194 * tt;                        // 19 turns per second = 0.119 rad per ms
    }
    // ghost of the starting position
    c.fillStyle = PAL.plum;
    for (let q = 0; q < Math.PI * 2; q += 0.08) { const x = Math.round(cx0 + Math.cos(q) * rx), y = Math.round(rest + Math.sin(q) * ry); if ((x + y) % 2 === 0) c.fillRect(x, y, 1, 1); }
    const cx = cx0, cy = rest - lift, ca = Math.cos(ang), sa = Math.sin(ang);
    const R = (dx, dy) => [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
    // the split sits on the lower left of the hull
    const A = R(-10, 7);
    // the leg: foam pushing out of the split, down and to the left
    let legLen = 0;
    if (f > 8) legLen = Math.min(16, (f - 8) * 0.55);
    if (legLen > 0) {
      const dl = [-0.5, 0.87];
      let F = R(-10 + dl[0] * legLen, 7 + dl[1] * legLen);
      let squash = 0;
      if (f >= 30 && f <= 60) { F = [Math.min(F[0], A[0] - 4), plate - 2]; squash = f <= 44 ? (f - 30) / 14 : Math.max(0, 1 - (f - 44) / 16); }
      if (F[1] > plate - 2) F[1] = plate - 2;
      const r = 3 + Math.min(1, legLen / 10) * 1.5;
      capsule(c, A[0], A[1], F[0], F[1], r, PAL.cream, PAL.mist);
      if (squash > 0) blob(c, F[0], plate - 2, r + 3 * squash, Math.max(1.5, r - 1.5 * squash), PAL.cream, PAL.mist);
    }
    // kernel body
    for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) {
      const q = (x / rx) ** 2 + (y / ry) ** 2;
      if (q > 1) continue;
      const [px, py] = R(x, y);
      c.fillStyle = q > 0.84 ? PAL.char : (x + y < -8 ? PAL.butter : x + y > 8 ? PAL.rust : PAL.gold);
      c.fillRect(Math.round(px), Math.round(py), 1, 1);
      c.fillRect(Math.round(px) + 1, Math.round(py), 1, 1);
    }
    // foam bulging from the split, then from more cracks once airborne
    const bulge = f <= 20 ? f / 20 * 5 : 5 + Math.min(3, (f - 20) * 0.08);
    if (f > 0) { const [bx, by] = R(-11, 5); blob(c, bx, by, bulge, bulge * 0.85, PAL.cream, PAL.mist); }
    if (f > 64) {
      const g = Math.min(1, (f - 64) / 50);
      [[7, -6, 10], [-3, -9, 8], [11, 4, 7]].forEach(([lx, ly, rr]) => { const [bx, by] = R(lx, ly); blob(c, bx, by, rr * g, rr * g * 0.9, PAL.cream, PAL.mist); });
    }
    // the split line
    if (f >= 0) { c.fillStyle = PAL.char; for (let i = 0; i < 7; i++) { const [px, py] = R(-13 + i * 0.6, 2 + i * 1.1); c.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    // hull fragments flying off after lift-off
    if (f > 60) { c.fillStyle = PAL.husk; const k = (f - 60) * 0.4; [[-1, -1.2], [1.2, -1.5], [-1.5, 0.2]].forEach(([u, v], i) => c.fillRect(Math.round(cx + u * k + i * 2), Math.round(cy - 12 + v * k), 2, 1)); }
    // escaping steam: it streams out but pushes nothing
    if (f > 2 && f < 80) { c.fillStyle = PAL.steam; for (let i = 0; i < 8; i++) { const [px, py] = R(-18 - (i % 4) * 3 - f * 0.06, -3 - Math.floor(i / 4) * 3 - (i % 2)); c.fillRect(Math.round(px), Math.round(py), 1, 1); } }
  }
  const PHASES = [
    [0, 0, "The hull has just split along one side. Nothing has moved yet."],
    [1, 19, "Foam starts to push out through the split. Steam escapes too, but the kernel doesn't budge."],
    [20, 33, "6.9 ms: the foam bulges out and grows down toward the plate."],
    [34, 47, "13.8 ms: a leg of foam has hit the plate and is being squashed, like a spring."],
    [48, 59, "The squashed leg springs back and pushes the kernel up."],
    [60, 90, "Lift-off at about 20.7 ms. The kernel is airborne and turning a somersault; the steam jet played no part."]
  ];
  function slowRead(announce) {
    const f = +slowR.value;
    $("slow-hud").textContent = "Frame " + f + " · " + (f / FPS).toFixed(1) + " ms";
    slowR.setAttribute("aria-valuetext", "Frame " + f + ", " + (f / FPS).toFixed(1) + " milliseconds");
    const ph = PHASES.find((p) => f >= p[0] && f <= p[1]);
    $("slow-say").textContent = ph[2];
    document.querySelectorAll("#phases li").forEach((li) => {
      const a = +li.dataset.f, next = li.nextElementSibling ? +li.nextElementSibling.dataset.f : 1e9;
      li.classList.toggle("is-now", f >= a && f < next);
    });
    drawSlow(f);
    if (f >= 60) Dock.clear(5);
    if (announce) $("slow-live").textContent = "Frame " + f + ", " + (f / FPS).toFixed(1) + " ms. " + ph[2];
  }
  function stopPlay(announce) {
    if (playing) { cancelAnimationFrame(playing); playing = 0; }
    $("slow-play").textContent = "Play";
    if (announce) slowRead(true);
  }
  function slowGo(f, announce) { slowR.value = String(Math.max(0, Math.min(90, f))); slowRead(announce); }
  $("slow-back").addEventListener("click", () => { stopPlay(); slowGo(+slowR.value - 1, true); });
  $("slow-fwd").addEventListener("click", () => { stopPlay(); slowGo(+slowR.value + 1, true); });
  slowR.addEventListener("input", () => { stopPlay(); slowRead(false); });
  slowR.addEventListener("change", () => slowRead(true));
  document.querySelectorAll("#phases .phase-btn").forEach((b) => b.addEventListener("click", () => { stopPlay(); slowGo(+b.parentElement.dataset.f, true); }));
  $("slow-play").addEventListener("click", () => {
    if (playing) { stopPlay(true); return; }
    if (reduce.matches) {                           // step to the next key moment instead of animating
      const keys = [0, 20, 40, 60, 90], f = +slowR.value;
      slowGo(keys.find((k) => k > f) ?? 0, true); return;
    }
    let f = +slowR.value >= 90 ? 0 : +slowR.value, last = performance.now();
    $("slow-play").textContent = "Pause";
    const tick = (now) => {
      f += (now - last) / 1000 * 30; last = now;     // 30 camera frames per real second
      if (f >= 90) { slowGo(90, false); playing = 0; stopPlay(true); return; }
      slowGo(Math.floor(f), false);
      playing = requestAnimationFrame(tick);
    };
    playing = requestAnimationFrame(tick);
  });
  new IntersectionObserver((e) => { if (!e[0].isIntersecting) stopPlay(); }).observe(slowCv);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopPlay(); });

  /* ------------------------------------------------------------ the pop sound quiz */
  let soundDone = false;
  function soundChart() {
    const box = $("sound-chart");
    const w = Math.max(280, Math.floor(box.getBoundingClientRect().width));
    const narrow = w < 520;
    const m = { l: narrow ? 74 : 104, r: 14, t: 10, b: 40 };
    const rowH = narrow ? 50 : 56, h = m.t + rowH * 3 + m.b;
    const X = (t) => m.l + t / 180 * (w - m.l - m.r);
    const s = svgFor(box, w, h, "Timeline from 0 to 180 milliseconds. The kernel's first opening at 0 ms is silent. A second crack starts at 100 ms. The pop sound starts at 106 ms and lasts about 50 ms, with sharp bursts at 110, 115 and 121 ms. The kernel is still on the plate when the sound starts.");
    const rows = ["Hull", "Sound", "Kernel"];
    rows.forEach((r, i) => {
      const y = m.t + i * rowH;
      el("rect", { x: m.l, y: y + rowH - 1, width: w - m.l - m.r, height: 1, fill: PAL.night3 }, s);
      el("text", { x: 0, y: y + rowH / 2 + 5, fill: PAL.lilac, "font-size": 13, "font-weight": 700 }, s, r);
    });
    for (let t = 0; t <= 180; t += narrow ? 40 : 20) el("text", { x: X(t), y: h - m.b + 18, fill: PAL.lilac, "font-size": 12, "text-anchor": "middle" }, s, t);
    el("text", { x: w - m.r, y: h - 6, fill: PAL.mist, "font-size": 12, "text-anchor": "end" }, s, "milliseconds (ms)");
    // hull row
    const y0 = m.t;
    el("rect", { x: X(0), y: y0 + 14, width: 10, height: 10, fill: PAL.husk, stroke: PAL.cream, "stroke-width": 2 }, s);
    el("text", { x: X(0) + 16, y: y0 + 24, fill: PAL.mist, "font-size": 13 }, s, narrow ? "1st: silent" : "1st opening: no sound");
    el("rect", { x: X(100) - 5, y: y0 + 14, width: 10, height: 10, fill: PAL.husk, stroke: PAL.cream, "stroke-width": 2 }, s);
    el("text", { x: narrow ? X(100) - 10 : X(100) + 10, y: y0 + (narrow ? 44 : 24), fill: PAL.mist, "font-size": 13, "text-anchor": narrow ? "end" : "start" }, s, "2nd crack");
    // sound row: a sketch of where the pop falls
    const ys = m.t + rowH + rowH / 2;
    for (let t = 106; t <= 156; t += 1.5) {
      const spike = [110, 115, 121].some((b) => Math.abs(t - b) < 1.2);
      const a = spike ? 20 : 4 + 10 * Math.exp(-(t - 106) / 22) * (0.5 + 0.5 * Math.abs(Math.sin(t * 2.3)));
      el("rect", { x: X(t), y: ys - a, width: Math.max(2, X(1.5) - X(0) - 1), height: a * 2, fill: spike ? PAL.butter : PAL.steam }, s);
    }
    el("text", { x: X(158) + 4, y: ys + 5, fill: PAL.butter, "font-size": 13, "font-weight": 700, "text-anchor": narrow ? "end" : "start" }, s, narrow ? "" : "POP");
    // kernel row
    const yk = m.t + rowH * 2 + rowH / 2;
    el("rect", { x: X(0), y: yk - 3, width: X(106) - X(0), height: 6, fill: PAL.plum }, s);
    el("text", { x: X(2), y: yk - 9, fill: PAL.mist, "font-size": 13 }, s, narrow ? "on the plate" : "still on the plate when the pop starts");
    // 6 ms gap marker
    el("rect", { x: X(100), y: m.t + 30, width: 1, height: rowH + 4, fill: PAL.lilac }, s);
    el("rect", { x: X(106), y: m.t + rowH + 6, width: 1, height: rowH + 16, fill: PAL.butter }, s);
    el("text", { x: X(106) - 4, y: m.t + rowH + 14, fill: PAL.lilac, "font-size": 12, "text-anchor": "end" }, s, "6 ms");
  }
  function soundAnswer(guess) {
    if (soundDone) return;
    soundDone = true;
    document.querySelectorAll("#stage-6 .pbtn-choice").forEach((b) => {
      b.disabled = true;
      b.setAttribute("aria-pressed", String(b.dataset.guess === guess));
      if (b.dataset.guess === "steam") b.classList.add("is-right");
    });
    const msg = {
      crack: ["Close, but no", "The cracks were mostly silent. The kernel's first opening made no sound at all, and the pop began 6 ms after the second crack started."],
      land: ["Nope", "The pop started while the kernel was still sitting on the plate, before it had jumped at all, so it can't be the landing."],
      steam: ["Best bet", "That's the researchers' explanation: the sudden rush of steam out of the kernel, which they propose sets the hollows inside the flake ringing."]
    }[guess];
    const v = $("sound-verdict");
    v.innerHTML = "";
    const b = document.createElement("span");
    b.className = "badge" + (guess === "steam" ? "" : " is-miss"); b.textContent = msg[0];
    v.append(b, document.createTextNode(msg[1]));
    $("sound-reveal").hidden = false;
    soundChart();
    Dock.clear(6);
  }
  document.querySelectorAll("#stage-6 .pbtn-choice").forEach((b) => b.addEventListener("click", () => soundAnswer(b.dataset.guess)));
  function hearLabel() { $("hear").textContent = window.PopSound && window.PopSound.on ? "Hear a pop" : "Turn sound on and hear a pop"; }
  $("hear").addEventListener("click", () => {
    const S = window.PopSound; if (!S) return;
    if (!S.on) S.set(true);
    S.pop(1.2);
  });
  document.addEventListener("popsound", hearLabel);
  hearLabel();

  /* ------------------------------------------------------------ moisture lab (measured data) */
  // Srdić et al. 2018, average of four hybrids (text and Fig. 1).
  const MOIST = [
    { m: 10, vol: "15.28", raw: "3.17", say: "Dry. Most kernels still popped (3.17% left over), but they made less than half the popcorn that 14% kernels made: 15.28 against 33.56 cm³ per gram." },
    { m: 12, vol: "27.36", raw: "1.13", say: "A little dry: 27.36 cm³ of popcorn per gram, and 1.13% unpopped." },
    { m: 14, vol: "33.56", raw: "0.62", say: "The sweet spot in this study: the most popcorn (33.56 cm³ per gram) and the fewest old maids (0.62%)." },
    { m: 16, vol: "19.25", raw: "5.91", say: "A little wet. Volume falls to 19.25 cm³ per gram, and 5.91% stay unpopped." },
    { m: 18, vol: "11.0", raw: "15.07", say: "Wet: 11.0 cm³ per gram, with 15.07% unpopped." },
    { m: 20, vol: "8.57", raw: "21.79", say: "Soggy: 8.57 cm³ per gram, and 21.79% stay unpopped, more than one kernel in five." }
  ];
  const moist = $("moist");
  function moistChart() {
    const box = $("moist-chart");
    const w = Math.max(280, Math.floor(box.getBoundingClientRect().width));
    const narrow = w < 520;
    const m = { l: narrow ? 8 : 12, r: 8, t: 30, b: 34 };
    const pH = narrow ? 120 : 140, gap = 54, h = m.t + pH + gap + pH * 0.7 + m.b;
    const sel = MOIST.findIndex((d) => d.m === +moist.value);
    const colW = (w - m.l - m.r) / MOIST.length, bw = Math.min(56, colW * 0.56);
    const s = svgFor(box, w, h, `Bar charts of popcorn volume and unpopped kernels at 10 to 20% moisture. Selected: ${MOIST[sel].m}% moisture, ${MOIST[sel].vol} cm³ per gram, ${MOIST[sel].raw}% unpopped.`);
    el("text", { x: m.l, y: 16, fill: PAL.mist, "font-size": 13, "font-weight": 700 }, s, "Popcorn per gram of kernels (cm³)");
    const yU = m.t + pH + gap;
    el("text", { x: m.l, y: yU - 14, fill: PAL.mist, "font-size": 13, "font-weight": 700 }, s, "Kernels left unpopped (%)");
    MOIST.forEach((d, i) => {
      const cx = m.l + colW * (i + 0.5), on = i === sel;
      const vh = Math.round(+d.vol / 40 * pH / 4) * 4;
      el("rect", { x: cx - bw / 2, y: m.t + pH - vh, width: bw, height: vh, fill: on ? PAL.butter : PAL.plum }, s);
      const uh = Math.max(2, Math.round(+d.raw / 25 * pH * 0.7 / 4) * 4);
      el("rect", { x: cx - bw / 2, y: yU + pH * 0.7 - uh, width: bw, height: uh, fill: on ? PAL.flame : PAL.plum }, s);
      if (on || !narrow) {
        el("text", { x: cx, y: m.t + pH - vh - 6, fill: on ? PAL.butter : PAL.lilac, "font-size": on ? 14 : 12, "font-weight": on ? 700 : 400, "text-anchor": "middle" }, s, d.vol);
        el("text", { x: cx, y: yU + pH * 0.7 - uh - 6, fill: on ? PAL.flame : PAL.lilac, "font-size": on ? 14 : 12, "font-weight": on ? 700 : 400, "text-anchor": "middle" }, s, d.raw);
      }
      el("text", { x: cx, y: h - 10, fill: on ? PAL.cream : PAL.lilac, "font-size": 14, "font-weight": on ? 700 : 400, "text-anchor": "middle" }, s, d.m + "%");
      if (on) el("rect", { x: cx - bw / 2 - 4, y: h - 6, width: bw + 8, height: 4, fill: PAL.butter }, s);
    });
    el("rect", { x: m.l, y: m.t + pH, width: w - m.l - m.r, height: 2, fill: PAL.night3 }, s);
    el("rect", { x: m.l, y: yU + pH * 0.7, width: w - m.l - m.r, height: 2, fill: PAL.night3 }, s);
  }
  function moistRead() {
    const d = MOIST.find((x) => x.m === +moist.value);
    $("moist-out").textContent = d.m + "%";
    moist.setAttribute("aria-valuetext", d.m + "% water: " + d.vol + " cubic centimetres per gram, " + d.raw + "% unpopped");
    $("moist-say").textContent = d.say;
    moistChart();
  }
  moist.addEventListener("input", () => { moistRead(); Dock.clear(7); });

  /* ------------------------------------------------------------ boot and resize */
  function all() { drawCutaway(); drawSizes(); drawShapes(); slowLayout(); slowRead(false); curveRead(); moistRead(); if (soundDone) soundChart(); }
  all();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  let rz = 0, lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rz); rz = setTimeout(all, 150);
  });

  window.PopExtras = { curveAnswer, soundAnswer, slowGo, moistRead };
})();
