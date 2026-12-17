import * as THREE from 'three';
import {
  loadAvatarImage,
  renderBinaryPortraitToCanvas,
} from '../../utils/binaryPortrait';

function makeTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createHerringboneFloorTexture(): THREE.CanvasTexture {
  const tex = makeTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#1b1a1e';
    ctx.fillRect(0, 0, w, h);

    const plankW = 128;
    const plankH = 32;
    let seed = 13;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let row = 0; row < h / plankH; row += 1) {
      const offset = (row % 2) * (plankW / 2);
      for (let col = -1; col <= w / plankW; col += 1) {
        const x = col * plankW + offset;
        const y = row * plankH;
        const hue = 32 + Math.floor(rand() * 16);
        const sat = 4 + Math.floor(rand() * 4);
        const lit = 24 + Math.floor(rand() * 7);
        ctx.fillStyle = `hsl(${hue}, ${sat}%, ${lit}%)`;
        ctx.fillRect(x, y, plankW, plankH);

        // Subtle wood grain lines
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        for (let g = 0; g < 3; g += 1) {
          ctx.fillRect(x + 4, y + 6 + g * 9, plankW - 8, 1);
        }

        // Grout seam
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x, y, plankW, plankH);
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.rotation = Math.PI / 4;
  return tex;
}

export function createRugTexture(): THREE.CanvasTexture {
  return makeTexture(1024, 680, (ctx, w, h) => {
    // Warm taupe-beige rug base (#a99d87)
    ctx.fillStyle = '#a99d87';
    ctx.fillRect(0, 0, w, h);

    // Subtle woven speckles
    ctx.fillStyle = 'rgba(58, 54, 50, 0.06)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    // Diagonal diamond lattice inside inner frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(58, 58, w - 116, h - 116);
    ctx.clip();
    ctx.strokeStyle = '#978b75';
    ctx.lineWidth = 2.5;
    const step = 48;
    for (let d = -h; d < w + h; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + h, h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(d, h);
      ctx.lineTo(d + h, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Double dark border (#3a3632)
    ctx.strokeStyle = '#3a3632';
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(56, 56, w - 112, h - 112);
  });
}

export function createPaneledWallTexture(): THREE.CanvasTexture {
  const tex = makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5e5b55';
    ctx.fillRect(0, 0, w, h);

    // Subtle per-panel tone variation
    const tiles = 2;
    const size = w / tiles;
    const tones = ['#5d5a54', '#615e58', '#5b5852', '#605d57'];
    for (let ty = 0; ty < tiles; ty += 1) {
      for (let tx = 0; tx < tiles; tx += 1) {
        ctx.fillStyle = tones[ty * tiles + tx];
        ctx.fillRect(tx * size, ty * size, size, size);
        // Dark seam + subtle bevel highlight
        ctx.strokeStyle = 'rgba(18, 18, 22, 0.72)';
        ctx.lineWidth = 3;
        ctx.strokeRect(tx * size, ty * size, size, size);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx * size + 2, ty * size + 2, size - 4, size - 4);
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 4.5);
  return tex;
}

export function createMonitorBackTexture(): THREE.CanvasTexture {
  return makeTexture(512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#161a30');
    grad.addColorStop(1, '#0d1020');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#ff9ebb';
    ctx.font = '600 32px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P R O J E C T S', w / 2, h / 2);
  });
}

export function createPrimaryMonitorTexture(): THREE.CanvasTexture {
  return makeTexture(768, 460, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#171726');
    grad.addColorStop(1, '#0d0d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(14, 14, 21, 0.9)';
    ctx.fillRect(16, 14, w - 32, 28);
    ctx.fillStyle = '#ff9ebb';
    ctx.fillRect(24, 20, 68, 16);
    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('0 all', 34, 32);

    ctx.fillStyle = '#8b849e';
    ctx.fillText('1 traceops99  2 eigen  3 aura-ai  4 x86-arm', 104, 32);

    const colors = ['#ff9ebb', '#f0a35e', '#8fd3c1', '#ffb3cb', '#b3a6ff', '#f0a35e'];
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const tx = 20 + col * 246;
        const ty = 58 + row * 194;
        ctx.fillStyle = '#1a1a26';
        ctx.fillRect(tx, ty, 232, 180);
        ctx.strokeStyle = '#2b2b3c';
        ctx.strokeRect(tx, ty, 232, 180);
        ctx.fillStyle = '#222232';
        ctx.fillRect(tx, ty, 232, 22);
        ctx.fillStyle = colors[row * 3 + col];
        ctx.fillRect(tx + 14, ty + 38, 140, 12);
        ctx.fillStyle = '#cfc8da';
        ctx.fillRect(tx + 14, ty + 62, 196, 8);
        ctx.fillRect(tx + 14, ty + 78, 160, 8);
      }
    }
  });
}

