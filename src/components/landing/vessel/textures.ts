import * as THREE from 'three';

function makeCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2d context unavailable');
  return { canvas, ctx };
}

export function makeWoodTexture() {
  const { canvas, ctx } = makeCanvas(512);
  ctx.fillStyle = '#4a2e1b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 90; i++) {
    const y = i * 6 + Math.sin(i * 0.7) * 4;
    ctx.strokeStyle = `rgba(22,10,5,${0.07 + (i % 7) * 0.02})`;
    ctx.lineWidth = 1 + (i % 5) * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 8) {
      ctx.lineTo(x, y + Math.sin(x * 0.035 + i) * 7 + Math.cos(x * 0.01) * 2);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = `rgba(90,55,28,${0.08 + (i % 3) * 0.04})`;
    ctx.beginPath();
    ctx.ellipse(40 + i * 38, 80 + (i % 4) * 90, 18, 110, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function makeBrushedSteelTexture() {
  const { canvas, ctx } = makeCanvas(256);
  const img = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n = 118 + ((x * 17 + y * 3) % 23) + ((x + y * 2) % 7);
      const i = (y * 256 + x) * 4;
      img.data[i] = n;
      img.data[i + 1] = n + 2;
      img.data[i + 2] = n - 1;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function makeLabelTexture() {
  const { canvas, ctx } = makeCanvas(512);
  ctx.fillStyle = '#10140c';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(204,255,0,0.8)';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 476);

  ctx.fillStyle = '#ccff00';
  ctx.font = '700 34px Inter, system-ui, sans-serif';
  ctx.fillText('kin-o', 40, 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText('VAULT VESSEL', 40, 116);

  ctx.fillStyle = '#888';
  ctx.font = '12px ui-monospace, monospace';
  ctx.fillText('REF  KV-01   ·   LIVEFI CAPSULE', 40, 150);

  ctx.fillStyle = '#ccff00';
  ctx.fillRect(40, 172, 180, 3);

  const rows = [
    ['SPLIT', '50 / 50'],
    ['ROUTING', 'ON-PLATFORM'],
    ['ASSISTANT', 'BIND AGENT'],
    ['SENSOR', 'LIVE HEAT'],
    ['CAPACITY', '250 BETA'],
  ];
  rows.forEach((row, i) => {
    ctx.fillStyle = '#666';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(row[0], 40, 220 + i * 36);
    ctx.fillStyle = '#eaeaea';
    ctx.font = '600 16px Inter, system-ui, sans-serif';
    ctx.fillText(row[1], 180, 220 + i * 36);
  });

  // barcode
  ctx.fillStyle = '#ccff00';
  for (let i = 0; i < 42; i++) {
    const w = i % 4 === 0 ? 3 : 1.4;
    ctx.fillRect(40 + i * 7, 410, w, 58);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export type ScreenState = {
  heat: number;
  vault: number;
  listening: number;
  time: number;
  on: number;
};

export function createScreenTexture() {
  const { canvas, ctx } = makeCanvas(512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = (state: ScreenState) => {
    const { heat, vault, listening, time, on } = state;
    ctx.clearRect(0, 0, 512, 512);

    const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    g.addColorStop(0, `rgba(12,18,8,${0.15 + on * 0.85})`);
    g.addColorStop(1, '#030403');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(256, 256, 250, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(204,255,0,${0.18 + on * 0.45})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(204,255,0,${0.08 + on * 0.2})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, 210, 0, Math.PI * 2);
    ctx.stroke();

    // Bind Agent concentric rings
    for (let i = 0; i < 5; i++) {
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + i * 0.5));
      ctx.strokeStyle = `rgba(204,255,0,${(0.08 + pulse * 0.12) * on * (1 - i * 0.12)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(256, 256, 54 + i * 22 + listening * 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // waveform
    ctx.beginPath();
    for (let x = 70; x <= 442; x += 4) {
      const n = Math.sin(x * 0.08 + time * 6) * 10
        + Math.sin(x * 0.031 + time * 3.2) * 16
        + Math.sin(x * 0.16 + time * 8.4) * 6;
      const y = 256 + n * (0.35 + listening * 1.15) * on;
      if (x === 70) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(204,255,0,${0.35 + listening * 0.5})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // core orb
    const orb = ctx.createRadialGradient(256, 256, 2, 256, 256, 28 + listening * 10);
    orb.addColorStop(0, `rgba(230,255,140,${0.3 + on * 0.7})`);
    orb.addColorStop(1, 'rgba(204,255,0,0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(256, 256, 34 + listening * 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(204,255,0,${0.55 + on * 0.45})`;
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BIND AGENT', 256, 118);

    ctx.fillStyle = '#f4ffc8';
    ctx.font = '700 72px Inter, system-ui, sans-serif';
    ctx.fillText(`${heat.toFixed(1)}°`, 256, 188);

    ctx.fillStyle = 'rgba(204,255,0,0.7)';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('LIVE HEAT', 256, 210);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText(`VAULT  ${Math.round(vault * 100)}%`, 256, 368);

    ctx.fillStyle = `rgba(204,255,0,${0.4 + listening * 0.55})`;
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(listening > 0.55 ? 'LISTENING' : 'STANDBY', 256, 396);

    tex.needsUpdate = true;
  };

  return { texture: tex, draw, canvas };
}
