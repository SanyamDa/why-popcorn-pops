/* The physics behind every number on the page. No DOM here, so it can be checked in node.

   1. Steam: the vapour pressure of pure water from the IAPWS-IF97 saturation-pressure
      equation (IAPWS R7-97, Region 4, Eq. 30, coefficients from Table 34).
   2. Hull: each kernel bursts when the steam inside pushes a set amount harder than the
      air outside. That amount ("burst pressure") varies from kernel to kernel, as Byrd &
      Perona (2005) assume. Its spread is fitted to Virot & Ponomarenko's (2015) oven test:
      34% popped after 5 min at 170 °C and 96% at 180 °C.
   3. Heating: each kernel's temperature creeps toward the pan's (Newton's law of cooling,
      the heat-transfer assumption in Byrd & Perona 2005).
   4. Dry kernels: water held by starch pushes with less than pure water's vapour pressure
      (water activity, FDA). The factor used here is a made-up smooth rule, not a
      measurement. Leaky hulls lose water in proportion to the pressure inside (also a
      made-up rate; the idea that moisture loss leaves unpopped kernels is Tandjung 2005).
   5. Scoring is a game rule: 100 per popped kernel, minus 100 per burnt one (never below 0),
      plus 500 for serving 2–4 s after the last pop (the Popcorn Board's "2 seconds between pops").
   6. Burning is a game rule, not physics: anything on a pan above 260 °C (500 °F, where
      the Popcorn Board says oil burns) for 6 s of game time counts as burnt. */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------ steam (IAPWS-IF97) */
  const N = [0,
    0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2,
    0.12020824702470e5, -0.32325550322333e7, 0.14915108613530e2,
    -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849,
    0.65017534844798e3];
  const ATM_MPA = 0.101325;      // 1 standard atmosphere = 101.325 kPa (exact)
  const PSI_KPA = 6.894757;      // 1 pound per square inch, kPa (NIST SP 811)
  const BAR_ATM = 100 / 101.325; // 1 bar = 100 kPa

  // Saturation pressure of water in MPa at temperature T in kelvin (IF97 Eq. 30).
  function psatMPa(TK) {
    const th = TK + N[9] / (TK - N[10]);
    const A = th * th + N[1] * th + N[2];
    const B = N[3] * th * th + N[4] * th + N[5];
    const C = N[6] * th * th + N[7] * th + N[8];
    return Math.pow((2 * C) / (-B + Math.sqrt(B * B - 4 * A * C)), 4);
  }
  // In atmospheres, for a temperature in °C (valid 0–374 °C).
  function steamAtm(tC) {
    const t = Math.min(373, Math.max(0, tC));
    return psatMPa(t + 273.15) / ATM_MPA;
  }
  // The temperature (°C) at which pure water's vapour pressure equals pAtm.
  function steamTemp(pAtm) {
    let lo = 0, hi = 373;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (steamAtm(mid) < pAtm) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* ------------------------------------------------------------ hull strength */
  // Inverse of the standard normal CDF (Acklam's rational approximation).
  function probit(p) {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    let q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function normCdf(z) { // Abramowitz & Stegun 7.1.26 via erf
    const s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  }

  // Virot & Ponomarenko 2015, Fig. 1: 17 of 50 popped at 170 °C, 48 of 50 at 180 °C.
  const OVEN = [{ t: 170, f: 17 / 50 }, { t: 180, f: 48 / 50 }];
  // Burst pressure = how much harder (atm) the inside pushes than the outside at the moment
  // the hull fails. Normal spread fitted through the two oven points.
  const BURST = (function () {
    const g1 = steamAtm(OVEN[0].t) - 1, g2 = steamAtm(OVEN[1].t) - 1;
    const z1 = probit(OVEN[0].f), z2 = probit(OVEN[1].f);
    const sd = (g2 - g1) / (z2 - z1);
    return { mean: g1 - z1 * sd, sd };
  })();
  // Temperature at which a sealed, 14%-moisture kernel with this burst pressure pops.
  function popTemp(burstAtm) { return steamTemp(burstAtm + 1); }
  // Fraction of fresh kernels that would pop if held at tC long enough.
  function fractionPopped(tC) { return normCdf((steamAtm(tC) - 1 - BURST.mean) / BURST.sd); }

  /* ------------------------------------------------------------ moisture */
  // Made-up smooth rule: kernels at 13.5% water or more push with pure water's vapour
  // pressure; drier kernels push with less (lower water activity).
  function steamFactor(m) { return m >= 13.5 ? 1 : Math.max(0.2, 1 - 0.09 * (13.5 - m)); }

  /* ------------------------------------------------------------ the game */
  const HEAT = [20, 100, 140, 170, 190, 210, 230, 250, 280]; // burner level -> pan target, °C
  const TAU_PAN = 12;      // s, how fast the pan follows the burner
  const TAU_KERNEL = 22;   // s, typical kernel heating time constant
  const LEAK_SEALED = 0.003, LEAK_LEAKY = 0.04; // % moisture lost per s per atm of overpressure
  const SMOKE = 260;       // °C (500 °F): oil burns (Popcorn Board)
  const SCORCH_LIMIT = 6;  // s above the smoke line before something counts as burnt (game rule)
  const SWEET = [204, 238]; // °C (400–460 °F): Popcorn Board's best popping temperature
  const COUNT = 40;

  const LEVELS = {
    fresh: { name: "Fresh bag", m: 14.0, mSd: 0.4, leaky: 0.05 },
    stale: { name: "Stale bag", m: 10.5, mSd: 0.6, leaky: 0.05 },
    leaky: { name: "Leaky bag", m: 14.0, mSd: 0.4, leaky: 0.6 }
  };

  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

  function newGame(levelKey, seed) {
    const L = LEVELS[levelKey] || LEVELS.fresh;
    const r = rng(seed == null ? 11 : seed);
    const kernels = [];
    const nLeaky = Math.round(L.leaky * COUNT);
    const leakyIdx = new Set();
    while (leakyIdx.size < nLeaky) leakyIdx.add(Math.floor(r() * COUNT));
    for (let i = 0; i < COUNT; i++) {
      const m = Math.min(20, Math.max(6, L.m + L.mSd * gauss(r)));
      const burst = Math.min(BURST.mean + 3.2 * BURST.sd, Math.max(BURST.mean - 3.2 * BURST.sd, BURST.mean + BURST.sd * gauss(r)));
      kernels.push({
        id: i, T: 20, m, m0: m, burst,
        leaky: leakyIdx.has(i),
        tau: TAU_KERNEL * (0.8 + 0.45 * r()),
        P: steamFactor(m) * steamAtm(20),
        state: "raw", scorch: 0, popT: null, popTime: null,
        shape: r() < 0.5 ? 0 : (r() < 0.6 ? 1 : 2), flip: r() < 0.5, jitter: r()
      });
    }
    return {
      level: levelKey in LEVELS ? levelKey : "fresh", t: 0, heat: 0,
      pan: 20, panMax: 20, smokeTime: 0, lastPop: null, kernels, served: false
    };
  }

  // Advance the game by dt seconds of model time. Returns the kernels that popped or burnt.
  function step(g, dt) {
    const events = [];
    if (g.served) return events;
    const sub = Math.max(1, Math.ceil(dt / 0.05));
    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      g.t += h;
      const target = HEAT[g.heat];
      g.pan += (target - g.pan) * (1 - Math.exp(-h / TAU_PAN));
      if (g.pan > g.panMax) g.panMax = g.pan;
      const smoking = g.pan > SMOKE;
      if (smoking) g.smokeTime += h;
      for (const k of g.kernels) {
        if (k.state === "burnt") continue;
        if (k.state === "raw") {
          k.T += (g.pan - k.T) * (1 - Math.exp(-h / k.tau));
          k.P = steamFactor(k.m) * steamAtm(k.T);
          const over = Math.max(0, k.P - 1);
          k.m = Math.max(2, k.m - (k.leaky ? LEAK_LEAKY : LEAK_SEALED) * over * h);
          if (over >= k.burst) {
            k.state = "popped"; k.popT = k.T; k.popTime = g.t; k.popP = k.P;
            g.lastPop = g.t; events.push({ type: "pop", k });
          }
        }
        if (smoking) {
          k.scorch += h;
          if (k.scorch >= SCORCH_LIMIT) { k.state = "burnt"; events.push({ type: "burn", k }); }
        }
      }
    }
    return events;
  }

  function tally(g) {
    let popped = 0, raw = 0, burnt = 0;
    for (const k of g.kernels) { if (k.state === "popped") popped++; else if (k.state === "raw") raw++; else burnt++; }
    return { popped, raw, burnt, bonus: g.bonus || 0, score: Math.max(0, (popped - burnt) * 100) + (g.bonus || 0) };
  }

  const api = {
    steamAtm, steamTemp, psatMPa, popTemp, fractionPopped, steamFactor, probit, normCdf,
    BURST, OVEN, HEAT, SMOKE, SWEET, SCORCH_LIMIT, COUNT, LEVELS, TAU_PAN,
    LEAK_SEALED, LEAK_LEAKY, ATM_MPA, PSI_KPA, BAR_ATM,
    newGame, step, tally
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PopModel = api;
})(typeof window !== "undefined" ? window : globalThis);
