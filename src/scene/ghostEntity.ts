import * as THREE from 'three';
import { horrorAudio } from './audio';

export type BeastState = 'stalking' | 'alert' | 'hunting' | 'scurrying' | 'vanished';

export interface GhostUpdateResult {
  distance: number;
  emfLevel: number; // 0 to 5
  isHunting: boolean;
  isInDirectView: boolean;
  isStaringAtPlayer: boolean;
  intensity: number; // 0 to 1
  hasCaughtPlayer: boolean;
}

export class PalaceGhostEntity {
  public group: THREE.Group;
  public position: THREE.Vector3;
  private state: BeastState = 'stalking';
  public isChaseMode = false;

  // 3D Visual Components
  private rootModelGroup: THREE.Group;
  private monsterCardMesh: THREE.Mesh;
  private shadowDecalMesh: THREE.Mesh;
  private eyeGlowL: THREE.Mesh;
  private eyeGlowR: THREE.Mesh;
  private spineFurGroup: THREE.Group;
  private frontLegL: THREE.Group;
  private frontLegR: THREE.Group;
  private rearLegL: THREE.Group;
  private rearLegR: THREE.Group;
  private beastAuraLight: THREE.PointLight;
  private dustKickParticles: THREE.Points;
  private stasisSparksParticles: THREE.Points;

  // AI & Land Pathfinding waypoints anchored to the palace ground floor
  private waypoints: THREE.Vector3[] = [
    new THREE.Vector3(0, 0.2, -26.0),    // Ancient Throne Dais Steps
    new THREE.Vector3(-14, 0.2, -18.0),  // Left Colonnade Ground
    new THREE.Vector3(-14, 0.2, 0.0),    // Left Colonnade Middle
    new THREE.Vector3(14, 0.2, -18.0),   // Right Colonnade Ground
    new THREE.Vector3(14, 0.2, 0.0),     // Right Colonnade Middle
    new THREE.Vector3(0, 0.2, -8.0),     // Central Palace Floor
    new THREE.Vector3(0, 0.2, 14.0),     // Grand Entrance Gateway
    new THREE.Vector3(-18, 0.2, 10.0),   // Left Dark Outer Corner
    new THREE.Vector3(18, 0.2, 10.0),    // Right Dark Outer Corner
  ];

  private currentTargetIndex = 0;
  public moveSpeed = 3.6;
  public baseSpeed = 3.6;
  public searchRadius = 16.0;
  public aggression = 0.3;
  private walkTime = 0;
  private stateTimer = 0;
  private huntDuration = 0;
  private lastFlashlightReactTime = 0;
  private lastFootstepSoundTime = 0;
  private lastCatchTime = 0;

  // Supernatural Defense Tool Impact States
  private stunTimer = 0;
  private talismanTimer = 0;
  private recoilVelocity = new THREE.Vector3(0, 0, 0);
  private barrierActive = false;
  private barrierCenter = new THREE.Vector3();
  private barrierRadius = 4.8;
  private decoyTarget: THREE.Vector3 | null = null;
  private decoyTimer = 0;
  private lastBarrierHitSoundTime = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'DemonicBeastEntity';

    // Start on the ground level near the throne
    this.position = this.waypoints[0].clone();
    this.group.position.copy(this.position);

    this.rootModelGroup = new THREE.Group();
    this.group.add(this.rootModelGroup);

    // 1. Texture Loader for the Full-Color Quadruped Hyena Beast
    const textureLoader = new THREE.TextureLoader();
    const beastTex = textureLoader.load(
      '/src/assets/images/hyena_beast_colored_1787302425869.jpg',
      () => {
        beastTex.colorSpace = THREE.SRGBColorSpace;
      }
    );

