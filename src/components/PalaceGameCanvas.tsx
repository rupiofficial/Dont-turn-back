import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  InvestigatorCharacter,
  CHARACTERS,
  CharacterGender,
  LevelConfig,
  GameSettings,
  DefenseToolType,
  DefenseToolRuntimeState,
  DEFENSE_TOOLS_CATALOG,
  getUnlockedToolsForLevel,
  PlayerProfile,
} from '../types';
import { buildAncientIndianPalace, PalaceSceneData } from '../scene/palaceBuilder';
import { FirstPersonHorrorControls } from '../scene/controls';
import { PalaceGhostEntity, GhostUpdateResult } from '../scene/ghostEntity';
import { PeripheralApparitionManager } from '../scene/peripheralApparition';
import { SupernaturalFXManager } from '../scene/supernaturalFX';
import { horrorAudio } from '../scene/audio';
import { generateLevelConfig } from '../scene/levelGenerator';
import { SaveSystem } from '../scene/saveSystem';
import { LevelCompleteModal } from './LevelCompleteModal';
import { GameOverModal } from './GameOverModal';
import { GameVictoryModal } from './GameVictoryModal';
import { SupernaturalToolDock } from './SupernaturalToolDock';
import {
  Flashlight,
  Eye,
  Key,
  Radio,
  Activity,
  AlertTriangle,
  ArrowLeft,
  Crosshair,
  Sparkles,
  Compass,
  CheckCircle2,
  Footprints,
  Hand,
  Skull,
} from 'lucide-react';

interface PalaceGameCanvasProps {
  playerProfile?: PlayerProfile;
  playerGender: CharacterGender;
  initialLevel: number;
  initialKeys: number;
  settings: GameSettings;
  onExitToMenu: () => void;
}

function initDefenseToolStates(levelNumber: number): Record<DefenseToolType, DefenseToolRuntimeState> {
  const unlocked = getUnlockedToolsForLevel(levelNumber);
  const states: Partial<Record<DefenseToolType, DefenseToolRuntimeState>> = {};
  const allIds: DefenseToolType[] = [
    'spirit_flashlight',
    'spirit_detector',
    'protection_talisman',
    'holy_light',
    'barrier_orb',
    'spirit_bell',
  ];

  allIds.forEach((id) => {
    const isUnlocked = unlocked.includes(id);
    const info = DEFENSE_TOOLS_CATALOG[id];
    states[id] = {
      id,
      isUnlocked,
      currentCooldown: 0,
      remainingCharges: info.maxCharges > 0 ? info.maxCharges : -1,
      isActive: false,
      activeDurationRemaining: 0,
    };
  });

  return states as Record<DefenseToolType, DefenseToolRuntimeState>;
}

