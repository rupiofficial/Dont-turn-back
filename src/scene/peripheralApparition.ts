import * as THREE from 'three';
import { horrorAudio } from './audio';

type ApparitionState = 'hidden' | 'fading_in' | 'lingering' | 'dissolving' | 'fading_out';

export interface ApparitionStatus {
  isActive: boolean;
  opacity: number;
  inPeriphery: boolean;
  distance: number;
}

export class PeripheralApparitionManager {
  public group: THREE.Group;
  private figureMesh: THREE.Mesh;
  private headMesh: THREE.Mesh;
  private glowLight: THREE.PointLight;
  private mistGroup: THREE.Points;
  private tendrilsGroup: THREE.Group;

  private state: ApparitionState = 'hidden';
  private currentOpacity = 0;
  private targetOpacity = 0.38; // Kept faint and translucent so it does not obstruct view
  private stateTimer = 0;
  private nextSpawnCooldown = 12.0; // Seconds until first/next appearance
  private floatTime = 0;
  private hasWhisperedThisAppearance = false;

  // Preset eerie spots in the palace for natural placement (alcoves, upper mezzanine, pillar shadows)
  private palaceAnchorPoints: THREE.Vector3[] = [
    new THREE.Vector3(-14.5, 1.8, -12.0), // Behind left colonnade pillar
    new THREE.Vector3(14.5, 1.8, -12.0),  // Behind right colonnade pillar
    new THREE.Vector3(-12.0, 9.8, -4.0),  // Upper left mezzanine balcony overlooking hall
    new THREE.Vector3(12.0, 9.8, -4.0),   // Upper right mezzanine balcony overlooking hall
    new THREE.Vector3(-18.0, 1.8, 4.0),   // Dark left corridor arch
    new THREE.Vector3(18.0, 1.8, 4.0),    // Dark right corridor arch
    new THREE.Vector3(0, 1.8, -26.0),     // Beside ancient throne steps
    new THREE.Vector3(-8.0, 1.8, 14.0),   // Near grand entrance gate arch
    new THREE.Vector3(8.0, 1.8, 14.0),    // Near grand entrance gate arch
    new THREE.Vector3(0, 9.8, 12.0),      // High entrance balcony
  ];

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'PeripheralApparition';
    this.group.visible = false;

