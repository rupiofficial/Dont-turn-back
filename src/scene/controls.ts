import * as THREE from 'three';
import { horrorAudio } from './audio';

export class FirstPersonHorrorControls {
  public camera: THREE.PerspectiveCamera;
  public domElement: HTMLElement;

  public moveForward = false;
  public moveBackward = false;
  public moveLeft = false;
  public moveRight = false;
  public isSprinting = false;
  public mouseSensitivity = 1.0;

  private velocity = new THREE.Vector3();
  private direction = new THREE.Vector3();

  public yaw = 0;
  public pitch = 0;
  private isMouseDown = false;
  private prevMouseX = 0;
  private prevMouseY = 0;

  // Touch tracking for mobile
  private isTouching = false;
  private prevTouchX = 0;
  private prevTouchY = 0;

  // Player position & collision boundary
  public position: THREE.Vector3;
  private playerRadius = 0.55;
  private playerHeight = 1.7; // Human eye-level height in meters
  private currentGroundY = 0;

  // Cinematic head bobbing
  private bobTimer = 0;
  private isMoving = false;

  // Palace Hall bounding limits
  private minX = -25.5;
  private maxX = 25.5;
  private minZ = -35.5;
  private maxZ = 35.5;

  private colliders: THREE.Box3[] = [];

  constructor(camera: THREE.PerspectiveCamera, domElement: HTMLElement, colliders: THREE.Box3[] = []) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;

    // Human eye-level spawn position at the enormous entrance portico looking into the grand palace interior
    this.position = new THREE.Vector3(0, this.playerHeight, 33.0);
    this.camera.position.copy(this.position);
    this.camera.rotation.order = 'YXZ';

    // Face forward towards the far dais (-Z)
    this.yaw = Math.PI;
    this.pitch = -0.04;
    this.updateCameraRotation();

