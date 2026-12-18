// Solve I = aF + (1-a)B using nearby confident foreground and background.
// A weak contrast or a poor colour fit makes the model's original matte safer.
export function strandAlpha(alpha, red, green, blue, samples, offset) {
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
  if (alpha < 0.01 && projected < 0.14) return alpha;
  const amount = alpha > 0.85 ? 0.25 : alpha < 0.02 ? 0.62 : 0.9;
  return alpha + (projected - alpha) * amount * confidence;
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