    // 2. Contact Floor Shadow Decal on the land/floor (anchored firmly to stone floor)
    const shadowGeom = new THREE.PlaneGeometry(4.2, 4.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x020202,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.shadowDecalMesh = new THREE.Mesh(shadowGeom, shadowMat);
    this.shadowDecalMesh.rotation.x = -Math.PI / 2;
    this.shadowDecalMesh.position.y = 0.03;
    this.group.add(this.shadowDecalMesh);

    // 3. Central Demonic Beast Silhouette / Billboard Body with Full Color & Blood Details
    const bodyGeom = new THREE.PlaneGeometry(4.5, 4.5);
    const bodyMat = new THREE.MeshStandardMaterial({
      map: beastTex,
      transparent: true,
      roughness: 0.8,
      metalness: 0.1,
      emissive: new THREE.Color(0x2a1512),
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    this.monsterCardMesh = new THREE.Mesh(bodyGeom, bodyMat);
    this.monsterCardMesh.position.set(0, 1.7, 0);
    this.rootModelGroup.add(this.monsterCardMesh);

    // 4. Piercing Glowing White Cryptid Eyes
    const eyeGeom = new THREE.SphereGeometry(0.048, 8, 8);
    const eyeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
    });

    this.eyeGlowL = new THREE.Mesh(eyeGeom, eyeMat);
    this.eyeGlowL.position.set(-0.16, 2.38, 0.16);
    this.monsterCardMesh.add(this.eyeGlowL);

    this.eyeGlowR = new THREE.Mesh(eyeGeom, eyeMat);
    this.eyeGlowR.position.set(0.16, 2.38, 0.16);
    this.monsterCardMesh.add(this.eyeGlowR);

    // 5. Ragged Spine Fur & Bristling Dark Spikes
    this.spineFurGroup = new THREE.Group();
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x141010,
      roughness: 0.95,
      emissive: 0x0a0505,
    });

    for (let i = 0; i < 9; i++) {
      const coneGeom = new THREE.ConeGeometry(0.09, 0.5 + Math.sin(i * 0.45) * 0.3, 4);
      const spike = new THREE.Mesh(coneGeom, spikeMat);
      spike.position.set(0, 2.1 + Math.sin(i * 0.38) * 0.45, -0.7 + i * 0.2);
      spike.rotation.x = -0.4 + i * 0.09;
      this.spineFurGroup.add(spike);
    }
    this.rootModelGroup.add(this.spineFurGroup);

    // 6. Elongated Quadruped Limbs with Wraps & Sharp Black Claws touching the land
    const limbMat = new THREE.MeshStandardMaterial({
      color: 0x1e1917,
      roughness: 0.85,
    });

    const wrapMat = new THREE.MeshStandardMaterial({
      color: 0x3d322b,
      roughness: 0.9,
    });

    const clawMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.3,
      metalness: 0.8,
    });

    const createLimb = (isFront: boolean, isLeft: boolean) => {
      const limb = new THREE.Group();
      const length = isFront ? 1.9 : 1.5;

      // Upper arm/thigh
      const legGeom = new THREE.CylinderGeometry(0.07, 0.05, length, 6);
      const legMesh = new THREE.Mesh(legGeom, limbMat);
      legMesh.position.y = -length / 2;
      legMesh.rotation.z = isLeft ? 0.22 : -0.22;
      legMesh.rotation.x = isFront ? -0.25 : 0.25;
      limb.add(legMesh);

      // Forearm bandage wraps
      if (isFront) {
        const wrapGeom = new THREE.CylinderGeometry(0.08, 0.075, 0.5, 6);
        const wrapMesh = new THREE.Mesh(wrapGeom, wrapMat);
        wrapMesh.position.y = -length * 0.55;
        wrapMesh.rotation.z = isLeft ? 0.22 : -0.22;
        wrapMesh.rotation.x = -0.25;
        limb.add(wrapMesh);
      }

      // Clawed paw touching the stone ground
      const pawGeom = new THREE.BoxGeometry(0.22, 0.08, 0.3);
      const pawMesh = new THREE.Mesh(pawGeom, limbMat);
      pawMesh.position.set(isLeft ? -0.16 : 0.16, -length, isFront ? 0.22 : -0.08);
      limb.add(pawMesh);

      // Sharp curved claw tips digging into land
      for (let c = 0; c < 3; c++) {
        const clawGeom = new THREE.ConeGeometry(0.022, 0.12, 4);
        const claw = new THREE.Mesh(clawGeom, clawMat);
        claw.position.set(
          (isLeft ? -0.16 : 0.16) + (c - 1) * 0.06,
          -length - 0.02,
          (isFront ? 0.22 : -0.08) + 0.16
        );
        claw.rotation.x = Math.PI / 2.8;
        limb.add(claw);
      }

      return limb;
    };

    this.frontLegL = createLimb(true, true);
    this.frontLegL.position.set(-0.8, 1.4, 0.6);
    this.rootModelGroup.add(this.frontLegL);

    this.frontLegR = createLimb(true, false);
    this.frontLegR.position.set(0.8, 1.4, 0.6);
    this.rootModelGroup.add(this.frontLegR);

    this.rearLegL = createLimb(false, true);
    this.rearLegL.position.set(-0.65, 1.1, -0.65);
    this.rootModelGroup.add(this.rearLegL);

    this.rearLegR = createLimb(false, false);
    this.rearLegR.position.set(0.65, 1.1, -0.65);
    this.rootModelGroup.add(this.rearLegR);

    // 7. Dark Amber / Feral Pale Blood-Red Moonlight Rim Light
    this.beastAuraLight = new THREE.PointLight(0xdd6633, 2.8, 12, 1.6);
    this.beastAuraLight.position.set(0, 1.3, 0.2);
    this.group.add(this.beastAuraLight);

    // 8. Ground Stone Dust Kick Particles when walking on land
    const pCount = 50;
    const pGeom = new THREE.BufferGeometry();
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 2.4;
      pPositions[i * 3 + 1] = 0.04 + Math.random() * 0.45;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x998877,
      size: 0.11,
      transparent: true,
      opacity: 0.65,
    });
    this.dustKickParticles = new THREE.Points(pGeom, pMat);
    this.group.add(this.dustKickParticles);

    // 9. Supernatural Stasis Sparks Particles (Used during Spirit Flashlight Stun)
    const sCount = 60;
    const sGeom = new THREE.BufferGeometry();
    const sPositions = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      sPositions[i * 3] = (Math.random() - 0.5) * 3.0;
      sPositions[i * 3 + 1] = 0.5 + Math.random() * 2.5;
      sPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    sGeom.setAttribute('position', new THREE.BufferAttribute(sPositions, 3));
    const sMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.16,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    this.stasisSparksParticles = new THREE.Points(sGeom, sMat);
    this.stasisSparksParticles.visible = false;
    this.group.add(this.stasisSparksParticles);
  }

  /**
   * Main update loop for beast quadruped movement, land animation, AI, and sound
   */
  public update(
    delta: number,
    currentTime: number,
    playerPosition: THREE.Vector3,
    playerFlashlightOn: boolean,
    cameraDirection: THREE.Vector3
  ): GhostUpdateResult {
    this.walkTime += delta;
    this.stateTimer += delta;

    // Update Supernatural Tool Timers
    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - delta);
    }
    if (this.talismanTimer > 0) {
      this.talismanTimer = Math.max(0, this.talismanTimer - delta);
    }
    if (this.decoyTimer > 0) {
      this.decoyTimer = Math.max(0, this.decoyTimer - delta);
      if (this.decoyTimer <= 0) {
        this.decoyTarget = null;
      }
    }

    // Apply Holy Light Recoil / Repulsion
    if (this.recoilVelocity.lengthSq() > 0.01) {
      this.group.position.addScaledVector(this.recoilVelocity, delta);
      this.recoilVelocity.multiplyScalar(Math.max(0, 1 - delta * 4.5));
      this.group.position.y = 0.2;
    }

    // Apply Barrier Orb Collision Repulsion
    if (this.barrierActive) {
      const distToBarrier = new THREE.Vector2(
        this.group.position.x - this.barrierCenter.x,
        this.group.position.z - this.barrierCenter.z
      ).length();

      if (distToBarrier < this.barrierRadius + 0.6) {
        const pushDir = new THREE.Vector3(
          this.group.position.x - this.barrierCenter.x,
          0,
          this.group.position.z - this.barrierCenter.z
        ).normalize();

        // Push outside the supernatural barrier perimeter
        this.group.position.x = this.barrierCenter.x + pushDir.x * (this.barrierRadius + 0.65);
        this.group.position.z = this.barrierCenter.z + pushDir.z * (this.barrierRadius + 0.65);

        if (currentTime - this.lastBarrierHitSoundTime > 600) {
          this.lastBarrierHitSoundTime = currentTime;
          horrorAudio.playBarrierBlocked();
        }
      }
    }

    const beastWorldPos = new THREE.Vector3();
    this.group.getWorldPosition(beastWorldPos);

    // Calculate distance and vector to player
    const toPlayer = new THREE.Vector3().subVectors(playerPosition, beastWorldPos);
    toPlayer.y = 0; // Ground plane distance
    const distance = toPlayer.length();
    const dirToPlayer = toPlayer.clone().normalize();

    // Check if player is shining flashlight directly at the beast
    const camDirFlat = cameraDirection.clone();
    camDirFlat.y = 0;
    camDirFlat.normalize();
    const angleToGhost = camDirFlat.angleTo(dirToPlayer.clone().negate());
    const isDirectlyInFlashlightBeam =
      playerFlashlightOn && angleToGhost < Math.PI / 6 && distance < 20;

    // Check if beast is in player's forward view
    const isInDirectView = angleToGhost < Math.PI / 3.5 && distance < 32;

    // Face the target (player, decoy, or stun vibration)
    const isStunned = this.stunTimer > 0;
    this.stasisSparksParticles.visible = isStunned;
    if (isStunned) {
      this.stasisSparksParticles.rotation.y += delta * 6.0;
    }

    if (!isStunned) {
      if (this.decoyTarget && this.decoyTimer > 0) {
        this.group.lookAt(this.decoyTarget.x, this.group.position.y, this.decoyTarget.z);
      } else if (this.state === 'hunting' || distance < 14) {
        this.group.lookAt(playerPosition.x, this.group.position.y, playerPosition.z);
      }
    }

    // 4-LEGGED LAND WALKING GAIT ANIMATION
    const isMoving = !isStunned && (this.state === 'hunting' || this.state === 'stalking' || this.state === 'scurrying');
    const gaitSpeed = this.state === 'hunting' ? 14.0 : 7.5;

    if (isStunned) {
      // Stasis paralysis: shuddering in place with high frequency stasis vibration
      this.rootModelGroup.position.x = (Math.random() - 0.5) * 0.08;
      this.rootModelGroup.position.y = 1.05 + Math.sin(this.walkTime * 25.0) * 0.05;
      this.rootModelGroup.position.z = (Math.random() - 0.5) * 0.08;
      this.rootModelGroup.rotation.z = (Math.random() - 0.5) * 0.09;
      (this.eyeGlowL.material as THREE.MeshBasicMaterial).color.setHex(0x67e8f9);
      (this.eyeGlowR.material as THREE.MeshBasicMaterial).color.setHex(0x67e8f9);
      this.beastAuraLight.color.setHex(0x38bdf8);
      this.beastAuraLight.intensity = 4.0 + Math.sin(this.walkTime * 20.0) * 2.0;
    } else if (isMoving) {
      const stepPhase = this.walkTime * gaitSpeed;
      this.rootModelGroup.position.x = 0;
      this.rootModelGroup.position.z = 0;

      // Reset eye and light colors
      (this.eyeGlowL.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      (this.eyeGlowR.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      this.beastAuraLight.color.setHex(0xdd6633);

      // Realistic quadruped limb swing
      this.frontLegL.rotation.x = Math.sin(stepPhase) * 0.48;
      this.rearLegR.rotation.x = Math.sin(stepPhase) * 0.42;

      this.frontLegR.rotation.x = -Math.sin(stepPhase) * 0.48;
      this.rearLegL.rotation.x = -Math.sin(stepPhase) * 0.42;

      // Spine & body lurching bobbing up and down on the land
      const crouchHeight = this.state === 'hunting' ? 0.92 : 1.15;
      this.rootModelGroup.position.y = crouchHeight + Math.abs(Math.sin(stepPhase * 2)) * 0.14;
      this.rootModelGroup.rotation.z = Math.sin(stepPhase) * 0.07;
      this.rootModelGroup.rotation.x = (this.state === 'hunting' ? 0.28 : 0.1) + Math.cos(stepPhase) * 0.06;

      // Dynamic floor shadow scale & pulsing with body height
      this.shadowDecalMesh.scale.set(
        1.0 + Math.sin(stepPhase * 2) * 0.12,
        1.0 + Math.cos(stepPhase * 2) * 0.12,
        1.0
      );

      // Dust kick particles animation
      this.dustKickParticles.rotation.y += delta * 1.2;

      // Dynamic claw scrape sound on stone floor when paws strike ground
      if (currentTime - this.lastFootstepSoundTime > (this.state === 'hunting' ? 200 : 380)) {
        this.lastFootstepSoundTime = currentTime;
        if (distance < 24.0) {
          horrorAudio.playClawScrape();
        }
      }
    } else {
      // Idle predatory breathing crouch on land
      this.rootModelGroup.position.x = 0;
      this.rootModelGroup.position.z = 0;
      this.rootModelGroup.position.y = 1.15 + Math.sin(this.walkTime * 2.5) * 0.05;
      this.rootModelGroup.rotation.x = 0.08 + Math.sin(this.walkTime * 1.5) * 0.03;
      (this.eyeGlowL.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      (this.eyeGlowR.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      this.beastAuraLight.color.setHex(0xdd6633);
    }

    // Eye glow intensity
    const eyeIntensity = this.state === 'hunting' ? 1.0 : 0.75 + Math.sin(this.walkTime * 5.0) * 0.2;
    (this.eyeGlowL.material as THREE.MeshBasicMaterial).opacity = eyeIntensity;
    (this.eyeGlowR.material as THREE.MeshBasicMaterial).opacity = eyeIntensity;

    // Light aura pulse
    if (!isStunned) {
      this.beastAuraLight.intensity = (this.state === 'hunting' ? 5.5 : 2.5) + Math.sin(this.walkTime * 3.0) * 0.8;
    }

    // AI State Machine
    if (isStunned) {
      // FROZEN BY SPIRIT FLASHLIGHT: Cannot move or advance toward player!
    } else if (this.decoyTarget && this.decoyTimer > 0) {
      // CONFUSED BY SPIRIT BELL: Sprints frantically towards the decoy echo in the wrong direction!
      const moveDir = new THREE.Vector3().subVectors(this.decoyTarget, this.group.position);
      moveDir.y = 0;
      if (moveDir.length() > 1.2) {
        moveDir.normalize();
        this.group.position.addScaledVector(moveDir, (this.moveSpeed * 1.25) * delta);
      }
    } else if (this.talismanTimer > 0) {
      // PROTECTED BY TALISMAN: Ghost loses player's scent and wanders away in confusion
      const targetWaypoint = this.waypoints[(this.currentTargetIndex + 3) % this.waypoints.length];
      const moveDir = new THREE.Vector3().subVectors(targetWaypoint, this.group.position);
      moveDir.y = 0;
      moveDir.normalize();
      this.group.position.addScaledVector(moveDir, this.moveSpeed * 0.7 * delta);
      this.group.lookAt(targetWaypoint.x, this.group.position.y, targetWaypoint.z);
    } else if (this.isChaseMode) {
      // In Chase Mode (Objective already discovered), beast pursues player relentlessly with fair speed
      const targetPos = playerPosition.clone();
      targetPos.y = 0.2;
      const moveDir = new THREE.Vector3().subVectors(targetPos, this.group.position);
      moveDir.y = 0;
      moveDir.normalize();

      // Chase speed slightly scaled by difficulty
      const chaseSpeed = Math.min(6.5, this.moveSpeed * 1.15);
      this.group.position.addScaledVector(moveDir, chaseSpeed * delta);
      this.group.lookAt(targetPos.x, this.group.position.y, targetPos.z);
      this.state = 'hunting';
    } else if (isDirectlyInFlashlightBeam && currentTime - this.lastFlashlightReactTime > 4000) {
      // Creature recoils and scrambles away into colonnade shadows
      this.lastFlashlightReactTime = currentTime;
      horrorAudio.playBeastHowl();
      this.teleportToRandomShadows(playerPosition);
      this.state = 'alert';
    } else if (this.state === 'hunting') {
      this.huntDuration += delta;
      // Fast predatory sprint on the floor towards player
      const huntTarget = playerPosition.clone();
      huntTarget.y = 0.2; // Keep locked on the floor
      this.group.position.lerp(huntTarget, delta * 1.6);

      if (this.huntDuration > 5.5 || distance < 2.2) {
        // Disengage and retreat to shadows
        this.state = 'stalking';
        this.huntDuration = 0;
        this.teleportToRandomShadows(playerPosition);
      }
    } else {
      // Patrol waypoints along the palace floor
      const targetWaypoint = this.waypoints[this.currentTargetIndex];
      const distToWaypoint = new THREE.Vector2(
        this.group.position.x - targetWaypoint.x,
        this.group.position.z - targetWaypoint.z
      ).length();

      if (distToWaypoint < 1.8) {
        this.currentTargetIndex = (this.currentTargetIndex + 1) % this.waypoints.length;
        if (Math.random() < 0.35) {
          horrorAudio.playGhostGrowl();
        }
      } else {
        const moveDir = new THREE.Vector3().subVectors(targetWaypoint, this.group.position);
        moveDir.y = 0;
        moveDir.normalize();
        this.group.position.addScaledVector(moveDir, this.moveSpeed * delta);
        this.group.lookAt(targetWaypoint.x, this.group.position.y, targetWaypoint.z);
      }

      // Trigger hunt if player is close or lingers
      if (distance < this.searchRadius * 0.6 && this.stateTimer > (10.0 - this.aggression * 6.0)) {
        this.state = 'hunting';
        this.huntDuration = 0;
        this.stateTimer = 0;
        horrorAudio.playGhostGrowl();
      }
    }

    // Check if Beast catches the player (Cannot catch if stunned, protected by talisman, or blocked by barrier)
    let hasCaughtPlayer = false;
    const isPlayerSafe = isStunned || this.talismanTimer > 0 || (this.barrierActive && distance < this.barrierRadius + 0.3);

    if (!isPlayerSafe && distance < 1.5 && currentTime - this.lastCatchTime > 3500) {
      this.lastCatchTime = currentTime;
      hasCaughtPlayer = true;
      this.teleportToRandomShadows(playerPosition);
    }

    // Calculate EMF Detection Level
    let emfLevel = 0;
    if (distance < 5.5) emfLevel = 5;
    else if (distance < 10.0) emfLevel = 4;
    else if (distance < 16.0) emfLevel = 3;
    else if (distance < 24.0) emfLevel = 2;
    else if (distance < 34.0) emfLevel = 1;

    if (emfLevel > 0) {
      horrorAudio.playEMFBeep(emfLevel);
    }

    if (distance < 18.0) {
      const heartRate = Math.min(175, 75 + Math.round((18.0 - distance) * 6.5));
      horrorAudio.playHeartbeat(heartRate);
    }

    const intensity = Math.max(0, Math.min(1, 1 - distance / 30.0));

    return {
      distance,
      emfLevel,
      isHunting: this.state === 'hunting',
      isInDirectView,
      isStaringAtPlayer: distance < 18.0,
      intensity,
      hasCaughtPlayer,
    };
  }

  // ==========================================
  // SUPERNATURAL DEFENSE TOOL RESPONSES
  // ==========================================

  /**
   * Tool 1: SPIRIT FLASHLIGHT
   * Emits powerful supernatural light beam, stunning the ghost for duration
   */
  public applySpiritFlashlightStun(duration = 4.5) {
    this.stunTimer = Math.max(this.stunTimer, duration);
    horrorAudio.playSpiritFlashlightStun();
  }

  /**
   * Tool 2: PROTECTION TALISMAN
   * Wards player with celestial veil, causing the ghost to lose the trail
   */
  public applyTalismanAura(duration = 6.5) {
    this.talismanTimer = Math.max(this.talismanTimer, duration);
    horrorAudio.playTalismanAura();
    // Ghost disengages and searches away
    this.currentTargetIndex = (this.currentTargetIndex + 4) % this.waypoints.length;
  }

  /**
   * Tool 3: HOLY LIGHT
   * Bright consecrated blast that knocks the ghost backward
   */
  public applyHolyLightBlast(playerPosition: THREE.Vector3) {
    const awayDir = new THREE.Vector3().subVectors(this.group.position, playerPosition);
    awayDir.y = 0;
    if (awayDir.lengthSq() < 0.1) {
      awayDir.set(0, 0, -1);
    }
    awayDir.normalize();

    // Knockback impulse vector away from player
    this.recoilVelocity.copy(awayDir).multiplyScalar(18.0);
    this.stunTimer = Math.max(this.stunTimer, 1.8);
    horrorAudio.playHolyLightBlast();
    horrorAudio.playGhostScreech();
  }

  /**
   * Tool 4: BARRIER ORB
   * Maintains active circular impenetrable boundary centered at player
   */
  public updateBarrier(center: THREE.Vector3, radius: number, active: boolean) {
    this.barrierActive = active;
    this.barrierCenter.copy(center);
    this.barrierRadius = radius;
  }

  /**
   * Tool 5: SPIRIT BELL
   * Rings antique chime, confusing the ghost and directing it to a fake decoy sound location
   */
  public applySpiritBellDistraction(decoyPosition: THREE.Vector3, duration = 6.0) {
    this.decoyTarget = decoyPosition.clone();
    this.decoyTimer = duration;
    horrorAudio.playSpiritBellChime();
    horrorAudio.playGhostGrowl();
  }

  public isStunned(): boolean {
    return this.stunTimer > 0;
  }

  public isTalismanActive(): boolean {
    return this.talismanTimer > 0;
  }

  public isConfused(): boolean {
    return this.decoyTimer > 0;
  }

  public getGhostPosition(): THREE.Vector3 {
    return this.group.position.clone();
  }

  public setLevelDifficulty(speed: number, searchRadius: number, aggression: number) {
    this.moveSpeed = speed;
    this.baseSpeed = speed;
    this.searchRadius = searchRadius;
    this.aggression = aggression;
    this.isChaseMode = false;
    this.state = 'stalking';
    this.stunTimer = 0;
    this.talismanTimer = 0;
    this.decoyTimer = 0;
    this.barrierActive = false;
  }

  public activateChaseMode() {
    this.isChaseMode = true;
    this.state = 'hunting';
    horrorAudio.playGhostActivatedStinger();
  }

  public teleportToRandomShadows(avoidPosition: THREE.Vector3) {
    const candidates = this.waypoints.filter((w) => w.distanceTo(avoidPosition) > 13);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || this.waypoints[0];
    this.group.position.copy(chosen);
    this.group.position.y = 0.2; // Anchored to land
  }

  public triggerDirectEncounter(playerPosition: THREE.Vector3, cameraDirection: THREE.Vector3) {
    // Spawns 8m ahead directly on the stone floor
    const spawnPos = playerPosition.clone().addScaledVector(cameraDirection, 8.5);
    spawnPos.y = 0.2; // Anchored to land
    this.group.position.copy(spawnPos);
    this.state = 'alert';
    horrorAudio.playGhostGrowl();
  }
}
