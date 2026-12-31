/*
  The opening picture: the river front of Old Billingsgate, cut into 24 slices.
  Each slice shows one hour of the hackathon, from 11:00 on Saturday to 10:00 on Sunday.

  Part 1 draws the building. Part 2 decides what the light looks like at any hour.
  Part 3 puts them together with WebGL. Nothing in this file needs editing to update the site.
*/
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Part 1: the building                                                */
  /* ------------------------------------------------------------------ */

  // Everything is measured in bays. One bay is the width of one of the eleven arches.
  // x runs from the left edge of the building and y runs up from the wharf.
  const PAVILION = 2.6;
  const ARCHES = 11;
  const FRONT = PAVILION * 2 + ARCHES;
  const PEAK = 7.65; // top of the weathervanes
  const DEPTH = 2.7; // how far the wharf piles go down

  // Materials are painted as pure red, green or blue on one of three sheets.
  // The shader reads the sheets back and colours each material for the hour.
  const SHEETS = [
    { brick: [255, 0, 0], stone: [0, 255, 0], roof: [0, 0, 255] },
    { glass: [255, 0, 0], dim: [0, 255, 0], iron: [0, 0, 255] },
    { gold: [255, 0, 0], light: [0, 255, 0], timber: [0, 0, 255] },
  ];

  function drawBuilding(ctx, u, ox, oy, ink, width) {
    const X = (x) => ox + x * u;
    const Y = (y) => oy - y * u;
    const rgba = (m, a) => {
      const c = ink[m] || [0, 0, 0];
      return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    };

    const box = (m, x, y, w, h, a = 1) => {
      const l = Math.round(X(x));
      const r = Math.max(l + 1, Math.round(X(x + w)));
      const b = Math.round(Y(y));
      const t = Math.min(b - 1, Math.round(Y(y + h)));
      ctx.fillStyle = rgba(m, a);
      ctx.fillRect(l, t, r - l, b - t);
    };
    const shape = (m, points, a = 1) => {
      ctx.fillStyle = rgba(m, a);
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.closePath();
      ctx.fill();
    };
    const disc = (m, x, y, r, a = 1) => {
      ctx.fillStyle = rgba(m, a);
      ctx.beginPath();
      ctx.arc(X(x), Y(y), r * u, 0, Math.PI * 2);
      ctx.fill();
    };
    const line = (m, points, w, a = 1) => {
      ctx.strokeStyle = rgba(m, a);
      ctx.lineWidth = Math.max(1, w * u);
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.stroke();
    };
    const fade = (m, x, y, w, h, bottom, top) => {
      const g = ctx.createLinearGradient(0, Y(y), 0, Y(y + h));
      g.addColorStop(0, rgba(m, bottom));
      g.addColorStop(1, rgba(m, top));
      ctx.fillStyle = g;
      ctx.fillRect(X(x), Y(y + h), w * u, h * u);
    };

    const cornice = (x, y, w, h, reach = 0.06) => {
      box("shade", x, y - 0.07, w, 0.07, 0.34);
      box("stone", x - reach * 0.4, y, w + reach * 0.8, h * 0.5);
      box("shade", x - reach * 0.4, y + h * 0.38, w + reach * 0.8, h * 0.14, 0.3);
      box("stone", x - reach, y + h * 0.5, w + reach * 2, h * 0.5);
      box("light", x - reach, y + h * 0.86, w + reach * 2, h * 0.14, 0.7);
    };

    const sash = (cx, y, w, h, pane) => {
      box("stone", cx - w / 2 - 0.09, y - 0.08, w + 0.18, h + 0.17);
      box("light", cx - w / 2 - 0.12, y - 0.1, w + 0.24, 0.05, 0.8);
      box("shade", cx - w / 2 - 0.12, y - 0.13, w + 0.24, 0.03, 0.35);
      shape("stone", [[cx - 0.05, y + h + 0.05], [cx + 0.05, y + h + 0.05], [cx + 0.075, y + h + 0.17], [cx - 0.075, y + h + 0.17]]);
      box(pane, cx - w / 2, y, w, h);
      box("shade", cx - w / 2, y + h - 0.05, w, 0.05, 0.45);
      box("stone", cx - w / 2, y + h * 0.5 - 0.013, w, 0.026);
      box("stone", cx - 0.008, y, 0.016, h, 0.75);
    };

    const bullseye = (cx, y, w, h, r) => {
      const eye = y + h * 0.47;
      shape("stone", [[cx - w * 0.66, y], [cx + w * 0.66, y], [cx + w * 0.56, y + 0.12], [cx + w * 0.44, y + 0.22], [cx - w * 0.44, y + 0.22], [cx - w * 0.56, y + 0.12]]);
      box("stone", cx - w * 0.42, y, w * 0.84, h * 0.8);
      ctx.fillStyle = rgba("stone", 1);
      ctx.beginPath();
      ctx.ellipse(X(cx), Y(y + h * 0.78), w * 0.52 * u, h * 0.2 * u, 0, Math.PI, 0);
      ctx.fill();
      box("light", cx - w * 0.54, y + h * 0.75, w * 1.08, 0.045, 0.8);
      box("shade", cx - w * 0.44, y + h * 0.71, w * 0.88, 0.035, 0.35);
      disc("shade", cx, eye, r + 0.055, 0.3);
      disc("light", cx, eye, r + 0.04, 0.9);
      disc("glass", cx, eye, r);
      line("stone", [[cx, eye - r], [cx, eye + r]], 0.018);
      line("stone", [[cx - r, eye], [cx + r, eye]], 0.018);
      // Finial
      box("stone", cx - 0.04, y + h * 0.96, 0.08, 0.07);
      disc("stone", cx, y + h * 0.96 + 0.12, 0.07);
      shape("stone", [[cx - 0.06, y + h * 0.96 + 0.14], [cx + 0.06, y + h * 0.96 + 0.14], [cx, y + h * 0.96 + 0.28]]);
    };

    // One of the gilded fish on the weathervanes. dir is 1 facing right, -1 facing left.
    const fish = (cx, cy, size, dir) => {
      ctx.save();
      ctx.translate(X(cx), Y(cy));
      ctx.scale(dir * size * u, -size * u);
      ctx.rotate(0.2);
      ctx.fillStyle = rgba("gold", 1);
      ctx.beginPath();
      ctx.moveTo(0.5, 0.0);
      ctx.quadraticCurveTo(0.46, 0.13, 0.28, 0.165);
      const spines = 8;
      for (let i = 0; i < spines; i++) {
        const a = i / spines;
        const x = 0.27 - a * 0.46;
        ctx.lineTo(x - 0.035, 0.27 - a * 0.1);
        ctx.lineTo(x - 0.05, 0.168 - a * 0.06);
      }
      ctx.quadraticCurveTo(-0.3, 0.07, -0.36, 0.035);
      ctx.lineTo(-0.56, 0.17);
      ctx.quadraticCurveTo(-0.48, 0.0, -0.58, -0.17);
      ctx.lineTo(-0.36, -0.03);
      ctx.quadraticCurveTo(-0.2, -0.1, -0.08, -0.12);
      ctx.lineTo(-0.12, -0.2);
      ctx.lineTo(0.03, -0.135);
      ctx.quadraticCurveTo(0.2, -0.15, 0.34, -0.1);
      ctx.lineTo(0.42, -0.13);
      ctx.lineTo(0.41, -0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba("shade", 0.55);
      ctx.beginPath();
      ctx.arc(0.35, 0.05, 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba("shade", 0.35);
      ctx.lineWidth = 0.018;
      ctx.beginPath();
      ctx.arc(0.12, 0.01, 0.15, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    };

    const L = PAVILION;
    const R = PAVILION + ARCHES;

    /* The long curved roof behind the arcade */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(L - 0.05), Y(3.6));
    ctx.bezierCurveTo(X(L + 0.05), Y(4.25), X(L + 0.35), Y(4.62), X(L + 1.05), Y(4.68));
    ctx.lineTo(X(R - 1.05), Y(4.68));
    ctx.bezierCurveTo(X(R - 0.35), Y(4.62), X(R - 0.05), Y(4.25), X(R + 0.05), Y(3.6));
    ctx.closePath();
    ctx.fillStyle = rgba("roof", 1);
    ctx.fill();
    ctx.clip();
    fade("light", L - 0.1, 4.1, ARCHES + 0.2, 0.6, 0, 0.42);
    fade("shade", L - 0.1, 3.6, ARCHES + 0.2, 0.6, 0.42, 0);
    for (let x = L; x <= R; x += 0.2) {
      box("shade", x, 3.6, 0.022, 1.1, 0.26);
      box("light", x + 0.024, 3.6, 0.014, 1.1, 0.2);
    }
    ctx.restore();
    box("light", L + 1.0, 4.65, ARCHES - 2, 0.035, 0.65);

    [1.5, 3.5, 7.5, 9.5].forEach((b) => bullseye(L + b, 3.62, 0.56, 0.86, 0.13));
    bullseye(L + 5.5, 3.62, 0.86, 1.22, 0.2);

    /* The central range */
    box("brick", L, 0, ARCHES, 3.5);
    fade("shade", L, 0, ARCHES, 3.5, 0.16, 0);
    for (let i = 0; i < ARCHES; i++) {
      const cx = L + i + 0.5;
      const spring = 1.32;
      const r = 0.335;

      // Stone ring and keystone round the arch
      ctx.fillStyle = rgba("shade", 0.28);
      ctx.beginPath();
      ctx.arc(X(cx), Y(spring), (r + 0.15) * u, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = rgba("stone", 1);
      ctx.beginPath();
      ctx.arc(X(cx), Y(spring), (r + 0.125) * u, Math.PI, 0);
      ctx.fill();
      for (let k = 1; k < 10; k++) {
        const t = (Math.PI * k) / 10;
        line("shade", [[cx + Math.cos(t) * r, spring + Math.sin(t) * r], [cx + Math.cos(t) * (r + 0.125), spring + Math.sin(t) * (r + 0.125)]], 0.012, 0.3);
      }
      shape("light", [[cx - 0.055, spring + r - 0.02], [cx + 0.055, spring + r - 0.02], [cx + 0.085, spring + r + 0.27], [cx - 0.085, spring + r + 0.27]]);

      // Piers
      [cx - 0.5, cx + r].forEach((x) => {
        const w = 0.5 - r;
        box("stone", x, 0, w, spring);
        for (let y = 0.44; y < 1.15; y += 0.18) box("shade", x, y, w, 0.018, 0.22);
        box("shade", x, 0, w, 0.26, 0.24);
      });
      box("stone", cx - 0.53, spring - 0.1, 0.53 - r + 0.02, 0.12);
      box("stone", cx + r - 0.02, spring - 0.1, 0.53 - r + 0.02, 0.12);
      box("light", cx - 0.53, spring - 0.01, 0.53 - r + 0.02, 0.035, 0.85);
      box("light", cx + r - 0.02, spring - 0.01, 0.53 - r + 0.02, 0.035, 0.85);
      box("shade", cx - 0.5, spring - 0.13, 0.5 - r, 0.03, 0.35);
      box("shade", cx + r, spring - 0.13, 0.5 - r, 0.03, 0.35);

      // Glass, with the iron fan in the head of the arch
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(X(cx - r), Y(0.06));
      ctx.lineTo(X(cx - r), Y(spring));
      ctx.arc(X(cx), Y(spring), r * u, Math.PI, 0);
      ctx.lineTo(X(cx + r), Y(0.06));
      ctx.closePath();
      ctx.fillStyle = rgba("glass", 1);
      ctx.fill();
      ctx.clip();
      fade("shade", cx - r, 1.1, r * 2, 0.6, 0, 0.5);
      for (let k = 1; k < 8; k++) {
        const t = (Math.PI * k) / 8;
        line("iron", [[cx + Math.cos(t) * 0.1, spring + Math.sin(t) * 0.1], [cx + Math.cos(t) * r, spring + Math.sin(t) * r]], 0.016, 0.85);
      }
      ctx.strokeStyle = rgba("iron", 0.85);
      ctx.lineWidth = Math.max(1, 0.018 * u);
      [0.1, 0.22].forEach((q) => {
        ctx.beginPath();
        ctx.arc(X(cx), Y(spring), q * u, Math.PI, 0);
        ctx.stroke();
      });
      box("iron", cx - r, spring - 0.05, r * 2, 0.045);
      [-0.17, 0, 0.17].forEach((q) => box("iron", cx + q - 0.01, 0.06, 0.02, spring - 0.1, 0.8));
      box("iron", cx - r, 0.62, r * 2, 0.022, 0.65);
      ctx.restore();

      sash(cx, 2.36, 0.3, 0.64, i % 4 === 1 ? "dim" : "glass");
    }
    cornice(L, 2.08, ARCHES, 0.13, 0);
    cornice(L, 3.36, ARCHES, 0.3, 0.04);

    /* The pavilions at each end */
    const pavilion = (x, inner) => {
      const mid = x + PAVILION / 2;
      const w = PAVILION;

      // Chimney stack
      const ch = inner > 0 ? x + w - 0.72 : x + 0.14;
      box("stone", ch, 4.6, 0.58, 1.3);
      box("shade", inner > 0 ? ch : ch + 0.29, 4.6, 0.29, 1.3, 0.16);
      box("stone", ch - 0.05, 5.86, 0.68, 0.1);
      box("light", ch - 0.05, 5.94, 0.68, 0.03, 0.8);
      box("stone", ch + 0.06, 5.96, 0.46, 0.14);
      box("shade", ch, 5.5, 0.58, 0.03, 0.35);

      // Lead roof
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(X(x + 0.12), Y(4.85));
      ctx.bezierCurveTo(X(x + 0.2), Y(5.45), X(x + 0.45), Y(5.78), X(x + 0.72), Y(5.86));
      ctx.lineTo(X(x + w - 0.72), Y(5.86));
      ctx.bezierCurveTo(X(x + w - 0.45), Y(5.78), X(x + w - 0.2), Y(5.45), X(x + w - 0.12), Y(4.85));
      ctx.closePath();
      ctx.fillStyle = rgba("roof", 1);
      ctx.fill();
      ctx.clip();
      fade("light", x, 5.3, w, 0.6, 0, 0.42);
      fade("shade", x, 4.8, w, 0.6, 0.4, 0);
      for (let q = -6; q <= 6; q++) {
        const foot = mid + q * 0.2;
        const head = mid + q * 0.125;
        line("shade", [[foot, 4.8], [foot * 0.35 + head * 0.65, 5.5], [head, 5.9]], 0.02, 0.28);
      }
      ctx.restore();

      // Glazed lantern on top
      box("stone", mid - 0.62, 5.83, 1.24, 0.06);
      box("glass", mid - 0.52, 5.89, 1.04, 0.24);
      for (let q = 0; q <= 6; q++) box("roof", mid - 0.53 + q * 0.173, 5.89, 0.028, 0.24);
      shape("roof", [[mid - 0.66, 6.12], [mid + 0.66, 6.12], [mid + 0.1, 6.36], [mid - 0.1, 6.36]]);
      shape("light", [[mid - 0.66, 6.12], [mid + 0.66, 6.12], [mid + 0.6, 6.15], [mid - 0.6, 6.15]], 0.6);

      // Weathervane
      box("iron", mid - 0.022, 6.3, 0.044, 0.98);
      disc("gold", mid, 6.42, 0.055);
      box("iron", mid - 0.34, 6.74, 0.68, 0.03);
      [-1, 1].forEach((s) => {
        ctx.strokeStyle = rgba("iron", 1);
        ctx.lineWidth = Math.max(1, 0.024 * u);
        [0.07, -0.07].forEach((dy) => {
          ctx.beginPath();
          ctx.arc(X(mid + s * 0.12), Y(6.755 + dy), 0.06 * u, 0, Math.PI * 2);
          ctx.stroke();
        });
        box("gold", mid + s * 0.37 - 0.035, 6.69, 0.07, 0.13);
      });
      fish(mid, 7.34, 1.02, inner);

      // Walls
      box("brick", x, 1.2, w, 3.4);
      fade("shade", x, 1.2, w, 3.4, 0.14, 0);
      box("stone", x, 0, w, 1.22);
      for (let y = 0.16; y < 1.2; y += 0.17) box("shade", x, y, w, 0.02, 0.24);
      [0, w - 0.24].forEach((q) => {
        box("stone", x + q, 1.2, 0.24, 3.4);
        box("shade", x + q + (q ? 0 : 0.24), 1.2, 0.02, 3.4, 0.3);
        [2.02, 3.22, 4.4].forEach((y) => {
          box("light", x + q - 0.02, y, 0.28, 0.05, 0.8);
          box("shade", x + q, y - 0.05, 0.24, 0.05, 0.25);
        });
      });

      const windows = [0.62, 1.3, 1.98];
      windows.forEach((q, i) => {
        box("light", x + q - 0.21, 0.1, 0.42, 0.95, 0.5);
        box(i === 1 ? "dim" : "glass", x + q - 0.16, 0.06, 0.32, 0.92);
        box("stone", x + q - 0.008, 0.06, 0.016, 0.92, 0.7);
        box("stone", x + q - 0.16, 0.56, 0.32, 0.022, 0.8);
      });
      [[1.48, 0.56], [2.6, 0.62], [3.76, 0.56]].forEach(([y, h], row) => {
        windows.forEach((q, i) => sash(x + q, y, 0.27, h, (row * 2 + i + (inner > 0 ? 0 : 1)) % 3 === 0 ? "dim" : "glass"));
      });

      cornice(x, 1.2, w, 0.14, 0.05);
      cornice(x, 2.26, w, 0.15, 0.05);
      cornice(x, 3.42, w, 0.16, 0.05);
      cornice(x, 4.5, w, 0.22, 0.1);

      // Balustrade
      box("shade", x, 4.72, w, 0.24, 0.55);
      for (let q = 0.04; q < w; q += 0.085) box("stone", x + q, 4.72, 0.045, 0.22);
      box("stone", x - 0.03, 4.93, w + 0.06, 0.07);
      box("light", x - 0.03, 4.98, w + 0.06, 0.025, 0.8);
      [0, w - 0.2].forEach((q) => {
        box("stone", x + q, 4.7, 0.2, 0.32);
        disc("stone", x + q + 0.1, 5.1, 0.085);
        shape("stone", [[x + q + 0.04, 5.13], [x + q + 0.16, 5.13], [x + q + 0.1, 5.28]]);
      });

      // Dormer in front of the roof
      box("stone", mid - 0.27, 4.72, 0.54, 0.74);
      box("glass", mid - 0.13, 4.94, 0.26, 0.42);
      box("stone", mid - 0.13, 5.14, 0.26, 0.022);
      box("stone", mid - 0.34, 5.44, 0.68, 0.07);
      shape("stone", [[mid - 0.36, 5.51], [mid + 0.36, 5.51], [mid, 5.72]]);
      box("shade", mid - 0.27, 5.41, 0.54, 0.03, 0.35);
      disc("stone", mid, 5.76, 0.055);
    };
    pavilion(0, 1);
    pavilion(R, -1);

    /* The wharf */
    const left = -ox / u;
    const right = (width - ox) / u;
    box("stone", L - 0.1, 0, ARCHES + 0.2, 0.05);
    box("shade", left, -0.3 - DEPTH, right - left, DEPTH + 0.1);
    for (let x = Math.floor(left / 0.46) * 0.46; x < right; x += 0.46) {
      box("timber", x, -0.3 - DEPTH, 0.19, DEPTH + 0.05);
      box("light", x, -0.3 - DEPTH, 0.03, DEPTH + 0.05, 0.22);
      box("shade", x + 0.12, -0.3 - DEPTH, 0.07, DEPTH + 0.05, 0.35);
    }
    box("timber", left, -0.86, right - left, 0.12);
    box("light", left, -0.76, right - left, 0.02, 0.25);
    ctx.strokeStyle = rgba("iron", 0.9);
    ctx.lineWidth = Math.max(1, 0.024 * u);
    for (let x = Math.floor(left / 0.92) * 0.92; x < right; x += 0.92) {
      ctx.beginPath();
      ctx.moveTo(X(x + 0.1), Y(-0.92));
      ctx.quadraticCurveTo(X(x + 0.56), Y(-1.5), X(x + 1.02), Y(-0.92));
      ctx.stroke();
    }
    fade("shade", left, -1.1, right - left, 0.85, 0, 0.6);
    box("stone", left, -0.26, right - left, 0.27);
    box("shade", left, -0.26, right - left, 0.12, 0.3);
    box("light", left, -0.03, right - left, 0.04, 0.9);

    // Lamps along the wharf
    for (let x = L - 5; x < right; x += 3) {
      if (x > 0 && x < FRONT && (x < L || x > R)) continue;
      box("iron", x - 0.022, 0, 0.044, 0.92);
      box("iron", x - 0.06, 0, 0.12, 0.1);
      box("iron", x - 0.09, 0.8, 0.18, 0.024);
      disc("glass", x, 1.0, 0.085);
      box("iron", x - 0.03, 1.07, 0.06, 0.05);
    }
    for (let x = L - 8; x > left; x -= 3) {
      box("iron", x - 0.022, 0, 0.044, 0.92);
      box("iron", x - 0.06, 0, 0.12, 0.1);
      box("iron", x - 0.09, 0.8, 0.18, 0.024);
      disc("glass", x, 1.0, 0.085);
      box("iron", x - 0.03, 1.07, 0.06, 0.05);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Part 2: the light at any hour                                       */
  /* ------------------------------------------------------------------ */

  // Hours count on from Saturday, so 24 is midnight and 35 is 11:00 on Sunday.
  const START = 11;
  const SLICES = 24;

  // Height of the sun and moon in degrees above the horizon, every hour from 11:00 on
  // 20 March 2027 to 11:00 on 21 March, calculated for Old Billingsgate.
  const SUN = [36.4, 38.3, 37.2, 33.2, 27.0, 19.2, 10.5, 1.5, -8.1, -17.0, -25.1, -31.9, -36.5, -38.4, -37.2, -33.2, -26.9, -19.1, -10.3, -0.4, 8.3, 17.2, 25.4, 32.1, 36.8];
  const MOON = [-29.7, -27.4, -22.9, -16.6, -9.1, -0.1, 8.1, 16.9, 25.3, 32.9, 39.0, 42.9, 43.8, 41.5, 36.5, 29.5, 21.3, 12.4, 3.3, -5.9, -14.8, -22.7, -29.3, -34.1, -36.5];

  // Turning points of the tide, estimated from the moon. Good enough for a drawing, not for a boat.
  const TIDE = [[6.4, 0], [12.4, 1], [18.9, 0], [24.8, 1], [31.3, 0], [37.2, 1]];

  // Sky from the horizon up to the top of the picture.
  const SKY = [
    [11.0, "#c3e3f3", "#90c6eb", "#549ddb", "#2a75c1", "#1b5cab"],
    [14.0, "#cbe6f0", "#98cbea", "#58a0da", "#2b75c0", "#1b5baa"],
    [15.4, "#e6e7d3", "#b1d0de", "#669fd2", "#2f72b9", "#1f5aa5"],
    [16.2, "#f8dfa6", "#d2cdbf", "#7a9fc6", "#376db0", "#23549d"],
    [17.0, "#ffca6b", "#f2bd90", "#9d97b2", "#4664a3", "#284b90"],
    [17.7, "#ffa24a", "#f58d63", "#b2728a", "#504f92", "#283c80"],
    [18.2, "#ff7b3f", "#ec6261", "#a65288", "#473f88", "#222f72"],
    [18.8, "#ee5560", "#c0477c", "#743d86", "#353378", "#1a2465"],
    [19.4, "#b04583", "#7f3b88", "#4a3480", "#26296c", "#141d57"],
    [20.2, "#5f3f91", "#44378a", "#2b2f78", "#1a235f", "#0e174b"],
    [21.4, "#2f3a86", "#243174", "#1a2766", "#121c54", "#0a1342"],
    [24.0, "#1f2e74", "#192768", "#13205a", "#0d194c", "#08113d"],
    [27.6, "#22327a", "#1b2a6b", "#14225c", "#0e1a4e", "#08123e"],
    [28.6, "#3d4690", "#2d3a80", "#1e2c6c", "#142058", "#0b1646"],
    [29.3, "#8a6aa6", "#605a9c", "#3d458a", "#222f70", "#122058"],
    [29.8, "#e58f9c", "#b57aa2", "#725f9f", "#364588", "#1a2e6e"],
    [30.2, "#ffab86", "#f093a0", "#a67fae", "#4a5a9f", "#213f85"],
    [30.8, "#ffcb97", "#f8b5a2", "#b59ab9", "#4f6fb0", "#254b98"],
    [31.5, "#ffe3b4", "#efcdb8", "#a6b1ca", "#4579bb", "#2355a3"],
    [32.4, "#e3ebdf", "#b6d3e0", "#70a7d5", "#3278c0", "#1f5aa8"],
    [33.6, "#cbe5ef", "#98cae9", "#5aa0db", "#2b76c1", "#1c5caa"],
    [35.0, "#c3e3f3", "#90c6eb", "#549ddb", "#2a75c1", "#1b5cab"],
  ];

  const MATERIALS = ["brick", "stone", "roof", "glass", "dim", "iron", "gold", "light", "timber", "shade", "waterFar", "waterNear", "disc"];
  const LIGHT = [
    [11.0, "#d9b061", "#f1ebdc", "#7e95ad", "#1b3450", "#233c5a", "#1b2a40", "#f3c044", "#fffdf2", "#5d6f80", "#22344b", "#5a97c8", "#1c4d80", "#ffefb4"],
    [15.0, "#dfb363", "#f6ecd6", "#8295aa", "#1f3650", "#253d5a", "#1d2b40", "#f6c448", "#fffcec", "#617080", "#24354b", "#6396bf", "#1e4d7e", "#ffeba4"],
    [16.4, "#e8b25a", "#ffe9bf", "#8e93a2", "#30394e", "#343f55", "#242c40", "#fdca55", "#fff6d8", "#6e6b74", "#2b3347", "#8f98a8", "#2d4f7b", "#ffe28a"],
    [17.2, "#eba54e", "#ffdaa0", "#97899a", "#43384a", "#443c50", "#2a263b", "#ffcb5c", "#ffeec4", "#76626a", "#332d44", "#b38d8a", "#3b4a78", "#ffd67c"],
    [18.1, "#d97c4b", "#ffb78b", "#8a637f", "#52304a", "#50324f", "#2c1d37", "#ffb353", "#ffd8b0", "#6b4a5b", "#33203f", "#b05e78", "#3c3069", "#ffb46a"],
    [18.8, "#ad5a62", "#dd8f9c", "#6b4d80", "#3b2550", "#3b2753", "#22183a", "#e79b5c", "#f1b8b8", "#533f62", "#271b43", "#7f4279", "#2a2258", "#f7e6da"],
    [19.6, "#6f4a78", "#a077ab", "#483f7c", "#231d50", "#251f54", "#171338", "#c98f66", "#c9a0cd", "#3a325f", "#191640", "#4a3377", "#181a4c", "#faf0dd"],
    [20.6, "#453f7b", "#6c6bad", "#30326f", "#131643", "#171a4b", "#0c0f31", "#b89164", "#9b99d2", "#262a5c", "#0d1138", "#262a6a", "#0c123d", "#fbf3df"],
    [24.0, "#343d79", "#5866aa", "#253070", "#0c1340", "#111a4c", "#070c2c", "#b89c69", "#8c9ad8", "#1b265a", "#080e31", "#152060", "#070d34", "#fcf5e2"],
    [28.2, "#363f7c", "#5b69ad", "#273273", "#0d1542", "#131c4f", "#080d2e", "#b99c6a", "#8f9ddb", "#1d285c", "#090f33", "#182364", "#080f37", "#fbf2df"],
    [29.2, "#5b548e", "#8c88c3", "#434a8b", "#1b2051", "#21275c", "#11163f", "#c39d78", "#b6b0e0", "#323a70", "#131a45", "#4d4d90", "#152054", "#f8e8dc"],
    [29.9, "#a87989", "#dba7b8", "#7472a2", "#373260", "#3b3868", "#201e48", "#ecb184", "#f3cfd6", "#524f79", "#252450", "#a57ba0", "#2f3a76", "#ffd2b0"],
    [30.5, "#d3957f", "#ffcfb7", "#8f88ae", "#413a5f", "#433f68", "#28254a", "#ffc587", "#ffe8d6", "#645d7c", "#2e2b52", "#c896a4", "#3e4e88", "#ffd9a8"],
    [31.3, "#e2ab72", "#ffe6ca", "#8e9ab6", "#30405f", "#344667", "#222e4a", "#ffcf6e", "#fff7e6", "#63708a", "#293853", "#a3b0c4", "#2b578c", "#ffe6a6"],
    [32.6, "#dcb066", "#f6ecdb", "#8398b0", "#203853", "#26405e", "#1d2c43", "#f6c54e", "#fffcf0", "#5e7084", "#24364e", "#6d9fc7", "#1f5086", "#ffeeb0"],
    [35.0, "#d9b061", "#f1ebdc", "#7e95ad", "#1b3450", "#233c5a", "#1b2a40", "#f3c044", "#fffdf2", "#5d6f80", "#22344b", "#5a97c8", "#1c4d80", "#ffefb4"],
  ];

  // Colours are blended in Oklab so that dusk stays rich instead of turning grey.
  const toLab = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const toRgb = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => {
      const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(v, 0), 1 / 2.4) - 0.055;
      return Math.min(1, Math.max(0, c));
    });
  };
  const prepare = (table) => table.map(([t, ...colours]) => [t, colours.map(toLab)]);
  const skyKeys = prepare(SKY);
  const lightKeys = prepare(LIGHT);

  const blend = (keys, t, out) => {
    let k = 0;
    while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
    const [t0, a] = keys[k];
    const [t1, b] = keys[k + 1];
    const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    for (let i = 0; i < a.length; i++) {
      const c = toRgb([0, 1, 2].map((j) => a[i][j] + (b[i][j] - a[i][j]) * f));
      out.set(c, i * 3);
    }
    return out;
  };

  const along = (list, t) => {
    const x = Math.min(list.length - 1.001, Math.max(0, t - START));
    const i = Math.floor(x);
    const f = x - i;
    const p0 = list[Math.max(0, i - 1)];
    const p1 = list[i];
    const p2 = list[i + 1];
    const p3 = list[Math.min(list.length - 1, i + 2)];
    return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)));
  };

  const tideAt = (t) => {
    let k = 0;
    while (k < TIDE.length - 2 && t > TIDE[k + 1][0]) k++;
    const [t0, a] = TIDE[k];
    const [t1, b] = TIDE[k + 1];
    const f = (1 - Math.cos((Math.PI * (t - t0)) / (t1 - t0))) / 2;
    return a + (b - a) * f;
  };

  const ramp = (a, b, x) => {
    const f = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return f * f * (3 - 2 * f);
  };

  /* ------------------------------------------------------------------ */
  /* Part 3: painting it                                                 */
  /* ------------------------------------------------------------------ */

  const VERTEX = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

  const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uSize;       // picture, in device pixels
