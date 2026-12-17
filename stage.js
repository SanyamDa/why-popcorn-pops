/* Stage 1: the pan. Runs model.js's game and draws it as pixel art. */
(function () {
  "use strict";
  const M = window.PopModel, Px = window.Px, PAL = Px.PAL;
  const $ = (id) => document.getElementById(id);
  const SPEED = 2;                      // game seconds per real second
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------ sound (off by default) */
  const Sound = (function () {
    let ctx = null, on = false, last = 0, noise = null;
    const btn = $("sound"), label = $("sound-state");
    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return ctx;
    }
    function set(v) {
      on = !!v;
      btn.setAttribute("aria-pressed", String(on));
      label.textContent = on ? "On" : "Off";
      if (on) { const c = ensure(); if (c && c.state === "suspended") c.resume(); }
      document.dispatchEvent(new CustomEvent("popsound", { detail: on }));
    }
    // A pop: a short burst of filtered noise with a few sharp sub-bursts, ~50 ms long.
    function pop(strength) {
      if (!on) return;
      const c = ensure(); if (!c) return;
      const now = c.currentTime;
      if (now - last < 0.035) return;
      last = now;
      const g = c.createGain(), f = c.createBiquadFilter(), src = c.createBufferSource();
      src.buffer = noise;
      f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 1800; f.Q.value = 0.9;
      const a = 0.22 * (strength || 1);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(a, now + 0.002);
      g.gain.exponentialRampToValueAtTime(a * 0.25, now + 0.006);
      g.gain.exponentialRampToValueAtTime(a * 0.7, now + 0.010);
      g.gain.exponentialRampToValueAtTime(a * 0.5, now + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start(now); src.stop(now + 0.07);
    }
    btn.addEventListener("click", () => set(!on));
    return { pop, set, get on() { return on; } };
  })();
  window.PopSound = Sound;

  /* ------------------------------------------------------------ state */
  const canvas = $("pan"), ctx = canvas.getContext("2d");
  const LEVEL_ORDER = ["fresh", "stale", "leaky"];
  let level = "fresh", attempt = 0;
  let g = M.newGame(level, 11);
  let started = false, running = false, tracked = pickTypical();
  let L = null;                // layout
  let flakes = [];             // { k, x, y, vx, vy, rot, vr, landed, shape, flip }
  let fx = [];                 // particles and texts
  let pile = [];               // pile heightmap (art px)
  let visible = true, raf = 0, lastT = 0, flick = 0;
  let firstPopCleared = false;

  function pickTypical() {
    let best = 0, bd = 1e9;
    for (const k of g.kernels) {
      if (k.leaky) continue;
      const d = Math.abs(k.burst - M.BURST.mean) + Math.abs(k.id - 18) * 0.01;
      if (d < bd) { bd = d; best = k.id; }
    }
    return best;
  }

  /* ------------------------------------------------------------ layout */
  function layout() {
    const f = Px.fit(canvas, 88, 2, 4, 190);
    const W = f.w, H = f.h;
    const floorY = H - 36;
    const x0 = 8, x1 = W - 30;
    const xa = x0 + 10, xb = x1 - 10;
    const per = Math.max(8, Math.floor((xb - xa) / 8));
    const pos = [];
    for (let i = 0; i < M.COUNT; i++) {
      const r = Math.floor(i / per), c = i % per;
      const inRow = Math.min(per, M.COUNT - r * per);
      const rowW = inRow * 8;
      const startX = Math.round((xa + xb) / 2 - rowW / 2) + (r % 2 ? 3 : 0);
      pos.push({ x: startX + c * 8, y: floorY - r * 5, r });
    }
    L = { W, H, scale: f.scale, floorY, x0, x1, xa, xb, pos, rows: Math.ceil(M.COUNT / per) };
    pile = new Array(W).fill(0);
    // re-seat landed flakes
    for (const fl of flakes) if (fl.landed) { fl.x = Math.min(xb - 4, Math.max(xa + 4, fl.x)); settle(fl); }
  }
  function surface(x) { return L.floorY - L.rows * 5 - 2 - (pile[Math.round(x)] || 0); }
  function settle(fl) {
    const x = Math.round(fl.x);
    fl.y = surface(x);
    for (let i = x - 5; i <= x + 5; i++) if (i >= 0 && i < pile.length) pile[i] = Math.min(34, (pile[i] || 0) + (Math.abs(i - x) < 3 ? 3 : 2));
  }

  /* ------------------------------------------------------------ drawing */
  function draw() {
    if (!L) return;
    const { W, H, floorY, x0, x1 } = L;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.night; ctx.fillRect(0, 0, W, H);
    // tiled back wall
    ctx.fillStyle = PAL.night2;
    for (let y = 0; y < H - 8; y += 12) ctx.fillRect(0, y, W, 1);
    for (let y = 0; y < H - 8; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) ctx.fillRect(x, y, 1, 12);
    // counter top
    ctx.fillStyle = PAL.night3; ctx.fillRect(0, H - 8, W, 8);
    ctx.fillStyle = PAL.plum; ctx.fillRect(0, H - 8, W, 1);

    // burner and flames
    const bx0 = x0 + 14, bx1 = x1 - 14;
    ctx.fillStyle = PAL.plum; ctx.fillRect(bx0 - 4, H - 12, bx1 - bx0 + 8, 4);
    ctx.fillStyle = PAL.night3; ctx.fillRect(bx0 - 2, H - 11, bx1 - bx0 + 4, 2);
    if (g.heat > 0) {
      const n = Math.max(3, Math.round((bx1 - bx0) / 7));
      const hMax = 2 + g.heat * 2.2;
      for (let i = 0; i < n; i++) {
        const fx0 = Math.round(bx0 + (i + 0.5) * (bx1 - bx0) / n) - 1;
        let h = hMax;
        if (!reduce.matches && running) h = hMax * (0.7 + 0.3 * hash(i * 7 + flick));
        h = Math.max(2, Math.round(Math.min(h, H - 12 - (floorY + 5))));
        const base = H - 12;
        ctx.fillStyle = PAL.flame; ctx.fillRect(fx0 - 1, base - h + 2, 4, h - 2);
        ctx.fillStyle = PAL.gold; ctx.fillRect(fx0, base - h + 1, 2, h - 1);
        ctx.fillStyle = PAL.butter; ctx.fillRect(fx0, base - Math.ceil(h / 2), 2, Math.ceil(h / 2));
      }
    }

    // pan: floor, walls and handle
    const panC = g.pan > M.SMOKE ? PAL.flame : g.pan > 200 ? PAL.rust : g.pan > 120 ? PAL.husk : PAL.plum;
    ctx.fillStyle = PAL.night3; ctx.fillRect(x0 + 4, floorY + 1, x1 - x0 - 8, 4);
    ctx.fillStyle = panC; ctx.fillRect(x0 + 4, floorY + 4, x1 - x0 - 8, 1);
    ctx.fillStyle = PAL.lilac; ctx.fillRect(x0 + 4, floorY + 1, x1 - x0 - 8, 1);
    for (let i = 0; i < 22; i++) {            // slanted walls
      const dx = Math.floor(i / 4);
      ctx.fillStyle = PAL.night3;
      ctx.fillRect(x0 + 4 - dx - 2, floorY + 2 - i, 3, 1);
      ctx.fillRect(x1 - 5 + dx, floorY + 2 - i, 3, 1);
      ctx.fillStyle = PAL.lilac;
      ctx.fillRect(x1 - 5 + dx + 2, floorY + 2 - i, 1, 1);
    }
    ctx.fillStyle = PAL.lilac;
    ctx.fillRect(x0 - 3, floorY - 20, 4, 1); ctx.fillRect(x1 - 1, floorY - 20, 4, 1);
    ctx.fillStyle = PAL.plum; ctx.fillRect(x1 + 3, floorY - 16, 22, 4);    // handle
    ctx.fillStyle = PAL.char; ctx.fillRect(x1 + 9, floorY - 15, 16, 2);

    // raw and burnt kernels, back rows first
    const order = g.kernels.filter((k) => k.state !== "popped" && !flakeOf(k)).sort((a, b) => L.pos[b.id].r - L.pos[a.id].r);
    for (const k of order) drawKernel(k);
    // landed flakes, then flying ones
    for (const fl of flakes) if (fl.landed) drawFlake(fl);
    for (const fl of flakes) if (!fl.landed) drawFlake(fl);

    // particles
    for (const p of fx) {
      if (p.kind === "text") Px.text(ctx, p.s, Math.round(p.x - Px.textWidth(p.s) / 2), Math.round(p.y), p.c);
      else { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w || 1, p.h || 1); }
    }

    // tracked brackets
    const tk = g.kernels[tracked];
    const b = boxOf(tk);
    if (b) brackets(b.x - 2, b.y - 2, b.w + 4, b.h + 4, tk.state === "burnt" ? PAL.flame : PAL.butter);

    // smoke warning
    if (g.pan > M.SMOKE) {
      const show = reduce.matches || !running || (Math.floor(performance.now() / 300) % 2 === 0);
      if (show) {
        ctx.fillStyle = PAL.flame; ctx.fillRect(3, 3, Px.textWidth("SMOKE!") + 4, 9);
        Px.text(ctx, "SMOKE!", 5, 5, PAL.night);
      }
    }
    // game clock in the corner
    Px.text(ctx, clock(g.t), W - Px.textWidth(clock(g.t)) - 4, 4, PAL.lilac);
  }

  function hash(n) { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function flakeOf(k) { return k.state !== "raw" && k.popTime != null; }

  function kernelXY(k) { const p = L.pos[k.id]; return { x: p.x, y: p.y - 9 }; }
  function drawKernel(k) {
    const { x, y } = kernelXY(k);
    let swap = null;
    if (k.state === "burnt") swap = "burnt";
    else {
      const f = Math.max(0, k.P - 1) / k.burst;
      if (f > 0.85) swap = "hot"; else if (f > 0.55) swap = "warm"; else if (k.m < 12) swap = "dry";
    }
    ctx.drawImage(Px.sprite("kernel", swap), x, y);
    if (k.leaky && k.state === "raw") { ctx.fillStyle = PAL.char; ctx.fillRect(x + 2, y + 3, 1, 1); ctx.fillRect(x + 3, y + 4, 1, 1); ctx.fillRect(x + 3, y + 5, 1, 1); }
  }
  function drawFlake(fl) {
    const burnt = fl.k.state === "burnt";
    const name = fl.shape;
    const sz = Px.size(name);
    if (fl.landed || reduce.matches) {
      const spr = Px.sprite(name, burnt ? "burnt" : null, fl.rot90);
      ctx.drawImage(spr, Math.round(fl.x - spr.width / 2), Math.round(fl.y - spr.height));
    } else {
      Px.drawRotated(ctx, name, burnt ? "burnt" : null, fl.x, fl.y - sz.h / 2, fl.rot, 1);
    }
  }
  function boxOf(k) {
    if (!k) return null;
    const fl = flakes.find((f) => f.k === k);
    if (fl) { const s = Px.size(fl.shape); const w = fl.rot90 % 2 ? s.h : s.w, h = fl.rot90 % 2 ? s.w : s.h; return { x: Math.round(fl.x - w / 2), y: Math.round(fl.y - h), w, h }; }
    const { x, y } = kernelXY(k);
    return { x, y, w: 7, h: 9 };
  }
  function brackets(x, y, w, h, c) {
    ctx.fillStyle = c;
    const a = 3;
    ctx.fillRect(x, y, a, 1); ctx.fillRect(x, y, 1, a);
    ctx.fillRect(x + w - a, y, a, 1); ctx.fillRect(x + w - 1, y, 1, a);
    ctx.fillRect(x, y + h - 1, a, 1); ctx.fillRect(x, y + h - a, 1, a);
    ctx.fillRect(x + w - a, y + h - 1, a, 1); ctx.fillRect(x + w - 1, y + h - a, 1, a);
  }

  /* ------------------------------------------------------------ events from the model */
  function onEvents(evs) {
    for (const e of evs) {
      const k = e.k;
      if (e.type === "pop") {
        const { x, y } = kernelXY(k);
        const shape = ["butterfly", "mushroom", "half"][k.shape];
        const fl = { k, x: x + 3, y: y + 9, shape, rot: 0, rot90: k.flip ? 0 : (k.jitter > 0.7 ? 2 : 0), landed: false };
        if (reduce.matches) { fl.x += (k.jitter - 0.5) * 6; fl.landed = true; settle(fl); }
        else {
          const hgt = 10 + k.jitter * 18, gpx = 320;
          fl.vy = -Math.sqrt(2 * gpx * hgt); fl.vx = (k.jitter - 0.5) * 70; fl.vr = (k.flip ? 1 : -1) * (9 + k.jitter * 10); fl.g = gpx;
        }
        flakes.push(fl);
        fx.push({ kind: "text", s: "POP!", x: x + 3, y: y - 8, vy: reduce.matches ? 0 : -14, life: 0.55, c: PAL.butter });
        if (!reduce.matches) {
          for (let i = 0; i < 6; i++) fx.push({ x: x + 3, y: y + 4, vx: (hash(k.id * 13 + i) - 0.5) * 90, vy: -30 - hash(k.id + i * 3) * 60, g: 300, life: 0.4, c: PAL.husk });
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; fx.push({ x: x + 3, y: y + 3, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26 - 8, life: 0.3, c: PAL.steam }); }
        }
        Sound.pop(0.8 + k.jitter * 0.4);
        if (!firstPopCleared && window.Dock) { firstPopCleared = true; window.Dock.clear(1); }
      }
    }
  }

  function tickFx(dt) {
    for (const p of fx) {
      p.life -= dt;
      if (p.vx != null) p.x += p.vx * dt;
      if (p.vy != null) { p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; }
    }
    fx = fx.filter((p) => p.life > 0);
    for (const fl of flakes) {
      if (fl.landed) continue;
      fl.vy += fl.g * dt; fl.x += fl.vx * dt; fl.y += fl.vy * dt; fl.rot += fl.vr * dt;
      fl.x = Math.min(L.xb - 4, Math.max(L.xa + 4, fl.x));
      if (fl.vy > 0 && fl.y >= surface(fl.x)) { fl.landed = true; fl.rot90 = ((Math.round(fl.rot / (Math.PI / 2)) % 4) + 4) % 4; settle(fl); }
    }
    // steam from leaking kernels, smoke from a too-hot pan
    if (!reduce.matches && running) {
      for (const k of g.kernels) {
        if (k.state !== "raw" || !k.leaky || k.P < 2) continue;
        if (Math.random() < dt * 3) { const { x, y } = kernelXY(k); fx.push({ x: x + 2, y: y + 2, vx: (Math.random() - 0.5) * 6, vy: -12, life: 0.7, c: PAL.steam }); }
      }
      if (g.pan > M.SMOKE && Math.random() < dt * 14) {
        const x = L.xa + Math.random() * (L.xb - L.xa);
        fx.push({ x, y: L.floorY - 12, vx: (Math.random() - 0.5) * 4, vy: -16 - Math.random() * 10, life: 1.4, c: Math.random() < 0.5 ? PAL.lilac : PAL.mist, w: 2, h: 2 });
      }
    }
  }

  /* ------------------------------------------------------------ HUD */
  const hud = {};
  function put(id, val) { if (hud[id] !== val) { hud[id] = val; $(id).textContent = val; } }
  function clock(t) { const s = Math.floor(t); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function hiKey() { return "pop11-hi-" + level; }
  const hiCache = {};
  function getHi() {
    if (!(level in hiCache)) { try { hiCache[level] = +localStorage.getItem(hiKey()) || 0; } catch (e) { hiCache[level] = 0; } }
    return hiCache[level];
  }
  function setHi(v) { hiCache[level] = v; try { localStorage.setItem(hiKey(), String(v)); } catch (e) { /* storage blocked */ } }

  function updateHud() {
    const t = M.tally(g);
    put("s-pop", String(t.popped));
    put("s-raw", String(t.raw));
    put("s-burnt", String(t.burnt));
    $("s-burnt").classList.toggle("is-bad", t.burnt > 0);
    put("s-score", String(t.score));
    put("s-hi", String(Math.max(getHi(), 0)));
    put("s-time", clock(g.t));
    put("s-last", g.lastPop == null ? "–" : (g.t - g.lastPop).toFixed(1) + " s");
    put("s-raw-label", g.served ? "Old maids" : "Unpopped");

    put("heat-n", String(g.heat));
    put("heat-t", String(M.HEAT[g.heat]));
    put("pan-t", String(Math.round(g.pan)));
    const meter = $("heat-meter");
    if (meter.dataset.h !== String(g.heat)) {
      meter.dataset.h = String(g.heat);
      [...meter.children].forEach((s, i) => {
        const on = i < g.heat;
        s.classList.toggle("on", on);
        s.style.background = on ? (i < 3 ? PAL.gold : i < 6 ? PAL.rust : PAL.flame) : "";
      });
    }
    const pct = (v) => Math.max(0, Math.min(100, v / 300 * 100)).toFixed(2) + "%";
    $("thermo-pan").style.left = pct(g.pan);

    const k = g.kernels[tracked];
    $("thermo-k").style.left = pct(k.state === "raw" ? k.T : (k.popT || k.T));
    put("k-id", String(k.id + 1).padStart(2, "0"));
    const shownT = k.state === "raw" ? k.T : k.popT != null ? k.popT : k.T;
    put("k-temp", String(Math.round(shownT)));
    const shownP = k.state === "raw" ? k.P : (k.popP != null ? k.popP : k.P);
    put("k-p", shownP.toFixed(1));
    put("k-burst", (k.burst + 1).toFixed(1));
    put("k-m", k.m.toFixed(1));
    put("k-hull", k.leaky ? "Leaky" : "Tight");
    const frac = Math.max(0, shownP) / ((k.burst + 1) * 1.15);
    const gcls = "gauge-fill" + (k.state !== "raw" ? " is-done" : frac > 0.87 * 0.85 ? " is-hot" : frac > 0.87 * 0.55 ? " is-warm" : "");
    const gw = "calc(" + Math.min(100, frac * 100).toFixed(1) + "% - 4px)";
    for (const id of ["k-gauge", "m-gauge"]) { const gf = $(id); gf.style.width = gw; gf.className = gcls; }
    put("m-id", String(k.id + 1).padStart(2, "0"));
    put("m-temp", String(Math.round(shownT)));
    put("m-p", shownP.toFixed(1));
    put("m-burst", (k.burst + 1).toFixed(1));
    let st, cls = "scan-status";
    if (k.state === "burnt") { st = k.popT != null ? "Popped at " + Math.round(k.popT) + " °C, then burnt on the pan." : "Burnt before it popped."; cls += " is-burnt"; }
    else if (k.state === "popped") st = "Popped at " + Math.round(k.popT) + " °C, with steam at " + k.popP.toFixed(1) + " atm." + (k.scorch > 0 ? " Scorching!" : "");
    else if (k.T < 100) st = g.heat ? "Warming up. Below 100 °C the steam can't push back yet." : "Waiting for heat.";
    else if (k.leaky && k.P > 2) { st = "Leaking steam: water down from " + k.m0.toFixed(1) + "% to " + k.m.toFixed(1) + "%."; cls += " is-leak"; }
    else st = "Under pressure: " + Math.round(Math.max(0, k.P - 1) / k.burst * 100) + "% of the way to bursting.";
    put("k-status", st);
    $("k-status").className = cls;

    $("play").textContent = !started ? "Start" : running ? "Pause" : "Resume";
    $("serve").disabled = g.served || !started;
    $("play").disabled = g.served;
    $("step").disabled = g.served;
  }

  /* ------------------------------------------------------------ loop */
  function frame(now) {
    raf = 0;
    const dtReal = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    if (running && !g.served) onEvents(M.step(g, dtReal * SPEED));
    if (!reduce.matches) flick = Math.floor(now / 90);
    tickFx(dtReal);
    draw(); updateHud();
    const busy = running || fx.length || flakes.some((f) => !f.landed);
    if (busy && visible) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  function redraw() { draw(); updateHud(); }

  /* ------------------------------------------------------------ actions */
  const live = $("pan-live");
  let lastSaid = "";
  function say(s) { if (s !== lastSaid) { lastSaid = s; live.textContent = s; } }
  function describeKernel() {
    const k = g.kernels[tracked];
    if (k.state === "popped") return "Kernel " + (k.id + 1) + " popped at " + Math.round(k.popT) + " °C.";
    if (k.state === "burnt") return "Kernel " + (k.id + 1) + " is burnt.";
    return "Kernel " + (k.id + 1) + ": " + Math.round(k.T) + " °C, steam at " + k.P.toFixed(1) + " atm, bursts at " + (k.burst + 1).toFixed(1) + " atm" + (k.leaky ? ", leaky hull." : ".");
  }
  function begin() {
    if (g.served) return;
    if (!started) { started = true; $("press-start").hidden = true; }
  }
  function setHeat(h, announce) {
    if (g.served) return;
    const was = started;
    g.heat = Math.max(0, Math.min(8, h));
    if (!was) { begin(); running = true; }
    kick(); redraw();
    if (announce !== false) say("Burner " + g.heat + ". Pan heading to " + M.HEAT[g.heat] + " °C, now " + Math.round(g.pan) + " °C." + (running ? "" : " Paused."));
  }
  function play() {
    if (g.served) return;
    if (!started) { begin(); if (g.heat === 0) g.heat = 5; running = true; say("Started. Burner " + g.heat + ", pan heading to " + M.HEAT[g.heat] + " °C."); }
    else { running = !running; say(running ? "Resumed." : "Paused at " + clock(g.t) + ". " + M.tally(g).popped + " popped."); }
    kick(); redraw();
  }
  function stepFwd() {
    if (g.served) return;
    if (!started) { begin(); if (g.heat === 0) g.heat = 5; }
    const evs = M.step(g, 5);
    onEvents(evs);
    for (let i = 0; i < 40; i++) tickFx(0.05);       // let flakes land
    kick(); redraw();
    const t = M.tally(g);
    say("Plus 5 seconds: " + clock(g.t) + ". Pan " + Math.round(g.pan) + " °C. " + t.popped + " popped, " + t.burnt + " burnt.");
  }
  function serve() {
    if (g.served || !started) { if (!started) say("Start the burner first."); return; }
    const since = g.lastPop == null ? null : g.t - g.lastPop;
    g.bonus = since != null && since >= 2 && since <= 4 ? 500 : 0;
    g.served = true; running = false;
    const t = M.tally(g);
    const hi = getHi();
    if (t.score > hi) setHi(t.score);
    $("r-pop").textContent = t.popped;
    $("r-raw").textContent = t.raw;
    $("r-burnt").textContent = t.burnt;
    $("r-score").textContent = String(t.score);
    $("r-hi").hidden = !(t.score > hi && t.score > 0);
    const note = (t.bonus ? "Timing bonus +500: you served " + since.toFixed(1) + " s after the last pop. " : "") + verdict(t);
    $("r-note").textContent = note;
    $("result-title").textContent = t.burnt > t.popped ? "Burnt batch" : t.raw === 0 && t.burnt === 0 ? "Perfect batch!" : "Batch served";
    const nxt = LEVEL_ORDER[(LEVEL_ORDER.indexOf(level) + 1) % 3];
    $("next-level").textContent = "Try the " + nxt + " bag";
    $("next-level").dataset.level = nxt;
    $("result").hidden = false;
    redraw();
    $("result-title").focus({ preventScroll: true });
    say("Batch served. " + t.popped + " popped, " + t.raw + " old maids, " + t.burnt + " burnt. Score " + t.score + ". " + note);
  }
  function verdict(t) {
    const since = g.lastPop == null ? null : g.t - g.lastPop;
    const leakyLeft = g.kernels.filter((k) => k.state === "raw" && k.leaky).length;
    const typical = Math.round(M.popTemp(M.BURST.mean));
    if (t.burnt > 0) return "The pan spent " + g.smokeTime.toFixed(0) + " s above the 260 °C smoke line, and " + t.burnt + (t.burnt === 1 ? " kernel" : " kernels") + " burnt. Ease off before the marker reaches the hatched zone.";
    if (t.popped === 0) return "The pan peaked at " + Math.round(g.panMax) + " °C. A typical kernel pops at about " + typical + " °C inside, and kernels lag behind the pan, so turn the burner higher.";
    if (t.raw > 0 && since != null && since < 2) return "You served while kernels were still popping: the last pop was only " + since.toFixed(1) + " s earlier. The Popcorn Board's rule is to wait for 2 seconds between pops.";
    if (t.raw > 0 && level === "leaky" && leakyLeft >= t.raw / 2) return leakyLeft + " of the old maids have leaky hulls. They lost water before their steam could reach the burst point. Heating faster gets more of them there.";
    if (t.raw > 0 && level === "stale" && g.panMax < 205) return "These kernels hold only about 10.5% water, so their steam pushes less hard. The pan peaked at " + Math.round(g.panMax) + " °C; they need it hotter.";
    if (t.raw > 0 && g.panMax < 190) return "The pan peaked at " + Math.round(g.panMax) + " °C. A typical kernel has to reach about " + typical + " °C inside, and kernels lag behind the pan, so many never got there.";
    if (t.raw === 0) return "Every kernel popped and nothing burnt.";
    if (leakyLeft === t.raw) return "The " + (t.raw === 1 ? "kernel" : t.raw + " kernels") + " left over had leaky hulls and lost too much water to build up pressure.";
    return t.raw + " kernels were still short of their burst pressure when you served.";
  }
  function reset(newLevel) {
    if (newLevel) level = newLevel;
    attempt++;
    g = M.newGame(level, 11 + attempt * 7919 + LEVEL_ORDER.indexOf(level) * 101);
    started = false; running = false; flakes = []; fx = [];
    tracked = pickTypical();
    pile = new Array(L ? L.W : 0).fill(0);
    $("press-start").hidden = false; $("result").hidden = true;
    document.querySelectorAll("[data-level]").forEach((b) => { if (b.closest(".levels")) b.setAttribute("aria-pressed", String(b.dataset.level === level)); });
    hud["s-hi"] = null;
    redraw();
    const Lv = M.LEVELS[level];
    say(Lv.name + " loaded: 40 kernels at about " + Lv.m + "% water" + (Lv.leaky > 0.1 ? ", most with leaky hulls." : "."));
  }
  function track(d) {
    tracked = (tracked + d + M.COUNT) % M.COUNT;
    redraw(); say(describeKernel());
  }
  function trackNextRaw() {
    for (let i = 1; i <= M.COUNT; i++) { const j = (tracked + i) % M.COUNT; if (g.kernels[j].state === "raw") { tracked = j; redraw(); say(describeKernel()); return; } }
    say("No unpopped kernels left.");
  }

  /* ------------------------------------------------------------ input */
  $("heat-up").addEventListener("click", () => setHeat(g.heat + 1));
  $("heat-down").addEventListener("click", () => setHeat(g.heat - 1));
  $("play").addEventListener("click", play);
  $("start-big").addEventListener("click", () => { play(); canvas.focus({ preventScroll: true }); });
  $("step").addEventListener("click", stepFwd);
  $("serve").addEventListener("click", serve);
  $("reset").addEventListener("click", () => reset());
  $("again").addEventListener("click", () => { reset(); canvas.focus({ preventScroll: true }); });
  $("next-level").addEventListener("click", (e) => { reset(e.currentTarget.dataset.level || "stale"); canvas.focus({ preventScroll: true }); });
  document.querySelectorAll(".levels [data-level]").forEach((b) => b.addEventListener("click", () => reset(b.dataset.level)));
  $("k-prev").addEventListener("click", () => track(-1));
  $("k-next").addEventListener("click", () => track(1));
  $("k-next-raw").addEventListener("click", trackNextRaw);

  canvas.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k === "ArrowUp") setHeat(g.heat + 1);
    else if (k === "ArrowDown") setHeat(g.heat - 1);
    else if (k === "ArrowLeft") track(-1);
    else if (k === "ArrowRight") track(1);
    else if (k === " " || k === "Spacebar") play();
    else if (k === "s" || k === "S") serve();
    else return;
    e.preventDefault();
  });
  // Mouse acts on press; touch and pen act on click, so a scroll that starts here does nothing.
  let downType = "mouse";
  canvas.addEventListener("pointerdown", (e) => { downType = e.pointerType || "mouse"; if (downType === "mouse") pick(e); });
  canvas.addEventListener("click", (e) => { if (downType !== "mouse") pick(e); });
  function pick(e) {
    if (!L) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / L.scale, y = (e.clientY - r.top) / L.scale;
    let best = -1, bd = 12;
    for (const k of g.kernels) {
      const b = boxOf(k); if (!b) continue;
      const d = Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y);
      if (d < bd) { bd = d; best = k.id; }
    }
    if (best >= 0) { tracked = best; redraw(); say(describeKernel()); }
  }

  /* ------------------------------------------------------------ visibility */
  const io = new IntersectionObserver((ents) => {
    visible = ents[0].isIntersecting && !document.hidden;
    if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0.05 });
  io.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden && canvas.getBoundingClientRect().bottom > 0;
    if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  let rz = 0, lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rz); rz = setTimeout(() => { layout(); redraw(); }, 120);
  });

  /* ------------------------------------------------------------ boot */
  const meter = $("heat-meter");
  for (let i = 0; i < 8; i++) { const s = document.createElement("span"); s.style.height = (10 + i * 3) + "px"; meter.appendChild(s); }
  if (!reduce.matches) $("start-big").classList.add("press-blink");
  function boot() { layout(); redraw(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
  boot();

  // For testing and for the page's own text.
  window.PopStage = { get game() { return g; }, setHeat, play, stepFwd, serve, reset, track, get tracked() { return tracked; } };
})();
