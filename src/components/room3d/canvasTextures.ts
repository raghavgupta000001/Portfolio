import * as THREE from 'three';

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

export function createPrimaryMonitorTexture(): THREE.CanvasTexture {
  return makeTexture(768, 432, (ctx, w, h) => {
    // Dusk desktop background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#161624');
    grad.addColorStop(1, '#0d0d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle dusk radial glow
    const glow = ctx.createRadialGradient(w * 0.85, h * 0.15, 10, w * 0.85, h * 0.15, 340);
    glow.addColorStop(0, 'rgba(255, 158, 187, 0.25)');
    glow.addColorStop(1, 'rgba(255, 158, 187, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Top WM bar
    ctx.fillStyle = 'rgba(14, 14, 21, 0.9)';
    ctx.fillRect(16, 14, w - 32, 28);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.strokeRect(16, 14, w - 32, 28);

    // Active workspace pill
    const pillGrad = ctx.createLinearGradient(24, 0, 96, 0);
    pillGrad.addColorStop(0, '#ff9ebb');
    pillGrad.addColorStop(1, '#f0a35e');
    ctx.fillStyle = pillGrad;
    ctx.fillRect(24, 20, 68, 16);

    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('01 proj', 32, 32);

    ctx.fillStyle = '#8b849e';
    ctx.fillText('02 exp   03 about   04 contact', 106, 32);
    ctx.fillStyle = '#ff9ebb';
    ctx.fillText('raghavgupta.tech', w - 144, 32);

    // Left OS window (code / projects)
    ctx.fillStyle = '#1a1a26';
    ctx.fillRect(24, 58, 420, h - 82);
    ctx.strokeStyle = '#ff9ebb';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 58, 420, h - 82);

    ctx.fillStyle = '#222232';
    ctx.fillRect(24, 58, 420, 26);
    ctx.fillStyle = '#e9e3ef';
    ctx.font = '12px monospace';
    ctx.fillText('~/projects/traceops99 $ glow README.md', 36, 75);

    const codeLines: Array<[string, string]> = [
      ['## Why I built it', '#ff9ebb'],
      ['Low-overhead p99 tail-latency waterfall.', '#cfc8da'],
      ['', '#cfc8da'],
      ['## Architecture', '#f0a35e'],
      ['const collector = new RingBuffer(4096);', '#8fd3c1'],
      ['stream.on("span", (s) => collector.push(s));', '#cfc8da'],
      ['', '#cfc8da'],
      ['"dependencies": ["ts", "react", "otel"]', '#f0a35e'],
    ];

    codeLines.forEach(([line, color], idx) => {
      ctx.fillStyle = color;
      ctx.font = '13px monospace';
      ctx.fillText(line, 40, 114 + idx * 28);
    });

    // Right OS tile (preview spans)
    ctx.fillStyle = '#121521';
    ctx.fillRect(460, 58, w - 484, h - 82);
    ctx.strokeStyle = '#2b2b3c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(460, 58, w - 484, h - 82);

    ctx.fillStyle = '#ff9ebb';
    ctx.font = '12px monospace';
    ctx.fillText('live trace spans · 200 OK', 476, 86);

    const bars = [
      { w: 220, x: 476, c: '#ff9ebb' },
      { w: 96, x: 492, c: '#8fd3c1' },
      { w: 138, x: 528, c: '#f0a35e' },
      { w: 84, x: 584, c: '#ffb3cb' },
    ];
    bars.forEach((b, i) => {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(476, 112 + i * 44, 248, 16);
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, 112 + i * 44, b.w, 16);
    });
  });
}

