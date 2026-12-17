/* Pixel art for every canvas on the page, drawn from text maps. All original.
   Colours come from the CSS custom properties in styles.css (one palette, defined once). */
(function (root) {
  "use strict";

  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  const PAL = {
    night: v("--night"), night2: v("--night-2"), night3: v("--night-3"), plum: v("--plum"),
    lilac: v("--lilac"), mist: v("--mist"), cream: v("--cream"), butter: v("--butter"),
    gold: v("--gold"), rust: v("--rust"), husk: v("--husk"), char: v("--char"),
    flame: v("--flame"), steam: v("--steam"), teal: v("--teal"), leaf: v("--leaf")
  };

  // Letter -> palette key. "." is transparent.
  const KEY = {
    o: "char", g: "gold", b: "butter", r: "rust", h: "husk", c: "cream", m: "mist",
    l: "lilac", p: "plum", n: "night3", f: "flame", s: "steam", t: "teal", w: "night2",
    k: "night", e: "leaf"
  };

  const MAPS = {
    kernel: [
      "..ooo..",
      ".obbgo.",
      "obbggro",
      "obgggro",
      "ogggrro",
      ".ogrro.",
      ".orrro.",
      "..oho..",
      "...o..."
    ],
    // Butterfly flake: two lumpy wings around a core, with hull bits.
    butterfly: [
      "....ooo.......",
      "...occco..oo..",
      "..occbcco.occo",
      ".ooccccccoccmo",
      "occcccchccccmo",
      "occbccccccmmo.",
      ".occcccccccmo.",
      "..occcmmocmmo.",
      "...oooo.oooo.."
    ],
    // Mushroom flake: a rough round ball.
    mushroom: [
      "....ooo.....",
      "..oocccooo..",
      ".occbccccco.",
      "occbbccccmco",
      ".occcccchcmo",
      "occcccccccmo",
      "occhcccccmmo",
      ".occcccccmo.",
      "..occmmmmo..",
      "...oooooo..."
    ],
    // Half-butterfly (one-sided flake).
    half: [
      "...ooo...",
      "..occco..",
      ".occbcoo.",
      "occccccmo",
      "occchccmo",
      ".occcmmo.",
      "..ooooo.."
    ]
  };

  // Palette swaps.
  const SWAP = {
    warm: { b: "g", g: "r", r: "h" },
    hot: { b: "r", g: "r", r: "h", o: "f" },
    burnt: { c: "h", m: "o", b: "r", g: "h", r: "o", h: "o" },
    dry: { b: "g", g: "r" }
  };

  const cache = new Map();
  function sprite(name, swap, rot) {
    const key = name + "|" + (swap || "") + "|" + (rot || 0);
    if (cache.has(key)) return cache.get(key);
    let rows = MAPS[name];
    for (let i = 0; i < (rot || 0); i++) rows = rotate90(rows);
    const h = rows.length, w = rows[0].length;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const cx = cv.getContext("2d");
    const sw = swap ? SWAP[swap] : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let ch = rows[y][x];
      if (ch === ".") continue;
      if (sw && sw[ch]) ch = sw[ch];
      cx.fillStyle = PAL[KEY[ch]];
      cx.fillRect(x, y, 1, 1);
    }
    cache.set(key, cv);
    return cv;
  }
  function rotate90(rows) {
    const h = rows.length, w = rows[0].length, out = [];
    for (let x = 0; x < w; x++) { let s = ""; for (let y = h - 1; y >= 0; y--) s += rows[y][x]; out.push(s); }
    return out;
  }

  // Draw a map rotated by any angle with nearest-neighbour sampling (stays pixel-crisp).
  function drawRotated(ctx, name, swap, cx, cy, angle, scale) {
    const rows = MAPS[name], h = rows.length, w = rows[0].length;
    const s = scale || 1, ca = Math.cos(-angle), sa = Math.sin(-angle);
    const R = Math.ceil(Math.hypot(w, h) * s / 2) + 1;
    const sw = swap ? SWAP[swap] : null;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const u = (x * ca - y * sa) / s + w / 2, q = (x * sa + y * ca) / s + h / 2;
      const iu = Math.floor(u), iq = Math.floor(q);
      if (iu < 0 || iq < 0 || iu >= w || iq >= h) continue;
      let ch = rows[iq][iu];
      if (ch === ".") continue;
      if (sw && sw[ch]) ch = sw[ch];
      ctx.fillStyle = PAL[KEY[ch]];
      ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }

  // A 3×5 pixel font for the few words drawn inside canvases.
  const FONT = {
    "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111",
    "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001010010010",
    "8": "111101111101111", "9": "111101111001111", "P": "111101111100100", "O": "111101101101111",
    "!": "010010010000010", "+": "000010111010000", "-": "000000111000000", "S": "111100111001111",
    "T": "111010010010010", "E": "111100111100111", "A": "111101111101101", "M": "101111111101101",
    "L": "100100100100111", "G": "111100101101111", "C": "111100100100111", "K": "101110100110101",
    "R": "110101110101101", "N": "110101101101101", "U": "101101101101111", "B": "110101110101110",
    "H": "101101111101101", "I": "111010010010111", "D": "110101101101110", "W": "101101111111101",
    "Y": "101101010010010", "Z": "111001010100111", " ": "000000000000000", ".": "000000000000010",
    "×": "000101010101000", "°": "111101111000000", "F": "111100111100100", "J": "001001001101111",
    "Q": "111101101111001", ":": "000010000010000", "V": "101101101101010", "X": "101101010101101", "?": "111001011000010"
  };
  function text(ctx, str, x, y, color, scale) {
    const s = scale || 1;
    ctx.fillStyle = color;
    let cx = Math.round(x);
    y = Math.round(y);
    for (const ch of String(str).toUpperCase()) {
      const g = FONT[ch] || FONT["?"];
      for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(cx + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
      cx += 4 * s;
    }
  }
  const textWidth = (str, scale) => String(str).length * 4 * (scale || 1) - (scale || 1);

  // Fit a canvas to its CSS box at an integer scale of art pixels.
  function fit(canvas, artH, minScale, maxScale, wide) {
    const box = canvas.parentElement.getBoundingClientRect();
    const avail = Math.max(120, Math.floor(box.width));
    let scale = Math.max(minScale, Math.min(maxScale, Math.floor(avail / wide)));
    const w = Math.floor(avail / scale);
    canvas.width = w; canvas.height = artH;
    canvas.style.width = w * scale + "px";
    canvas.style.height = artH * scale + "px";
    return { w, h: artH, scale };
  }

  root.Px = { PAL, MAPS, sprite, drawRotated, text, textWidth, fit, size: (n) => ({ w: MAPS[n][0].length, h: MAPS[n].length }) };
})(window);