    // 1. Slender ghostly draped figure silhouette
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.9, 0),
      new THREE.Vector3(-0.05, 1.8, 0),
      new THREE.Vector3(0, 2.6, 0),
    ]);

    const bodyGeom = new THREE.TubeGeometry(bodyCurve, 20, 0.45, 12, false);
    // Subtle procedural spectral cloth canvas
    const spectralMat = new THREE.MeshStandardMaterial({
      color: 0x99ccff,
      emissive: 0x224466,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.0,
      roughness: 0.9,
      metalness: 0.1,
      blending: THREE.NormalBlending,
      depthWrite: false, // Non-obstructive to depth buffer
      side: THREE.DoubleSide,
    });

    this.figureMesh = new THREE.Mesh(bodyGeom, spectralMat);
    this.figureMesh.castShadow = false;
    this.figureMesh.receiveShadow = false;
    this.group.add(this.figureMesh);

    // 2. Faint ethereal hooded head silhouette
    const headGeom = new THREE.SphereGeometry(0.24, 12, 12);
    headGeom.scale(0.85, 1.15, 0.9);
    const headMat = new THREE.MeshBasicMaterial({
      color: 0xcce6ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    this.headMesh = new THREE.Mesh(headGeom, headMat);
    this.headMesh.position.set(0, 2.65, 0);
    this.group.add(this.headMesh);

    // 3. Faint pale blue spectral aura light
    this.glowLight = new THREE.PointLight(0x77aaff, 0.8, 6, 1.8);
    this.glowLight.position.set(0, 1.8, 0);
    this.glowLight.castShadow = false;
    this.group.add(this.glowLight);

    // 4. Subtle trailing ectoplasmic tendrils
    this.tendrilsGroup = new THREE.Group();
    const tendrilMat = new THREE.MeshBasicMaterial({
      color: 0x6699cc,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(angle) * 0.25, 0.8, Math.sin(angle) * 0.25),
        new THREE.Vector3(Math.cos(angle) * 0.5, 0.2, Math.sin(angle) * 0.5),
        new THREE.Vector3(Math.cos(angle) * 0.7, -0.4, Math.sin(angle) * 0.7),
      ]);
      const tGeom = new THREE.TubeGeometry(tCurve, 8, 0.04, 6, false);
      const tMesh = new THREE.Mesh(tGeom, tendrilMat);
      this.tendrilsGroup.add(tMesh);
    }
    this.group.add(this.tendrilsGroup);

    // 5. Wispy spectral mist particles around the apparition
    const pCount = 35;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 1.8;
      pPos[i * 3 + 1] = Math.random() * 2.8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x88bbff,
      size: 0.12,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.mistGroup = new THREE.Points(pGeom, pMat);
    this.group.add(this.mistGroup);
  }

  /**
   * Main update loop for apparition lifecycle, peripheral checks, and dissolving
   */
  public update(
    delta: number,
    currentTime: number,
    playerPosition: THREE.Vector3,
    cameraDirection: THREE.Vector3
  ): ApparitionStatus {
    this.floatTime += delta;
    this.stateTimer += delta;

    let inPeriphery = false;
    let distance = 999;

    // Handle Apparition State Machine
    switch (this.state) {
      case 'hidden': {
        this.nextSpawnCooldown -= delta;
        // When cooldown expires, try spawning in player's peripheral view
        if (this.nextSpawnCooldown <= 0) {
          const spawned = this.trySpawnInPeriphery(playerPosition, cameraDirection);
          if (spawned) {
            this.state = 'fading_in';
            this.stateTimer = 0;
            this.group.visible = true;
            this.hasWhisperedThisAppearance = false;
          } else {
            // Retry in 3 seconds if no suitable spot was in periphery
            this.nextSpawnCooldown = 3.0;
          }
        }
        break;
      }

      case 'fading_in': {
        // Fade opacity from 0 up to target faint opacity over 1.4s
        const progress = Math.min(1.0, this.stateTimer / 1.4);
        this.currentOpacity = progress * this.targetOpacity;

        if (progress >= 1.0) {
          this.state = 'lingering';
          this.stateTimer = 0;
        }
        break;
      }

      case 'lingering': {
        // Linger faintly in the corner of vision for up to 4.5 seconds before naturally fading
        this.currentOpacity = this.targetOpacity + Math.sin(this.floatTime * 3.0) * 0.06;

        if (this.stateTimer > 4.5) {
          this.state = 'fading_out';
          this.stateTimer = 0;
        }
        break;
      }

      case 'dissolving': {
        // Quick vanish when player looks directly at it (corner of eye effect)
        this.currentOpacity = Math.max(0, this.currentOpacity - delta * 1.8);
        if (this.currentOpacity <= 0.01) {
          this.finishVanish();
        }
        break;
      }

      case 'fading_out': {
        // Natural gentle fade out when player didn't look
        this.currentOpacity = Math.max(0, this.currentOpacity - delta * 0.6);
        if (this.currentOpacity <= 0.01) {
          this.finishVanish();
        }
        break;
      }
    }

    // If apparition is active, perform spatial checks and animations
    if (this.group.visible && this.state !== 'hidden') {
      const appPos = new THREE.Vector3();
      this.group.getWorldPosition(appPos);

      const toApparition = new THREE.Vector3().subVectors(appPos, playerPosition);
      distance = toApparition.length();
      const dirToApp = toApparition.clone().normalize();

      // Angle between player's center gaze and the apparition
      const angle = cameraDirection.angleTo(dirToApp);
      // Peripheral cone is ~28° to 65°
      inPeriphery = angle >= 0.45 && angle <= 1.25 && distance > 5.0 && distance < 25.0;

      // CORNER OF THE EYE MECHANIC:
      // If player turns their gaze directly toward the apparition (angle < 24° / ~0.42 rad)
      // OR walks too close (< 4.5m), it instantly dissolves into the air with a faint whisper!
      if (
        (angle < 0.42 && distance < 28.0 && (this.state === 'lingering' || this.state === 'fading_in')) ||
        (distance < 4.8 && this.state !== 'dissolving')
      ) {
        this.state = 'dissolving';
        if (!this.hasWhisperedThisAppearance) {
          this.hasWhisperedThisAppearance = true;
          horrorAudio.playFaintWhisper();
        }
      }

      // Subtle ethereal floating & wavering motion
      this.figureMesh.position.y = Math.sin(this.floatTime * 2.2) * 0.12;
      this.figureMesh.rotation.y = Math.sin(this.floatTime * 1.4) * 0.08;

      // Face toward player subtly
      this.group.lookAt(playerPosition.x, this.group.position.y, playerPosition.z);

      // Animate wispy tendrils
      this.tendrilsGroup.children.forEach((t, i) => {
        t.rotation.y = Math.sin(this.floatTime * 2.5 + i) * 0.25;
        t.rotation.z = Math.cos(this.floatTime * 1.8 + i) * 0.15;
      });

      // Update material opacities
      this.applyOpacity(this.currentOpacity);
    }

    return {
      isActive: this.group.visible && this.state !== 'hidden',
      opacity: this.currentOpacity,
      inPeriphery,
      distance,
    };
  }

  private applyOpacity(opacity: number) {
    // Body mesh
    const bMat = this.figureMesh.material as THREE.MeshStandardMaterial;
    bMat.opacity = opacity;
    bMat.emissiveIntensity = opacity * 1.2;

    // Head mesh
    const hMat = this.headMesh.material as THREE.MeshBasicMaterial;
    hMat.opacity = opacity * 1.2;

    // Tendrils
    this.tendrilsGroup.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      (mesh.material as THREE.MeshBasicMaterial).opacity = opacity * 0.7;
    });

    // Mist particles
    const pMat = this.mistGroup.material as THREE.PointsMaterial;
    pMat.opacity = opacity * 0.9;

    // Aura light intensity scales with opacity
    this.glowLight.intensity = opacity * 2.2;
  }

  private finishVanish() {
    this.state = 'hidden';
    this.currentOpacity = 0;
    this.applyOpacity(0);
    this.group.visible = false;
    // Set next random cooldown between 15 and 28 seconds
    this.nextSpawnCooldown = 15.0 + Math.random() * 13.0;
  }

  /**
   * Evaluates palace anchor points and dynamic angles to find an authentic peripheral spot
   */
  private trySpawnInPeriphery(
    playerPosition: THREE.Vector3,
    cameraDirection: THREE.Vector3
  ): boolean {
    // 1. Check if any palace anchor point currently lies in player's peripheral vision
    const candidatePoints: THREE.Vector3[] = [];

    for (const anchor of this.palaceAnchorPoints) {
      const toAnchor = new THREE.Vector3().subVectors(anchor, playerPosition);
      const dist = toAnchor.length();
      if (dist >= 7.0 && dist <= 22.0) {
        const dir = toAnchor.clone().normalize();
        const angle = cameraDirection.angleTo(dir);
        // Angle between 35° (0.61 rad) and 65° (1.13 rad) is the ideal human peripheral zone
        if (angle >= 0.55 && angle <= 1.15) {
          candidatePoints.push(anchor);
        }
      }
    }

    let chosenPosition: THREE.Vector3 | null = null;

    if (candidatePoints.length > 0) {
      chosenPosition = candidatePoints[Math.floor(Math.random() * candidatePoints.length)];
    } else {
      // 2. Synthesize a dynamic peripheral position offset around a nearby column or corridor
      const sideSign = Math.random() < 0.5 ? 1 : -1;
      // Rotate camera forward vector around Y by ~48 degrees to find peripheral vector
      const peripheralDir = cameraDirection.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), sideSign * 0.85);
      const spawnDist = 9.0 + Math.random() * 6.0;
      const targetPos = playerPosition.clone().addScaledVector(peripheralDir, spawnDist);

      // Keep within palace architectural bounds
      if (Math.abs(targetPos.x) < 22 && targetPos.z > -36 && targetPos.z < 26) {
        targetPos.y = playerPosition.y < 5.0 ? 0.3 : 8.8; // Align to ground or mezzanine floor
        chosenPosition = targetPos;
      }
    }

    if (chosenPosition) {
      this.group.position.copy(chosenPosition);
      return true;
    }

    return false;
  }

  /**
   * Manually trigger an apparition for testing or cinematic events
   */
  public triggerManualPeripherySpawn(playerPosition: THREE.Vector3, cameraDirection: THREE.Vector3) {
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    const peripheralDir = cameraDirection.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), sideSign * 0.82);
    const spawnPos = playerPosition.clone().addScaledVector(peripheralDir, 11.0);
    spawnPos.y = playerPosition.y < 5.0 ? 0.3 : 8.8;
    this.group.position.copy(spawnPos);

    this.state = 'fading_in';
    this.stateTimer = 0;
    this.group.visible = true;
    this.hasWhisperedThisAppearance = false;
  }
}
