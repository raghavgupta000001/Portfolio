let cachedAvatarPromise: Promise<HTMLImageElement> | null = null;

export function loadAvatarImage(): Promise<HTMLImageElement> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (!cachedAvatarPromise) {
    cachedAvatarPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = '/avatar.jpg';
    });
  }
  return cachedAvatarPromise;
}

/**
 * Renders a monochrome black-and-white 0/1 binary portrait onto a 2D canvas
 * using luminance-weighted digits and a soft elliptical head mask.
 */
export function renderBinaryPortraitToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  cols = 52,
  rows = 38
): void {
  ctx.fillStyle = '#080a10';
  ctx.fillRect(0, 0, width, height);

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols;
  sampleCanvas.height = rows;
  const sctx = sampleCanvas.getContext('2d');
  if (!sctx) return;

  sctx.drawImage(img, 0, 0, cols, rows);
  const pixels = sctx.getImageData(0, 0, cols, rows).data;

  // Compute min/max luminance inside central face region for crisp auto-contrast
  let minLum = 255;
  let maxLum = 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const idx = (y * cols + x) * 4;
      const lum = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }
  const lumSpan = Math.max(1, maxLum - minLum);

  const cw = width / cols;
  const ch = height / rows;
  const fontSize = Math.max(7, Math.floor(Math.min(cw * 1.12, ch * 0.96)));
  ctx.font = `700 ${fontSize}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const idx = (y * cols + x) * 4;
      const rawLum = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
      // Boost contrast
      let norm = (rawLum - minLum) / lumSpan;
      norm = Math.min(1, Math.max(0, (norm - 0.12) * 1.38));

      const nx = (x / (cols - 1) - 0.5) * 2;
      const ny = (y / (rows - 1) - 0.45) * 2;
      const dist = Math.hypot(nx / 0.54, ny / 0.84);
      let vignette = Math.max(0, Math.min(1, 1 - Math.max(0, dist - 0.72) / 0.3));
      if (y > rows * 0.76) {
        vignette = Math.max(vignette, 0.68 * (1 - Math.max(0, Math.abs(nx) - 0.46) / 0.34));
      }

      const eff = norm * vignette;
      if (eff < 0.08) continue;

      const gray = Math.round(Math.min(255, Math.max(28, Math.pow(eff, 1.05) * 255)));
      const bit = (x * 7 + y * 13 + Math.floor(norm * 10)) % 2 === 0 ? '1' : '0';
      ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
      ctx.fillText(bit, x * cw + cw / 2, y * ch + ch / 2);
    }
  }

  // Subtle CRT horizontal scanline pass
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let sy = 0; sy < height; sy += 4) {
    ctx.fillRect(0, sy, width, 1);
  }
}

