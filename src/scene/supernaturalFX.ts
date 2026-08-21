import * as THREE from 'three';

/**
 * Procedural 3D Visual Effects for Supernatural Defense Tools:
 * - Spirit Flashlight Stasis Cone
 * - Protection Talisman Celestial Aura
 * - Holy Light Radiant Burst Wave
 * - Barrier Orb Shield Dome & Ring
 * - Spirit Bell Sonic Resonance Ripple
 */
export class SupernaturalFXManager {
  public group: THREE.Group;

  // Visual Meshes
  private flashlightBeamMesh: THREE.Mesh;
  private talismanAuraMesh: THREE.Mesh;
  private holyLightBurstMesh: THREE.Mesh;
  private barrierRingMesh: THREE.Mesh;
  private barrierDomeMesh: THREE.Mesh;
  private bellDecoyRippleMesh: THREE.Mesh;

  // Active FX Timers
  private flashlightBeamTime = 0;
  private talismanAuraTime = 0;
  private holyLightBurstTime = 0;
  private barrierActiveTime = 0;
  private bellDecoyTime = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'SupernaturalFXLayer';

    // 1. Spirit Flashlight Beam Cone (Cyan / Gold Stasis Flare)
    const beamGeom = new THREE.ConeGeometry(3.5, 18.0, 16, 1, true);
    beamGeom.translate(0, -9.0, 0);
    beamGeom.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.flashlightBeamMesh = new THREE.Mesh(beamGeom, beamMat);
    this.flashlightBeamMesh.visible = false;
    this.group.add(this.flashlightBeamMesh);

    // 2. Protection Talisman Celestial Aura (Golden Runic Shield around player)
    const auraGeom = new THREE.CylinderGeometry(1.6, 1.6, 2.4, 16, 1, true);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.talismanAuraMesh = new THREE.Mesh(auraGeom, auraMat);
    this.talismanAuraMesh.visible = false;
    this.group.add(this.talismanAuraMesh);

    // 3. Holy Light Radial Expanding Shockwave
    const burstGeom = new THREE.SphereGeometry(1.2, 16, 16);
    const burstMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.holyLightBurstMesh = new THREE.Mesh(burstGeom, burstMat);
    this.holyLightBurstMesh.visible = false;
    this.group.add(this.holyLightBurstMesh);

    // 4. Barrier Orb Protective Floor Ring & Translucent Dome
    const ringGeom = new THREE.RingGeometry(4.7, 4.9, 32);
    ringGeom.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.barrierRingMesh = new THREE.Mesh(ringGeom, ringMat);
    this.barrierRingMesh.position.y = 0.08;
    this.barrierRingMesh.visible = false;
    this.group.add(this.barrierRingMesh);

    const domeGeom = new THREE.SphereGeometry(4.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.barrierDomeMesh = new THREE.Mesh(domeGeom, domeMat);
    this.barrierDomeMesh.position.y = 0.05;
    this.barrierDomeMesh.visible = false;
    this.group.add(this.barrierDomeMesh);

    // 5. Spirit Bell Sonic Decoy Ripple
    const rippleGeom = new THREE.RingGeometry(0.3, 1.2, 24);
    rippleGeom.rotateX(-Math.PI / 2);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bellDecoyRippleMesh = new THREE.Mesh(rippleGeom, rippleMat);
    this.bellDecoyRippleMesh.position.y = 0.1;
    this.bellDecoyRippleMesh.visible = false;
    this.group.add(this.bellDecoyRippleMesh);
  }

