/* ============================================================
   model.js — a tiny neural network that really trains.
   Two layers (2 → H → 1), ReLU hidden, sigmoid output,
   binary cross-entropy loss, full-batch gradient descent
   with momentum. Everything below is the actual math.
   ============================================================ */

window.MLP = (function () {
  "use strict";

  /* ---------- seeded randomness so first paint is stable ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(rand) {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /* ---------- datasets, all in the unit square ---------- */
  function makeData(name, perClass) {
    const rand = mulberry32(name === "spiral" ? 7 : name === "circles" ? 21 : 42);
    const pts = [];
    if (name === "circles") {
      for (let c = 0; c < 2; c++) {
        const r0 = c === 0 ? 0.10 : 0.36;
        for (let i = 0; i < perClass; i++) {
          const a = rand() * Math.PI * 2;
          const r = r0 + gauss(rand) * 0.045;
          pts.push({ x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r, c: c });
        }
      }
    } else if (name === "xor") {
      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < perClass; i++) {
          const corner = c === 0 ? (i % 2 ? 1 : 0) : (i % 2 ? 2 : 3);
          const cx = corner === 0 || corner === 2 ? 0.27 : 0.73;
          const cy = corner === 0 || corner === 1 ? 0.27 : 0.73;
          pts.push({ x: cx + gauss(rand) * 0.075, y: cy + gauss(rand) * 0.075, c: c });
        }
      }
    } else {
      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < perClass; i++) {
          const t = i / perClass;
          const r = 0.035 + t * 0.42;
          const a = c * Math.PI + t * 3.1 * Math.PI + gauss(rand) * 0.18;
          pts.push({ x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r, c: c });
        }
      }
    }
    return pts;
  }

  /* ---------- the network ---------- */
  // Flat parameter vector: [w1 (H*2) | b1 (H) | w2 (H) | b2 (1)]
  // Trained with Adam on mean binary cross-entropy.
  function Net(hidden, seed) {
    const rand = mulberry32(seed || 1337);
    const nP = hidden * 4 + 1;
    this.H = hidden;
    this.nP = nP;
    this.P = new Float32Array(nP);
    this.G = new Float32Array(nP);
    this.M = new Float32Array(nP);
    this.V = new Float32Array(nP);
    this.t = 0;
    this.z = new Float32Array(hidden);
    this.h = new Float32Array(hidden);
    const oW1 = 0, oB1 = hidden * 2, oW2 = hidden * 3;
    for (let j = 0; j < hidden; j++) {
      this.P[oW1 + j * 2] = gauss(rand) * 1.1;
      this.P[oW1 + j * 2 + 1] = gauss(rand) * 1.1;
      this.P[oB1 + j] = gauss(rand) * 0.1;
      this.P[oW2 + j] = gauss(rand) * (1 / Math.sqrt(hidden));
    }
    this.P[nP - 1] = 0;
  }

  Net.prototype.forward = function (x, y) {
    const H = this.H, P = this.P, z = this.z, h = this.h;
    const oW1 = 0, oB1 = H * 2, oW2 = H * 3;
    const ax = x - 0.5, ay = y - 0.5;          // centre the unit square on the origin
    let s = P[this.nP - 1];
    for (let j = 0; j < H; j++) {
      const zj = P[oW1 + j * 2] * ax + P[oW1 + j * 2 + 1] * ay + P[oB1 + j];
      z[j] = zj;
      const hj = Math.tanh(zj);
      h[j] = hj;
      s += P[oW2 + j] * hj;
    }
    return 1 / (1 + Math.exp(-s));
  };

  Net.prototype.predict = function (x, y) {
    return this.forward(x, y);
  };

  Net.prototype.step = function (data, lr) {
    const H = this.H, P = this.P, G = this.G, z = this.z, h = this.h;
    const oW1 = 0, oB1 = H * 2, oW2 = H * 3, oB2 = this.nP - 1;
    G.fill(0);
    let loss = 0;
    const n = data.length, eps = 1e-7;
    for (let i = 0; i < n; i++) {
      const d = data[i];
      const p = this.forward(d.x, d.y);
      loss += -(d.c * Math.log(p + eps) + (1 - d.c) * Math.log(1 - p + eps));
      const dOut = p - d.c;                     // dLoss/dlogit
      const ax = d.x - 0.5, ay = d.y - 0.5;
      G[oB2] += dOut;
      for (let j = 0; j < H; j++) {
        G[oW2 + j] += dOut * h[j];
        const dz = dOut * P[oW2 + j] * (1 - h[j] * h[j]);   // d(tanh)/dz = 1 - tanh^2
        G[oW1 + j * 2] += dz * ax;
        G[oW1 + j * 2 + 1] += dz * ay;
        G[oB1 + j] += dz;
      }
    }
    // Adam
    const b1 = 0.9, b2 = 0.999, tiny = 1e-8, M = this.M, V = this.V;
    this.t++;
    const c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
    for (let i = 0; i < this.nP; i++) {
      const g = G[i] / n;                      // mean gradient over the batch
      M[i] = b1 * M[i] + (1 - b1) * g;
      V[i] = b2 * V[i] + (1 - b2) * g * g;
      P[i] -= lr * (M[i] / c1) / (Math.sqrt(V[i] / c2) + tiny);
    }
    return loss / n;
  };

  Net.prototype.accuracy = function (data) {
    let ok = 0;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      if ((this.predict(d.x, d.y) > 0.5 ? 1 : 0) === d.c) ok++;
    }
    return ok / data.length;
  };

  Net.prototype.params = function () {
    return this.nP;
  };

  /* ---------- drawing ---------- */
  const COOL = [91, 140, 255];
  const LIME = [200, 242, 77];
  const RES = 96;

  function createEngine(opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext("2d", { alpha: true });
    const spark = opts.spark || null;
    const sctx = spark ? spark.getContext("2d") : null;
    const off = document.createElement("canvas");
    off.width = RES; off.height = RES;
    const octx = off.getContext("2d");
    const img = octx.createImageData(RES, RES);

    const state = {
      dataset: opts.dataset || "spiral",
      hidden: opts.hidden || 10,
      lr: opts.lr || 0.03,
      stepsPerFrame: opts.stepsPerFrame || 3,
      momentum: 0.9,
      data: [],
      net: null,
      epoch: 0,
      loss: 1,
      acc: 0,
      history: [],
      running: false,
      raf: 0,
      w: 0, h: 0, dpr: 1,
      autoReset: !!opts.autoReset,
      autoResetAfter: opts.autoResetAfter || 2600,
      onStats: opts.onStats || function () {},
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches
    };

    function reset(dataset, hidden) {
      state.dataset = dataset || state.dataset;
      state.hidden = hidden || state.hidden;
      state.data = makeData(state.dataset, opts.perClass || 130);
      state.net = new Net(state.hidden, 1337);
      state.epoch = 0;
      state.loss = 1;
      state.acc = 0;
      state.history = [];
      draw();
      state.onStats(stats());
    }

    function stats() {
      return {
        epoch: state.epoch,
        loss: state.loss,
        acc: state.acc,
        hidden: state.hidden,
        params: state.net ? state.net.params() : 0,
        points: state.data.length,
        running: state.running
      };
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (w !== state.w || h !== state.h) {
        state.w = w; state.h = h; state.dpr = dpr;
        canvas.width = w; canvas.height = h;
        draw();
      }
    }

    function paintBoundary() {
      const net = state.net, d = img.data;
      const N = RES + 1;
      const F = state.field || (state.field = new Float32Array(N * N));
      // sample the model on a (RES+1)² grid
      for (let j = 0; j < N; j++) {
        const y = 1 - j / RES;
        for (let i = 0; i < N; i++) F[j * N + i] = net.predict(i / RES, y);
      }
      // soft fill: how sure is the model in each cell
      for (let py = 0; py < RES; py++) {
        for (let px = 0; px < RES; px++) {
          const p = (F[py * N + px] + F[py * N + px + 1] + F[(py + 1) * N + px] + F[(py + 1) * N + px + 1]) * 0.25;
          const i = (py * RES + px) * 4;
          const edge = Math.min(1, Math.abs(p - 0.5) * 2.2);
          const col = p > 0.5 ? LIME : COOL;
          d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
          d[i + 3] = 3 + 13 * edge;
        }
      }
      octx.putImageData(img, 0, 0);

      // marching squares: the p = 0.5 contour as clean vector segments
      const segs = [];
      const edge = (x1, y1, v1, x2, y2, v2) => {
        const t = (0.5 - v1) / (v2 - v1);
        segs.push(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
      };
      for (let j = 0; j < RES; j++) {
        for (let i = 0; i < RES; i++) {
          const v00 = F[j * N + i], v10 = F[j * N + i + 1],
                v11 = F[(j + 1) * N + i + 1], v01 = F[(j + 1) * N + i];
          const pts = [];
          const cross = (a, b) => (a < 0.5) !== (b < 0.5);
          if (cross(v00, v10)) pts.push(edge(i, j, v00, i + 1, j, v10), segs.length, i, j);
          if (cross(v10, v11)) pts.push(edge(i + 1, j, v10, i + 1, j + 1, v11), segs.length, i, j);
          if (cross(v01, v11)) pts.push(edge(i, j + 1, v01, i + 1, j + 1, v11), segs.length, i, j);
          if (cross(v00, v01)) pts.push(edge(i, j, v00, i, j + 1, v01), segs.length, i, j);
        }
      }
      state.segs = segs;
    }

    function draw() {
      if (!state.net || !state.w) return;
      const W = state.w, H = state.h, dpr = state.dpr;
      ctx.clearRect(0, 0, W, H);

      // decision field, recomputed on alternating frames to stay light
      state.frame = (state.frame || 0) + 1;
      if (state.frame % 2 === 1 || !state.ready) { paintBoundary(); state.ready = true; }
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, W, H);

      // the decision boundary, stroked as a vector path
      if (state.segs && state.segs.length) {
        const sg = state.segs, sx = W / RES, sy = H / RES;
        ctx.beginPath();
        for (let i = 0; i < sg.length; i += 4) {
          ctx.moveTo(sg[i] * sx, sg[i + 1] * sy);
          ctx.lineTo(sg[i + 2] * sx, sg[i + 3] * sy);
        }
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(200,242,77,0.12)";
        ctx.lineWidth = 5 * dpr;
        ctx.stroke();
        ctx.strokeStyle = "rgba(244,242,236,0.85)";
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();
      }

      // faint grid
      ctx.strokeStyle = "rgba(234,231,223,0.05)";
      ctx.lineWidth = 1;
      const step = W / 6;
      ctx.beginPath();
      for (let i = 1; i < 6; i++) {
        ctx.moveTo(Math.round(i * step) + 0.5, 0);
        ctx.lineTo(Math.round(i * step) + 0.5, H);
        ctx.moveTo(0, Math.round(i * step) + 0.5);
        ctx.lineTo(W, Math.round(i * step) + 0.5);
      }
      ctx.stroke();

      // data points
      const r = Math.max(2, 3.1 * dpr);
      for (let i = 0; i < state.data.length; i++) {
        const d = state.data[i];
        ctx.beginPath();
        ctx.arc(d.x * W, (1 - d.y) * H, r, 0, Math.PI * 2);
        ctx.fillStyle = d.c ? "rgb(200,242,77)" : "rgb(91,140,255)";
        ctx.fill();
        ctx.lineWidth = 1.2 * dpr;
        ctx.strokeStyle = "rgba(6,7,10,0.85)";
        ctx.stroke();
      }

      // ghost point under the cursor, in the colour of the class being placed
      if (state.cursor) {
        const c = state.cursor;
        ctx.beginPath();
        ctx.arc(c.x * W, (1 - c.y) * H, r * 1.7, 0, Math.PI * 2);
        ctx.setLineDash([2.5 * dpr, 3 * dpr]);
        ctx.strokeStyle = c.c ? "rgba(200,242,77,.9)" : "rgba(91,140,255,.9)";
        ctx.lineWidth = 1.2 * dpr;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (spark) drawSpark();
    }

    function drawSpark() {
      const W = spark.clientWidth || 120, H = spark.clientHeight || 36;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (spark.width !== Math.round(W * dpr) || spark.height !== Math.round(H * dpr)) {
        spark.width = Math.round(W * dpr); spark.height = Math.round(H * dpr);
      }
      sctx.clearRect(0, 0, spark.width, spark.height);
      const hist = state.history;
      if (hist.length < 2) return;
      let max = -Infinity, min = Infinity;
      for (let i = 0; i < hist.length; i++) { if (hist[i] > max) max = hist[i]; if (hist[i] < min) min = hist[i]; }
      const range = Math.max(1e-6, max - min);
      const px = i => (i / (hist.length - 1)) * spark.width;
      const py = v => spark.height - ((v - min) / range) * (spark.height * 0.82) - 2;

      sctx.beginPath();
      sctx.moveTo(px(0), spark.height);
      for (let i = 0; i < hist.length; i++) sctx.lineTo(px(i), py(hist[i]));
      sctx.lineTo(spark.width, spark.height);
      sctx.closePath();
      const g = sctx.createLinearGradient(0, 0, 0, spark.height);
      g.addColorStop(0, "rgba(200,242,77,0.30)");
      g.addColorStop(1, "rgba(200,242,77,0)");
      sctx.fillStyle = g;
      sctx.fill();

      sctx.beginPath();
      for (let i = 0; i < hist.length; i++) {
        i ? sctx.lineTo(px(i), py(hist[i])) : sctx.moveTo(px(i), py(hist[i]));
      }
      sctx.strokeStyle = "rgba(200,242,77,0.9)";
      sctx.lineWidth = 1.5 * dpr;
      sctx.lineJoin = "round";
      sctx.stroke();
    }

    function tick() {
      if (!state.running) return;
      const batch = state.data;
      for (let k = 0; k < state.stepsPerFrame; k++) {
        state.loss = state.net.step(batch, state.lr);
        state.epoch++;
      }
      state.acc = state.net.accuracy(batch);
      state.history.push(state.loss);
      if (state.history.length > 160) state.history.shift();
      draw();
      state.onStats(stats());
      if (state.autoReset && state.epoch > state.autoResetAfter) {
        reset(state.dataset, state.hidden);
        engine.warm(opts.autoResetWarm || 300);
        state.raf = requestAnimationFrame(tick);
        return;
      }
      state.raf = requestAnimationFrame(tick);
    }

    function computeLoss() {
      const d = state.data, net = state.net;
      let s = 0, eps = 1e-7;
      for (let i = 0; i < d.length; i++) {
        const p = net.predict(d[i].x, d[i].y);
        s += -(d[i].c * Math.log(p + eps) + (1 - d[i].c) * Math.log(1 - p + eps));
      }
      return s / d.length;
    }

    const engine = {
      start: function () {
        if (state.running) return;
        state.running = true;
        state.onStats(stats());
        state.raf = requestAnimationFrame(tick);
      },
      stop: function () {
        state.running = false;
        cancelAnimationFrame(state.raf);
        state.onStats(stats());
      },
      toggle: function () { state.running ? engine.stop() : engine.start(); },
      reset: function (dataset, hidden) { reset(dataset, hidden); },
      setHidden: function (n) {
        state.hidden = n;
        state.net = new Net(n, 1337 + n);
        state.epoch = 0; state.history = []; state.loss = computeLoss(); state.acc = state.net.accuracy(state.data);
        draw(); state.onStats(stats());
      },
      setLr: function (v) { state.lr = v; },
      setCursor: function (x, y, c) {
        if (x == null) { state.cursor = null; }
        else { state.cursor = { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)), c: c }; }
        if (!state.running) draw();
      },
      addPoint: function (x, y, c) {
        state.data.push({ x: Math.max(0.01, Math.min(0.99, x)), y: Math.max(0.01, Math.min(0.99, y)), c: c });
        draw();
      },
      warm: function (epochs) {
        for (let i = 0; i < epochs; i++) state.net.step(state.data, state.lr);
        state.epoch = epochs;
        state.loss = computeLoss();
        state.acc = state.net.accuracy(state.data);
        state.history = [state.loss];
        draw(); state.onStats(stats());
      },
      stats: stats,
      resize: resize,
      isRunning: function () { return state.running; },
      reduced: state.reduced
    };

    reset(state.dataset, state.hidden);
    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(function () { resize(); }).observe(canvas);
    } else {
      window.addEventListener("resize", function () { resize(); });
    }
    return engine;
  }

  return { createEngine: createEngine, makeData: makeData, Net: Net };
})();
