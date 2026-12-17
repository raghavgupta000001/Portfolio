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

export function createMonitorBackTexture(): THREE.CanvasTexture {
  return makeTexture(512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#161a30');
    grad.addColorStop(1, '#0d1020');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#ff9ebb';
    ctx.font = '600 32px monospace';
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

    // 3x2 grid tiles preview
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
    sky.addColorStop(0.65, '#b9648f');
    sky.addColorStop(1, '#f0a894');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Horizon sun glow
    const sun = ctx.createRadialGradient(w * 0.48, h * 0.72, 12, w * 0.48, h * 0.72, 260);
    sun.addColorStop(0, 'rgba(255, 208, 164, 0.75)');
    sun.addColorStop(1, 'rgba(255, 168, 148, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Distant silhouette towers
    const farTowers = [
      [20, 180, 90, 332, '#3a2d4c'],
      [120, 120, 110, 392, '#322645'],
      [250, 210, 95, 302, '#433254'],
      [370, 95, 130, 417, '#342848'],
      [515, 150, 105, 362, '#3d2f50'],
      [635, 115, 115, 397, '#2d223f'],
    ] as const;

    farTowers.forEach(([bx, by, bw, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, bw, bh);

      // Lit warm dusk apartment windows
      for (let wy = by + 16; wy < h - 90; wy += 22) {
        for (let wx = bx + 12; wx < bx + bw - 16; wx += 18) {
          if ((wx + wy) % 5 !== 0) {
            ctx.fillStyle = (wx * wy) % 3 === 0 ? '#ffd79a' : 'rgba(255, 198, 140, 0.35)';
            ctx.fillRect(wx, wy, 9, 12);
          }
        }
      }
    });

    // Foreground low-poly dusk buildings with rooftop parapets & warm lit windows
    ctx.fillStyle = '#4f374b';
    ctx.fillRect(190, 368, 175, 144);
    ctx.fillStyle = '#6c495a';
    ctx.fillRect(190, 368, 175, 10);
    ctx.fillStyle = '#5e3f52';
    ctx.fillRect(378, 342, 240, 170);
    ctx.fillStyle = '#8b5c65';
    ctx.fillRect(378, 342, 240, 12);
    ctx.fillStyle = '#241b2f';
    ctx.fillRect(0, 410, 200, 102);

    // Lit windows on foreground buildings
    for (let wy = 392; wy < 495; wy += 24) {
      for (let wx = 208; wx < 345; wx += 26) {
        if ((wx + wy) % 3 !== 0) {
          ctx.fillStyle = 'rgba(255, 214, 155, 0.65)';
          ctx.fillRect(wx, wy, 12, 12);
        }
      }
      for (let wx = 396; wx < 596; wx += 26) {
        if ((wx * 2 + wy) % 4 !== 0) {
          ctx.fillStyle = 'rgba(255, 205, 148, 0.55)';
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

export function createPosterTexture(variant: 'mountain' | 'sunset'): THREE.CanvasTexture {
  return makeTexture(256, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (variant === 'mountain') {
      sky.addColorStop(0, '#12152b');
      sky.addColorStop(0.65, '#3b2d5e');
      sky.addColorStop(1, '#8c6aa8');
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

export function createBadgeTexture(
  headerColor: string,
  org: string,
  role: string
): THREE.CanvasTexture {
  return makeTexture(220, 300, (ctx, w, h) => {
    ctx.fillStyle = '#ebe9ee';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = headerColor;
    ctx.fillRect(0, 0, w, 92);

    // Slot cutout
    ctx.fillStyle = '#1c1e2b';
    ctx.fillRect(w / 2 - 22, 14, 44, 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(org, w / 2, 62);

    // Avatar badge circle
    ctx.fillStyle = '#222232';
    ctx.beginPath();
    ctx.arc(w / 2, 142, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9ebb';
    ctx.beginPath();
    ctx.arc(w / 2, 138, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(role, w / 2, 198);

    // Barcode lines
    ctx.fillStyle = '#17121c';
    for (let x = 36; x < w - 36; x += 6) {
      ctx.fillRect(x, 224, x % 12 === 0 ? 3 : 2, 28);
    }
  });
}

export function createPegboardTexture(): THREE.CanvasTexture {
  return makeTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1b1d2b';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0c0d14';
    for (let y = 16; y < h - 8; y += 18) {
      for (let x = 16; x < w - 8; x += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 2.8, 0, Math.PI * 2);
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
    // Fallback binary eyes while avatar.jpg loads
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
      // Keep fallback binary matrix if image unavailable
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
    ctx.fillText('20:54', 26, 130);

    ctx.fillStyle = '#ff9ebb';
    ctx.fillRect(26, 178, w - 52, 86);
    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('cv.pdf', 40, 212);
    ctx.font = '13px monospace';
    ctx.fillText('raghavgupta.tech', 40, 240);
  });
}