export function createSecondaryMonitorTexture(): THREE.CanvasTexture {
  return makeTexture(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 158, 187, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#ff9ebb';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('~/desk · telemetry', 24, 40);

    const logs = [
      ['[ OK ]', 'node v24 runtime', '#39ff88'],
      ['[ OK ]', 'edge /dist static', '#39ff88'],
      ['[ OK ]', 'eigen Float64Array', '#8fd3c1'],
      ['[ OK ]', 'aura sse stream 64t/s', '#ff9ebb'],
      ['[ OK ]', 'x86 -> arm64 NZCV', '#f0a35e'],
    ];

    logs.forEach(([tag, msg, color], idx) => {
      const y = 84 + idx * 36;
      ctx.fillStyle = color;
      ctx.font = '13px monospace';
      ctx.fillText(tag, 24, y);
      ctx.fillStyle = '#cfc8da';
      ctx.fillText(msg, 88, y);
    });

    // Mini sparkline bars
    ctx.fillStyle = '#8b849e';
    ctx.font = '12px monospace';
    ctx.fillText('cpu · 1.4%   mem · 142mb', 24, 300);

    for (let i = 0; i < 14; i += 1) {
      const bh = 28 + Math.round(Math.sin(i * 0.7) * 26 + 30);
      ctx.fillStyle = i % 3 === 0 ? '#ff9ebb' : i % 2 === 0 ? '#f0a35e' : '#8fd3c1';
      ctx.fillRect(24 + i * 24, 440 - bh, 14, bh);
    }
  });
}

export function createNotebookTexture(): THREE.CanvasTexture {
  return makeTexture(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ebe3d9';
    ctx.fillRect(0, 0, w, h);

    // Subtle ruled lines
    ctx.strokeStyle = 'rgba(139, 132, 158, 0.25)';
    ctx.lineWidth = 1;
    for (let y = 56; y < h - 24; y += 28) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    // Pink margin line
    ctx.strokeStyle = 'rgba(214, 108, 142, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(64, h - 24);
    ctx.stroke();

    ctx.fillStyle = '#1b1f33';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('EXPERIENCE.LOG', 82, 48);

    const lines = [
      '01. Full-Stack & Systems',
      '    React / TS / Cloudflare',
      '02. SWE Intern (2025)',
      '    Perf + API contracts',
      '03. Tech Lead · Guild',
      '    Linux + build sprints',
      '04. CV -> /resume.pdf',
    ];
    ctx.font = '15px monospace';
    lines.forEach((line, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#1b1f33' : '#5d5670';
      ctx.fillText(line, 82, 92 + idx * 42);
    });
  });
}

export function createPhoneTexture(): THREE.CanvasTexture {
  return makeTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#07080d';
    ctx.fillRect(0, 0, w, h);

    // Subtle dot matrix
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let x = 14; x < w; x += 16) {
      for (let y = 14; y < h; y += 16) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    ctx.fillStyle = '#8b849e';
    ctx.font = '13px monospace';
    ctx.fillText('KOTA · IST', 26, 48);

    ctx.fillStyle = '#f4e7e2';
    ctx.font = 'bold 56px monospace';
    ctx.fillText('18:45', 26, 132);

    ctx.fillStyle = '#ff9ebb';
    ctx.fillRect(26, 178, w - 52, 86);
    ctx.fillStyle = '#17121c';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('CONTACT.SYS', 40, 212);
    ctx.font = '13px monospace';
    ctx.fillText('hello@raghavgupta.tech', 40, 240);

    ctx.fillStyle = '#1a1a26';
    ctx.fillRect(26, 286, w - 52, 68);
    ctx.fillStyle = '#8fd3c1';
    ctx.fillText('GitHub · LinkedIn · CV', 40, 326);
  });
}

export function createDuskWindowTexture(): THREE.CanvasTexture {
  return makeTexture(512, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a2140');
    sky.addColorStop(0.35, '#5a3670');
    sky.addColorStop(0.7, '#b9648f');
    sky.addColorStop(1, '#f0a894');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft dusk stars near top
    ctx.fillStyle = '#fff1dc';
    [
      [70, 50],
      [190, 34],
      [340, 68],
      [430, 42],
      [270, 94],
    ].forEach(([sx, sy]) => {
      ctx.fillRect(sx, sy, 3, 3);
    });

    // Distant twilight skyline silhouettes
    ctx.fillStyle = '#191426';
    const buildings = [
      [0, 320, 64, 192],
      [64, 280, 54, 232],
      [118, 345, 72, 167],
      [190, 255, 62, 257],
      [252, 310, 80, 202],
      [332, 270, 68, 242],
      [400, 330, 112, 182],
    ];
    buildings.forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(bx, by, bw, bh);
    });
  });
}