export function createDuskWindowTexture(): THREE.CanvasTexture {
  return makeTexture(768, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a2140');
    sky.addColorStop(0.32, '#5a3670');
    sky.addColorStop(0.66, '#b9648f');
    sky.addColorStop(1, '#f0a894');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.45, h * 0.72, 12, w * 0.45, h * 0.72, 280);
    sun.addColorStop(0, 'rgba(255, 208, 164, 0.8)');
    sun.addColorStop(1, 'rgba(255, 168, 148, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    const farTowers = [
      [15, 150, 96, 362, '#413254'],
      [120, 100, 115, 412, '#352949'],
      [250, 195, 95, 317, '#47365a'],
      [365, 80, 132, 432, '#372a4b'],
      [512, 135, 110, 377, '#433356'],
      [632, 95, 125, 417, '#312543'],
    ] as const;

    farTowers.forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, bw, bh);

      for (let wy = by + 16; wy < h - 90; wy += 22) {
        for (let wx = bx + 12; wx < bx + bw - 16; wx += 18) {
          if ((wx + wy) % 5 !== 0) {
            ctx.fillStyle = (wx * wy) % 3 === 0 ? '#ffd79a' : 'rgba(255, 198, 140, 0.38)';
            ctx.fillRect(wx, wy, 9, 12);
          }
        }
      }
    });

    // Warm sunlit dusk foreground buildings
    ctx.fillStyle = '#5a3d4e';
    ctx.fillRect(190, 368, 175, 144);
    ctx.fillStyle = '#8b5c65';
    ctx.fillRect(190, 368, 175, 10);
    ctx.fillStyle = '#a4695d';
    ctx.fillRect(378, 342, 240, 170);
    ctx.fillStyle = '#d38c6e';
    ctx.fillRect(378, 342, 240, 12);
    ctx.fillStyle = '#241b2f';
    ctx.fillRect(0, 410, 200, 102);

    for (let wy = 392; wy < 495; wy += 24) {
      for (let wx = 208; wx < 345; wx += 26) {
        if ((wx + wy) % 3 !== 0) {
          ctx.fillStyle = 'rgba(255, 214, 155, 0.68)';
          ctx.fillRect(wx, wy, 12, 12);
        }
      }
      for (let wx = 396; wx < 596; wx += 26) {
        if ((wx * 2 + wy) % 4 !== 0) {
          ctx.fillStyle = 'rgba(255, 224, 170, 0.65)';
          ctx.fillRect(wx, wy - 20, 12, 12);
        }
      }
    }

    // Palm tree silhouettes
    const palms = [
      [155, 320, 52],
      [325, 250, 68],
      [560, 275, 58],
      [690, 220, 64],
    ];
    palms.forEach(([px, py, size]) => {
      ctx.strokeStyle = '#182422';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px, h);
      ctx.quadraticCurveTo(px - 8, (py + h) / 2, px, py);
      ctx.stroke();

      ctx.fillStyle = '#294439';
      for (let a = 0; a < 6; a += 1) {
        const ang = (a / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          px + Math.cos(ang) * (size * 0.45),
          py + Math.sin(ang) * (size * 0.25),
          size * 0.52,
          size * 0.14,
          ang,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });
  });
}