export function PalaceGameCanvas({
  playerProfile,
  playerGender,
  initialLevel,
  initialKeys,
  settings,
  onExitToMenu,
}: PalaceGameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Active level state
  const [currentLevelNumber, setCurrentLevelNumber] = useState<number>(initialLevel);
  const [levelConfig, setLevelConfig] = useState<LevelConfig>(() =>
    generateLevelConfig(initialLevel)
  );

  // Gameplay progression state
  const [forgivenessKeys, setForgivenessKeys] = useState<number>(initialKeys);
  const [hasDiscoveredObjective, setHasDiscoveredObjective] = useState<boolean>(false);
  const [objectiveDistance, setObjectiveDistance] = useState<number>(30);
  const [escapeDistance, setEscapeDistance] = useState<number>(30);
  const [isNearObjective, setIsNearObjective] = useState<boolean>(false);
  const [isNearEscape, setIsNearEscape] = useState<boolean>(false);

  // Supernatural Defense Tool System State
  const [toolStates, setToolStates] = useState<Record<DefenseToolType, DefenseToolRuntimeState>>(() =>
    initDefenseToolStates(initialLevel)
  );
  const toolStatesRef = useRef<Record<DefenseToolType, DefenseToolRuntimeState>>(toolStates);
  toolStatesRef.current = toolStates;

  const [detectorBearingAngle, setDetectorBearingAngle] = useState<number>(0);

  // Modals & Phases
  const [showGhostActivatedBanner, setShowGhostActivatedBanner] = useState<boolean>(false);
  const [showLevelComplete, setShowLevelComplete] = useState<boolean>(false);
  const [showGameOver, setShowGameOver] = useState<boolean>(false);
  const [showVictory, setShowVictory] = useState<boolean>(false);
  const [keyLostFlash, setKeyLostFlash] = useState<boolean>(false);

  // Equipment & Vision state
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [nightVisionOn, setNightVisionOn] = useState(false);
  const [sanity, setSanity] = useState(100);
  const [ghostTelemetry, setGhostTelemetry] = useState<GhostUpdateResult>({
    distance: 35.0,
    emfLevel: 0,
    isHunting: false,
    isInDirectView: false,
    isStaringAtPlayer: false,
    intensity: 0,
    hasCaughtPlayer: false,
  });
  const [apparitionStatus, setApparitionStatus] = useState({
    isActive: false,
    inPeriphery: false,
    opacity: 0,
  });

  const baseCharacter: InvestigatorCharacter = CHARACTERS[playerGender];
  const characterName = playerProfile?.name?.trim() || baseCharacter.name;
  const characterAvatar = playerProfile?.avatarUrl || baseCharacter.image;
  const characterGenderLabel = (playerProfile?.gender || playerGender) === 'female' ? 'GIRL' : 'BOY';
  const characterRole = playerProfile?.role || baseCharacter.role;
  const character: InvestigatorCharacter = {
    ...baseCharacter,
    name: characterName,
    image: characterAvatar,
    buttonLabel: characterGenderLabel,
    role: characterRole,
  };

  // Engine references
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<FirstPersonHorrorControls | null>(null);
  const ghostEntityRef = useRef<PalaceGhostEntity | null>(null);
  const apparitionMgrRef = useRef<PeripheralApparitionManager | null>(null);
  const supernaturalFXRef = useRef<SupernaturalFXManager | null>(null);
  const palaceDataRef = useRef<PalaceSceneData | null>(null);
  const flashlightRef = useRef<boolean>(flashlightOn);
  flashlightRef.current = flashlightOn;

  const hasDiscoveredRef = useRef<boolean>(hasDiscoveredObjective);
  hasDiscoveredRef.current = hasDiscoveredObjective;

  // Sync Audio Volume
  useEffect(() => {
    horrorAudio.setMasterVolume(settings.masterVolume);
  }, [settings.masterVolume]);

  // Flashlight and night vision handlers
  const toggleFlashlight = useCallback(() => {
    horrorAudio.init();
    horrorAudio.playFlashlightClick();
    setFlashlightOn((prev) => !prev);
  }, []);

  const toggleNightVision = useCallback(() => {
    horrorAudio.init();
    horrorAudio.playFlashlightClick();
    setNightVisionOn((prev) => !prev);
  }, []);

  // Use Supernatural Defense Tool Handler
  const useDefenseTool = useCallback((toolId: DefenseToolType) => {
    const current = toolStatesRef.current[toolId];
    if (!current || !current.isUnlocked || current.currentCooldown > 0) return;
    if (current.remainingCharges === 0) return;

    horrorAudio.init();
    const info = DEFENSE_TOOLS_CATALOG[toolId];

    if (toolId === 'spirit_flashlight') {
      if (ghostEntityRef.current && cameraRef.current) {
        ghostEntityRef.current.applySpiritFlashlightStun(4.5);
        const camDir = new THREE.Vector3();
        cameraRef.current.getWorldDirection(camDir);
        const originPos = controlsRef.current?.position.clone() || new THREE.Vector3();
        if (supernaturalFXRef.current) {
          supernaturalFXRef.current.triggerFlashlightStun(originPos, camDir);
        }
      }
    } else if (toolId === 'protection_talisman') {
      if (ghostEntityRef.current) {
        ghostEntityRef.current.applyTalismanAura(6.5);
      }
      if (supernaturalFXRef.current) {
        supernaturalFXRef.current.triggerTalismanAura(6.5);
      }
    } else if (toolId === 'holy_light') {
      const pPos = controlsRef.current?.position || new THREE.Vector3();
      if (ghostEntityRef.current) {
        ghostEntityRef.current.applyHolyLightBlast(pPos);
      }
      if (supernaturalFXRef.current) {
        supernaturalFXRef.current.triggerHolyLightBurst(pPos);
      }
    } else if (toolId === 'barrier_orb') {
      const pPos = controlsRef.current?.position || new THREE.Vector3();
      if (ghostEntityRef.current) {
        ghostEntityRef.current.updateBarrier(pPos, 4.8, true);
      }
      if (supernaturalFXRef.current) {
        supernaturalFXRef.current.triggerBarrierOrb(pPos, 7.0);
      }
    } else if (toolId === 'spirit_bell') {
      const pPos = controlsRef.current?.position || new THREE.Vector3();
      // Throw sound decoy ~18 meters in the opposite direction or corridor wing
      const decoyOffset = new THREE.Vector3(
        (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 8),
        0.2,
        (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 8)
      );
      const decoyPos = pPos.clone().add(decoyOffset);
      if (ghostEntityRef.current) {
        ghostEntityRef.current.applySpiritBellDistraction(decoyPos, 6.0);
      }
      if (supernaturalFXRef.current) {
        supernaturalFXRef.current.triggerBellDecoy(decoyPos, 6.0);
      }
    }

    // Update state
    setToolStates((prev) => {
      const updated = { ...prev };
      const item = { ...updated[toolId] };
      item.currentCooldown = info.maxCooldown;
      if (item.remainingCharges > 0) {
        item.remainingCharges -= 1;
      }
      if (info.duration > 0) {
        item.isActive = true;
        item.activeDurationRemaining = info.duration;
      }
      updated[toolId] = item;
      toolStatesRef.current = updated;
      return updated;
    });
  }, []);

  // Handle Objective Pickup
  const handleCollectObjective = useCallback(() => {
    if (hasDiscoveredRef.current) return;
    horrorAudio.init();
    horrorAudio.playItemCollected();
    setHasDiscoveredObjective(true);
    hasDiscoveredRef.current = true;

    // Activate Demonic Beast Chase Phase!
    if (ghostEntityRef.current) {
      ghostEntityRef.current.activateChaseMode();
    }

    // Trigger UI Stinger Banner
    setShowGhostActivatedBanner(true);
    setTimeout(() => {
      setShowGhostActivatedBanner(false);
    }, 4500);

    // Light up escape portal beacon in 3D scene
    if (palaceDataRef.current) {
      palaceDataRef.current.escapeLight.intensity = 4.5;
      (palaceDataRef.current.objectiveGroup as THREE.Group).visible = false;
    }
  }, []);

  // Handle Escape Trigger
  const handleEscapeLevel = useCallback(() => {
    if (!hasDiscoveredRef.current) return;
    horrorAudio.init();
    horrorAudio.playLevelComplete();

    // Save Progress
    const nextLvl = currentLevelNumber + 1;
    SaveSystem.updateLevelProgress(nextLvl, currentLevelNumber);
    SaveSystem.updateForgivenessKeys(forgivenessKeys);

    if (currentLevelNumber >= 1000) {
      setShowVictory(true);
    } else {
      setShowLevelComplete(true);
    }
  }, [currentLevelNumber, forgivenessKeys]);

  // Next Level Handler
  const handleNextLevel = useCallback(() => {
    setShowLevelComplete(false);
    setHasDiscoveredObjective(false);
    hasDiscoveredRef.current = false;

    const nextLvl = currentLevelNumber + 1;
    setCurrentLevelNumber(nextLvl);
    const nextCfg = generateLevelConfig(nextLvl);
    setLevelConfig(nextCfg);

    // Reset player position at entrance
    if (controlsRef.current) {
      controlsRef.current.position.set(0, 1.7, 33.0);
      controlsRef.current.yaw = Math.PI;
    }

    // Reset ghost with next level parameters
    if (ghostEntityRef.current) {
      ghostEntityRef.current.setLevelDifficulty(
        nextCfg.ghostSpeed,
        nextCfg.ghostSearchRadius,
        nextCfg.ghostAggression
      );
      ghostEntityRef.current.teleportToRandomShadows(new THREE.Vector3(0, 1.7, 33.0));
    }

    // Reset scene elements
    if (palaceDataRef.current) {
      palaceDataRef.current.escapeLight.intensity = 0;
      (palaceDataRef.current.objectiveGroup as THREE.Group).visible = true;
      palaceDataRef.current.objectiveGroup.position.set(
        nextCfg.objective.targetPosition[0],
        0,
        nextCfg.objective.targetPosition[2]
      );
      palaceDataRef.current.escapeGroup.position.set(
        nextCfg.escapeRoute.position[0],
        0,
        nextCfg.escapeRoute.position[2]
      );
    }

    // Reset and initialize defense tools for next level
    const nextStates = initDefenseToolStates(nextLvl);
    setToolStates(nextStates);
    toolStatesRef.current = nextStates;
    if (supernaturalFXRef.current) {
      supernaturalFXRef.current.resetAll();
    }

    horrorAudio.playSupernaturalEntranceCreak();
  }, [currentLevelNumber]);

  // Try Again Handler (Restores 3 Keys and restarts current level)
  const handleTryAgain = useCallback(() => {
    setShowGameOver(false);
    setForgivenessKeys(3);
    SaveSystem.updateForgivenessKeys(3);
    setHasDiscoveredObjective(false);
    hasDiscoveredRef.current = false;

    if (controlsRef.current) {
      controlsRef.current.position.set(0, 1.7, 33.0);
      controlsRef.current.yaw = Math.PI;
    }

    if (ghostEntityRef.current) {
      ghostEntityRef.current.setLevelDifficulty(
        levelConfig.ghostSpeed,
        levelConfig.ghostSearchRadius,
        levelConfig.ghostAggression
      );
      ghostEntityRef.current.teleportToRandomShadows(new THREE.Vector3(0, 1.7, 33.0));
    }

    if (palaceDataRef.current) {
      palaceDataRef.current.escapeLight.intensity = 0;
      (palaceDataRef.current.objectiveGroup as THREE.Group).visible = true;
    }

    // Reset defense tools for retry
    const resetStates = initDefenseToolStates(currentLevelNumber);
    setToolStates(resetStates);
    toolStatesRef.current = resetStates;
    if (supernaturalFXRef.current) {
      supernaturalFXRef.current.resetAll();
    }

    horrorAudio.playSupernaturalEntranceCreak();
  }, [levelConfig, currentLevelNumber]);

  // Main 3D Canvas Initialization
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || window.innerHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(levelConfig.ambientColor);
    scene.fog = new THREE.FogExp2(levelConfig.ambientColor, levelConfig.fogDensity);

    const camera = new THREE.PerspectiveCamera(settings.fov || 70, width / height, 0.1, 120);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 2. Build Ancient Indian Palace with Level Configuration
    const palaceData = buildAncientIndianPalace(levelConfig);
    palaceDataRef.current = palaceData;
    scene.add(palaceData.group);

    // 3. First Person Controls
    const controls = new FirstPersonHorrorControls(camera, renderer.domElement, palaceData.colliders);
    controls.mouseSensitivity = settings.mouseSensitivity;
    controlsRef.current = controls;

    // 4. Demonic Beast Entity
    const ghostEntity = new PalaceGhostEntity();
    ghostEntity.setLevelDifficulty(
      levelConfig.ghostSpeed,
      levelConfig.ghostSearchRadius,
      levelConfig.ghostAggression
    );
    ghostEntityRef.current = ghostEntity;
    scene.add(ghostEntity.group);

    // 5. Peripheral Apparition
    const apparitionMgr = new PeripheralApparitionManager();
    apparitionMgrRef.current = apparitionMgr;
    scene.add(apparitionMgr.group);

    // 6. Supernatural Visual FX Manager
    const supernaturalFX = new SupernaturalFXManager();
    supernaturalFXRef.current = supernaturalFX;
    scene.add(supernaturalFX.group);

    // 7. Flashlight and Player Lantern
    const playerFlashlight = new THREE.SpotLight(0xfff1cf, 5.2, 38, Math.PI / 5.2, 0.45, 1.4);
    playerFlashlight.position.set(0, 0, 0);
    playerFlashlight.castShadow = true;
    playerFlashlight.shadow.mapSize.width = 1024;
    playerFlashlight.shadow.mapSize.height = 1024;
    playerFlashlight.shadow.camera.near = 0.2;
    playerFlashlight.shadow.camera.far = 40;
    playerFlashlight.shadow.bias = -0.001;

    const flashlightTarget = new THREE.Object3D();
    flashlightTarget.position.set(0, 0, -5);
    camera.add(flashlightTarget);
    playerFlashlight.target = flashlightTarget;
    camera.add(playerFlashlight);

    const playerLantern = new THREE.PointLight(0xffb040, 3.2, 12, 1.2);
    playerLantern.position.set(0, -0.4, -0.2);
    camera.add(playerLantern);

    scene.add(camera);

    // Audio entrance stinger
    horrorAudio.playSupernaturalEntranceCreak();

    // Keydown listener for actions & supernatural defense tools
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyF') {
        toggleFlashlight();
      } else if (e.code === 'KeyV') {
        toggleNightVision();
      } else if (e.code === 'Digit1') {
        useDefenseTool('spirit_flashlight');
      } else if (e.code === 'Digit2') {
        useDefenseTool('spirit_detector');
      } else if (e.code === 'Digit3') {
        useDefenseTool('protection_talisman');
      } else if (e.code === 'Digit4') {
        useDefenseTool('holy_light');
      } else if (e.code === 'Digit5') {
        useDefenseTool('barrier_orb');
      } else if (e.code === 'Digit6') {
        useDefenseTool('spirit_bell');
      } else if (e.code === 'KeyE') {
        // Check proximity for action
        const playerPos = controls.position;
        const objPosVec = new THREE.Vector3(...levelConfig.objective.targetPosition);
        const escPosVec = new THREE.Vector3(...levelConfig.escapeRoute.position);

        if (!hasDiscoveredRef.current && playerPos.distanceTo(objPosVec) < 2.8) {
          handleCollectObjective();
        } else if (hasDiscoveredRef.current && playerPos.distanceTo(escPosVec) < 3.2) {
          handleEscapeLevel();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Responsive window resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth || window.innerWidth;
      const h = containerRef.current.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    let lastTime = performance.now();
    let lastUITelemetryUpdate = 0;
    const dustAttr = palaceData.dustParticles.geometry.attributes.position as THREE.BufferAttribute;
    const dustPos = dustAttr.array as Float32Array;
    const dustCount = dustPos.length / 3;

    const animate = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // Update camera and player movement
      controls.update(delta);

      // Rotate objective item mesh
      if (palaceData.objectiveItemMesh) {
        palaceData.objectiveItemMesh.rotation.y += delta * 1.5;
        palaceData.objectiveItemMesh.position.y = 1.18 + Math.sin(currentTime * 0.003) * 0.08;
      }

      // Rotate escape beacon mesh
      if (palaceData.escapeBeaconMesh && hasDiscoveredRef.current) {
        palaceData.escapeBeaconMesh.rotation.y += delta * 0.8;
      }

      // Flashlight beam state
      playerFlashlight.intensity = flashlightRef.current ? 5.2 : 0;
      playerLantern.intensity = flashlightRef.current
        ? 3.2 + Math.sin(currentTime * 0.003) * 0.2
        : 0.6;

      // Update Ghost Entity
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);

      const telemetry = ghostEntity.update(
        delta,
        currentTime,
        controls.position,
        flashlightRef.current,
        camDir
      );

      // Update Supernatural Visual FX
      supernaturalFX.update(delta, controls.position);

      // Update Supernatural Tool Cooldowns & Active Timers
      const currentStates = toolStatesRef.current;
      let stateChanged = false;
      const nextStates = { ...currentStates };

      for (const key of Object.keys(nextStates) as DefenseToolType[]) {
        const tool = { ...nextStates[key] };
        let toolUpdated = false;

        if (tool.currentCooldown > 0) {
          tool.currentCooldown = Math.max(0, tool.currentCooldown - delta);
          toolUpdated = true;
        }

        if (tool.isActive && tool.activeDurationRemaining > 0) {
          tool.activeDurationRemaining = Math.max(0, tool.activeDurationRemaining - delta);
          if (tool.activeDurationRemaining <= 0) {
            tool.isActive = false;
            if (key === 'barrier_orb' && ghostEntityRef.current) {
              ghostEntityRef.current.updateBarrier(controls.position, 4.8, false);
            }
          }
          toolUpdated = true;
        }

        if (toolUpdated) {
          nextStates[key] = tool;
          stateChanged = true;
        }
      }

      if (stateChanged) {
        toolStatesRef.current = nextStates;
      }

      // Handle Forgiveness Key Catch Event
      if (telemetry.hasCaughtPlayer) {
        setForgivenessKeys((prevKeys) => {
          const updated = Math.max(0, prevKeys - 1);
          SaveSystem.updateForgivenessKeys(updated);

          // Audio and Screen Shock Flash
          horrorAudio.playKeyConsumed();
          setKeyLostFlash(true);
          setTimeout(() => setKeyLostFlash(false), 900);

          if (updated <= 0) {
            setShowGameOver(true);
          } else {
            // Respawn player back at entrance safe point
            controls.position.set(0, 1.7, 33.0);
            controls.yaw = Math.PI;
          }
          return updated;
        });
      }

      // Update Peripheral Apparition
      const appStatus = apparitionMgr.update(
        delta,
        currentTime,
        controls.position,
        camDir
      );

      // Throttled UI telemetry update
      if (currentTime - lastUITelemetryUpdate > 100) {
        lastUITelemetryUpdate = currentTime;
        setGhostTelemetry(telemetry);
        setApparitionStatus(appStatus);
        setToolStates({ ...toolStatesRef.current });

        // Calculate Direction to Ghost for Spirit Detector Compass
        const ghostPos = ghostEntity.getGhostPosition();
        const playerPos = controls.position;
        const toGhost = new THREE.Vector2(ghostPos.x - playerPos.x, ghostPos.z - playerPos.z);
        const forward = new THREE.Vector2(camDir.x, camDir.z).normalize();
        const forwardAngle = Math.atan2(forward.y, forward.x);
        const ghostAngle = Math.atan2(toGhost.y, toGhost.x);
        let diffAngle = (ghostAngle - forwardAngle) * (180 / Math.PI);
        while (diffAngle > 180) diffAngle -= 360;
        while (diffAngle < -180) diffAngle += 360;
        setDetectorBearingAngle(diffAngle);

        // Calculate Distance to Objective and Escape
        const objPosVec = new THREE.Vector3(...levelConfig.objective.targetPosition);
        const escPosVec = new THREE.Vector3(...levelConfig.escapeRoute.position);

        const distObj = playerPos.distanceTo(objPosVec);
        const distEsc = playerPos.distanceTo(escPosVec);

        setObjectiveDistance(distObj);
        setEscapeDistance(distEsc);
        setIsNearObjective(distObj < 2.8);
        setIsNearEscape(distEsc < 3.2);

        // Sanity drains if in close proximity or being hunted
        if (telemetry.distance < 12.0 || telemetry.isHunting) {
          setSanity((prev) => Math.max(5, prev - 0.35));
        } else if (telemetry.distance > 24.0) {
          setSanity((prev) => Math.min(100, prev + 0.12));
        }
      }

      // Animate flickering palace lights
      palaceData.flickerLights.forEach((fl) => {
        const time = currentTime * 0.001;
        const noise =
          Math.sin(time * fl.flickerSpeed + fl.phase) * 0.25 +
          Math.cos(time * fl.flickerSpeed * 2.3 + fl.phase) * 0.15 +
          (Math.random() - 0.5) * 0.12;

        fl.light.intensity = Math.max(0.4, fl.baseIntensity * (1 + noise));
      });

      // Animate ground mist
      const fogMat = palaceData.groundFog.material as THREE.ShaderMaterial;
      if (fogMat.uniforms && fogMat.uniforms.uTime) {
        fogMat.uniforms.uTime.value = currentTime * 0.001;
      }

      // Animate dust motes
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3 + 1] -= 0.003;
        if (dustPos[i * 3 + 1] < 0.1) {
          dustPos[i * 3 + 1] = 18.0;
        }
      }
      dustAttr.needsUpdate = true;

      // Render
      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      horrorAudio.dispose();
      renderer.dispose();
    };
  }, [levelConfig, settings.fov, settings.mouseSensitivity, toggleFlashlight, toggleNightVision, handleCollectObjective, handleEscapeLevel]);

  return (
    <div
      ref={containerRef}
      id="horror-palace-viewport"
      className={`fixed inset-0 w-full h-full bg-[#05070c] overflow-hidden select-none font-sans ${
        nightVisionOn ? 'filter brightness-125 contrast-125 hue-rotate-90' : ''
      }`}
    >
      <canvas ref={canvasRef} id="horror-palace-canvas" className="w-full h-full block cursor-crosshair" />

      {/* Screen Vignette / Proximity Red Heartbeat Flash */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
        style={{
          boxShadow:
            ghostTelemetry.intensity > 0.35
              ? `inset 0 0 ${Math.round(ghostTelemetry.intensity * 120)}px rgba(185, 28, 28, ${
                  ghostTelemetry.intensity * 0.75
                })`
              : 'inset 0 0 80px rgba(0, 0, 0, 0.65)',
        }}
      />

      {/* Forgiveness Key Lost Heavy Red Shock Vignette */}
      {keyLostFlash && (
        <div className="pointer-events-none absolute inset-0 z-40 bg-red-600/40 animate-ping" />
      )}

      {/* Night Vision phosphor scanlines overlay */}
      {nightVisionOn && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,255,100,0.15)_50%)] bg-[length:100%_4px] opacity-60 z-10" />
      )}

      {/* Crosshair Center Point */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center">
        <Crosshair
          className={`w-5 h-5 stroke-[1.5] transition-colors duration-200 ${
            ghostTelemetry.isInDirectView ? 'text-red-500 scale-125 animate-ping' : 'text-amber-300/50'
          }`}
        />
      </div>

      {/* TOP HEADER HUD: Character Card, Level X/1000, 3 Forgiveness Keys, Sanity, Exit */}
      <header className="absolute top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
        {/* Left: Active Investigator Card */}
        <div className="flex items-center gap-2.5 p-2 rounded-2xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md shadow-2xl pointer-events-auto">
          <img
            src={character.image}
            alt={character.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl object-cover border border-amber-400/80 shadow-md"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                {character.name}
              </h2>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black">
                {character.buttonLabel}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium truncate max-w-[120px] sm:max-w-none">
              {levelConfig.wingName}
            </p>
          </div>
        </div>

        {/* Center: LEVEL X / 1000 + 3 FORGIVENESS KEYS BADGE */}
        <div className="flex items-center gap-3 p-2 px-3.5 rounded-2xl bg-slate-950/90 border border-amber-500/40 backdrop-blur-md shadow-2xl pointer-events-auto">
          {/* Level Indicator */}
          <div className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Investigation</div>
              <div className="text-xs font-black text-amber-300 tracking-wider">
                LEVEL {levelConfig.levelNumber} <span className="text-slate-500 font-normal">/ 1000</span>
              </div>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-800" />

          {/* 3 Forgiveness Keys Display */}
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Forgiveness Keys</div>
              <div className="flex items-center gap-1 mt-0.5">
                {[1, 2, 3].map((keyIdx) => {
                  const hasKey = forgivenessKeys >= keyIdx;
                  return (
                    <div
                      key={keyIdx}
                      className={`w-3.5 h-3.5 rounded-md flex items-center justify-center transition-all ${
                        hasKey
                          ? 'bg-amber-400 text-slate-950 shadow-[0_0_8px_rgba(245,158,11,0.6)] font-bold text-[9px]'
                          : 'bg-slate-800 text-slate-600 border border-slate-700'
                      }`}
                      title={hasKey ? 'Forgiveness Key Ready' : 'Key Consumed'}
                    >
                      ★
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: EMF & Sanity + Menu */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* EMF Sensor */}
          <div className="hidden sm:flex items-center gap-2 p-2 px-3 rounded-2xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md shadow-xl">
            <Radio className={`w-3.5 h-3.5 ${ghostTelemetry.emfLevel > 2 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
            <div>
              <div className="text-[9px] text-slate-400 uppercase font-semibold">EMF</div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <div
                    key={lvl}
                    className={`w-2.5 h-1.5 rounded-xs ${
                      ghostTelemetry.emfLevel >= lvl
                        ? lvl >= 4
                          ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]'
                          : lvl === 3
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                        : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Menu Button */}
          <button
            type="button"
            onClick={onExitToMenu}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 transition-all shadow-xl cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="text-xs font-bold tracking-wider uppercase">Menu</span>
          </button>
        </div>
      </header>

      {/* OBJECTIVE TRACKER BANNER (Dynamic Goal & Distance Beacon) */}
      <div className="absolute top-18 left-1/2 -translate-x-1/2 z-30 pointer-events-none max-w-md w-full px-4 text-center">
        <div
          className={`p-2.5 px-4 rounded-2xl backdrop-blur-md border shadow-2xl transition-all duration-300 flex items-center justify-between gap-3 ${
            hasDiscoveredObjective
              ? 'bg-red-950/90 border-red-500 text-red-100 shadow-[0_0_30px_rgba(239,68,68,0.5)] animate-pulse'
              : 'bg-slate-950/85 border-amber-500/40 text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5 text-left">
            {hasDiscoveredObjective ? (
              <AlertTriangle className="w-5 h-5 text-red-400 animate-spin flex-shrink-0" />
            ) : (
              <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0" />
            )}
            <div>
              <div className="text-[10px] uppercase tracking-widest font-black text-amber-300">
                {hasDiscoveredObjective ? 'CHASE PHASE: REACH EXTRACTION' : 'INVESTIGATION OBJECTIVE'}
              </div>
              <div className="text-xs font-bold text-slate-100">
                {hasDiscoveredObjective
                  ? `Escape to ${levelConfig.escapeRoute.title}`
                  : `Locate: ${levelConfig.objective.itemName}`}
              </div>
            </div>
          </div>

          {/* Distance Indicator */}
          <div className="px-2.5 py-1 rounded-xl bg-black/50 border border-slate-700/60 text-right flex-shrink-0">
            <div className="text-[9px] text-slate-400 uppercase font-semibold">Distance</div>
            <div
              className={`text-xs font-mono font-bold ${
                hasDiscoveredObjective ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {Math.round(hasDiscoveredObjective ? escapeDistance : objectiveDistance)}m
            </div>
          </div>
        </div>
      </div>

      {/* "GHOST ACTIVATED" SUDDEN DRAMATIC BANNER */}
      {showGhostActivatedBanner && (
        <div className="absolute top-36 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-bounce">
          <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-red-950/95 border-2 border-red-500 text-white shadow-[0_0_40px_rgba(239,68,68,0.9)] backdrop-blur-md">
            <Skull className="w-6 h-6 text-red-400 animate-pulse" />
            <div>
              <div className="text-sm font-black tracking-widest uppercase text-red-200">
                GHOST ACTIVATED!
              </div>
              <div className="text-xs text-slate-300">
                The demonic stalker awakens on the floor — sprint to the extraction portal!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTION PROMPTS: Pick Up Item [E] or Escape [E] */}
      {isNearObjective && !hasDiscoveredObjective && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <button
            type="button"
            id="btn-pickup-objective"
            onClick={handleCollectObjective}
            className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_35px_rgba(245,158,11,0.7)] border-2 border-amber-200 cursor-pointer active:scale-95 transition-all animate-pulse"
          >
            <Hand className="w-5 h-5 stroke-[2.5]" />
            <span>PRESS [E] OR CLICK TO SECURE {levelConfig.objective.itemName}</span>
          </button>
        </div>
      )}

      {isNearEscape && hasDiscoveredObjective && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <button
            type="button"
            id="btn-escape-portal"
            onClick={handleEscapeLevel}
            className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_35px_rgba(16,185,129,0.7)] border-2 border-emerald-200 cursor-pointer active:scale-95 transition-all animate-bounce"
          >
            <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
            <span>PRESS [E] OR CLICK TO ESCAPE LEVEL {levelConfig.levelNumber}</span>
          </button>
        </div>
      )}

      {/* BOTTOM ACTION DOCK & TOUCH CONTROLS */}
      <footer className="absolute bottom-3 left-3 right-3 z-30 flex flex-col md:flex-row items-center justify-between gap-2.5 pointer-events-none">
        {/* Left: Demonic Prowler Radar */}
        <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md shadow-2xl pointer-events-auto max-w-xs w-full md:w-auto">
          <div className="flex items-center justify-between gap-3 mb-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Skull className="w-3.5 h-3.5 text-red-500" />
              <span>Demonic Stalker</span>
            </div>
            <span
              className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                ghostTelemetry.distance < 12
                  ? 'bg-red-500/30 text-red-300 border border-red-500/50 animate-pulse'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {Math.round(ghostTelemetry.distance)}m
            </span>
          </div>

          <div className="text-[10px] text-slate-400 leading-snug">
            {ghostTelemetry.isHunting ? (
              <span className="text-red-400 font-bold">CHARGING ON FLOOR — SPRINT!</span>
            ) : ghostTelemetry.distance < 16 ? (
              <span className="text-amber-300">Claw scratches & snarls on stone floor...</span>
            ) : (
              <span>Prowling distant colonnade corridors.</span>
            )}
          </div>
        </div>

        {/* Center: Supernatural Defense Tool Inventory Dock */}
        <SupernaturalToolDock
          currentLevel={levelConfig.levelNumber}
          toolStates={toolStates}
          onUseTool={useDefenseTool}
          detectorBearingAngle={detectorBearingAngle}
          ghostDistance={ghostTelemetry.distance}
          isGhostHunting={ghostTelemetry.isHunting}
        />

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Flashlight Button */}
          <button
            type="button"
            id="btn-toggle-flashlight"
            onClick={toggleFlashlight}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-xl border cursor-pointer ${
              flashlightOn
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                : 'bg-slate-900/90 text-slate-400 border-slate-700/80 hover:text-white'
            }`}
          >
            <Flashlight className="w-4 h-4 stroke-[2.5]" />
            <span>Light (F)</span>
          </button>

          {/* Night Cam Button */}
          <button
            type="button"
            id="btn-toggle-nightvision"
            onClick={toggleNightVision}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-xl border cursor-pointer ${
              nightVisionOn
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                : 'bg-slate-900/90 text-slate-400 border-slate-700/80 hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4 stroke-[2.5]" />
            <span>Night Cam (V)</span>
          </button>

          {/* Mobile Sprint button */}
          <button
            type="button"
            id="btn-mobile-sprint"
            onMouseDown={() => {
              if (controlsRef.current) controlsRef.current.isSprinting = true;
            }}
            onMouseUp={() => {
              if (controlsRef.current) controlsRef.current.isSprinting = false;
            }}
            onTouchStart={() => {
              if (controlsRef.current) controlsRef.current.isSprinting = true;
            }}
            onTouchEnd={() => {
              if (controlsRef.current) controlsRef.current.isSprinting = false;
            }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-amber-300 font-bold text-xs uppercase tracking-wider border border-amber-500/40 shadow-xl active:scale-95 transition-all cursor-pointer"
          >
            <Footprints className="w-4 h-4" />
            <span>Sprint (Shift)</span>
          </button>
        </div>
      </footer>

      {/* LEVEL COMPLETE MODAL */}
      {showLevelComplete && (
        <LevelCompleteModal
          levelConfig={levelConfig}
          forgivenessKeys={forgivenessKeys}
          onNextLevel={handleNextLevel}
          onReturnToMenu={onExitToMenu}
        />
      )}

      {/* GAME OVER MODAL (Out of Forgiveness Keys) */}
      {showGameOver && (
        <GameOverModal
          levelConfig={levelConfig}
          onTryAgain={handleTryAgain}
          onReturnToMenu={onExitToMenu}
        />
      )}

      {/* FINAL VICTORY MODAL (Level 1000 Cleared!) */}
      {showVictory && (
        <GameVictoryModal
          character={character}
          playerProfile={playerProfile}
          onPlayAgain={() => {
            setShowVictory(false);
            SaveSystem.resetProgress();
            setCurrentLevelNumber(1);
            setLevelConfig(generateLevelConfig(1));
            setForgivenessKeys(3);
          }}
          onReturnToMenu={onExitToMenu}
        />
      )}
    </div>
  );
}
