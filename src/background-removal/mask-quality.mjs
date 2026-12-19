// Preserve the short side of tall full-body photos while bounding memory use.
export function portraitSize(width, height) {
  const scale = Math.min(512 / Math.min(width, height), 1024 / Math.max(width, height));
  const round32 = v => Math.max(32, Math.round(v * scale / 32) * 32);
  return [round32(width), round32(height)];
}

// Keep the dominant connected silhouette. Strong pixels choose the subject,
// then a bounded flood restores soft edges without following faint background
// bridges all the way to a second person.
export function primaryPortrait(alpha, width, height) {
  const n = width * height;
  const labels = new Int32Array(n);
  const queue = new Int32Array(n);
  let label = 0, best = 0, bestScore = 0, tail = 0;
  function expand(i, threshold) {
    const x = i % width;
    const left = x ? -1 : 0, right = x + 1 < width ? 1 : 0;
    const end = Math.min(n - 1, i + width);
    for (let row = i >= width ? i - width : i; row <= end; row += width) {
      for (let j = row + left; j <= row + right; j++) {
        if (!labels[j] && alpha[j] >= threshold) {
          labels[j] = label;
          queue[tail++] = j;
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (labels[i] || alpha[i] < 0.42) continue;
    labels[i] = ++label;
    tail = 1;
    queue[0] = i;
    let score = 0;
    for (let head = 0; head < tail; head++) {
      const p = queue[head];
      const x = (p % width + 0.5) / width - 0.5;
      const y = (Math.floor(p / width) + 0.5) / height - 0.5;
      score += alpha[p] * (1 - x * x - y * y);
      expand(p, 0.42);
    }
    if (score > bestScore) { best = label; bestScore = score; }
  }
  if (!best || bestScore < n * 0.002) return alpha;
  tail = 0;
  label = best;
  for (let i = 0; i < n; i++) if (labels[i] === best) queue[tail++] = i;
  const radius = Math.max(3, Math.round(Math.min(width, height) * 0.012));
  let head = 0;
  for (let step = 0; step < radius && head < tail; step++) {
    const stop = tail;
    while (head < stop) expand(queue[head++], 0.008);
  }
  const output = new Float32Array(n);
  for (let i = 0; i < tail; i++) output[queue[i]] = alpha[queue[i]];
  return output;
}

// Solve I = aF + (1-a)B using nearby confident foreground and background.
// A weak contrast or a poor colour fit makes the model's original matte safer.
export function strandAlpha(alpha, red, green, blue, samples, offset) {
  if (alpha < 0.006) return 0;
  const f = samples[offset + 3], b = samples[offset + 7];
  if (f < 0.025 || b < 0.025 || alpha > 0.985) return alpha;
  const br = samples[offset + 4] / b, bg = samples[offset + 5] / b, bb = samples[offset + 6] / b;
  const dr = samples[offset] / f - br, dg = samples[offset + 1] / f - bg, db = samples[offset + 2] / f - bb;
  const contrast = dr * dr + dg * dg + db * db;
  if (contrast < 625) return alpha;
  const r = red - br, g = green - bg, v = blue - bb;
  const projected = Math.max(0, Math.min(1, (r * dr + g * dg + v * db) / contrast));
  const residual = (r - projected * dr) ** 2 + (g - projected * dg) ** 2 + (v - projected * db) ** 2;
  const confidence = Math.min(1, Math.min(f, b) * 12) * contrast / (contrast + 1600) / (1 + residual / 1050);
  // Do not promote isolated background noise or cut holes in solid clothing.
  const amount = alpha > 0.85 ? 0.25 : 0.9 * Math.min(1, alpha / 0.05);
  return alpha + (projected - alpha) * amount * confidence;
}

// Trace short runs of uncertain pixels between two solid parts of a strand.
// Always sample the original mask so one repair cannot extend the next one.
export function reconnectStrands(alpha, colors, width, height) {
  const floor = new Float32Array(alpha.length);
  const radius = Math.max(4, Math.min(18, Math.round(Math.max(width, height) / 75)));
  // Sample every row or column, including on shallow diagonals.
  const rays = [];
  for (let slope = -4; slope < 4; slope++) {
    const vertical = [], horizontal = [];
    for (let d = 1; d <= radius + 1; d++) {
      const shift = Math.round(d * slope / 4);
      vertical.push(d * width + shift);
      horizontal.push(d - shift * width);
    }
    rays.push(vertical, horizontal);
  }
  function anchor(i, ray, sign) {
    for (let d = 0; d < radius; d++) {
      const p = i + ray[d] * sign;
      if (alpha[p] < 0.02) break;
      if (alpha[p] > 0.68 && alpha[i + ray[d + 1] * sign] > 0.65) return p;
    }
    return -1;
  }
  for (let y = radius + 1; y < height - radius - 1; y++) {
    for (let x = radius + 1; x < width - radius - 1; x++) {
      const i = y * width + x, a = alpha[i];
      if (a < 0.04 || a >= 0.97) continue;
      let support = 0, count = 0;
      for (const ray of rays) {
        const start = anchor(i, ray, -1);
        if (start < 0) continue;
        const end = anchor(i, ray, 1);
        if (end < 0) continue;
        let error = 0;
        for (let c = 0; c < 3; c++) {
          const v = colors[4 * i + c];
          error += (v - colors[4 * start + c]) ** 2 + (v - colors[4 * end + c]) ** 2;
        }
        count++;
        const match = 1 / (1 + error / 10000);
        support = Math.max(support, match);
      }
      // Highlights can be brighter than their neighbours. Accept them only
      // with support on several axes, and reject strong colour mismatches.
      if (!count) continue;
      const neighbours = (alpha[i - width] + alpha[i + width] + alpha[i - 1] + alpha[i + 1]) / 4;
      const interior = Math.min(1, Math.max(0, (neighbours - 0.10) / 0.16)) * Math.min(1, count / 2);
      const colour = (support - 0.06) / 0.14;
      const solid = (Math.min(a, neighbours) - 0.5) / 0.17;
      const confidence = Math.min(1, Math.max(0, colour, solid));
      if (!confidence) continue;
      const weight = Math.min(1, (a - 0.04) / 0.14) * Math.max(interior * confidence, Math.min(1, support * 1.25));
      floor[i] = (a + (1 - a) * weight) ** 2;
    }
  }
  return floor;
}

// Restrict expensive matting to the region containing foreground or undecided pixels.
export function matteRegion(trimap, width, height) {
  let left = width, top = height, right = -1, bottom = -1;
  let hasUnknown = false;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = trimap[y * width + x];
      if (!value) continue;
      if (value === 0.5) hasUnknown = true;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (!hasUnknown) return null;
  // Keep at least one model patch of surrounding background for matting context.
  const margin = Math.max(32, Math.round(0.08 * Math.min(width, height)));
  const x = Math.max(0, Math.floor((left - margin) / 32) * 32);
  const y = Math.max(0, Math.floor((top - margin) / 32) * 32);
  const endX = Math.min(width, Math.ceil((right + 1 + margin) / 32) * 32);
  const endY = Math.min(height, Math.ceil((bottom + 1 + margin) / 32) * 32);
  if ((endX - x) * (endY - y) > 0.85 * width * height) return { x: 0, y: 0, width, height };
  return { x, y, width: endX - x, height: endY - y };
}

function distanceWeight(guide, index, red, green, blue) {
  const p = index * 4;
  const r = red - guide[p], g = green - guide[p + 1], b = blue - guide[p + 2];
  return 1 / (1 + (r * r + g * g + b * b) / 1728);
}

// Preserve the model's alpha estimates in flat regions. Along a mask edge,
// weight nearby samples by similarity to the original high-resolution pixel.
export function guidedAlpha(mask, guide, i00, i10, i01, i11, fx, fy, red, green, blue) {
  const a00 = mask[i00], a10 = mask[i10], a01 = mask[i01], a11 = mask[i11];
  const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy, w11 = fx * fy;
  const linear = a00 * w00 + a10 * w10 + a01 * w01 + a11 * w11;
  if (linear <= 0.001 || linear >= 0.999 ||
      Math.max(a00, a10, a01, a11) - Math.min(a00, a10, a01, a11) < 0.12) return linear;
  const c00 = w00 * distanceWeight(guide, i00, red, green, blue);
  const c10 = w10 * distanceWeight(guide, i10, red, green, blue);
  const c01 = w01 * distanceWeight(guide, i01, red, green, blue);
  const c11 = w11 * distanceWeight(guide, i11, red, green, blue);
  const weighted = (a00 * c00 + a10 * c10 + a01 * c01 + a11 * c11) / (c00 + c10 + c01 + c11);
  return 0.35 * linear + 0.65 * weighted;
}