export function createPosterTexture(variant: 'mountain' | 'sunset' | 'city'): THREE.CanvasTexture {
  return makeTexture(256, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (variant === 'mountain') {
      sky.addColorStop(0, '#12152b');
      sky.addColorStop(0.65, '#3b2d5e');
      sky.addColorStop(1, '#8c6aa8');
    } else if (variant === 'city') {
      sky.addColorStop(0, '#1c1836');
      sky.addColorStop(0.6, '#6e3d75');
      sky.addColorStop(1, '#ff9ebb');
    } else {
      sky.addColorStop(0, '#2a1d42');
      sky.addColorStop(0.55, '#b85c88');
      sky.addColorStop(1, '#f0a35e');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (variant === 'mountain') {
      ctx.fillStyle = '#1d223f';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(75, 110);
      ctx.lineTo(145, 175);
      ctx.lineTo(205, 95);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    } else if (variant === 'city') {
      ctx.fillStyle = '#161428';
      [20, 62, 110, 165, 210].forEach((bx, idx) => {
        ctx.fillRect(bx, 110 + (idx % 3) * 24, 34, h);
      });
    } else {
      ctx.fillStyle = '#ffd1a9';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.56, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c182c';
      ctx.fillRect(0, h * 0.65, w, h * 0.35);
    }
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function createBadgeTexture(
  headerColor: string,
  org: string,
  role: string,
  period = '',
  category: 'work' | 'responsibility' = 'work'
): THREE.CanvasTexture {
  const drawCard = (ctx: CanvasRenderingContext2D, w: number, h: number, avatar?: HTMLImageElement) => {
    ctx.fillStyle = '#ebebf0';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = headerColor;
    ctx.fillRect(0, 0, w, 178);

    // Lanyard punch hole
    ctx.fillStyle = '#d4d6e0';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 42, 20, 84, 18, 9);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 31px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    const orgLines = wrapLines(ctx, org, w - 52).slice(0, 2);
    orgLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, orgLines.length === 1 ? 104 : 88 + idx * 34);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '15px "Space Mono", monospace';
    ctx.fillText(category === 'work' ? 'WORK' : 'RESPONSIBILITY', w / 2, 156);

    const cx = w / 2;
    const cy = 248;
    const radius = 48;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (avatar) {
      ctx.drawImage(avatar, cx - radius, cy - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = '#1b1f33';
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = '#ff9ebb';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('RG', cx, cy + 9);
    }
    ctx.restore();

    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 25px "Space Grotesk", sans-serif';
    const roleLines = wrapLines(ctx, role, w - 48).slice(0, 2);
    roleLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 336 + idx * 30);
    });

    if (period) {
      ctx.fillStyle = '#5d5670';
      ctx.font = '17px "Space Mono", monospace';
      ctx.fillText(period.toUpperCase(), w / 2, 412);
    }

    ctx.fillStyle = '#17121c';
    for (let x = 64; x < w - 64; x += 10) {
      ctx.fillRect(x, 444, x % 20 === 0 ? 6 : 3, 46);
    }

    ctx.fillStyle = '#6b6480';
    ctx.font = '15px "Space Mono", monospace';
    ctx.fillText('CLICK TO FLIP', w / 2, 526);
  };

  const texture = makeTexture(420, 572, (ctx, w, h) => drawCard(ctx, w, h));

  void loadAvatarImage()
    .then((img) => {
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawCard(ctx, canvas.width, canvas.height, img);
        texture.needsUpdate = true;
      }
    })
    .catch(() => {
      // Keep RG fallback
    });

  return texture;
}

export function createBadgeBackTexture(
  headerColor: string,
  org: string,
  role: string,
  period: string,
  highlights: string[]
): THREE.CanvasTexture {
  return makeTexture(420, 572, (ctx, w, h) => {
    // Crisp matte light-slate back face matching reference card reverse
    ctx.fillStyle = '#dfe1eb';
    ctx.fillRect(0, 0, w, h);

    // Subtle lanyard slot at top
    ctx.fillStyle = '#c4c7d6';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 42, 20, 84, 18, 9);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = headerColor;
    ctx.font = 'bold 28px "Space Grotesk", sans-serif';
    const orgLines = wrapLines(ctx, org, w - 56).slice(0, 2);
    let y = 78;
    orgLines.forEach((line) => {
      ctx.fillText(line, 28, y);
      y += 32;
    });

    ctx.fillStyle = '#181924';
    ctx.font = 'bold 21px "Space Grotesk", sans-serif';
    wrapLines(ctx, role, w - 56)
      .slice(0, 2)
      .forEach((line) => {
        ctx.fillText(line, 28, y + 6);
        y += 26;
      });

    ctx.fillStyle = '#5a5f73';
    ctx.font = '15px "Space Mono", monospace';
    ctx.fillText(period.toUpperCase(), 28, y + 18);

    // Accent bar under header metadata
    const barY = y + 36;
    ctx.fillStyle = headerColor;
    ctx.fillRect(28, barY, 72, 4);

    // Highlights bullets
    ctx.font = '18px "Space Grotesk", sans-serif';
    let cursorY = barY + 38;
    for (const bullet of highlights.slice(0, 3)) {
      ctx.fillStyle = headerColor;
      ctx.fillRect(28, cursorY - 12, 7, 7);
      ctx.fillStyle = '#1f2230';
      const lines = wrapLines(ctx, bullet, w - 82).slice(0, 4);
      for (const line of lines) {
        if (cursorY > h - 56) break;
        ctx.fillText(line, 48, cursorY);
        cursorY += 24;
      }
      cursorY += 12;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5a5f73';
    ctx.font = '15px "Space Mono", monospace';
    ctx.fillText('CLICK TO FLIP BACK', w / 2, h - 26);
  });
}