uniform float uBay;       // one bay, in device pixels
uniform float uDeck;      // top of the wharf, measured down from the top
uniform float uTide;      // waterline, measured down from the top
uniform vec2 uSheet;      // top and height of the painted sheets
uniform float uClock;
uniform float uHour;
uniform float uFoot;       // height of the strip where the hours are written
uniform vec3 uSky[5];
uniform vec3 uInk[13];
uniform vec4 uSun;        // x, y, radius, strength
uniform vec4 uMoon;
uniform sampler2D uSheetA, uSheetB, uSheetC, uGlow;
out vec4 result;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float sea(vec2 m, float x, float y, float r) {
  return 1.0 - smoothstep(r * 0.45, r, distance(m, vec2(x, y)));
}

vec3 sky(float h) {
  float stops[5] = float[5](0.0, 0.13, 0.34, 0.64, 1.0);
  int k = h < stops[1] ? 0 : h < stops[2] ? 1 : h < stops[3] ? 2 : 3;
  float d = stops[k + 1] - stops[k];
  float t = (h - stops[k]) / d;
  vec3 a = uSky[k], b = uSky[k + 1];
  vec3 ta = k > 0 ? (b - uSky[k - 1]) / (stops[k + 1] - stops[k - 1]) * d : b - a;
  vec3 tb = k < 3 ? (uSky[k + 2] - a) / (stops[k + 2] - stops[k]) * d : b - a;
  float t2 = t * t, t3 = t2 * t;
  return (2.0 * t3 - 3.0 * t2 + 1.0) * a + (t3 - 2.0 * t2 + t) * ta + (3.0 * t2 - 2.0 * t3) * b + (t3 - t2) * tb;
}

