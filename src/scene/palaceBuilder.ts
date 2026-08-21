import * as THREE from 'three';
import { LevelConfig } from '../types';
import {
  createAgedSandstoneTexture,
  createCrackedFloorTexture,
  createFloorRoughnessTexture,
  createAncientWoodTexture,
  createJaaliTexture,
  createCreepyPortraitTexture,
  createPillarReliefTexture,
  createTatteredVelvetTexture,
  createCobwebTexture,
  createTornCarpetTexture,
  createFadedCurtainTexture,
  createBalustradeTexture,
} from './textures';

export interface FlickerLight {
  light: THREE.PointLight;
  baseIntensity: number;
  flickerSpeed: number;
  phase: number;
  mesh?: THREE.Mesh;
}

export interface PalaceSceneData {
  group: THREE.Group;
  flickerLights: FlickerLight[];
  dustParticles: THREE.Points;
  groundFog: THREE.Mesh;
  colliders: THREE.Box3[];
  objectiveGroup: THREE.Group;
  objectiveLight: THREE.PointLight;
  objectiveItemMesh: THREE.Mesh;
  escapeGroup: THREE.Group;
  escapeLight: THREE.PointLight;
  escapeBeaconMesh: THREE.Mesh;
}

export function buildAncientIndianPalace(levelConfig?: LevelConfig): PalaceSceneData {
  const root = new THREE.Group();
  const colliders: THREE.Box3[] = [];
  const flickerLights: FlickerLight[] = [];

  // ----------------------------------------------------
  // TEXTURES & SHARED MATERIALS
  // ----------------------------------------------------
  const sandstoneTex = createAgedSandstoneTexture();
  sandstoneTex.repeat.set(6, 4);

  const floorTex = createCrackedFloorTexture();
  floorTex.repeat.set(18, 36);

  const floorRoughnessTex = createFloorRoughnessTexture();
  floorRoughnessTex.repeat.set(18, 36);

  const galleryFloorTex = createCrackedFloorTexture();
  galleryFloorTex.repeat.set(12, 24);

  const woodTex = createAncientWoodTexture();
  const jaaliTex = createJaaliTexture();
  const pillarReliefTex = createPillarReliefTexture();
  pillarReliefTex.repeat.set(1, 4);

  const velvetTex = createTatteredVelvetTexture();
  const cobwebTex = createCobwebTexture();
  const carpetTex = createTornCarpetTexture();
  carpetTex.repeat.set(1, 14);

  const curtainTex = createFadedCurtainTexture();
  const balustradeTex = createBalustradeTexture();
  balustradeTex.repeat.set(8, 1);

  // Materials
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.85,
    metalness: 0.08,
    color: 0x9a8070,
  });

  const darkSandstoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.9,
    metalness: 0.05,
    color: 0x705c50,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughnessMap: floorRoughnessTex,
    roughness: 0.72,
    metalness: 0.15,
  });

  const upperFloorMat = new THREE.MeshStandardMaterial({
    map: galleryFloorTex,
    roughness: 0.78,
    metalness: 0.12,
    color: 0x8a7566,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    color: 0x4a3a30,
    roughness: 0.95,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.82,
    metalness: 0.1,
    color: 0x402b1f,
  });

  const balustradeMat = new THREE.MeshStandardMaterial({
    map: balustradeTex,
    roughness: 0.8,
    metalness: 0.08,
    color: 0x907868,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x221c16,
    metalness: 0.75,
    roughness: 0.45,
  });

  const agedBrassMat = new THREE.MeshStandardMaterial({
    color: 0x6e5832,
    metalness: 0.7,
    roughness: 0.45,
  });

  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffaa33,
  });

  const jaaliMat = new THREE.MeshStandardMaterial({
    map: jaaliTex,
    alphaMap: jaaliTex,
    transparent: true,
    roughness: 0.88,
    metalness: 0.1,
    color: 0x5a483a,
    side: THREE.DoubleSide,
  });

  const cobwebMat = new THREE.MeshBasicMaterial({
    map: cobwebTex,
    alphaMap: cobwebTex,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const curtainMat = new THREE.MeshStandardMaterial({
    map: curtainTex,
    roughness: 0.88,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });

  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    roughness: 0.92,
    metalness: 0.05,
  });

  const pillarMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    bumpMap: pillarReliefTex,
    bumpScale: 0.08,
    roughness: 0.82,
    metalness: 0.06,
    color: 0x8e7665,
  });

  // ----------------------------------------------------
  // PALACE DIMENSIONS (GRAND SCALE)
  // ----------------------------------------------------
  const hallWidth = 36; // X: -18 to +18
  const hallLength = 74; // Z: -37 to +37
  const hallHeight = 18.5; // Y: 0 to 18.5
  const secondFloorY = 6.2; // Gallery elevation

  // ----------------------------------------------------
  // 1. GROUND FLOOR & ROYAL CARPET RUNNER
  // ----------------------------------------------------
  const groundFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(hallWidth + 24, hallLength + 16),
    floorMat
  );
  groundFloor.rotation.x = -Math.PI / 2;
  groundFloor.receiveShadow = true;
  root.add(groundFloor);

  // Tattered royal red carpet running down the main nave from entrance to throne
  const carpetMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, hallLength - 14),
    carpetMat
  );
  carpetMesh.position.set(0, 0.015, 2.0);
  carpetMesh.rotation.x = -Math.PI / 2;
  carpetMesh.receiveShadow = true;
  root.add(carpetMesh);

  // ----------------------------------------------------
  // 2. TOWERING CEILINGS & TIMBER COFFER BEAMS
  // ----------------------------------------------------
  const ceilingMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(hallWidth + 24, hallLength + 16),
    ceilingMat
  );
  ceilingMesh.position.y = hallHeight;
  ceilingMesh.rotation.x = Math.PI / 2;
  root.add(ceilingMesh);

  // Heavy ornamental timber cross-beams
  const beamGeo = new THREE.BoxGeometry(hallWidth + 20, 1.1, 0.85);
  for (let z = -hallLength / 2 + 4; z <= hallLength / 2 - 4; z += 6.5) {
    const beam = new THREE.Mesh(beamGeo, woodMat);
    beam.position.set(0, hallHeight - 0.55, z);
    beam.castShadow = true;
    root.add(beam);

    // Cobwebs in beam corners
    if (Math.abs(z) % 13 === 0) {
      const web = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), cobwebMat);
      web.position.set(hallWidth / 2 - 2, hallHeight - 1.6, z);
      web.rotation.set(0.2, 0.4, 0.3);
      root.add(web);
    }
  }

  // ----------------------------------------------------
  // 3. PALACE WALLS & CORRIDOR FLANKS
  // ----------------------------------------------------
  const leftOuterX = -(hallWidth / 2 + 10);
  const rightOuterX = hallWidth / 2 + 10;

  // Far Back Wall (Behind Throne Dais)
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(hallWidth + 24, hallHeight, 1.6),
    sandstoneMat
  );
  backWall.position.set(0, hallHeight / 2, -hallLength / 2);
  backWall.receiveShadow = true;
  root.add(backWall);
  colliders.push(new THREE.Box3().setFromObject(backWall));

  // Front Wall & Towering Entrance Arch
  const frontWallL = new THREE.Mesh(
    new THREE.BoxGeometry((hallWidth + 24 - 8.5) / 2, hallHeight, 1.6),
    sandstoneMat
  );
  frontWallL.position.set(-(hallWidth + 24) / 4 - 2.1, hallHeight / 2, hallLength / 2);
  root.add(frontWallL);
  colliders.push(new THREE.Box3().setFromObject(frontWallL));

  const frontWallR = new THREE.Mesh(
    new THREE.BoxGeometry((hallWidth + 24 - 8.5) / 2, hallHeight, 1.6),
    sandstoneMat
  );
  frontWallR.position.set((hallWidth + 24) / 4 + 2.1, hallHeight / 2, hallLength / 2);
  root.add(frontWallR);
  colliders.push(new THREE.Box3().setFromObject(frontWallR));

  const frontLintel = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, hallHeight - 8.5, 1.6),
    sandstoneMat
  );
  frontLintel.position.set(0, hallHeight - (hallHeight - 8.5) / 2, hallLength / 2);
  root.add(frontLintel);

  // Left & Right Outer Perimeter Walls
  const leftOuterWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, hallHeight, hallLength + 16),
    sandstoneMat
  );
  leftOuterWall.position.set(leftOuterX, hallHeight / 2, 0);
  leftOuterWall.receiveShadow = true;
  root.add(leftOuterWall);
  colliders.push(new THREE.Box3().setFromObject(leftOuterWall));

  const rightOuterWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, hallHeight, hallLength + 16),
    sandstoneMat
  );
  rightOuterWall.position.set(rightOuterX, hallHeight / 2, 0);
  rightOuterWall.receiveShadow = true;
  root.add(rightOuterWall);
  colliders.push(new THREE.Box3().setFromObject(rightOuterWall));

  // ----------------------------------------------------
  // 4. GIGANTIC WOODEN ENTRANCE DOORS (HEAVY IRON-STUDDED)
  // ----------------------------------------------------
  const doorW = 3.8;
  const doorH = 8.2;
  const doorT = 0.32;
  const doorGeo = new THREE.BoxGeometry(doorW, doorH, doorT);

  const doorL = new THREE.Mesh(doorGeo, woodMat);
  doorL.position.set(-doorW / 2 - 0.2, doorH / 2, hallLength / 2 - 0.4);
  doorL.rotation.y = 0.45;
  doorL.castShadow = true;
  root.add(doorL);

  const doorR = new THREE.Mesh(doorGeo, woodMat);
  doorR.position.set(doorW / 2 + 0.2, doorH / 2, hallLength / 2 - 0.5);
  doorR.rotation.y = -0.9;
  doorR.castShadow = true;
  root.add(doorR);

  // Heavy forged iron bosses and anti-elephant spikes on doors
  const spikeGeo = new THREE.ConeGeometry(0.06, 0.14, 8);
  for (let dy = 1.0; dy < doorH - 0.8; dy += 1.3) {
    for (let dx = -doorW / 2 + 0.5; dx < doorW / 2 - 0.2; dx += 0.8) {
      const spL = new THREE.Mesh(spikeGeo, metalMat);
      spL.position.set(dx, dy - doorH / 2, -doorT / 2 - 0.05);
      spL.rotation.x = -Math.PI / 2;
      doorL.add(spL);

      const spR = new THREE.Mesh(spikeGeo, metalMat);
      spR.position.set(dx, dy - doorH / 2, -doorT / 2 - 0.05);
      spR.rotation.x = -Math.PI / 2;
      doorR.add(spR);
    }
  }

  // ----------------------------------------------------
  // 5. SECOND-FLOOR MEZZANINE GALLERIES & BALCONIES
  // ----------------------------------------------------
  const galleryWidth = 7.0;

  // Left Mezzanine Floor Slab
  const leftGallerySlab = new THREE.Mesh(
    new THREE.BoxGeometry(galleryWidth, 0.45, hallLength - 4),
    upperFloorMat
  );
  leftGallerySlab.position.set(-(hallWidth / 2 + galleryWidth / 2 - 4.5), secondFloorY, 0);
  leftGallerySlab.receiveShadow = true;
  root.add(leftGallerySlab);

  // Right Mezzanine Floor Slab
  const rightGallerySlab = new THREE.Mesh(
    new THREE.BoxGeometry(galleryWidth, 0.45, hallLength - 4),
    upperFloorMat
  );
  rightGallerySlab.position.set(hallWidth / 2 + galleryWidth / 2 - 4.5, secondFloorY, 0);
  rightGallerySlab.receiveShadow = true;
  root.add(rightGallerySlab);

  // Back Mezzanine Connecting Bridge
  const backGalleryBridge = new THREE.Mesh(
    new THREE.BoxGeometry(hallWidth - 2, 0.45, 6.0),
    upperFloorMat
  );
  backGalleryBridge.position.set(0, secondFloorY, -hallLength / 2 + 6.0);
  backGalleryBridge.receiveShadow = true;
  root.add(backGalleryBridge);

  // Front Mezzanine Connecting Bridge
  const frontGalleryBridge = new THREE.Mesh(
    new THREE.BoxGeometry(hallWidth - 2, 0.45, 6.0),
    upperFloorMat
  );
  frontGalleryBridge.position.set(0, secondFloorY, hallLength / 2 - 6.0);
  frontGalleryBridge.receiveShadow = true;
  root.add(frontGalleryBridge);

  // Carved Stone Balustrades along 2nd floor galleries overlooking the central hall
  const innerBalustradeXLeft = -(hallWidth / 2 - 1.0);
  const innerBalustradeXRight = hallWidth / 2 - 1.0;

  // Left Balustrade Railing
  const leftRailing = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.05, hallLength - 16),
    balustradeMat
  );
  leftRailing.position.set(innerBalustradeXLeft, secondFloorY + 0.75, 0);
  leftRailing.castShadow = true;
  root.add(leftRailing);
  colliders.push(new THREE.Box3().setFromObject(leftRailing));

  // Right Balustrade Railing
  const rightRailing = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.05, hallLength - 16),
    balustradeMat
  );
  rightRailing.position.set(innerBalustradeXRight, secondFloorY + 0.75, 0);
  rightRailing.castShadow = true;
  root.add(rightRailing);
  colliders.push(new THREE.Box3().setFromObject(rightRailing));

  // ----------------------------------------------------
  // 6. PROJECTING JHAROKHA BALCONIES WITH DOMED CHHATRIS
  // ----------------------------------------------------
  const jharokhaZPositions = [-18, 0, 18];
  jharokhaZPositions.forEach((jz) => {
    // Left Jharokha
    const jharokhaGroupL = new THREE.Group();
    jharokhaGroupL.position.set(innerBalustradeXLeft - 0.8, secondFloorY, jz);

    // Corbelled Base
    const corbelL = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.4, 1.2, 8),
      pillarMat
    );
    corbelL.position.y = -0.6;
    jharokhaGroupL.add(corbelL);

    // Balcony Box with Jaali openings
    const boxL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.6, 2.8), sandstoneMat);
    boxL.position.y = 1.3;
    jharokhaGroupL.add(boxL);

    const jaaliBalconyL = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), jaaliMat);
    jaaliBalconyL.position.set(0.92, 1.3, 0);
    jaaliBalconyL.rotation.y = Math.PI / 2;
    jharokhaGroupL.add(jaaliBalconyL);

    // Domed Canopy (Bangla roof / Chhatri)
    const domeL = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), pillarMat);
    domeL.position.y = 2.6;
    jharokhaGroupL.add(domeL);

    root.add(jharokhaGroupL);

    // Right Jharokha
    const jharokhaGroupR = new THREE.Group();
    jharokhaGroupR.position.set(innerBalustradeXRight + 0.8, secondFloorY, jz);

    const corbelR = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.4, 1.2, 8),
      pillarMat
    );
    corbelR.position.y = -0.6;
    jharokhaGroupR.add(corbelR);

    const boxR = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.6, 2.8), sandstoneMat);
    boxR.position.y = 1.3;
    jharokhaGroupR.add(boxR);

    const jaaliBalconyR = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), jaaliMat);
    jaaliBalconyR.position.set(-0.92, 1.3, 0);
    jaaliBalconyR.rotation.y = -Math.PI / 2;
    jharokhaGroupR.add(jaaliBalconyR);

    const domeR = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), pillarMat);
    domeR.position.y = 2.6;
    jharokhaGroupR.add(domeR);

    root.add(jharokhaGroupR);
  });

  // ----------------------------------------------------
  // 7. GRAND SYMMETRICAL SWEEPING STONE STAIRCASES
  // ----------------------------------------------------
  const numSteps = 24;
  const stairLength = 16.0; // from Z = 10 down to Z = -6
  const stepDepth = stairLength / numSteps;
  const stepHeight = secondFloorY / numSteps;
  const stairWidth = 3.6;

  // Left Grand Staircase (Ascending from Z=10 to Z=-6, X=-14.5)
  const stairStartXLeft = -(hallWidth / 2 - 2.8);
  for (let s = 0; s < numSteps; s++) {
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, stepHeight * (s + 1), stepDepth + 0.05),
      pillarMat
    );
    const zPos = 10 - s * stepDepth - stepDepth / 2;
    const yPos = (stepHeight * (s + 1)) / 2;
    stepMesh.position.set(stairStartXLeft, yPos, zPos);
    stepMesh.castShadow = true;
    stepMesh.receiveShadow = true;
    root.add(stepMesh);

    // Carpet runner on stairs
    const stepCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, stepDepth + 0.04),
      carpetMat
    );
    stepCarpet.position.set(stairStartXLeft, (s + 1) * stepHeight + 0.005, zPos);
    stepCarpet.rotation.x = -Math.PI / 2;
    root.add(stepCarpet);
  }

  // Left Staircase Handrail / Balustrade
  const stairRailL = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.0, stairLength + 1.0),
    balustradeMat
  );
  stairRailL.position.set(stairStartXLeft + stairWidth / 2, secondFloorY / 2 + 0.8, 2.0);
  stairRailL.rotation.x = -Math.atan(secondFloorY / stairLength);
  stairRailL.castShadow = true;
  root.add(stairRailL);
  colliders.push(new THREE.Box3().setFromObject(stairRailL));

  // Right Grand Staircase (Ascending from Z=10 to Z=-6, X=+14.5)
  const stairStartXRight = hallWidth / 2 - 2.8;
  for (let s = 0; s < numSteps; s++) {
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, stepHeight * (s + 1), stepDepth + 0.05),
      pillarMat
    );
    const zPos = 10 - s * stepDepth - stepDepth / 2;
    const yPos = (stepHeight * (s + 1)) / 2;
    stepMesh.position.set(stairStartXRight, yPos, zPos);
    stepMesh.castShadow = true;
    stepMesh.receiveShadow = true;
    root.add(stepMesh);

    // Carpet runner on stairs
    const stepCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, stepDepth + 0.04),
      carpetMat
    );
    stepCarpet.position.set(stairStartXRight, (s + 1) * stepHeight + 0.005, zPos);
    stepCarpet.rotation.x = -Math.PI / 2;
    root.add(stepCarpet);
  }

  // Right Staircase Handrail / Balustrade
  const stairRailR = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.0, stairLength + 1.0),
    balustradeMat
  );
  stairRailR.position.set(stairStartXRight - stairWidth / 2, secondFloorY / 2 + 0.8, 2.0);
  stairRailR.rotation.x = -Math.atan(secondFloorY / stairLength);
  stairRailR.castShadow = true;
  root.add(stairRailR);
  colliders.push(new THREE.Box3().setFromObject(stairRailR));

  // ----------------------------------------------------
  // 8. TOWERING MONUMENTAL PILLARS (GROUND & 2ND FLOOR TIERS)
  // ----------------------------------------------------
  const pillarSpacingZ = 8.0;
  const pillarRowsX = [-hallWidth / 2 + 5.5, hallWidth / 2 - 5.5];

  function createTieredIndianPillar(x: number, z: number) {
    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(x, 0, z);

    // Tier 1 Base (Plinth)
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 2.0), pillarMat);
    base1.position.y = 0.3;
    base1.castShadow = true;
    pillarGroup.add(base1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.6, 8), pillarMat);
    base2.position.y = 0.85;
    pillarGroup.add(base2);

    // Tier 1 Shaft (Ground Floor to Gallery)
    const shaft1Height = secondFloorY - 1.2;
    const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, shaft1Height, 8), pillarMat);
    shaft1.position.y = 1.1 + shaft1Height / 2;
    shaft1.castShadow = true;
    shaft1.receiveShadow = true;
    pillarGroup.add(shaft1);

    // Heavy Lotus Bracket Capital at Gallery level
    const cap1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 2.2), pillarMat);
    cap1.position.y = secondFloorY - 0.2;
    cap1.castShadow = true;
    pillarGroup.add(cap1);

    // Tier 2 Shaft (Upper Mezzanine to High Ceiling)
    const shaft2Height = hallHeight - secondFloorY - 1.5;
    const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, shaft2Height, 8), pillarMat);
    shaft2.position.y = secondFloorY + 0.3 + shaft2Height / 2;
    shaft2.castShadow = true;
    pillarGroup.add(shaft2);

    // Top Bracket supporting roof timber beams
    const topBracket = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 1.9), pillarMat);
    topBracket.position.y = hallHeight - 0.6;
    pillarGroup.add(topBracket);

    root.add(pillarGroup);

    // Collider Box
    const colBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(x, hallHeight / 2, z),
      new THREE.Vector3(2.0, hallHeight, 2.0)
    );
    colliders.push(colBox);
  }

  pillarRowsX.forEach((rowX) => {
    for (let z = -hallLength / 2 + 6; z <= hallLength / 2 - 6; z += pillarSpacingZ) {
      createTieredIndianPillar(rowX, z);
    }
  });

  // Connecting Cusped Arches bridging pillars
  for (let z = -hallLength / 2 + 6; z < hallLength / 2 - 6; z += pillarSpacingZ) {
    pillarRowsX.forEach((rowX) => {
      // Lower Arch at Gallery height
      const archLower = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.4, pillarSpacingZ - 1.6),
        pillarMat
      );
      archLower.position.set(rowX, secondFloorY - 0.8, z + pillarSpacingZ / 2);
      archLower.castShadow = true;
      root.add(archLower);

      // Upper Arch near ceiling
      const archUpper = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.8, pillarSpacingZ - 1.6),
        pillarMat
      );
      archUpper.position.set(rowX, hallHeight - 2.2, z + pillarSpacingZ / 2);
      archUpper.castShadow = true;
      root.add(archUpper);
    });
  }

  // ----------------------------------------------------
  // 9. HIGH CLERESTORY JAALI WINDOWS & ATMOSPHERIC MOONLIGHT
  // ----------------------------------------------------
  const windowZList = [-26, -14, -2, 10, 22];

  windowZList.forEach((wz) => {
    // Upper Left Clerestory Window (Y = 12m)
    const winFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.0, 4.0), sandstoneMat);
    winFrameL.position.set(leftOuterX + 0.6, 12.0, wz);
    root.add(winFrameL);

    const jaaliWinL = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), jaaliMat);
    jaaliWinL.position.set(leftOuterX + 0.85, 12.0, wz);
    jaaliWinL.rotation.y = Math.PI / 2;
    root.add(jaaliWinL);

    // Powerful Moon SpotLight illuminating through high clerestory windows
    const moonSpotL = new THREE.SpotLight(0x8cb4e2, 45, 65, Math.PI / 5.0, 0.45, 1.1);
    moonSpotL.position.set(leftOuterX - 8, 17.5, wz);
    moonSpotL.target.position.set(leftOuterX + 18, 0, wz + 6);
    // Only the central window spotlight casts a shadow map to stay within WebGL texture unit limits
    if (wz === -2) {
      moonSpotL.castShadow = true;
      moonSpotL.shadow.mapSize.width = 1024;
      moonSpotL.shadow.mapSize.height = 1024;
      moonSpotL.shadow.bias = -0.001;
    }
    root.add(moonSpotL);
    root.add(moonSpotL.target);

    // Upper Right Clerestory Window
    const winFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.0, 4.0), sandstoneMat);
    winFrameR.position.set(rightOuterX - 0.6, 12.0, wz);
    root.add(winFrameR);

    const jaaliWinR = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), jaaliMat);
    jaaliWinR.position.set(rightOuterX - 0.85, 12.0, wz);
    jaaliWinR.rotation.y = -Math.PI / 2;
    root.add(jaaliWinR);

    const moonSpotR = new THREE.SpotLight(0x759ecc, 30, 55, Math.PI / 5.0, 0.45, 1.2);
    moonSpotR.position.set(rightOuterX + 8, 16.5, wz);
    moonSpotR.target.position.set(rightOuterX - 16, 0, wz - 4);
    root.add(moonSpotR);
    root.add(moonSpotR.target);

    // Lower Ground Windows
    const lowWinL = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.0), jaaliMat);
    lowWinL.position.set(leftOuterX + 0.85, 3.2, wz);
    lowWinL.rotation.y = Math.PI / 2;
    root.add(lowWinL);

    const lowWinR = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.0), jaaliMat);
    lowWinR.position.set(rightOuterX - 0.85, 3.2, wz);
    lowWinR.rotation.y = -Math.PI / 2;
    root.add(lowWinR);
  });

  // ----------------------------------------------------
  // 10. RAISED ROYAL THRONE DAIS (GADDI) AT FAR END
  // ----------------------------------------------------
  const daisGroup = new THREE.Group();
  daisGroup.position.set(0, 0, -hallLength / 2 + 7.0);

  // Stepped Plinth
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 9.0), sandstoneMat);
  plinth1.position.y = 0.25;
  daisGroup.add(plinth1);

  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.4, 7.2), sandstoneMat);
  plinth2.position.y = 0.65;
  daisGroup.add(plinth2);

  // Royal Diwan Daybed
  const diwanBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 3.0), woodMat);
  diwanBase.position.set(0, 1.15, -0.8);
  diwanBase.rotation.y = 0.06;
  daisGroup.add(diwanBase);

  const diwanCushion = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.35, 2.8),
    new THREE.MeshStandardMaterial({ map: velvetTex, color: 0x5a141d, roughness: 0.85 })
  );
  diwanCushion.position.set(0, 1.55, -0.8);
  diwanCushion.rotation.y = 0.06;
  daisGroup.add(diwanCushion);

  // Gao-takiya bolsters
  const bolster1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 2.4, 12),
    new THREE.MeshStandardMaterial({ map: velvetTex, color: 0x3d0e14, roughness: 0.9 })
  );
  bolster1.position.set(1.8, 1.1, 1.4);
  bolster1.rotation.set(0, 0.35, Math.PI / 2);
  daisGroup.add(bolster1);

  // Royal Chhatri Canopy askew
  const chhatriPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.5, 8), agedBrassMat);
  chhatriPole.position.set(-2.2, 3.4, -2.2);
  chhatriPole.rotation.z = 0.38;
  daisGroup.add(chhatriPole);

  const chhatriDome = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.4, 8), agedBrassMat);
  chhatriDome.position.set(-3.2, 5.8, -2.2);
  chhatriDome.rotation.z = 0.42;
  daisGroup.add(chhatriDome);

  root.add(daisGroup);
  colliders.push(new THREE.Box3().setFromObject(daisGroup));

  // ----------------------------------------------------
  // 11. WARM FLICKERING WALL SCONCES, DIYAS & LAMPS
  // ----------------------------------------------------
  const wallNiches = [
    // Ground Floor Side Aisles
    { x: leftOuterX + 0.85, y: 3.2, z: -22, rotY: Math.PI / 2 },
    { x: leftOuterX + 0.85, y: 3.2, z: -8, rotY: Math.PI / 2 },
    { x: leftOuterX + 0.85, y: 3.2, z: 6, rotY: Math.PI / 2 },
    { x: leftOuterX + 0.85, y: 3.2, z: 20, rotY: Math.PI / 2 },
    { x: rightOuterX - 0.85, y: 3.2, z: -22, rotY: -Math.PI / 2 },
    { x: rightOuterX - 0.85, y: 3.2, z: -8, rotY: -Math.PI / 2 },
    { x: rightOuterX - 0.85, y: 3.2, z: 6, rotY: -Math.PI / 2 },
    { x: rightOuterX - 0.85, y: 3.2, z: 20, rotY: -Math.PI / 2 },
    // Upper Mezzanine Galleries
    { x: leftOuterX + 0.85, y: secondFloorY + 2.8, z: -16, rotY: Math.PI / 2 },
    { x: leftOuterX + 0.85, y: secondFloorY + 2.8, z: 12, rotY: Math.PI / 2 },
    { x: rightOuterX - 0.85, y: secondFloorY + 2.8, z: -16, rotY: -Math.PI / 2 },
    { x: rightOuterX - 0.85, y: secondFloorY + 2.8, z: 12, rotY: -Math.PI / 2 },
    // Throne Dais Backdrop
    { x: -5.5, y: 3.8, z: -hallLength / 2 + 1.2, rotY: 0 },
    { x: 5.5, y: 3.8, z: -hallLength / 2 + 1.2, rotY: 0 },
    // Entrance Portico
    { x: -5.0, y: 4.2, z: hallLength / 2 - 1.2, rotY: Math.PI },
    { x: 5.0, y: 4.2, z: hallLength / 2 - 1.2, rotY: Math.PI },
  ];

  wallNiches.forEach((npos) => {
    // Carved Niche Frame
    const nicheMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.5), sandstoneMat);
    nicheMesh.position.set(npos.x, npos.y, npos.z);
    nicheMesh.rotation.y = npos.rotY;
    root.add(nicheMesh);

    // Brass Diya Lamp
    const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.12, 10), agedBrassMat);
    diya.position.set(npos.x, npos.y - 0.55, npos.z);
    root.add(diya);

    // Flame mesh
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), flameMat);
    flame.position.set(npos.x, npos.y - 0.42, npos.z);
    root.add(flame);

    // Warm Amber Point Light
    const pLight = new THREE.PointLight(0xff9933, 9.0, 22, 1.5);
    pLight.position.set(npos.x, npos.y - 0.38, npos.z);
    root.add(pLight);

    flickerLights.push({
      light: pLight,
      baseIntensity: 9.0,
      flickerSpeed: 6 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      mesh: flame,
    });
  });

  // ----------------------------------------------------
  // 12. COLOSSAL WROUGHT-IRON CHANDELIERS (JHUMAR)
  // ----------------------------------------------------
  const chandelierZList = [-22, 0, 22];
  chandelierZList.forEach((cz, i) => {
    const chGroup = new THREE.Group();
    chGroup.position.set(0, hallHeight - 5.5, cz);

    // Rusted Iron Chains
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.5, 8), metalMat);
    chain.position.y = 2.75;
    chGroup.add(chain);

    // Triple Tier Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 8, 28), agedBrassMat);
    ring1.rotation.x = Math.PI / 2;
    chGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 8, 24), agedBrassMat);
    ring2.position.y = 0.8;
    ring2.rotation.x = Math.PI / 2;
    chGroup.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 20), agedBrassMat);
    ring3.position.y = 1.5;
    ring3.rotation.x = Math.PI / 2;
    chGroup.add(ring3);

    // Cobweb draped on chandelier
    const chWeb = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), cobwebMat);
    chWeb.position.set(0.6, -0.4, 0);
    chWeb.rotation.set(0.4, 0.6, 0.2);
    chGroup.add(chWeb);

    // Candles & Warm Lighting
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const cx = Math.cos(a) * 2.4;
      const czPos = Math.sin(a) * 2.4;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.16, 8), agedBrassMat);
      cup.position.set(cx, 0.08, czPos);
      chGroup.add(cup);

      // Several candles lit
      if ((i === 1 && a % (Math.PI / 2) === 0) || (i !== 1 && a === 0)) {
        const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), flameMat);
        cFlame.position.set(cx, 0.22, czPos);
        chGroup.add(cFlame);

        const chLight = new THREE.PointLight(0xffaa44, 8.5, 24, 1.6);
        chLight.position.set(cx, 0.3 + (hallHeight - 5.5), cz + czPos);
        root.add(chLight);

        flickerLights.push({
          light: chLight,
          baseIntensity: 8.5,
          flickerSpeed: 8 + Math.random() * 6,
          phase: Math.random() * Math.PI,
          mesh: cFlame,
        });
      }
    }

    root.add(chGroup);
  });

  // ----------------------------------------------------
  // 13. CREEPY ROYAL PORTRAITS (GROUND & 2ND FLOOR GALLERIES)
  // ----------------------------------------------------
  const portraitList = [
    // Ground Floor Side Aisles
    { x: leftOuterX + 0.85, y: 4.2, z: -28, rotY: Math.PI / 2, tiltZ: 0.12, idx: 0 },
    { x: leftOuterX + 0.85, y: 4.0, z: -14, rotY: Math.PI / 2, tiltZ: -0.09, idx: 1 },
    { x: leftOuterX + 0.85, y: 4.1, z: 0, rotY: Math.PI / 2, tiltZ: 0.14, idx: 2 },
    { x: leftOuterX + 0.85, y: 4.0, z: 14, rotY: Math.PI / 2, tiltZ: -0.16, idx: 0 },
    { x: rightOuterX - 0.85, y: 4.2, z: -28, rotY: -Math.PI / 2, tiltZ: -0.11, idx: 0 },
    { x: rightOuterX - 0.85, y: 4.0, z: -14, rotY: -Math.PI / 2, tiltZ: 0.08, idx: 1 },
    { x: rightOuterX - 0.85, y: 4.1, z: 0, rotY: -Math.PI / 2, tiltZ: -0.15, idx: 2 },
    { x: rightOuterX - 0.85, y: 4.0, z: 14, rotY: -Math.PI / 2, tiltZ: 0.12, idx: 0 },
    // Back Wall Dais Portraits
    { x: -9.5, y: 5.2, z: -hallLength / 2 + 0.9, rotY: 0, tiltZ: 0.08, idx: 0 },
    { x: 9.5, y: 5.2, z: -hallLength / 2 + 0.9, rotY: 0, tiltZ: -0.07, idx: 1 },
    // Upper Mezzanine Gallery Portraits
    { x: leftOuterX + 0.85, y: secondFloorY + 3.8, z: -8, rotY: Math.PI / 2, tiltZ: 0.18, idx: 2 },
    { x: rightOuterX - 0.85, y: secondFloorY + 3.8, z: -8, rotY: -Math.PI / 2, tiltZ: -0.14, idx: 1 },
  ];

  portraitList.forEach((p) => {
    const portraitTex = createCreepyPortraitTexture(p.idx);
    const pMat = new THREE.MeshStandardMaterial({
      map: portraitTex,
      roughness: 0.65,
      metalness: 0.2,
    });

    const pMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), pMat);
    pMesh.position.set(p.x, p.y, p.z);
    pMesh.rotation.y = p.rotY;
    pMesh.rotation.z = p.tiltZ;
    pMesh.castShadow = true;
    root.add(pMesh);

    // Cobweb corner on portrait frame
    if (Math.random() > 0.4) {
      const pWeb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), cobwebMat);
      pWeb.position.set(p.x + (p.rotY === 0 ? 1.0 : 0.02), p.y + 1.2, p.z + (p.rotY !== 0 ? 1.0 : 0.02));
      pWeb.rotation.y = p.rotY;
      root.add(pWeb);
    }
  });

  // ----------------------------------------------------
  // 14. TATTERED ROYAL CURTAINS / DRAPES ACROSS ARCHES
  // ----------------------------------------------------
  const curtainLocations = [
    { x: -hallWidth / 2 + 5.5, z: 20, rotY: Math.PI / 2 },
    { x: hallWidth / 2 - 5.5, z: 20, rotY: -Math.PI / 2 },
    { x: -hallWidth / 2 + 5.5, z: -18, rotY: Math.PI / 2 },
    { x: hallWidth / 2 - 5.5, z: -18, rotY: -Math.PI / 2 },
  ];

  curtainLocations.forEach((c) => {
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.6), curtainMat);
    curtain.position.set(c.x, 3.2, c.z);
    curtain.rotation.y = c.rotY;
    curtain.rotation.z = 0.08;
    curtain.castShadow = true;
    root.add(curtain);
  });

  // ----------------------------------------------------
  // 15. SCATTERED ANTIQUE FURNITURE & DEBRIS
  // ----------------------------------------------------
  // A. Heavy Sandook Chest (Open with spilled contents)
  const chest1 = new THREE.Group();
  chest1.position.set(-8.5, 0.45, 12.0);
  chest1.rotation.y = 0.6;
  const cBody1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.3), woodMat);
  cBody1.castShadow = true;
  chest1.add(cBody1);
  const cLid1 = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.18, 1.35), woodMat);
  cLid1.position.set(0, 0.55, -0.3);
  cLid1.rotation.x = -0.8;
  chest1.add(cLid1);
  root.add(chest1);
  colliders.push(new THREE.Box3().setFromObject(chest1));

  // B. Overturned Sandook Chest in right aisle
  const chest2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 1.1), woodMat);
  chest2.position.set(hallWidth / 2 - 1.5, 0.4, -12.0);
  chest2.rotation.set(0.15, 0.9, -0.2);
  chest2.castShadow = true;
  root.add(chest2);
  colliders.push(new THREE.Box3().setFromObject(chest2));

  // C. Broken Antique Haveli Chairs
  const chair1 = new THREE.Group();
  chair1.position.set(7.5, 0.35, 14.0);
  chair1.rotation.set(1.4, 0.4, -0.5);
  const chSeat = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.12, 1.0),
    new THREE.MeshStandardMaterial({ map: velvetTex, color: 0x481018, roughness: 0.9 })
  );
  chair1.add(chSeat);
  const chBack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.3, 0.12), woodMat);
  chBack.position.set(0, 0.65, -0.45);
  chair1.add(chBack);
  root.add(chair1);
  colliders.push(new THREE.Box3().setFromObject(chair1));

  // D. Broken Carved Stone Screen resting on pillar
  const fallenJaali = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.2), jaaliMat);
  fallenJaali.position.set(-hallWidth / 2 + 5.8, 1.8, -10.0);
  fallenJaali.rotation.set(0.18, 0.35, 0.22);
  fallenJaali.castShadow = true;
  root.add(fallenJaali);

  // E. Terracotta Pots & Urns (Surahi)
  const potMat = new THREE.MeshStandardMaterial({
    color: 0x7a4d36,
    roughness: 0.9,
    metalness: 0.05,
  });

  const urnPositions = [
    { x: -hallWidth / 2 + 7.5, z: -20, s: 1.3 },
    { x: -hallWidth / 2 + 8.2, z: -19.2, s: 0.9 },
    { x: hallWidth / 2 - 7.5, z: 8.0, s: 1.4 },
    { x: hallWidth / 2 - 6.8, z: 9.0, s: 0.8 },
    { x: -5.0, z: -hallLength / 2 + 9.5, s: 1.2 },
    { x: 5.0, z: -hallLength / 2 + 9.5, s: 1.1 },
  ];

  urnPositions.forEach((up) => {
    const urn = new THREE.Group();
    urn.position.set(up.x, 0, up.z);
    urn.scale.setScalar(up.s);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), potMat);
    belly.position.y = 0.45;
    belly.scale.set(1, 1.15, 1);
    belly.castShadow = true;
    urn.add(belly);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 10), potMat);
    neck.position.y = 0.95;
    urn.add(neck);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 12), potMat);
    rim.position.y = 1.15;
    rim.rotation.x = Math.PI / 2;
    urn.add(rim);

    root.add(urn);
    colliders.push(new THREE.Box3().setFromObject(urn));
  });

  // F. Broken Masonry Stone Rubble
  const rubbleGeo = new THREE.DodecahedronGeometry(0.25, 0);
  for (let r = 0; r < 45; r++) {
    const stone = new THREE.Mesh(rubbleGeo, darkSandstoneMat);
    const ang = Math.random() * Math.PI * 2;
    const dist = 4 + Math.random() * 15;
    stone.position.set(
      Math.cos(ang) * dist,
      0.1 + Math.random() * 0.1,
      (Math.random() - 0.5) * (hallLength - 12)
    );
    stone.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    stone.scale.set(0.6 + Math.random() * 1.2, 0.4 + Math.random() * 0.8, 0.6 + Math.random() * 1.2);
    stone.castShadow = true;
    root.add(stone);
  }

  // ----------------------------------------------------
  // 16. SUSPENSEFUL LIGHT FLOOR FOG & DUST MOTES
  // ----------------------------------------------------
  const fogGeo = new THREE.PlaneGeometry(hallWidth + 20, hallLength + 10, 32, 32);
  const fogMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x405878) },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.z += sin(pos.x * 0.12 + uTime * 0.35) * cos(pos.y * 0.12 + uTime * 0.25) * 0.15;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uColor;
      uniform float uTime;
      void main() {
        float edge = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x) *
                     smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        float n = sin(vUv.x * 20.0 + uTime * 0.2) * cos(vUv.y * 20.0 - uTime * 0.18) * 0.5 + 0.5;
        float alpha = edge * (0.18 + n * 0.14);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const groundFog = new THREE.Mesh(fogGeo, fogMat);
  groundFog.rotation.x = -Math.PI / 2;
  groundFog.position.y = 0.25;
  root.add(groundFog);

  // Floating Illuminated Dust Motes
  const dustCount = 1600;
  const dustGeo = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * (hallWidth + 18);
    dustPositions[i * 3 + 1] = 0.3 + Math.random() * (hallHeight - 1.5);
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * (hallLength + 8);
  }

  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xb8d4f0,
    size: 0.05,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
  });

  const dustParticles = new THREE.Points(dustGeo, dustMat);
  root.add(dustParticles);

  // ----------------------------------------------------
  // 17. BALANCED CINEMATIC LIGHTING (CLEAR VISIBILITY & DEPTH)
  // ----------------------------------------------------
  // Rich Ambient Fill ensuring walls, pillars, stairs, and objects are crisp and visible
  const ambientLight = new THREE.AmbientLight(0x455a75, 1.6);
  root.add(ambientLight);

  // Global Directional Moonlight illuminating high arches and galleries
  const moonDir = new THREE.DirectionalLight(0x7aa5d6, 2.2);
  moonDir.position.set(-20, 30, 8);
  moonDir.castShadow = true;
  moonDir.shadow.mapSize.width = 2048;
  moonDir.shadow.mapSize.height = 2048;
  moonDir.shadow.camera.near = 1;
  moonDir.shadow.camera.far = 80;
  moonDir.shadow.camera.left = -35;
  moonDir.shadow.camera.right = 35;
  moonDir.shadow.camera.top = 45;
  moonDir.shadow.camera.bottom = -45;
  moonDir.shadow.bias = -0.001;
  root.add(moonDir);

  // ----------------------------------------------------
  // 18. PROCEDURAL LEVEL OBJECTIVE & PROP GENERATION
  // ----------------------------------------------------
  const objPos = levelConfig?.objective?.targetPosition || [0, 1.2, -18];
  const objectiveGroup = new THREE.Group();
  objectiveGroup.position.set(objPos[0], 0, objPos[2]);

  // A. Supporting Prop Base (Carved Stone Pedestal / Altar / Table)
  const propBaseGeo = new THREE.CylinderGeometry(0.55, 0.7, 0.9, 12);
  const propBaseMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.8,
    metalness: 0.15,
    color: 0x8a7060,
  });
  const propBaseMesh = new THREE.Mesh(propBaseGeo, propBaseMat);
  propBaseMesh.position.y = 0.45;
  propBaseMesh.castShadow = true;
  objectiveGroup.add(propBaseMesh);
  colliders.push(new THREE.Box3().setFromObject(propBaseMesh));

  // Ornate velvet cushion / gold tray on top of pedestal
  const trayGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.08, 12);
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0xc8963e,
    metalness: 0.85,
    roughness: 0.25,
  });
  const trayMesh = new THREE.Mesh(trayGeo, trayMat);
  trayMesh.position.y = 0.94;
  objectiveGroup.add(trayMesh);

  // B. Interactive Hovering / Gleaming Objective Item Mesh
  let itemGeo: THREE.BufferGeometry;
  const category = levelConfig?.objective?.category || 'royal_seal';

  if (category === 'royal_seal' || category === 'grand_palace_seal') {
    itemGeo = new THREE.TorusGeometry(0.18, 0.06, 12, 24);
  } else if (category === 'ancient_key') {
    itemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8);
  } else if (category === 'hidden_diary' || category === 'lost_journal') {
    itemGeo = new THREE.BoxGeometry(0.24, 0.06, 0.32);
  } else if (category === 'mysterious_relic' || category === 'occult_amulet') {
    itemGeo = new THREE.OctahedronGeometry(0.18, 0);
  } else {
    itemGeo = new THREE.DodecahedronGeometry(0.16, 0);
  }

  const itemMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.7,
    metalness: 0.9,
    roughness: 0.15,
  });
  const objectiveItemMesh = new THREE.Mesh(itemGeo, itemMat);
  objectiveItemMesh.position.y = 1.18;
  objectiveItemMesh.castShadow = true;
  objectiveGroup.add(objectiveItemMesh);

  // Golden Mystical Beacon Light for Objective
  const objectiveLight = new THREE.PointLight(0xf59e0b, 3.5, 9, 1.4);
  objectiveLight.position.set(0, 1.3, 0);
  objectiveGroup.add(objectiveLight);

  // Mystical Ground Ring Decal around objective
  const ringGeo = new THREE.RingGeometry(0.8, 0.95, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.03;
  objectiveGroup.add(ringMesh);

  root.add(objectiveGroup);

  // ----------------------------------------------------
  // 19. ESCAPE ROUTE & EXTRACTION PORTAL GATE
  // ----------------------------------------------------
  const escPos = levelConfig?.escapeRoute?.position || [0, 0, 12];
  const escapeGroup = new THREE.Group();
  escapeGroup.position.set(escPos[0], 0, escPos[2]);

  // Dual Grand Arch Gate Pillars
  const pillarGeo = new THREE.CylinderGeometry(0.35, 0.45, 4.5, 10);
  const leftPillar = new THREE.Mesh(pillarGeo, darkSandstoneMat);
  leftPillar.position.set(-1.8, 2.25, 0);
  leftPillar.castShadow = true;
  escapeGroup.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, darkSandstoneMat);
  rightPillar.position.set(1.8, 2.25, 0);
  rightPillar.castShadow = true;
  escapeGroup.add(rightPillar);

  // Overarching Gate Beam
  const lintelGeo = new THREE.BoxGeometry(4.2, 0.5, 0.7);
  const lintelMesh = new THREE.Mesh(lintelGeo, darkSandstoneMat);
  lintelMesh.position.set(0, 4.4, 0);
  escapeGroup.add(lintelMesh);

  // Emerald Extraction Beacon (Lights up during Chase phase)
  const beaconGeo = new THREE.CylinderGeometry(1.2, 1.2, 3.8, 16, 1, true);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const escapeBeaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
  escapeBeaconMesh.position.y = 1.9;
  escapeGroup.add(escapeBeaconMesh);

  // Escape Portal Ground Sigil
  const escapeRingGeo = new THREE.RingGeometry(1.2, 1.5, 24);
  const escapeRingMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  const escapeRingMesh = new THREE.Mesh(escapeRingGeo, escapeRingMat);
  escapeRingMesh.rotation.x = -Math.PI / 2;
  escapeRingMesh.position.y = 0.03;
  escapeGroup.add(escapeRingMesh);

  // Escape Point Light
  const escapeLight = new THREE.PointLight(0x10b981, 0, 14, 1.2);
  escapeLight.position.set(0, 2.0, 0);
  escapeGroup.add(escapeLight);

  root.add(escapeGroup);

  return {
    group: root,
    flickerLights,
    dustParticles,
    groundFog,
    colliders,
    objectiveGroup,
    objectiveLight,
    objectiveItemMesh,
    escapeGroup,
    escapeLight,
    escapeBeaconMesh,
  };
}