export function createPegboardHaloTexture(): THREE.CanvasTexture {
  // Multi-exponential rounded box falloff mimicking reference backlit pegboard wall wash
  return makeTexture(512, 340, (ctx, w, h) => {
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    // Inner pegboard footprint covers center ~76% x 72% of plane
    const halfX = 0.375;
    const halfY = 0.35;

    for (let py = 0; py < h; py += 1) {
      const ny = py / h - 0.5;
      for (let px = 0; px < w; px += 1) {
        const nx = px / w - 0.5;
        const dx = Math.max(0, Math.abs(nx) - halfX);
        const dy = Math.max(0, Math.abs(ny) - halfY);
        const dist = Math.hypot(dx * 1.4, dy);
        const intensity =
          0.72 * Math.exp(-dist / 0.045) +
          0.26 * Math.exp(-dist / 0.12) +
          0.08 * Math.exp(-dist / 0.25);
        const alpha = Math.min(255, Math.round(intensity * 255));
        const idx = (py * w + px) * 4;
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = alpha;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  });
}

export function createDeskGlowSkirtTexture(): THREE.CanvasTexture {
  return makeTexture(64, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    for (let py = 0; py < h; py += 1) {
      const ny = (py / (h - 1)) * 2 - 1; // -1..1
      const falloff = Math.exp(-ny * ny * 5.2);
      const alpha = Math.min(255, Math.round(falloff * 255));
      for (let px = 0; px < w; px += 1) {
        const idx = (py * w + px) * 4;
        data[idx] = 255;
        data[idx + 1] = 212;
        data[idx + 2] = 166;
        data[idx + 3] = alpha;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  });
}

export function createPegboardTexture(): THREE.CanvasTexture {
  return makeTexture(512, 280, (ctx, w, h) => {
    ctx.fillStyle = '#2d303c';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0d0e15';
    for (let y = 16; y < h - 8; y += 16) {
      for (let x = 16; x < w - 8; x += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

export function createRobotBinaryFaceTexture(): THREE.CanvasTexture {
  const texture = makeTexture(520, 380, (ctx, w, h) => {
    ctx.fillStyle = '#080a10';
    ctx.fillRect(0, 0, w, h);
    ctx.font = '700 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5e7eb';
    for (let y = 6; y < 22; y += 1) {
      for (let x = 14; x < 38; x += 1) {
        if ((x >= 16 && x <= 20) || (x >= 31 && x <= 35)) {
          ctx.fillText((x + y) % 2 === 0 ? '1' : '0', x * 10, y * 10);
        }
      }
    }
  });

  void loadAvatarImage()
    .then((img) => {
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderBinaryPortraitToCanvas(ctx, img, canvas.width, canvas.height, 52, 38);
        texture.needsUpdate = true;
      }
    })
    .catch(() => {
      // Keep fallback
    });

  return texture;
}

export function createPhoneTexture(): THREE.CanvasTexture {
  return makeTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#07080d';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#8b849e';
    ctx.font = '13px monospace';
    ctx.fillText('KOTA · IST', 26, 48);

    ctx.fillStyle = '#f4e7e2';
    ctx.font = 'bold 54px monospace';
    ctx.fillText('22:20', 26, 130);

    ctx.fillStyle = '#ff9ebb';
    ctx.fillRect(26, 178, w - 52, 86);
    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('cv.pdf', 40, 212);
    ctx.font = '13px monospace';
    ctx.fillText('raghavgupta.tech', 40, 240);
  });
}
