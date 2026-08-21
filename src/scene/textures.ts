import * as THREE from 'three';

/**
 * Procedural texture generators for ancient Indian palace architecture.
 * Generates realistic diffuse, normal, roughness, and alpha maps.
 */

// Helper to create a canvas
function createOffscreenCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

/**
 * Weathered Rajasthani Red/Yellow Sandstone wall texture with cracks and age stains
 */
export function createAgedSandstoneTexture(): THREE.CanvasTexture {
  const size = 1024;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Base sandstone color with warm undertones
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#5a3424');
  baseGrad.addColorStop(0.5, '#482a1d');
  baseGrad.addColorStop(1, '#3b2217');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Noise and stone grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 45;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.8));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.6));
  }
  ctx.putImageData(imgData, 0, 0);

  // Damp/moss/age dark gradient streaks from top and corners
  ctx.fillStyle = 'rgba(15, 10, 8, 0.45)';
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * size;
    const w = 40 + Math.random() * 120;
    const h = 200 + Math.random() * 600;
    const dampGrad = ctx.createLinearGradient(x, 0, x, h);
    dampGrad.addColorStop(0, 'rgba(10, 8, 6, 0.6)');
    dampGrad.addColorStop(1, 'rgba(10, 8, 6, 0)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(x, 0, w, h);
  }

  // Deep cracks
  ctx.strokeStyle = 'rgba(12, 8, 6, 0.85)';
  ctx.lineWidth = 2.5;
  for (let c = 0; c < 18; c++) {
    ctx.beginPath();
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 12; s++) {
      cx += (Math.random() - 0.5) * 60;
      cy += (Math.random() - 0.2) * 50;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Cracked and dusty marble/sandstone floor slabs with mortar lines
 */
export function createCrackedFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Base stone slab color
  ctx.fillStyle = '#2a2624';
  ctx.fillRect(0, 0, size, size);

  const tileSize = 256;
  const numTiles = size / tileSize;

  for (let y = 0; y < numTiles; y++) {
    for (let x = 0; x < numTiles; x++) {
      // Individual stone variation
      const isAlt = (x + y) % 2 === 0;
      const tileTone = isAlt ? 45 + Math.random() * 15 : 30 + Math.random() * 12;
      ctx.fillStyle = `rgb(${tileTone + 8}, ${tileTone + 5}, ${tileTone})`;
      ctx.fillRect(x * tileSize + 4, y * tileSize + 4, tileSize - 8, tileSize - 8);

      // Scratches and chipping on slabs
      ctx.strokeStyle = 'rgba(15, 12, 10, 0.6)';
      ctx.lineWidth = 1.5;
      for (let sc = 0; sc < 6; sc++) {
        ctx.beginPath();
        const sx = x * tileSize + 10 + Math.random() * (tileSize - 20);
        const sy = y * tileSize + 10 + Math.random() * (tileSize - 20);
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (Math.random() - 0.5) * 40, sy + (Math.random() - 0.5) * 40);
        ctx.stroke();
      }
    }
  }

  // Grout mortar gaps
  ctx.strokeStyle = '#12100e';
  ctx.lineWidth = 8;
  for (let i = 0; i <= size; i += tileSize) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Prominent fractured cracks running across multiple tiles
  ctx.strokeStyle = '#0a0806';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    let fx = Math.random() * size;
    let fy = Math.random() * size;
    ctx.moveTo(fx, fy);
    for (let seg = 0; seg < 14; seg++) {
      fx += (Math.random() - 0.5) * 80;
      fy += (Math.random() - 0.5) * 80;
      ctx.lineTo(fx, fy);
    }
    ctx.stroke();
  }

  // Dust layer
  ctx.fillStyle = 'rgba(80, 75, 70, 0.15)';
  for (let i = 0; i < 40; i++) {
    const rx = Math.random() * size;
    const ry = Math.random() * size;
    const rad = 40 + Math.random() * 120;
    const grad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rad);
    grad.addColorStop(0, 'rgba(70, 65, 60, 0.25)');
    grad.addColorStop(1, 'rgba(70, 65, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(rx, ry, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Floor Roughness / Specular Map
 */
export function createFloorRoughnessTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);
  ctx.fillStyle = '#b0b0b0'; // Mostly matte
  ctx.fillRect(0, 0, size, size);

  // Dusty non-reflective patches
  ctx.fillStyle = '#f0f0f0';
  for (let i = 0; i < 30; i++) {
    const rx = Math.random() * size;
    const ry = Math.random() * size;
    const r = 30 + Math.random() * 80;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Semi-polished worn center path
  ctx.fillStyle = '#404040';
  ctx.fillRect(size * 0.35, 0, size * 0.3, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Decayed ancient Indian dark teak wood with iron studs and rot
 */
export function createAncientWoodTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Deep dark aged wood base
  ctx.fillStyle = '#20150e';
  ctx.fillRect(0, 0, size, size);

  // Vertical wood grain fibers
  for (let x = 0; x < size; x += 2) {
    const v = 25 + Math.sin(x * 0.08) * 12 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${v + 8}, ${v * 0.65}, ${v * 0.4})`;
    ctx.fillRect(x, 0, 2, size);
  }

  // Knots and dark wood rot rings
  for (let k = 0; k < 6; k++) {
    const kx = Math.random() * size;
    const ky = Math.random() * size;
    for (let r = 25; r > 0; r -= 4) {
      ctx.strokeStyle = `rgba(12, 8, 5, ${0.4 + r * 0.02})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 0.4, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Splinters and deep fractures
  ctx.strokeStyle = '#0a0503';
  ctx.lineWidth = 2;
  for (let s = 0; s < 12; s++) {
    ctx.beginPath();
    const sx = Math.random() * size;
    const sy = Math.random() * size;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (Math.random() - 0.5) * 8, sy + 60 + Math.random() * 120);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Intricate Indian Jaali (Perforated stone latticework screen) Alpha Mask
 */
export function createJaaliTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Black = transparent / open cutout, White = stone frame
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#000000';
  const grid = 32;
  for (let y = 0; y < size; y += grid) {
    for (let x = 0; x < size; x += grid) {
      // Intricate 8-pointed star / flower jaali cutout
      const cx = x + grid / 2;
      const cy = y + grid / 2;
      const r = grid * 0.38;

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Diamond cutouts between circles
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.1, cy);
      ctx.lineTo(cx, cy - r * 1.1);
      ctx.lineTo(cx + r * 1.1, cy);
      ctx.lineTo(cx, cy + r * 1.1);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Broken/cracked missing jaali sections (unsettling horror decay)
  ctx.fillStyle = '#000000';
  for (let b = 0; b < 5; b++) {
    const bx = Math.random() * (size - 100);
    const by = Math.random() * (size - 100);
    ctx.beginPath();
    ctx.ellipse(bx, by, 40 + Math.random() * 40, 30 + Math.random() * 30, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Faded, creepy antique Indian royal portraits (Maharaja / Royal Court)
 * with cracked dark varnish, peeling gilded frames, and haunting vacant expressions
 */
export function createCreepyPortraitTexture(index: number): THREE.CanvasTexture {
  const width = 384;
  const height = 512;
  const { canvas, ctx } = createOffscreenCanvas(width, height);

  // Background: Dark decaying antique parchment/canvas
  const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, height);
  bgGrad.addColorStop(0, '#3a2d24');
  bgGrad.addColorStop(0.7, '#1f1610');
  bgGrad.addColorStop(1, '#0e0a07');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Ornate arch painted backdrop (traditional Mewar/Mughal miniature style)
  ctx.strokeStyle = '#4a3820';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.42, width * 0.38, Math.PI, 0);
  ctx.stroke();

  // Draw Figure Silhouette & Royal attire
  const cx = width / 2;
  const cy = height * 0.5;

  if (index % 3 === 0) {
    // Ancient Maharaja with royal turban (pagri) and jewel plume (sarpech)
    // Shoulders & Angrakha robe
    ctx.fillStyle = '#1a1820';
    ctx.beginPath();
    ctx.moveTo(cx - 100, height);
    ctx.lineTo(cx - 70, cy + 80);
    ctx.lineTo(cx - 30, cy + 35);
    ctx.lineTo(cx + 30, cy + 35);
    ctx.lineTo(cx + 70, cy + 80);
    ctx.lineTo(cx + 100, height);
    ctx.closePath();
    ctx.fill();

    // Pearl / Emerald royal necklaces (motimala) - faded green & yellow dots
    ctx.fillStyle = '#6e6245';
    for (let i = -40; i <= 40; i += 8) {
      const ny = cy + 45 + Math.abs(i) * 0.5;
      ctx.beginPath();
      ctx.arc(cx + i, ny, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pale, weathered face
    ctx.fillStyle = '#6a5a4e';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark, unsettling hollow eyes
    ctx.fillStyle = '#120d09';
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 4, 5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, cy - 4, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Royal Turban (Pagri)
    ctx.fillStyle = '#522420';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 30, 38, 20, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Kalgi plume
    ctx.strokeStyle = '#8a6e35';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 45);
    ctx.lineTo(cx - 25, cy - 75);
    ctx.stroke();
  } else if (index % 3 === 1) {
    // Royal Maharani with veil (dupatta/ghoonghat)
    // Robe & veil
    ctx.fillStyle = '#301824';
    ctx.beginPath();
    ctx.moveTo(cx - 90, height);
    ctx.lineTo(cx - 55, cy + 70);
    ctx.quadraticCurveTo(cx - 45, cy - 25, cx, cy - 35);
    ctx.quadraticCurveTo(cx + 45, cy - 25, cx + 55, cy + 70);
    ctx.lineTo(cx + 90, height);
    ctx.closePath();
    ctx.fill();

    // Pale ghostly face partially shrouded
    ctx.fillStyle = '#64544a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 22, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hollow shaded eyes
    ctx.fillStyle = '#140e0b';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 2, 4, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Nath (nose ring) faded shimmer
    ctx.strokeStyle = '#7c6838';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx + 7, cy + 10, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Ancient High Priest / Royal Vizier in dark shawls
    ctx.fillStyle = '#22201d';
    ctx.beginPath();
    ctx.moveTo(cx - 95, height);
    ctx.lineTo(cx - 65, cy + 75);
    ctx.lineTo(cx, cy + 25);
    ctx.lineTo(cx + 65, cy + 75);
    ctx.lineTo(cx + 95, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5e5046';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 5, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long dark beard
    ctx.fillStyle = '#1c1713';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 15);
    ctx.quadraticCurveTo(cx, cy + 65, cx + 18, cy + 15);
    ctx.fill();

    // Glaring dark shadow eye sockets
    ctx.fillStyle = '#0f0a07';
    ctx.fillRect(cx - 16, cy - 10, 10, 6);
    ctx.fillRect(cx + 6, cy - 10, 10, 6);
  }

  // Heavy craquelure (cracked aged varnish overlay)
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.7)';
  ctx.lineWidth = 1.2;
  for (let cr = 0; cr < 35; cr++) {
    ctx.beginPath();
    let px = Math.random() * width;
    let py = Math.random() * height;
    ctx.moveTo(px, py);
    for (let seg = 0; seg < 8; seg++) {
      px += (Math.random() - 0.5) * 35;
      py += (Math.random() - 0.5) * 35;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Peeling paint / scratch marks across canvas
  ctx.strokeStyle = 'rgba(40, 30, 25, 0.9)';
  ctx.lineWidth = 3;
  for (let s = 0; s < 4; s++) {
    ctx.beginPath();
    const sx = Math.random() * width;
    const sy = Math.random() * height;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (Math.random() - 0.5) * 70, sy + 30 + Math.random() * 60);
    ctx.stroke();
  }

  // Outer Gilded Ornate Wooden Frame
  const frameWidth = 28;
  ctx.fillStyle = '#3d2e18';
  ctx.fillRect(0, 0, width, frameWidth);
  ctx.fillRect(0, height - frameWidth, width, frameWidth);
  ctx.fillRect(0, 0, frameWidth, height);
  ctx.fillRect(width - frameWidth, 0, frameWidth, height);

  // Antique gold leaf leafing with tarnished black spots
  ctx.strokeStyle = '#8a6e35';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, width - 12, height - 12);
  ctx.strokeRect(16, 16, width - 32, height - 32);

  // Frame corner rosettes
  const corners = [
    [14, 14],
    [width - 14, 14],
    [14, height - 14],
    [width - 14, height - 14],
  ];
  ctx.fillStyle = '#aa8a42';
  corners.forEach(([kx, ky]) => {
    ctx.beginPath();
    ctx.arc(kx, ky, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Ornate Carved Pillar Stone Relief normal/bump map
 */
export function createPillarReliefTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  ctx.fillStyle = '#453830';
  ctx.fillRect(0, 0, size, size);

  // Carved floral friezes and lotus petal bands
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 4;
  for (let y = 30; y < size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();

    // Lotus arches along band
    for (let x = 0; x < size; x += 32) {
      ctx.beginPath();
      ctx.arc(x + 16, y, 14, Math.PI, 0);
      ctx.stroke();
    }
  }

  // Vertical fluting / reeding
  ctx.fillStyle = 'rgba(20, 15, 10, 0.4)';
  for (let x = 0; x < size; x += 16) {
    ctx.fillRect(x, 0, 6, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Tattered Royal Velvet Cloth / Silk texture (for broken furniture upholstery)
 */
export function createTatteredVelvetTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Deep decayed crimson / maroon
  ctx.fillStyle = '#380e14';
  ctx.fillRect(0, 0, size, size);

  // Fabric grain
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(70, 20, 28, 0.4)' : 'rgba(20, 5, 8, 0.5)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Tears and rips revealing dirty straw / burlap stuffing
  for (let t = 0; t < 5; t++) {
    const tx = Math.random() * (size - 100);
    const ty = Math.random() * (size - 100);
    ctx.fillStyle = '#2b2318'; // Straw
    ctx.beginPath();
    ctx.ellipse(tx, ty, 25 + Math.random() * 30, 10 + Math.random() * 15, Math.random(), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120508';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Creepy gossamer cobweb alpha texture for corners, chandeliers, and stair balustrades
 */
export function createCobwebTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  // Black background (transparent)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // White silky web strands
  ctx.strokeStyle = 'rgba(230, 240, 255, 0.75)';
  ctx.lineWidth = 1.2;

  const originX = size * 0.05;
  const originY = size * 0.05;
  const spokes = 16;
  const maxR = size * 0.9;

  const spokeAngles: number[] = [];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / (spokes - 1)) * (Math.PI * 0.5) + (Math.random() - 0.5) * 0.05;
    spokeAngles.push(angle);
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(angle) * maxR, originY + Math.sin(angle) * maxR);
    ctx.stroke();
  }

  // Concentric spiral rings with sagging curves
  const rings = 14;
  for (let r = 1; r <= rings; r++) {
    const dist = (r / rings) * (maxR * 0.85);
    ctx.beginPath();
    for (let s = 0; s < spokeAngles.length; s++) {
      const angle = spokeAngles[s];
      const px = originX + Math.cos(angle) * dist;
      const py = originY + Math.sin(angle) * dist;
      if (s === 0) {
        ctx.moveTo(px, py);
      } else {
        const prevAngle = spokeAngles[s - 1];
        const midAngle = (prevAngle + angle) / 2;
        const sagDist = dist * (0.92 + (Math.random() - 0.5) * 0.04);
        const cx = originX + Math.cos(midAngle) * sagDist;
        const cy = originY + Math.sin(midAngle) * sagDist;
        ctx.quadraticCurveTo(cx, cy, px, py);
      }
    }
    ctx.stroke();
  }

  // Random cross tears in the web
  ctx.fillStyle = '#000000';
  for (let t = 0; t < 6; t++) {
    const tx = size * 0.2 + Math.random() * size * 0.5;
    const ty = size * 0.2 + Math.random() * size * 0.5;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 20 + Math.random() * 30, 15 + Math.random() * 20, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Ancient Royal Rajasthani Velvet/Silk Carpet runner with faded floral borders,
 * torn edges, and dust overlays
 */
export function createTornCarpetTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 1024;
  const { canvas, ctx } = createOffscreenCanvas(width, height);

  // Decayed Royal Crimson / Maroon base
  ctx.fillStyle = '#3a1017';
  ctx.fillRect(0, 0, width, height);

  // Outer gold / ochre antique border
  ctx.strokeStyle = '#685028';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  ctx.strokeStyle = '#4e381a';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Repeating medallion patterns down the runner
  const medallionCount = 5;
  for (let m = 0; m < medallionCount; m++) {
    const cy = (m + 0.5) * (height / medallionCount);
    const cx = width / 2;

    // Diamond floral medallion
    ctx.fillStyle = '#2e0a10';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 65);
    ctx.lineTo(cx + 90, cy);
    ctx.lineTo(cx, cy + 65);
    ctx.lineTo(cx - 90, cy);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#73582e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner lotus rosette
    ctx.fillStyle = '#5c4524';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fringe at top and bottom
  ctx.fillStyle = '#614d33';
  for (let x = 8; x < width - 8; x += 4) {
    ctx.fillRect(x, 0, 2, 14);
    ctx.fillRect(x, height - 14, 2, 14);
  }

  // Moth-eaten holes & tears
  ctx.fillStyle = 'rgba(20, 16, 14, 0.95)';
  for (let h = 0; h < 18; h++) {
    const hx = 20 + Math.random() * (width - 40);
    const hy = 20 + Math.random() * (height - 40);
    ctx.beginPath();
    ctx.ellipse(hx, hy, 12 + Math.random() * 22, 8 + Math.random() * 14, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dust layer
  ctx.fillStyle = 'rgba(100, 90, 80, 0.22)';
  for (let d = 0; d < 30; d++) {
    const dx = Math.random() * width;
    const dy = Math.random() * height;
    const rad = 40 + Math.random() * 90;
    ctx.beginPath();
    ctx.arc(dx, dy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Faded, tattered royal arch curtains / tapestry with gold thread and rips
 */
export function createFadedCurtainTexture(): THREE.CanvasTexture {
  const width = 384;
  const height = 768;
  const { canvas, ctx } = createOffscreenCanvas(width, height);

  // Decayed Royal Indigo / Deep Emerald Green
  ctx.fillStyle = '#162322';
  ctx.fillRect(0, 0, width, height);

  // Vertical pleat folds
  for (let x = 0; x < width; x += 16) {
    const isDark = (x / 16) % 2 === 0;
    ctx.fillStyle = isDark ? 'rgba(8, 14, 14, 0.4)' : 'rgba(32, 48, 45, 0.3)';
    ctx.fillRect(x, 0, 16, height);
  }

  // Tarnished Gold Zari border along bottom and sides
  ctx.fillStyle = '#5a4622';
  ctx.fillRect(0, height - 40, width, 25);
  ctx.fillRect(width - 25, 0, 25, height);

  // Frayed tassels at bottom
  ctx.fillStyle = '#7a602f';
  for (let x = 4; x < width; x += 8) {
    ctx.fillRect(x, height - 15, 3, 15);
  }

  // Vertical slits & shred tears
  ctx.fillStyle = '#000000';
  for (let t = 0; t < 5; t++) {
    const tx = 40 + Math.random() * (width - 80);
    const ty = 100 + Math.random() * (height - 300);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 8, ty + 120 + Math.random() * 100);
    ctx.lineTo(tx - 6, ty + 120 + Math.random() * 100);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Carved Sandstone Balustrade Texture (Jali railing)
 */
export function createBalustradeTexture(): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = createOffscreenCanvas(size, size);

  ctx.fillStyle = '#523f33';
  ctx.fillRect(0, 0, size, size);

  // Baluster pillar cutouts
  const numBalusters = 8;
  const colWidth = size / numBalusters;

  for (let i = 0; i < numBalusters; i++) {
    const cx = i * colWidth + colWidth / 2;
    // Shade baluster 3D shape
    const grad = ctx.createLinearGradient(cx - colWidth / 2, 0, cx + colWidth / 2, 0);
    grad.addColorStop(0, '#35271f');
    grad.addColorStop(0.5, '#6a5243');
    grad.addColorStop(1, '#2c2019');
    ctx.fillStyle = grad;

    // Baluster profile
    ctx.beginPath();
    ctx.rect(cx - colWidth * 0.35, size * 0.15, colWidth * 0.7, size * 0.7);
    ctx.fill();
  }

  // Top and bottom rail
  ctx.fillStyle = '#403026';
  ctx.fillRect(0, 0, size, size * 0.15);
  ctx.fillRect(0, size * 0.85, size, size * 0.15);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