  public triggerFlashlightStun(cameraPos: THREE.Vector3, cameraDir: THREE.Vector3) {
    this.flashlightBeamTime = 0.8;
    this.flashlightBeamMesh.position.copy(cameraPos);
    this.flashlightBeamMesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, -1),
      cameraDir.clone().normalize()
    );
    this.flashlightBeamMesh.visible = true;
  }

  public triggerTalismanAura(duration: number) {
    this.talismanAuraTime = duration;
    this.talismanAuraMesh.visible = true;
  }

  public triggerHolyLightBurst(originPos: THREE.Vector3) {
    this.holyLightBurstTime = 1.2;
    this.holyLightBurstMesh.position.copy(originPos);
    this.holyLightBurstMesh.scale.set(0.1, 0.1, 0.1);
    this.holyLightBurstMesh.visible = true;
  }

  public triggerBarrierOrb(playerPos: THREE.Vector3, duration: number) {
    this.barrierActiveTime = duration;
    this.barrierRingMesh.position.set(playerPos.x, 0.08, playerPos.z);
    this.barrierDomeMesh.position.set(playerPos.x, 0.05, playerPos.z);
    this.barrierRingMesh.visible = true;
    this.barrierDomeMesh.visible = true;
  }

  public triggerBellDecoy(decoyPos: THREE.Vector3, duration: number) {
    this.bellDecoyTime = duration;
    this.bellDecoyRippleMesh.position.set(decoyPos.x, 0.1, decoyPos.z);
    this.bellDecoyRippleMesh.scale.set(1, 1, 1);
    this.bellDecoyRippleMesh.visible = true;
  }

  public update(delta: number, playerPos: THREE.Vector3) {
    // 1. Spirit Flashlight Beam Decay
    if (this.flashlightBeamTime > 0) {
      this.flashlightBeamTime -= delta;
      const progress = this.flashlightBeamTime / 0.8;
      (this.flashlightBeamMesh.material as THREE.MeshBasicMaterial).opacity =
        Math.min(0.85, progress * 1.5);
      if (this.flashlightBeamTime <= 0) {
        this.flashlightBeamMesh.visible = false;
      }
    }

    // 2. Talisman Aura Follow Player & Pulse
    if (this.talismanAuraTime > 0) {
      this.talismanAuraTime -= delta;
      this.talismanAuraMesh.position.set(playerPos.x, playerPos.y - 0.5, playerPos.z);
      this.talismanAuraMesh.rotation.y += delta * 2.5;
      const pulse = 0.4 + Math.sin(this.talismanAuraTime * 8.0) * 0.25;
      (this.talismanAuraMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.1, pulse);
      if (this.talismanAuraTime <= 0) {
        this.talismanAuraMesh.visible = false;
      }
    }

    // 3. Holy Light Shockwave Expansion
    if (this.holyLightBurstTime > 0) {
      this.holyLightBurstTime -= delta;
      const t = 1.0 - this.holyLightBurstTime / 1.2;
      const scale = 1.0 + t * 14.0;
      this.holyLightBurstMesh.scale.set(scale, scale, scale);
      (this.holyLightBurstMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        (1.0 - t) * 0.95
      );
      if (this.holyLightBurstTime <= 0) {
        this.holyLightBurstMesh.visible = false;
      }
    }

    // 4. Barrier Orb Shield Rotation & Glow
    if (this.barrierActiveTime > 0) {
      this.barrierActiveTime -= delta;
      this.barrierRingMesh.rotation.z += delta * 1.8;
      this.barrierDomeMesh.rotation.y += delta * 0.8;
      const glow = 0.5 + Math.sin(this.barrierActiveTime * 6.0) * 0.25;
      (this.barrierRingMesh.material as THREE.MeshBasicMaterial).opacity = glow;
      (this.barrierDomeMesh.material as THREE.MeshBasicMaterial).opacity = glow * 0.45;
      if (this.barrierActiveTime <= 0) {
        this.barrierRingMesh.visible = false;
        this.barrierDomeMesh.visible = false;
      }
    }

    // 5. Bell Decoy Sonic Waves
    if (this.bellDecoyTime > 0) {
      this.bellDecoyTime -= delta;
      const wavePhase = (this.bellDecoyTime * 3.0) % 1.0;
      const waveScale = 1.0 + (1.0 - wavePhase) * 6.0;
      this.bellDecoyRippleMesh.scale.set(waveScale, waveScale, waveScale);
      (this.bellDecoyRippleMesh.material as THREE.MeshBasicMaterial).opacity = wavePhase * 0.75;
      if (this.bellDecoyTime <= 0) {
        this.bellDecoyRippleMesh.visible = false;
      }
    }
  }

  public resetAll() {
    this.flashlightBeamTime = 0;
    this.talismanAuraTime = 0;
    this.holyLightBurstTime = 0;
    this.barrierActiveTime = 0;
    this.bellDecoyTime = 0;
    this.flashlightBeamMesh.visible = false;
    this.talismanAuraMesh.visible = false;
    this.holyLightBurstMesh.visible = false;
    this.barrierRingMesh.visible = false;
    this.barrierDomeMesh.visible = false;
    this.bellDecoyRippleMesh.visible = false;
  }
}