    this.bindEvents();
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);

    this.domElement.addEventListener('touchstart', this.onTouchStart, { passive: false });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);

    // Context menu disable for smooth right-click or drag
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private onKeyDown = (e: KeyboardEvent) => {
    horrorAudio.init(); // Initialize audio on first keypress
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.isSprinting = true;
        break;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.moveForward = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.moveBackward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.moveLeft = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.moveRight = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.isSprinting = false;
        break;
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    horrorAudio.init();
    this.isMouseDown = true;
    this.prevMouseX = e.clientX;
    this.prevMouseY = e.clientY;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.isMouseDown) return;

    const deltaX = e.clientX - this.prevMouseX;
    const deltaY = e.clientY - this.prevMouseY;

    this.prevMouseX = e.clientX;
    this.prevMouseY = e.clientY;

    const sensitivity = 0.0028 * this.mouseSensitivity;
    this.yaw -= deltaX * sensitivity;
    this.pitch -= deltaY * sensitivity;

    // Clamp pitch so player can't look past straight up or down
    this.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, this.pitch));

    this.updateCameraRotation();
  };

  private onMouseUp = () => {
    this.isMouseDown = false;
  };

  private onTouchStart = (e: TouchEvent) => {
    horrorAudio.init();
    if (e.touches.length > 0) {
      this.isTouching = true;
      this.prevTouchX = e.touches[0].clientX;
      this.prevTouchY = e.touches[0].clientY;
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    if (!this.isTouching || e.touches.length === 0) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - this.prevTouchX;
    const deltaY = touch.clientY - this.prevTouchY;

    this.prevTouchX = touch.clientX;
    this.prevTouchY = touch.clientY;

    const sensitivity = 0.004 * this.mouseSensitivity;
    this.yaw -= deltaX * sensitivity;
    this.pitch -= deltaY * sensitivity;
    this.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, this.pitch));

    this.updateCameraRotation();
  };

  private onTouchEnd = () => {
    this.isTouching = false;
  };

  private updateCameraRotation() {
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  /**
   * Calculates floor elevation dynamically based on position:
   * Ground Floor = 0m
   * Staircases (Ascending Z from 10 down to -6) = 0m -> 6.2m
   * Upper Mezzanine Galleries = 6.2m
   */
  private getTargetGroundY(x: number, z: number): number {
    const secondFloorY = 6.2;

    // Left Staircase ramp
    if (x >= -17.5 && x <= -12.5 && z <= 10.5 && z >= -6.5) {
      const t = (10.0 - z) / 16.0;
      return THREE.MathUtils.clamp(t * secondFloorY, 0, secondFloorY);
    }

    // Right Staircase ramp
    if (x >= 12.5 && x <= 17.5 && z <= 10.5 && z >= -6.5) {
      const t = (10.0 - z) / 16.0;
      return THREE.MathUtils.clamp(t * secondFloorY, 0, secondFloorY);
    }

    // If player is already on the 2nd floor and walks along the gallery zones
    if (this.currentGroundY > 4.5) {
      // Left Gallery
      if (x <= -12.0) return secondFloorY;
      // Right Gallery
      if (x >= 12.0) return secondFloorY;
      // Back Bridge
      if (z <= -24.0) return secondFloorY;
      // Front Bridge
      if (z >= 24.0) return secondFloorY;
    }

    // Default to ground floor
    return 0;
  }

  public update(delta: number) {
    const safeDelta = Math.min(delta, 0.1);

    // Movement deceleration / friction
    this.velocity.x -= this.velocity.x * 9.0 * safeDelta;
    this.velocity.z -= this.velocity.z * 9.0 * safeDelta;

    this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
    this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
    this.direction.normalize();

    const speed = this.isSprinting ? 7.2 : 4.4; // Sprint vs standard walking pace

    if (this.moveForward || this.moveBackward) {
      this.velocity.z -= this.direction.z * speed * 8.0 * safeDelta;
    }
    if (this.moveLeft || this.moveRight) {
      this.velocity.x += this.direction.x * speed * 8.0 * safeDelta;
    }

    this.isMoving = Math.abs(this.velocity.x) > 0.08 || Math.abs(this.velocity.z) > 0.08;

    // Convert local movement to world orientation based on camera yaw
    const forwardVec = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    const rightVec = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

    const moveVector = new THREE.Vector3();
    moveVector.addScaledVector(forwardVec, -this.velocity.z * safeDelta);
    moveVector.addScaledVector(rightVec, this.velocity.x * safeDelta);

    const nextPos = this.position.clone().add(moveVector);

    // Check boundary collisions
    nextPos.x = Math.max(this.minX + this.playerRadius, Math.min(this.maxX - this.playerRadius, nextPos.x));
    nextPos.z = Math.max(this.minZ + this.playerRadius, Math.min(this.maxZ - this.playerRadius, nextPos.z));

    // Calculate ground elevation at next position
    const targetGroundY = this.getTargetGroundY(nextPos.x, nextPos.z);
    this.currentGroundY = THREE.MathUtils.lerp(this.currentGroundY, targetGroundY, safeDelta * 12.0);

    // Check bounding box obstacle collisions (pillars, dais, chests)
    let canMoveX = true;
    let canMoveZ = true;

    for (const box of this.colliders) {
      const testBoxX = new THREE.Box3(
        new THREE.Vector3(nextPos.x - this.playerRadius, this.currentGroundY + 0.1, this.position.z - this.playerRadius),
        new THREE.Vector3(nextPos.x + this.playerRadius, this.currentGroundY + this.playerHeight, this.position.z + this.playerRadius)
      );
      if (box.intersectsBox(testBoxX)) {
        canMoveX = false;
      }

      const testBoxZ = new THREE.Box3(
        new THREE.Vector3(this.position.x - this.playerRadius, this.currentGroundY + 0.1, nextPos.z - this.playerRadius),
        new THREE.Vector3(this.position.x + this.playerRadius, this.currentGroundY + this.playerHeight, nextPos.z + this.playerRadius)
      );
      if (box.intersectsBox(testBoxZ)) {
        canMoveZ = false;
      }
    }

    if (canMoveX) this.position.x = nextPos.x;
    if (canMoveZ) this.position.z = nextPos.z;
    this.position.y = this.currentGroundY + this.playerHeight;

    // Eye-level head bobbing calculation
    if (this.isMoving) {
      this.bobTimer += safeDelta * 7.5;
      const bobY = Math.sin(this.bobTimer) * 0.038;
      const bobX = Math.cos(this.bobTimer * 0.5) * 0.022;

      this.camera.position.set(
        this.position.x + bobX,
        this.position.y + bobY,
        this.position.z
      );

      // Footstep sound sync at bottom of bob
      if (Math.sin(this.bobTimer) < -0.92) {
        horrorAudio.playFootstep();
      }
    } else {
      // Subtle idle breathing sway
      this.bobTimer += safeDelta * 1.2;
      const breathY = Math.sin(this.bobTimer) * 0.008;
      this.camera.position.set(this.position.x, this.position.y + breathY, this.position.z);
    }
  }

  public dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.domElement.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.domElement.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
  }
}
