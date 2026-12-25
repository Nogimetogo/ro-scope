// 写真1枚の色と複雑さを調べる。すべてブラウザの中で計算し、写真はどこにも送らない。
// 色：面積ではなく「見た印象」（鮮やかさ × 目立ち方 × 中央寄り）で重みを付けて、和色465から選ぶ。
// 複雑さ：輪郭の量・色数・明暗の散らばりを、data/palette.js の目盛りで0〜1に揃える。
window.RoScopeAnalyzer = (() => {
  'use strict';
  const palette = window.roScopePalette, scale = window.roScopeComplexity;
  if (!palette || !scale) return null;
  const COLOR_SIZE = 128, EDGE_SIZE = 256, WORK_SIZE = 1024, THUMB_SIZE = 520;
  const NEUTRAL_CHROMA = 7;      // これ未満の彩度は無彩色として扱う
  const refs = palette.map((c, i) => ({ i, lab: c.lab, neutral: c.neutral }));
  const refs120 = scale.palette.map((lab, i) => ({ i, lab, neutral: i >= 96 }));
  const split = (list) => ({ neutral: list.filter((r) => r.neutral), chromatic: list.filter((r) => !r.neutral), size: list.length });
  const PALETTE = split(refs), PALETTE120 = split(refs120);

  const linear = Float64Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const toLinear = (v) => { const i = Math.floor(v), t = v - i; return t ? linear[i] + (linear[i + 1] - linear[i]) * t : linear[i]; };
  const f = (t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  function toLab(rgb) {
    const out = new Float32Array(rgb.length);
    for (let p = 0; p < rgb.length; p += 3) {
      const r = toLinear(rgb[p]), g = toLinear(rgb[p + 1]), b = toLinear(rgb[p + 2]);
      const x = f((.4124564 * r + .3575761 * g + .1804375 * b) / .95047);
      const y = f(.2126729 * r + .7151522 * g + .072175 * b);
      const z = f((.0193339 * r + .119192 * g + .9503041 * b) / 1.08883);
      out[p] = 116 * y - 16; out[p + 1] = 500 * (x - y); out[p + 2] = 200 * (y - z);
    }
    return out;
  }

  const fit = (w, h, max) => { const k = Math.min(1, max / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; };
  function draw(source, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#fff'; context.fillRect(0, 0, w, h);   // 透過画像は白地に置く
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, w, h);
    return canvas;
  }
  // 面積平均での縮小（ブラウザごとの縮小方法の違いを避ける）
  function shrink({ data, width, height }, max) {
    const [w, h] = fit(width, height, max);
    const out = new Float32Array(w * h * 3), kx = width / w, ky = height / h;
    for (let y = 0; y < h; y++) {
      const y0 = y * ky, y1 = Math.min(height, (y + 1) * ky);
      for (let x = 0; x < w; x++) {
        const x0 = x * kx, x1 = Math.min(width, (x + 1) * kx);
        let r = 0, g = 0, b = 0, sum = 0;
        for (let sy = Math.floor(y0); sy < y1; sy++) {
          const wy = Math.min(y1, sy + 1) - Math.max(y0, sy);
          for (let sx = Math.floor(x0); sx < x1; sx++) {
            const a = wy * (Math.min(x1, sx + 1) - Math.max(x0, sx)), p = (sy * width + sx) * 4;
            r += data[p] * a; g += data[p + 1] * a; b += data[p + 2] * a; sum += a;
          }
        }
        const p = (y * w + x) * 3;
        out[p] = Math.min(255, r / sum); out[p + 1] = Math.min(255, g / sum); out[p + 2] = Math.min(255, b / sum);
      }
    }
    return { rgb: out, w, h };
  }
  const KERNEL = (() => { const k = Array.from({ length: 9 }, (_, i) => Math.exp(-((i - 4) ** 2) / (2 * 1.5 ** 2))); const s = k.reduce((a, b) => a + b); return k.map((v) => v / s); })();
  function blur({ rgb, w, h }) {
    const pass = (src, dx, dy) => {
      const out = new Float32Array(src.length);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = -4; k <= 4; k++) {
        const sx = Math.max(0, Math.min(w - 1, x + dx * k)), sy = Math.max(0, Math.min(h - 1, y + dy * k));
        const p = (y * w + x) * 3, q = (sy * w + sx) * 3, a = KERNEL[k + 4];
        out[p] += src[q] * a; out[p + 1] += src[q + 1] * a; out[p + 2] += src[q + 2] * a;
      }
      return out;
    };
    const out = pass(pass(rgb, 1, 0), 0, 1);
    for (let i = 0; i < out.length; i++) out[i] = Math.min(255, out[i]);
    return out;
  }

  // 各色が印象に占める割合
  function impressions(lab, weights, { neutral, chromatic, size }) {
    const out = new Float64Array(size);
    let total = 0;
    for (let n = 0; n < weights.length; n++) {
      const L = lab[n * 3], a = lab[n * 3 + 1], b = lab[n * 3 + 2];
      const list = Math.hypot(a, b) < NEUTRAL_CHROMA ? neutral : chromatic;
      let best = Infinity, index = 0;
      for (const r of list) {
        const d = .6 * (L - r.lab[0]) ** 2 + (a - r.lab[1]) ** 2 + (b - r.lab[2]) ** 2;
        if (d < best) { best = d; index = r.i; }
      }
      out[index] += weights[n]; total += weights[n];
    }
    return out.map((v) => v / total);
  }
  function weigh(lab, soft, w, h) {
    const n = w * h, mean = [0, 0, 0], salience = new Float32Array(n), weights = new Float32Array(n);
    for (let p = 0; p < soft.length; p++) mean[p % 3] += soft[p] / n;
    let max = 0;
    for (let i = 0; i < n; i++) {
      salience[i] = Math.hypot(soft[i * 3] - mean[0], soft[i * 3 + 1] - mean[1], soft[i * 3 + 2] - mean[2]);
      max = Math.max(max, salience[i]);
    }
    for (let i = 0; i < n; i++) {
      const chroma = Math.hypot(lab[i * 3 + 1], lab[i * 3 + 2]);
      const center = Math.exp(-(((i % w) / w - .5) ** 2 + (Math.floor(i / w) / h - .5) ** 2) / (2 * .35 ** 2));
      weights[i] = (1 + Math.min(chroma, 60) / 20) * (.35 + salience[i] / (max + 1e-6)) * (.5 + .5 * center);
    }
    return weights;
  }
  function pickColors(share) {
    const order = [...share.keys()].sort((a, b) => share[b] - share[a]);
    let chosen = order.slice(0, 5).filter((k) => share[k] >= .03);
    if (!chosen.length) chosen = [order[0]];
    // アクセント：面積は小さいが印象に残る有彩色を2色まで
    const accents = [];
    for (const k of order) {
      if (share[k] < .01 || accents.length === 2) break;
      if (chosen.includes(k) || palette[k].neutral) continue;
      const [L, a, b] = palette[k].lab;
      if ([...chosen, ...accents].some((j) => Math.hypot(L - palette[j].lab[0], a - palette[j].lab[1], b - palette[j].lab[2]) < 18)) continue;
      accents.push(k);
    }
    const round = (v) => Math.round(v * 1000) / 1000;
    return [...chosen.map((k) => [k, round(share[k])]), ...accents.map((k) => [k, round(share[k]), 1])];
  }

  // 分位点の表の中での順位（0〜1）
  function rank(value, quantiles) {
    let lo = 0, hi = quantiles.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (quantiles[mid] <= value) lo = mid + 1; else hi = mid; }
    if (!lo) return 0;
    if (lo === quantiles.length) return 1;
    const a = quantiles[lo - 1], b = quantiles[lo];
    return (lo - 1 + (value - a) / (b - a)) / (quantiles.length - 1);
  }
  function measureComplexity({ rgb, w, h }, colorCount) {
    const L = new Float32Array(w * h), histogram = new Float64Array(32);
    for (let i = 0; i < L.length; i++) {
      L[i] = Math.floor(.299 * rgb[i * 3] + .587 * rgb[i * 3 + 1] + .114 * rgb[i * 3 + 2]);
      histogram[L[i] >> 3]++;
    }
    let edges = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - 1] - L[i + w - 1];
      const gy = L[i + w - 1] + 2 * L[i + w] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - w] - L[i - w + 1];
      if (Math.hypot(gx, gy) > 120) edges++;
    }
    let entropy = 0;
    for (const v of histogram) if (v) entropy -= v / L.length * Math.log2(v / L.length);
    const score = .5 * rank(edges / L.length, scale.edges) + .3 * scale.colors[Math.min(colorCount, scale.colors.length - 1)] + .2 * rank(entropy, scale.entropy);
    return Math.round(rank(score, scale.score) * 1000) / 1000;
  }

  // File → { colors, complexity, thumb(Blob) }。ブラウザが開けない形式なら例外になる
  async function analyze(file) {
    const bitmap = await createImageBitmap(file);
    let work, thumb;
    try {
      work = draw(bitmap, ...fit(bitmap.width, bitmap.height, WORK_SIZE));
      thumb = draw(work, ...fit(work.width, work.height, THUMB_SIZE));
    } finally { bitmap.close(); }
    const pixels = work.getContext('2d').getImageData(0, 0, work.width, work.height);
    const small = shrink(pixels, COLOR_SIZE);
    const lab = toLab(small.rgb), weights = weigh(lab, toLab(blur(small)), small.w, small.h);
    const colorCount = impressions(lab, weights, PALETTE120).filter((v) => v >= .03).length;
    return {
      colors: pickColors(impressions(lab, weights, PALETTE)),
      complexity: measureComplexity(shrink(pixels, EDGE_SIZE), colorCount),
      thumb: await new Promise((resolve, reject) => thumb.toBlob((b) => b ? resolve(b) : reject(new Error('thumbnail failed')), 'image/jpeg', .85))
    };
  }
  return { analyze };
})();
