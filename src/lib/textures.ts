import * as THREE from 'three';

/**
 * Generates a realistic dark speckled granite countertop texture + roughness map.
 */
export function createGraniteTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base dark charcoal-espresso granite
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#282828'; // glossy
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random generator for consistent speckles
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Large mineral patches
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 14;
    const shade = rand();
    if (shade < 0.45) {
      ctx.fillStyle = `rgba(58, 46, 38, ${0.35 + rand() * 0.35})`;
    } else if (shade < 0.8) {
      ctx.fillStyle = `rgba(110, 92, 76, ${0.25 + rand() * 0.3})`;
    } else {
      ctx.fillStyle = `rgba(175, 155, 132, ${0.2 + rand() * 0.25})`;
    }
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rand() * 0.7), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine bright quartz & mica flecks
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 2.2;
    const bright = rand() > 0.7;
    ctx.fillStyle = bright
      ? `rgba(215, 200, 180, ${0.35 + rand() * 0.45})`
      : `rgba(15, 12, 10, ${0.5 + rand() * 0.4})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    if (bright) {
      rCtx.fillStyle = '#121212';
      rCtx.beginPath();
      rCtx.arc(x, y, r, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 2);

  return { map, roughnessMap };
}

/**
 * Generates radial brushed stainless steel texture for the cooking pot exterior.
 */
export function createBrushedSteelTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c8cdd2';
  ctx.fillRect(0, 0, size, size);

  let seed = 9182;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const v = 185 + Math.floor((rand() - 0.5) * 32);
    ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the inside bottom of the pot with radial brushed metal and
 * "HAPPY BIRTHDAY, [NAME] 🎂" written cleanly in dark marker-style lettering.
 */
export function createPotMessageTexture(recipientName: string): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Radial brushed metal base
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.52);
  grad.addColorStop(0, '#dadfe4');
  grad.addColorStop(0.55, '#c2c7cd');
  grad.addColorStop(1, '#8e949c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric lathe brush rings
  let seed = 7711;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let r = 8; r < size * 0.5; r += 2) {
    const alpha = 0.04 + rand() * 0.06;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(40,45,55,${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clean display name
  const cleanName = (recipientName || 'FRIEND').trim().toUpperCase();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle engraved/marker shadow
  ctx.fillStyle = 'rgba(20, 22, 26, 0.92)';
  ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 2;

  // Line 1: HAPPY
  ctx.font = '700 102px "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, sans-serif';
  ctx.fillText('HAPPY', cx, cy - 155);

  // Line 2: BIRTHDAY,
  ctx.font = '700 94px "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, sans-serif';
  ctx.fillText('BIRTHDAY,', cx, cy - 35);

  // Line 3: [NAME] (auto-scaled to fit nicely inside the pot)
  const nameSize = cleanName.length > 10 ? Math.max(54, Math.floor(860 / cleanName.length)) : 92;
  ctx.font = `800 ${nameSize}px "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, sans-serif`;
  ctx.fillStyle = '#1b1d22';
  ctx.fillText(cleanName, cx, cy + 92);

  // Line 4: Birthday Cake emoji / drawn cake icon for crisp cross-platform rendering
  ctx.shadowBlur = 0;
  ctx.font = '96px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  ctx.fillText('🎂', cx, cy + 225);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates the bright blue sky with soft clouds for the final close-up scene.
 */
export function createSkyTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1f87ea');
  grad.addColorStop(0.55, '#3aa0f6');
  grad.addColorStop(1, '#79c2fb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft wispy clouds matching 00:16 - 00:19
  const drawCloud = (x: number, y: number, scale: number, opacity: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale * 0.55);
    const cGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 140);
    cGrad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
    cGrad.addColorStop(0.5, `rgba(240, 248, 255, ${opacity * 0.6})`);
    cGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawCloud(220, 260, 1.5, 0.35);
  drawCloud(360, 230, 1.2, 0.28);
  drawCloud(760, 190, 1.7, 0.36);
  drawCloud(840, 250, 1.1, 0.25);
  drawCloud(160, 520, 1.4, 0.22);
  drawCloud(820, 580, 1.6, 0.24);
  drawCloud(500, 780, 2.2, 0.18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates organic dino skin color, bump, and roughness maps for Pixar-style realism.
 */
export function createDinoSkinTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Warm golden-amber base
  ctx.fillStyle = '#f4c23e';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#929292';
  rCtx.fillRect(0, 0, size, size);

  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft subsurface mottling patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 32;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    const warm = rand() > 0.45;
    grad.addColorStop(0, warm ? 'rgba(232, 166, 36, 0.14)' : 'rgba(255, 224, 128, 0.14)');
    grad.addColorStop(1, 'rgba(244, 194, 62, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle organic micro-pebbled pores & freckles
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.1;

    bCtx.fillStyle = rand() > 0.5 ? 'rgba(165,165,165,0.28)' : 'rgba(95,95,95,0.28)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    if (rand() > 0.82) {
      ctx.fillStyle = `rgba(205, 138, 28, ${0.08 + rand() * 0.1})`;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    rCtx.fillStyle = rand() > 0.5 ? 'rgba(120,120,120,0.22)' : 'rgba(165,165,165,0.22)';
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates a detailed radial iris texture with limbal ring and fibrous depth.
 */
export function createIrisTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.48;

  // Radial emerald-to-hazel depth gradient
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.22, cx, cy, radius);
  grad.addColorStop(0, '#5a8f49');
  grad.addColorStop(0.35, '#2f6835');
  grad.addColorStop(0.78, '#1b4222');
  grad.addColorStop(1, '#0c2111');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  let seed = 5150;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Radial iris fibers
  for (let i = 0; i < 180; i++) {
    const angle = (i / 180) * Math.PI * 2 + (rand() - 0.5) * 0.04;
    const innerR = radius * (0.24 + rand() * 0.12);
    const outerR = radius * (0.72 + rand() * 0.2);
    ctx.strokeStyle =
      rand() > 0.45
        ? `rgba(146, 204, 118, ${0.18 + rand() * 0.22})`
        : `rgba(18, 48, 24, ${0.25 + rand() * 0.25})`;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.stroke();
  }

  // Warm golden inner collarette ring
  const ringGrad = ctx.createRadialGradient(cx, cy, radius * 0.24, cx, cy, radius * 0.45);
  ringGrad.addColorStop(0, 'rgba(218, 178, 72, 0.38)');
  ringGrad.addColorStop(1, 'rgba(218, 178, 72, 0)');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle cotton twill / linen weave bump map for the chef jacket and hat.
 */
export function createFabricTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}