// Windows come on one by one at dusk and go off again after sunrise.
float lamps(float id) {
  float on = smoothstep(17.35 + id * 1.6, 17.65 + id * 1.6, uHour);
  float off = smoothstep(29.75 + id * 0.9, 30.05 + id * 0.9, uHour);
  return on * (1.0 - off);
}

vec3 scene(vec2 p, float soft) {
  vec3 c = sky(clamp((uDeck - p.y) / uDeck, 0.0, 1.0));

  float sun = distance(p, uSun.xy);
  c += (uInk[12] - c) * uSun.w * 0.42 * exp(-max(sun - uSun.z, 0.0) / (uBay * 0.75));
  c = mix(c, uInk[12], uSun.w * smoothstep(uSun.z + 0.75, uSun.z - 0.75, sun));

  float moon = distance(p, uMoon.xy);
  vec2 m = (p - uMoon.xy) / uMoon.z;
  float seas = sea(m, -0.30, -0.40, 0.36) + sea(m, 0.20, -0.34, 0.26) + sea(m, 0.42, -0.08, 0.30) + sea(m, -0.56, -0.02, 0.38) + sea(m, -0.18, 0.36, 0.28) + sea(m, 0.60, 0.16, 0.20) + sea(m, 0.72, -0.30, 0.13);
  vec3 face = uInk[12] * (1.0 - vec3(0.13, 0.12, 0.09) * min(seas, 1.0));
  c += (uInk[12] - c) * uMoon.w * 0.2 * exp(-max(moon - uMoon.z, 0.0) / (uBay * 0.6));
  c = mix(c, face, uMoon.w * smoothstep(uMoon.z + 0.75, uMoon.z - 0.75, moon));

  float v = (p.y - uSheet.x) / uSheet.y;
  if (v > 0.0 && v < 1.0) {
    vec2 uv = vec2(p.x / uSize.x, v);
    vec4 a = textureLod(uSheetA, uv, soft);
    vec4 b = textureLod(uSheetB, uv, soft);
    vec4 d = textureLod(uSheetC, uv, soft);
    vec4 g = texture(uGlow, uv);
    float shade = max(0.0, a.a - a.r - a.g - a.b - b.r - b.g - b.b - d.r - d.g - d.b);

    float up = (uDeck - p.y) / uBay;
    float lit = lamps(g.g);
    float middle = up < 1.8 ? 1.0 - abs(up - 0.62) * 0.62 : 0.72;
    vec3 lamp = mix(vec3(1.0, 0.60, 0.22), vec3(1.0, 0.90, 0.62), clamp(middle * (0.72 + 0.5 * g.g), 0.0, 1.0));
    vec3 pane = mix(mix(uInk[3], uSky[1], 0.12), lamp, lit);
    vec3 idle = mix(uInk[4], uSky[1], 0.08);

    vec3 wall = a.r * uInk[0] + a.g * uInk[1] + a.b * uInk[2] + b.b * uInk[5] + d.r * uInk[6] + d.g * uInk[7] + d.b * uInk[8] + shade * uInk[9];
    float evening = lamps(0.45);
    float bright = dot(wall, vec3(0.30, 0.55, 0.15));
    float spill = clamp(g.r * evening * 1.25, 0.0, 0.85);
    wall = mix(wall, a.a * vec3(1.0, 0.66, 0.34) * (0.16 + bright * 1.12), spill);
    c = c * (1.0 - a.a) + wall + b.r * pane + b.g * idle;
    c += vec3(0.30, 0.16, 0.05) * g.r * evening * (1.0 - a.a) * 0.6;
  }
  return c;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec3 c;
  if (p.y < uTide) {
    c = scene(p, 0.0);
  } else {
    float d = (p.y - uTide) / uBay;
    float x = p.x / uBay;
    float w = log(1.0 + d * 1.5) * 8.5;
    float n1 = noise(vec2(x * 0.75 + uClock * 0.10, w * 2.1 - uClock * 0.42));
    float n2 = noise(vec2(x * 1.9 - uClock * 0.16, w * 4.6 - uClock * 0.70));
    float n3 = noise(vec2(x * 0.32 + 9.0, w * 1.1 - uClock * 0.22));
    float ripple = n1 * 0.55 + n2 * 0.3 + n3 * 0.15 - 0.5;
    float swell = 0.10 + d * 0.42;
    vec2 q = vec2(p.x + ripple * swell * uBay * 0.9, uTide - d * uBay * 1.28 - ripple * swell * uBay * 1.9);
    q.y = min(q.y, uTide - 1.0);
    vec3 mirror = scene(q, 1.4 + d * 0.5);
    vec3 body = mix(uInk[10], uInk[11], smoothstep(0.0, 1.5, d));
    c = mix(mirror * 0.94, body, mix(0.24, 0.80, smoothstep(0.0, 2.1, d)));
    float foot = smoothstep(uSize.y - max(uBay * 1.7, uFoot * 1.35), uSize.y - uFoot * 0.62, p.y);
    c = mix(c, uInk[11] * 0.92, foot * 0.86);

    // Light catching the tops of the ripples, strongest under the sun or moon
    float crest = smoothstep(0.17, 0.30, ripple);
    float path = uSun.w * exp(-abs(p.x - uSun.x) / (uBay * 0.42)) + uMoon.w * 0.8 * exp(-abs(p.x - uMoon.x) / (uBay * 0.36));
    c = mix(c, uSky[1], crest * 0.16 * (1.0 - foot));
    c = mix(c, uInk[12], smoothstep(0.06, 0.22, ripple) * path * 0.62 * (1.0 - smoothstep(1.4, 3.4, d)) * (1.0 - foot * 0.8));
    c = mix(c, uInk[9], (1.0 - smoothstep(0.0, 0.05, d)) * 0.5);
  }
  // A trace of noise stops the gradients from banding
  c += (hash(gl_FragCoord.xy + fract(uClock)) - 0.5) / 255.0 * 1.5;
  result = vec4(c, 1.0);
}`;

  function open(canvas, options) {
    const still = !!options.still;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: !!options.keep });
    if (!gl) return null;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };

    let where;
    let textures;
    const build = () => {
      const program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, "at");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      where = {};
      ["uSize", "uBay", "uDeck", "uTide", "uSheet", "uClock", "uHour", "uFoot", "uSky", "uInk", "uSun", "uMoon", "uSheetA", "uSheetB", "uSheetC", "uGlow"].forEach((n) => (where[n] = gl.getUniformLocation(program, n)));
      textures = [0, 1, 2, 3].map((i) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i < 3 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      });
      gl.uniform1i(where.uSheetA, 0);
      gl.uniform1i(where.uSheetB, 1);
      gl.uniform1i(where.uSheetC, 2);
      gl.uniform1i(where.uGlow, 3);
      gl.enable(gl.SCISSOR_TEST);
    };

    let view = null; // sizes, all in device pixels

    // Paint the sheets for the current size. Only runs when the picture is resized.
    const layout = () => {
      const place = options.place(); // { width, height, top, foot } in CSS pixels
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, Math.round(place.width * dpr));
      const H = Math.max(1, Math.round(place.height * dpr));
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);

      const below = 3.35; // bays of wharf and river under the building
      const tall = (H - place.top * dpr) / (PEAK + below);
      const wide = Math.max((W * 0.94) / FRONT, 41 * dpr);
      const bay = Math.min(tall, wide);
      const deck = H - below * bay;
      const span = FRONT * bay;
      const left = span < W ? (W - span) / 2 : 0.35 * bay;

      const top = Math.floor(deck - (PEAK + 0.15) * bay);
      const height = Math.ceil((PEAK + 0.15 + DEPTH) * bay);
      const sheet = document.createElement("canvas");
      sheet.width = W;
      sheet.height = height;
      const ctx = sheet.getContext("2d", { willReadFrequently: true });
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      SHEETS.forEach((ink, i) => {
        ctx.clearRect(0, 0, W, height);
        drawBuilding(ctx, bay, left, deck - top, ink, W);
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
        gl.generateMipmap(gl.TEXTURE_2D);
      });

      // A small, soft copy of the lit windows. Red holds the glow and green holds a number for each window.
      const scale = 6;
      const w = Math.ceil(W / scale);
      const h = Math.ceil(height / scale);
      const small = document.createElement("canvas");
      small.width = w;
      small.height = h;
      const s = small.getContext("2d", { willReadFrequently: true });
      drawInto(s, bay / scale, left / scale, (deck - top) / scale, w);
      const pixels = s.getImageData(0, 0, w, h);
      let glow = new Float32Array(w * h);
      for (let i = 0; i < glow.length; i++) glow[i] = pixels.data[i * 4] / 255;
      glow = soften(glow, w, h, Math.max(1, Math.round((bay / scale) * 0.2)));
      const data = new Uint8Array(w * h * 4);
      for (let y = 0; y < h; y++) {
        const up = (deck - top - (y + 0.5) * scale) / bay;
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const across = ((x + 0.5) * scale - left) / bay;
          data[i * 4] = Math.min(255, glow[i] * 255);
          data[i * 4 + 1] = Math.round(windowNumber(across, up) * 255);
          data[i * 4 + 3] = 255;
        }
      }
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.activeTexture(gl.TEXTURE3);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);

      view = { W, H, bay, deck, left, top, height, dpr };
      gl.uniform2f(where.uSize, W, H);
      gl.uniform1f(where.uBay, bay);
      gl.uniform1f(where.uDeck, deck);
      gl.uniform1f(where.uFoot, (place.foot || 0) * dpr);
      gl.uniform2f(where.uSheet, top, height);
      known.fill(NaN);
      if (options.placed) options.placed({ bay: bay / dpr, deck: deck / dpr, left: left / dpr });
    };

    // Just the windows, in white, for the glow
    const drawInto = (ctx, u, ox, oy, width) => drawBuilding(ctx, u, ox, oy, { glass: [255, 0, 0] }, width);

    const soften = (src, w, h, r) => {
      let a = src;
      for (let pass = 0; pass < 3; pass++) {
        const b = new Float32Array(w * h);
        for (let y = 0; y < h; y++) {
          let sum = 0;
          for (let x = -r; x < w; x++) {
            if (x + r < w) sum += a[y * w + x + r];
            if (x - r - 1 >= 0) sum -= a[y * w + x - r - 1];
            if (x >= 0) b[y * w + x] = sum / (2 * r + 1);
          }
        }
        const c = new Float32Array(w * h);
        for (let x = 0; x < w; x++) {
          let sum = 0;
          for (let y = -r; y < h; y++) {
            if (y + r < h) sum += b[(y + r) * w + x];
            if (y - r - 1 >= 0) sum -= b[(y - r - 1) * w + x];
            if (y >= 0) c[y * w + x] = sum / (2 * r + 1);
          }
        }
        a = c;
      }
      return a;
    };

    // Every window gets its own number so they do not all switch on together. The arches come on first.
    const windowNumber = (x, up) => {
      const row = up < 0 ? 0 : up < 1.9 ? 0 : up < 3.4 ? 1 : up < 4.6 ? 2 : 3;
      const col = x < PAVILION ? Math.floor(x / 0.87) : x > PAVILION + ARCHES ? 20 + Math.floor((x - PAVILION - ARCHES) / 0.87) : 4 + Math.floor(x - PAVILION);
      const r = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1;
      return row === 0 ? r * 0.3 : 0.25 + r * 0.7;
    };

    const known = new Float64Array(SLICES).fill(NaN);
    const slices = Array.from({ length: SLICES }, () => ({ sky: new Float32Array(15), ink: new Float32Array(39), sun: new Float32Array(4), moon: new Float32Array(4), tide: 0 }));

    const study = (i, t) => {
      const s = slices[i];
      const { W, bay, deck } = view;
      blend(skyKeys, t, s.sky);
      blend(lightKeys, t, s.ink);
      const x = ((t - START + 0.5) / SLICES) * W;
      const r = Math.min(0.36 * bay, (W / SLICES) * 0.42);
      const lift = (PEAK - 0.45) / 44;
      const sun = along(SUN, t);
      const moon = along(MOON, t);
      s.sun.set([x, deck - sun * lift * bay, r, ramp(-4, -1, sun)]);
      s.moon.set([x, deck - moon * lift * bay, r, ramp(17.4, 18.5, t) * (1 - ramp(29.3, 30.1, t))]);
      s.tide = deck + (1.85 - 1.2 * tideAt(t)) * bay;
      known[i] = t;
    };

    const paint = (times, clock) => {
      if (!view) return;
      gl.uniform1f(where.uClock, clock);
      for (let i = 0; i < SLICES; i++) {
        if (known[i] !== times[i]) study(i, times[i]);
        const s = slices[i];
        const x0 = Math.round((i * view.W) / SLICES);
        const x1 = Math.round(((i + 1) * view.W) / SLICES);
        gl.scissor(x0, 0, x1 - x0, view.H);
        gl.uniform1f(where.uHour, times[i]);
        gl.uniform1f(where.uTide, s.tide);
        gl.uniform3fv(where.uSky, s.sky);
        gl.uniform3fv(where.uInk, s.ink);
        gl.uniform4fv(where.uSun, s.sun);
        gl.uniform4fv(where.uMoon, s.moon);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };

    build();
    layout();

    /* Moving through the day */
    const times = Float64Array.from({ length: SLICES }, (_, i) => (still ? START + i : START));
    let chosen = null;
    let intro = still ? null : { began: null, length: options.intro || 5200 };
    let last = 0;
    let frame = 0;
    let running = false;
    let odd = false;

    const settle = (dt) => {
      let moving = false;
      for (let i = 0; i < SLICES; i++) {
        const goal = START + (chosen === null ? i : chosen);
        const gap = goal - times[i];
        if (Math.abs(gap) < 0.004) {
          times[i] = goal;
          continue;
        }
        moving = true;
        const rate = chosen === null ? 6.5 : 13 / (1 + Math.abs(i - chosen) * 0.24);
        times[i] += gap * (1 - Math.exp(-dt * rate));
      }
      return moving;
    };

    const step = (now) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      let moving = true;
      if (intro) {
        if (intro.began === null) intro.began = now;
        const f = Math.min(1, (now - intro.began) / intro.length);
        const eased = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        const t = START + eased * (SLICES - 1);
        for (let i = 0; i < SLICES; i++) times[i] = Math.min(t, START + i);
        if (f === 1) {
          intro = null;
          if (options.ready) options.ready();
        }
      } else {
        moving = settle(dt);
      }
      last = now;
      odd = !odd;
      if (moving || odd) paint(times, now / 1000); // ripples alone only need half the frames
    };

    const api = {
      play() {
        if (still) return paint(times, 0);
        if (running) return;
        running = true;
        last = performance.now();
        frame = requestAnimationFrame(step);
      },
      pause() {
        running = false;
        cancelAnimationFrame(frame);
      },
      show(hour) {
        if (intro) {
          intro = null;
          if (options.ready) options.ready();
        }
        chosen = hour;
        if (still) {
          for (let i = 0; i < SLICES; i++) times[i] = START + (hour === null ? i : hour);
          paint(times, 0);
        }
      },
      resize() {
        layout();
        paint(times, still ? 0 : performance.now() / 1000);
      },
    };

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      api.pause();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      build();
      layout();
      api.play();
    });
    return api;
  }

  window.Billingsgate = { open, drawBuilding, blend, skyKeys, lightKeys, FRONT, START, SLICES };
})();
