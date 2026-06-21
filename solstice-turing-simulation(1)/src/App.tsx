import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { 
  Bot, 
  User, 
  Send, 
  Heart, 
  Info, 
  RefreshCw, 
  Sliders, 
  Clock, 
  Music, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronLeft,
  ChevronRight, 
  Volume2, 
  VolumeX, 
  FileText, 
  Sparkles, 
  Waves,
  Move
} from 'lucide-react';
import { CharacterId, Judgment, GameState, Message, CharacterStatic } from './types';
import { HEROES, getCharacterReply, getDynamicHeroes, getInitialChatLogs } from './dialogueData';

export default function App() {
  // Dynamic AI Selection State (Randomized on start / reset)
  const [aiCharacterId, setAiCharacterId] = useState<CharacterId>(() => {
    const choices: CharacterId[] = ['A', 'B', 'C'];
    return choices[Math.floor(Math.random() * 3)];
  });

  const gameHeroes = useMemo(() => {
    return getDynamicHeroes(aiCharacterId);
  }, [aiCharacterId]);

  // Game states
  const [gameState, setGameState] = useState<GameState>('INTRO');
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>('T'); // Default to Turing for initial host briefing!
  const [judgments, setJudgments] = useState<Record<'A' | 'B' | 'C', Judgment>>({
    A: null,
    B: null,
    C: null
  });
  
  // Game limits & meters states
  const [questionsLeft, setQuestionsLeft] = useState<number>(10);
  const [confidence, setConfidence] = useState<Record<'A' | 'B' | 'C', number>>({
    A: 15,
    B: 20,
    C: 12
  });

  // Count correct classifications
  const getResults = () => {
    let score = 0;
    if (judgments.A === gameHeroes.A.trueIdentity) score++;
    if (judgments.B === gameHeroes.B.trueIdentity) score++;
    if (judgments.C === gameHeroes.C.trueIdentity) score++;
    return score;
  };

  const scoreResult = getResults();

  // Audio state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Chat message histories for each character including Host Alan Turing (T)
  const [chatLogs, setChatLogs] = useState<Record<CharacterId, Message[]>>(() => {
    return getInitialChatLogs(aiCharacterId);
  });

  // Keep logs synchronized with randomized aiCharacterId
  useEffect(() => {
    setChatLogs(getInitialChatLogs(aiCharacterId));
  }, [aiCharacterId]);

  // Current chat inputs
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<Record<CharacterId, boolean>>({
    A: false,
    B: false,
    C: false,
    T: false
  });

  const [showTimeOutReveal, setShowTimeOutReveal] = useState<boolean>(false);

  useEffect(() => {
    if (questionsLeft === 0 && !isTyping.A && !isTyping.B && !isTyping.C && !isTyping.T) {
      setShowTimeOutReveal(true);
    }
  }, [questionsLeft, isTyping]);

  // 3D Viewport container ref
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraOrbitRef = useRef<number>(0);
  
  // Keep track of characters as Three.js reference groups for reactive animations
  const characterGroupsRef = useRef<Record<CharacterId, THREE.Group | null>>({
    A: null,
    B: null,
    C: null,
    T: null
  });
  
  // Track active talking state to trigger speaking animations
  const talkingTimerRef = useRef<Record<CharacterId, number>>({
    A: 0,
    B: 0,
    C: 0,
    T: 0
  });

  // Keep selected character in a ref to be read inside Three.js animation frame loop safely
  const selectedCharacterRef = useRef<CharacterId>('T');
  useEffect(() => {
    selectedCharacterRef.current = selectedCharacter;
  }, [selectedCharacter]);

  // Sync state variables to refs so they are read safely and asynchronously inside the Three.js render loop without re-instantiating the canvas
  const questionsLeftRef = useRef<number>(10);
  useEffect(() => {
    questionsLeftRef.current = questionsLeft;
  }, [questionsLeft]);

  const gameStateRef = useRef<GameState>('INTRO');
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const scoreResultRef = useRef<number>(0);
  useEffect(() => {
    scoreResultRef.current = scoreResult;
  }, [scoreResult]);

  const judgmentsRef = useRef<Record<'A' | 'B' | 'C', Judgment>>({ A: null, B: null, C: null });
  useEffect(() => {
    judgmentsRef.current = judgments;
  }, [judgments]);

  // Handle typing simulation audio effect-like blips
  const playBeep = (freq: number, dur: number) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) {
      // Audio context error fallback
    }
  };

  // Chat Log Scroller Ref & Auto-scroll Effect
  const chatScrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      const timeoutId = setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 60);
      return () => clearTimeout(timeoutId);
    }
  }, [chatLogs, selectedCharacter, isTyping]);

  // Background music engine state / refs
  const musicAudioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerIdRef = useRef<any>(null);
  const currentChordIdxRef = useRef<number>(0);

  const startBackgroundMusic = () => {
    if (!soundEnabled || gameStateRef.current !== 'PLAYING') {
      stopBackgroundMusic();
      return;
    }
    try {
      if (!musicAudioCtxRef.current) {
        musicAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = musicAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Cozy, retro solstitial major/minor 7th chord progression: Cmaj7 -> Am7 -> Fmaj7 -> G6
      const CHORDS = [
        [130.81, 164.81, 196.00, 246.94], // Cmaj7 (C3, E3, G3, B3)
        [110.00, 164.81, 220.00, 261.63], // Am7 (A2, E3, A3, C4)
        [87.31, 130.81, 174.61, 218.27],  // Fmaj7 (F2, C3, F3, A3)
        [98.00, 146.83, 196.00, 246.94]   // G6 (G2, D3, G3, B3)
      ];

      const playNextLoop = () => {
        if (!soundEnabled || gameStateRef.current !== 'PLAYING') return;
        const now = ctx.currentTime;
        const freqs = CHORDS[currentChordIdxRef.current % CHORDS.length];
        currentChordIdxRef.current++;

        freqs.forEach((freq) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gainNode = ctx.createGain();

          osc.type = 'triangle'; // Warm retro sound
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(450, now); // Soft analog cutoff

          osc.connect(filter);
          filter.connect(gainNode);
          gainNode.connect(ctx.destination);

          gainNode.gain.setValueAtTime(0, now);
          gainNode.gain.linearRampToValueAtTime(0.015, now + 1.2); // Smooth swell
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 4.6); // Gentle fade

          osc.start(now);
          osc.stop(now + 4.8);
        });

        musicTimerIdRef.current = setTimeout(playNextLoop, 4800);
      };

      if (musicTimerIdRef.current) {
        clearTimeout(musicTimerIdRef.current);
      }
      playNextLoop();
    } catch (e) {
      console.warn("Background music engine failed to load:", e);
    }
  };

  const stopBackgroundMusic = () => {
    if (musicTimerIdRef.current) {
      clearTimeout(musicTimerIdRef.current);
      musicTimerIdRef.current = null;
    }
    if (musicAudioCtxRef.current) {
      try {
        musicAudioCtxRef.current.close();
      } catch (e) {}
      musicAudioCtxRef.current = null;
    }
  };

  // Sync background music player with game status
  useEffect(() => {
    if (soundEnabled && gameState === 'PLAYING') {
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
    }
    return () => stopBackgroundMusic();
  }, [soundEnabled, gameState]);

  // Handle browser audio play policy on click
  useEffect(() => {
    const handleInteractToPlay = () => {
      if (soundEnabled && gameState === 'PLAYING' && !musicTimerIdRef.current) {
        startBackgroundMusic();
      }
    };
    window.addEventListener('click', handleInteractToPlay);
    return () => window.removeEventListener('click', handleInteractToPlay);
  }, [soundEnabled, gameState]);

  // Instrument sound engine (using procedural Web Audio synthesis)
  const playInstrumentSound = (charId: CharacterId) => {
    if (!soundEnabled) return;
    try {
      const isWebAudio = window.AudioContext || (window as any).webkitAudioContext;
      if (!isWebAudio) return;
      const ctx = new isWebAudio();
      const now = ctx.currentTime;

      if (charId === 'A') {
        // AMBER'S WOODWIND FLUTE RUN (Pure breathy whistling)
        const notes = [587.33, 659.25, 783.99, 880.00]; // D5, E5, G5, A5
        notes.forEach((freq, idx) => {
          const startTime = now + idx * 0.16;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const vibrato = ctx.createOscillator();
          const vibGain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          vibrato.frequency.setValueAtTime(7, startTime); // 7Hz organic whistle vibration
          vibGain.gain.setValueAtTime(8, startTime);
          vibrato.connect(vibGain);
          vibGain.connect(osc.frequency);

          osc.connect(gain);
          gain.connect(ctx.destination);

          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.045, startTime + 0.03); // gentle breath
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.32);

          vibrato.start(startTime);
          osc.start(startTime);
          vibrato.stop(startTime + 0.34);
          osc.stop(startTime + 0.34);
        });
      } else if (charId === 'B') {
        // BILLY'S BONGO BEATS (Deep percussion pitch-bending taps)
        const drumRuns = [
          { freq: 240, delay: 0 },
          { freq: 155, delay: 0.14 },
          { freq: 240, delay: 0.26 },
          { freq: 175, delay: 0.38 }
        ];
        drumRuns.forEach((hit) => {
          const startTime = now + hit.delay;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(hit.freq, startTime);
          osc.frequency.exponentialRampToValueAtTime(hit.freq * 0.48, startTime + 0.1);

          osc.connect(gain);
          gain.connect(ctx.destination);

          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.24, startTime + 0.004); // clean stick impact
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.13);

          osc.start(startTime);
          osc.stop(startTime + 0.15);
        });
      } else if (charId === 'C') {
        // CLAY'S INDIE ACOUSTIC GUITAR STRUM (Beautiful multi-note rolls)
        const chords = [146.83, 196.00, 246.94, 293.66, 392.00]; // G Major open ring
        chords.forEach((freq, idx) => {
          const pluckTime = now + idx * 0.045;
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, pluckTime);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1400, pluckTime);
          filter.frequency.exponentialRampToValueAtTime(300, pluckTime + 1.2);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          gain.gain.setValueAtTime(0, pluckTime);
          gain.gain.linearRampToValueAtTime(0.065, pluckTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, pluckTime + 1.4);

          osc.start(pluckTime);
          osc.stop(pluckTime + 1.5);
        });
      }
    } catch (e) {}
  };

  // Three.js scene setup
  useEffect(() => {
    if (!mountRef.current || gameState === 'INTRO') return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Create Scene
    const scene = new THREE.Scene();
    
    // Solstice Sunset Twilight sky background
    scene.background = new THREE.Color(0x311b41); // Ambient deep purple
    scene.fog = new THREE.FogExp2(0x401e4c, 0.03); // Warm atmospheric mist

    // 2. Setup Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    // Positioned slightly high, tilting down over our blocky beach-side characters
    camera.position.set(0, 3.2, 7.5);
    camera.lookAt(0, 1.2, 0);

    // Mouse drag orbital rotation variables
    let targetTheta = cameraOrbitRef.current;
    let currentTheta = cameraOrbitRef.current;
    let isDragging = false;
    let previousPointerX = 0;

    const container = mountRef.current;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      previousPointerX = e.clientX;
      if (container) {
        container.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousPointerX;
      previousPointerX = e.clientX;
      
      // Update target horizontal look/orbit angle
      targetTheta -= deltaX * 0.0035;
      // Constraint angle so camera remains focused on the bonfire semicircle
      targetTheta = Math.max(-1.3, Math.min(1.3, targetTheta));
      cameraOrbitRef.current = targetTheta;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (container) {
        container.releasePointerCapture(e.pointerId);
      }
    };

    if (container) {
      container.addEventListener('pointerdown', onPointerDown, { passive: true });
      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerup', onPointerUp, { passive: true });
      container.addEventListener('pointercancel', onPointerUp, { passive: true });
    }

    // 3. Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Clear out any old canvas before mounting
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // 4. Lights Setup
    // Warm low-poly sunset twilight ambience
    const ambientLight = new THREE.AmbientLight(0xffa885, 0.35);
    scene.add(ambientLight);

    // Golden Sunset sun ray light
    const sunLight = new THREE.DirectionalLight(0xff7c47, 1.1);
    sunLight.position.set(-10, 4, -12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 30;
    const d = 10;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Coordinated sky-ground hemisphere light
    const hemiLight = new THREE.HemisphereLight(0xff9e79, 0x110d21, 0.5);
    scene.add(hemiLight);

    // Cozily flickering campfire light (Warm and orange-red)
    const fireLight = new THREE.PointLight(0xff521a, 1.6, 12);
    fireLight.position.set(0, 0.4, 1.2);
    fireLight.castShadow = true;
    fireLight.shadow.bias = -0.002;
    scene.add(fireLight);

    // 5. Environmental 3D Geometries (Beach Sand & Sea Base)
    // Sand Plane
    const sandGeo = new THREE.BoxGeometry(45, 1, 30);
    const sandMat = new THREE.MeshStandardMaterial({ 
      color: 0xdfbc85, 
      roughness: 0.95, 
      metalness: 0.05 
    });
    const sandMesh = new THREE.Mesh(sandGeo, sandMat);
    sandMesh.position.y = -0.5;
    sandMesh.receiveShadow = true;
    scene.add(sandMesh);

    // Darker Ocean waterline behind beach
    const oceanGeo = new THREE.BoxGeometry(45, 1, 20);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x224854,
      roughness: 0.4,
      metalness: 0.8
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(0, -0.56, -17);
    scene.add(oceanMesh);

    // Giant Voxel Sunset Sun (Sinking on horizon)
    const sunGroup = new THREE.Group();
    const sunBackGeo = new THREE.CylinderGeometry(4.2, 4.2, 0.5, 24);
    const sunBackMat = new THREE.MeshBasicMaterial({ color: 0xff4d33 });
    const sunBack = new THREE.Mesh(sunBackGeo, sunBackMat);
    sunBack.rotation.x = Math.PI / 2;
    sunGroup.add(sunBack);

    const sunCoreGeo = new THREE.CylinderGeometry(2.8, 2.8, 0.6, 24);
    const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xffaa3d });
    const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
    sunCore.rotation.x = Math.PI / 2;
    sunCore.position.z = 0.1;
    sunGroup.add(sunCore);

    sunGroup.position.set(-6, 2.0, -18);
    scene.add(sunGroup);

    // Voxel Campfire in center-front of characters
    const campGroup = new THREE.Group();
    campGroup.position.set(0, 0.05, 1.2);
    
    // Interlaced logs (little grey-brown blocky cubes)
    const logMat = new THREE.MeshStandardMaterial({ color: 0x5a3e2b, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.16), logMat);
      log.rotation.y = (Math.PI / 4) * i;
      log.rotation.x = 0.1;
      log.castShadow = true;
      campGroup.add(log);
    }

    // Glowing flame cluster cubes
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff6200 });
    const flameCubes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const flame = new THREE.Mesh(
        new THREE.BoxGeometry(0.15 + Math.random() * 0.12, 0.25 + Math.random() * 0.35, 0.15 + Math.random() * 0.12), 
        flameMat
      );
      flame.position.set(
        (Math.random() - 0.5) * 0.3,
        0.15 + Math.random() * 0.2, // stack vertically
        (Math.random() - 0.5) * 0.3
      );
      campGroup.add(flame);
      flameCubes.push(flame);
    }
    scene.add(campGroup);

    // Floating low-poly background decorative cloud blocks (drift slowly)
    const clouds: { mesh: THREE.Mesh; speed: number; startX: number }[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfeebf2,
      roughness: 0.9,
      emissive: 0x482d5c,
      emissiveIntensity: 0.3
    });

    const createCloud = (x: number, y: number, z: number, w: number, h: number, d: number) => {
      const cloudMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
      cloudMesh.position.set(x, y, z);
      scene.add(cloudMesh);
      clouds.push({ mesh: cloudMesh, speed: 0.005 + Math.random() * 0.005, startX: -22 - Math.random() * 10 });
    };

    createCloud(-10, 4.8, -14, 4.5, 0.6, 2.0);
    createCloud(4, 5.2, -15, 3.5, 0.5, 1.8);
    createCloud(12, 4.2, -12, 5.0, 0.7, 2.5);

    // 6. Character Builder Helper (Low-Poly Voxel Puppets)
    const buildCubeCharacter = (charId: CharacterId, bodyHex: number) => {
      const charGroup = new THREE.Group();
      
      const shadowColor = bodyHex;
      const primaryMat = new THREE.MeshStandardMaterial({
        color: bodyHex,
        roughness: 0.75,
        metalness: 0.15
      });
      const metallicMat = new THREE.MeshStandardMaterial({
        color: 0x0faabf,
        roughness: 0.2,
        metalness: 0.9,
        emissive: 0x052e3d
      });
      const headMat = primaryMat;

      // Body (Torso cube)
      const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.55), primaryMat);
      bodyMesh.position.y = 0.45;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      charGroup.add(bodyMesh);

      // Head cube
      const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.6), headMat);
      headMesh.position.y = 1.15;
      headMesh.castShadow = true;
      headMesh.receiveShadow = true;
      charGroup.add(headMesh);

      // Limbs - Left Arm
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), primaryMat);
      leftArm.position.set(-0.52, 0.45, 0);
      leftArm.castShadow = true;
      charGroup.add(leftArm);

      // Limbs - Right Arm
      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), primaryMat);
      rightArm.position.set(0.52, 0.45, 0);
      rightArm.castShadow = true;
      charGroup.add(rightArm);

      // Limbs - Legs (Short stubby low poly voxel legs)
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.24), primaryMat);
      leftLeg.position.set(-0.24, -0.1, 0);
      leftLeg.castShadow = true;
      charGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.24), primaryMat);
      rightLeg.position.set(0.24, -0.1, 0);
      rightLeg.castShadow = true;
      charGroup.add(rightLeg);

      // Front directional eyes (Required: "smaller black cubes for eyes to show their front direction")
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x121212 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      
      // Left eye
      const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), eyeMat);
      leftEye.position.set(-0.16, 1.22, 0.301);
      charGroup.add(leftEye);

      // Left eye pupil highlight for directional cue
      const leftPupil = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.01), pupilMat);
      leftPupil.position.set(-0.14, 1.24, 0.35);
      charGroup.add(leftPupil);

      // Right eye
      const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), eyeMat);
      rightEye.position.set(0.16, 1.22, 0.301);
      charGroup.add(rightEye);

      // Right eye pupil highlight
      const rightPupil = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.01), pupilMat); // a little blocky brow reflection
      rightPupil.position.set(0.14, 1.24, 0.35);
      charGroup.add(rightPupil);

      // Accessory custom details strictly adhering to guidelines & identities
      if (charId === 'A') {
        // Sunset Amber: Casual flower blossom on head
        const blossomCore = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshStandardMaterial({ color: 0xffbb00 }));
        blossomCore.position.set(-0.25, 1.52, 0.1);
        charGroup.add(blossomCore);
        
        const petal1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.15), new THREE.MeshStandardMaterial({ color: 0xff2266 }));
        petal1.position.set(-0.25, 1.6, 0.1);
        charGroup.add(petal1);

        // Bamboo Woodwind Flute held elegantly
        const fluteMat = new THREE.MeshStandardMaterial({ color: 0xd8c395, roughness: 0.9 });
        const fluteGroup = new THREE.Group();
        fluteGroup.position.set(0.38, 0.35, 0.22);
        fluteGroup.rotation.set(0.4, 0, -0.6);
        const fluteSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), fluteMat);
        fluteSleeve.castShadow = true;
        fluteGroup.add(fluteSleeve);
        charGroup.add(fluteGroup);
      } 
      else if (charId === 'B') {
        // Sleek Billy: looks like a cool sleek human with dark sunglasses and blocky combed hair!
        // This makes him indistinguishable from humans visually prior to dialogue analysis
        const hairMesh = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.18, 0.66), new THREE.MeshStandardMaterial({ color: 0x112233, roughness: 0.9 }));
        hairMesh.position.set(0, 1.48, 0);
        charGroup.add(hairMesh);

        // Dark beach sunglasses
        const glassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.06), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.2 }));
        glassFrame.position.set(0, 1.25, 0.31);
        charGroup.add(glassFrame);

        const lensMat = new THREE.MeshStandardMaterial({ color: 0x00aaff, roughness: 0.1, metalness: 0.9 });
        const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.02), lensMat);
        leftLens.position.set(-0.16, 1.25, 0.34);
        charGroup.add(leftLens);

        const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.02), lensMat);
        rightLens.position.set(0.16, 1.25, 0.34);
        charGroup.add(rightLens);

        // Beach Hand Bongo drum sitting on the sand near his feet
        const drumGroup = new THREE.Group();
        drumGroup.position.set(-0.55, -0.2, 0.4);
        const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0x8a3c22, roughness: 0.8 }));
        drumBody.position.y = 0.175;
        drumBody.castShadow = true;
        drumGroup.add(drumBody);
        
        const drumSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 8), new THREE.MeshStandardMaterial({ color: 0xeae2ce, roughness: 0.95 }));
        drumSkin.position.y = 0.35;
        drumSkin.castShadow = true;
        drumGroup.add(drumSkin);
        charGroup.add(drumGroup);
      } 
      else if (charId === 'C') {
        // Acoustic Clay (Human musician): Needs blocky wooden guitar held slung in front
        const woodMat = new THREE.MeshStandardMaterial({ color: 0xa85e2b, roughness: 0.85 });
        const fretMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
        
        const guitarGroup = new THREE.Group();
        guitarGroup.position.set(0, 0.38, 0.32);
        guitarGroup.rotation.z = -0.55; // Slanted
        guitarGroup.rotation.y = -0.15;

        // Sound box
        const guitarBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.18), woodMat);
        guitarBody.castShadow = true;
        guitarGroup.add(guitarBody);

        // Neck
        const guitarNeck = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), fretMat);
        guitarNeck.position.set(-0.5, 0.05, 0.02);
        guitarNeck.castShadow = true;
        guitarGroup.add(guitarNeck);

        charGroup.add(guitarGroup);

        // Slouched slouch cap/beanie
        const beanie = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.65), new THREE.MeshStandardMaterial({ color: 0x6e504c, roughness: 0.9 }));
        beanie.position.set(0, 1.48, -0.05);
        charGroup.add(beanie);
      }
      else if (charId === 'T') {
        // Alan Turing shirt and retro tie on check chest
        const shirtMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        shirtMesh.position.set(0, 0.65, 0.28);
        charGroup.add(shirtMesh);
        
        const tieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.02), new THREE.MeshStandardMaterial({ color: 0x111111 }));
        tieMesh.position.set(0, 0.58, 0.31);
        charGroup.add(tieMesh);

        // Combed back neat brown voxel hair block
        const hairMesh = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.18, 0.66), new THREE.MeshStandardMaterial({ color: 0x3d2712, roughness: 0.9 }));
        hairMesh.position.set(0, 1.48, 0);
        charGroup.add(hairMesh);

        // Neon glowing floating question mark above Turing head
        const qMarkGroup = new THREE.Group();
        qMarkGroup.position.set(0, 2.05, 0);
        qMarkGroup.name = "questionMark";
        
        const neonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 }); // Glowing purple-indigo neon
        
        // Assemble blocky '?' character
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.07), neonMat);
        topBar.position.set(0, 0.22, 0);
        qMarkGroup.add(topBar);
        
        const hook = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), neonMat);
        hook.position.set(0.085, 0.14, 0);
        qMarkGroup.add(hook);
        
        const stem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), neonMat);
        stem.position.set(0, 0.05, 0);
        qMarkGroup.add(stem);
        
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), neonMat);
        dot.position.set(0, -0.09, 0);
        qMarkGroup.add(dot);
        
        charGroup.add(qMarkGroup);
      }

      // Group position in sand coordinate systems
      charGroup.castShadow = true;
      charGroup.receiveShadow = true;
      return charGroup;
    };

    // Construct characters & position them in a gorgeous cozy circle facing the viewer
    const charA = buildCubeCharacter('A', 0xff6b4a); // Sunset Amber
    charA.position.set(-2.4, 0.45, -0.5);
    charA.rotation.y = 0.4; // Face mostly forward and slightly central
    scene.add(charA);
    characterGroupsRef.current.A = charA;

    const charB = buildCubeCharacter('B', 0x24aebf); // Sleek Billy (AI)
    charB.position.set(0, 0.45, -1.3); // Set slightly back for visual trio balance
    charB.rotation.y = 0; // Face forward
    scene.add(charB);
    characterGroupsRef.current.B = charB;

    const charC = buildCubeCharacter('C', 0xd4993f); // Acoustic Clay
    charC.position.set(2.4, 0.45, -0.5);
    charC.rotation.y = -0.4; // Face inwards
    scene.add(charC);
    characterGroupsRef.current.C = charC;

    // Construct Dr. Alan Turing character stand-aside host
    const charT = buildCubeCharacter('T', 0x5a4535); // Vintage brown tweed jacket
    charT.position.set(-3.6, 0.45, 1.4);
    charT.rotation.y = 0.9; // Face slightly inwards toward bonfire and participants
    scene.add(charT);
    characterGroupsRef.current.T = charT;

    // Glowing selection ring geometries to indicator who you are currently corresponding with
    const selectionRingGeo = new THREE.RingGeometry(0.72, 0.78, 16);
    const selectionRingMat = new THREE.MeshBasicMaterial({ 
      color: 0xffeeaa, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRing.rotation.x = Math.PI / 2;
    selectionRing.position.y = 0.012; // just above sand
    scene.add(selectionRing);

    // Rainbow vertical laser cylinder for guess success pride climax celebrations
    const laserGeo = new THREE.CylinderGeometry(0.35, 0.35, 45, 16, 1, true);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const laserMesh = new THREE.Mesh(laserGeo, laserMat);
    laserMesh.position.set(0, 22.5, 0); // elevated cylinder
    laserMesh.visible = false;
    scene.add(laserMesh);

    // 7. Render Loop Animations
    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Golden sunset sinking sun logic based on game question cycles
      const qFactor = questionsLeftRef.current / 10.0; // 1.0 down to 0.0
      // 2.0 starts high at sunset twilight, -1.8 drops fully below the horizon line representing midnight
      const targetSunY = -1.8 + (qFactor * 3.8);
      sunGroup.position.y = THREE.MathUtils.lerp(sunGroup.position.y, targetSunY, 0.06);

      // Interpolate atmospheric sky coloring from sunset violet to dark cybernetic midnight
      const duskColor = new THREE.Color(0x311b41);
      const midnightColor = new THREE.Color(0x050510);
      const currentSkyColor = new THREE.Color().lerpColors(midnightColor, duskColor, qFactor);
      scene.background = currentSkyColor;
      if (scene.fog && scene.fog instanceof THREE.FogExp2) {
        scene.fog.color = currentSkyColor;
        scene.fog.density = 0.03 + (1.0 - qFactor) * 0.04;
      }
      ambientLight.intensity = 0.08 + (qFactor * 0.3);
      sunLight.intensity = 0.12 + (qFactor * 1.0);

      // Spinning, sparkling neon Turing question mark animation
      const charTGroup = characterGroupsRef.current.T;
      if (charTGroup) {
        const qMark = charTGroup.getObjectByName("questionMark");
        if (qMark) {
          qMark.position.y = 2.05 + Math.sin(time * 3.5) * 0.12;
          qMark.rotation.y = time * 2.5;
        }
      }

      // Rainbow Pride Laser Stream and Turing joyous clapping celebration animations
      if (gameStateRef.current === 'REPORT_CARD') {
        const isPerfect = scoreResultRef.current === 3;
        if (isPerfect) {
          // Find which participant was labeled AI to target laser stream correctly
          const accused = (Object.keys(judgmentsRef.current) as ('A' | 'B' | 'C')[]).find(id => judgmentsRef.current[id] === 'AI') || 'B';
          const accusedGroup = characterGroupsRef.current[accused];
          if (accusedGroup) {
            laserMesh.position.x = accusedGroup.position.x;
            laserMesh.position.z = accusedGroup.position.z;
            laserMesh.position.y = accusedGroup.position.y + 22.5;
            laserMesh.visible = true;
          }
          // Cycle hue for rainbow pride beam
          const hue = (time * 0.6) % 1.0;
          laserMat.color.setHSL(hue, 1.0, 0.5);
          laserMesh.rotation.y = time * 4.2;
          laserMesh.scale.x = 1.0 + Math.sin(time * 16.0) * 0.18;
          laserMesh.scale.z = 1.0 + Math.sin(time * 16.0) * 0.18;

          // Anim Alan Turing ecstatic jumping & arm clapping routines
          if (charTGroup) {
            const armL = charTGroup.children[2];
            const armR = charTGroup.children[3];
            if (armL && armR) {
              armL.rotation.x = -0.6;
              armR.rotation.x = -0.6;
              armL.rotation.y = Math.sin(time * 28.0) * 0.42;
              armR.rotation.y = -Math.sin(time * 28.0) * 0.42;
            }
            charTGroup.position.y = 0.45 + Math.abs(Math.sin(time * 7.5)) * 0.4;
          }
        } else {
          laserMesh.visible = false;
        }
      } else {
        laserMesh.visible = false;
      }

      // Dynamic Active visual indicator ring positioning and coloring
      const activeChar = selectedCharacterRef.current;
      const targetGroup = characterGroupsRef.current[activeChar];
      if (targetGroup) {
        // Target tracking of selected character
        selectionRing.position.x = THREE.MathUtils.lerp(selectionRing.position.x, targetGroup.position.x, 0.15);
        selectionRing.position.z = THREE.MathUtils.lerp(selectionRing.position.z, targetGroup.position.z, 0.15);
        selectionRing.scale.set(
          1.0 + Math.sin(time * 3) * 0.08,
          1.0 + Math.sin(time * 3) * 0.08,
          1
        );
        // Animate color based on active target identity
        if (activeChar === 'A') selectionRingMat.color.setHex(0x4a9eff);
        else if (activeChar === 'B') selectionRingMat.color.setHex(0x00ff41);
        else if (activeChar === 'C') selectionRingMat.color.setHex(0xffca28);
        else selectionRingMat.color.setHex(0xa855f7); // Glowing purple-indigo for Alan Turing
        selectionRing.visible = true;
      } else {
        selectionRing.visible = false;
      }

      // Campfire flicker lighting effects
      fireLight.intensity = 1.35 + Math.sin(time * 12.5) * 0.28;
      
      // Animate tiny campfire flame cubes (bouncing/floating)
      flameCubes.forEach((flame, index) => {
        flame.scale.y = 0.7 + Math.sin(time * 8 + index) * 0.4;
        flame.position.y = 0.15 + Math.sin(time * 10 + index * 1.5) * 0.06;
      });

      // Ambient clouds movement
      clouds.forEach(cloud => {
        cloud.mesh.position.x += cloud.speed;
        if (cloud.mesh.position.x > 22) {
          cloud.mesh.position.x = cloud.startX;
        }
      });

      // Animate Character idle bobbing floating & speech reactive state animations
      Object.keys(characterGroupsRef.current).forEach((key) => {
        const id = key as CharacterId;
        const group = characterGroupsRef.current[id];
        if (!group) return;

        // Is speaking check
        const isSpeaking = Date.now() < talkingTimerRef.current[id];
        
        // Base coordinate values
        let baseHeight = 0.45;
        let scaleX = 1;
        let scaleY = 1;
        let scaleZ = 1;

        if (isSpeaking) {
          // Energetic Squash and Stretch bounce talking animation
          baseHeight += 0.04 + Math.abs(Math.sin(time * 16.0)) * 0.3;
          scaleY = 1.0 + Math.sin(time * 18.0) * 0.12;
          scaleX = 1.0 - Math.sin(time * 18.0) * 0.06;
          // Look directly at user camera when replying
          group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, 0, 0.12);
        } else {
          // Regular gentle solstice beach idle float bobbing
          const speedScalar = id === 'A' ? 1.9 : id === 'B' ? 1.4 : 1.1;
          const amplitudeScalar = id === 'A' ? 0.08 : id === 'B' ? 0.06 : 0.07;
          baseHeight += Math.sin(time * speedScalar + (id === 'A' ? 0 : id === 'B' ? 1.5 : 3.0)) * amplitudeScalar;
          
          // Return rotation to standard comfortable stance
          const defaultRot = id === 'A' ? 0.45 : id === 'B' ? 0 : -0.45;
          group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, defaultRot, 0.08);

          // Breathe breathing scale pulse
          scaleY = 1.0 + Math.sin(time * 1.5) * 0.02;
        }

        // Apply animated transform parameters
        group.position.y = baseHeight;
        group.scale.set(scaleX, scaleY, scaleZ);

        // Subtly sway arms when idling
        const lArm = group.children[2];
        const rArm = group.children[3];
        if (lArm && rArm) {
          const swayAmt = isSpeaking ? Math.sin(time * 14) * 0.3 : Math.sin(time * 2) * 0.08;
          lArm.rotation.x = swayAmt;
          rArm.rotation.x = -swayAmt;
        }

        // Rotate CubeC's guitar body back and forth slightly representing strumming
        if (id === 'C') {
          const guitarMesh = group.children[6]; // the guitar group is structural item 7
          if (guitarMesh) {
            guitarMesh.position.y = 0.38 + Math.sin(time * 2.5) * 0.025;
            guitarMesh.rotation.z = -0.55 + Math.sin(time * 3.5) * 0.05;
          }
        }
      });

      // Sync with external camera control ref (drag or overlay buttons)
      targetTheta = cameraOrbitRef.current;
      
      // Smooth orbit lerping towards the user's dragged pointer angle
      currentTheta = THREE.MathUtils.lerp(currentTheta, targetTheta, 0.08);

      // Orbital placement on the XZ beach sand plane around campfire focus (0, 1.2, 0)
      camera.position.x = Math.sin(currentTheta) * 7.5;
      camera.position.z = Math.cos(currentTheta) * 7.5;
      camera.lookAt(0, 1.2, 0);

      renderer.render(scene, camera);
    };

    animate();

    // 8. Handle Resize observer
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(mountRef.current);

    // 9. Cleanups
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      if (container) {
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerup', onPointerUp);
        container.removeEventListener('pointercancel', onPointerUp);
      }
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
      renderer.dispose();
    };
  }, [gameState]);

  // Handling sending message action
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    setInputText('');

    const targetChar = selectedCharacter;

    // Build immediate message timestamps
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    // Enforcement of questions count limits for the three main suspects (excluding Alan Turing the host T)
    if (questionsLeft <= 0 && targetChar !== 'T') {
      const limitMsg: Message = {
        sender: 'SYSTEM',
        text: '⚠️ TRANSMISSION FAILURE: SOLSTICE DIALOGUE TIMEOUT REACHED (00:00 MIDNIGHT). ALL ENCRYPTED CHANNELS ARE LOCKED. PLEASE ENTER THE FINAL DECISIONS AND INITIALIZE VIRTUAL PROTOCOLS.',
        timestamp: timeStr
      };
      setChatLogs(prev => ({
        ...prev,
        [targetChar]: [...prev[targetChar], limitMsg]
      }));
      // Play error system alert beep
      playBeep(220, 0.3);
      return;
    }
    
    // Play keystroke send click feedback beep
    playBeep(440, 0.12);

    // Append Player chat message
    const playerMsg: Message = {
      sender: 'PLAYER',
      text: userText,
      timestamp: timeStr
    };

    setChatLogs(prev => ({
      ...prev,
      [targetChar]: [...prev[targetChar], playerMsg]
    }));

    // Dynamic question subtraction and AI certainties increase calculations
    if (targetChar !== 'T') {
      const charTag = targetChar as 'A' | 'B' | 'C';
      setQuestionsLeft(q => Math.max(0, q - 1));
      
      setConfidence(prev => {
        let baseInc = Math.floor(6 + Math.random() * 5); // baseline confidence growth per question
        const lower = userText.toLowerCase();
        
        if (charTag === 'B') {
          // If player asks Billy cybernetic keywords, spike AI Certainty loading meter!
          const aiKeywords = ['ai', 'bot', 'robot', 'code', 'computer', 'circuit', 'algorithm', 'processing', 'silicon', 'dioxide', 'kelvin', 'thermonuclear', 'system', 'server', 'logic', 'sentient'];
          if (aiKeywords.some(w => lower.includes(w))) {
             baseInc = Math.floor(18 + Math.random() * 8); // HUGE spike representing digital trace detection!
          }
        } else if (charTag === 'A') {
          const humanKeywords = ['marshmallow', 'fire', 'sucrose', 'slang', 'dude', 'sweet', 'chill', 'fatigue', 'sunset'];
          if (humanKeywords.some(w => lower.includes(w))) {
            baseInc = Math.floor(12 + Math.random() * 6);
          }
        } else if (charTag === 'C') {
          const artistKeywords = ['guitar', 'music', 'chords', 'strum', 'vibration', 'pitch', 'acoustic', 'tide', 'breeze'];
          if (artistKeywords.some(w => lower.includes(w))) {
            baseInc = Math.floor(12 + Math.random() * 6);
          }
        }
        
        return {
          ...prev,
          [charTag]: Math.min(100, prev[charTag] + baseInc)
        };
      });
    }

    // Trigger typing computing phase
    setIsTyping(prev => ({ ...prev, [targetChar]: true }));

    // Calculate response delays representing server rendering / biological pacing
    const delay = 1000 + Math.random() * 800;

    setTimeout(async () => {
      let characterText = "";
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            characterId: targetChar,
            userMessage: userText,
            messageHistory: chatLogs[targetChar],
            aiCharacterId: aiCharacterId
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.text) {
            characterText = data.text;
          }
        }
      } catch (err) {
        console.error("Failed to fetch live reply from Gemini API backend: ", err);
      }

      // Fallback if live call is not successful or returns empty response
      if (!characterText) {
        const characterRepliesHistoryCount = chatLogs[targetChar].filter(m => m.sender === targetChar).length;
        characterText = getCharacterReply(targetChar, userText, characterRepliesHistoryCount, aiCharacterId);
      }
      
      // Trigger character speaking animations for 1.8 seconds in 3D canvas
      talkingTimerRef.current[targetChar] = Date.now() + 1800;

      // Play soft signature instrument sounds for candidates, and beep for Turing
      if (targetChar === 'A' || targetChar === 'B' || targetChar === 'C') {
        playInstrumentSound(targetChar);
      } else {
        const beepFreq = 880;
        playBeep(beepFreq, 0.18);
      }

      const replyMsg: Message = {
        sender: targetChar,
        text: characterText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setChatLogs(prev => ({
        ...prev,
        [targetChar]: [...prev[targetChar], replyMsg]
      }));

      setIsTyping(prev => ({ ...prev, [targetChar]: false }));
    }, delay);
  };

  // Judgment cast function
  const handleSetJudgment = (char: CharacterId, decision: Judgment) => {
    playBeep(880, 0.1);
    setJudgments(prev => ({
      ...prev,
      [char]: decision
    }));
  };

  // Check if every cube has been judged
  const allJudged = judgments.A !== null && judgments.B !== null && judgments.C !== null;

  // Restart simulation helper
  const handleRestartGame = () => {
    playBeep(330, 0.15);
    const choices: CharacterId[] = ['A', 'B', 'C'];
    const newAi = choices[Math.floor(Math.random() * 3)];
    setAiCharacterId(newAi);
    
    setJudgments({ A: null, B: null, C: null });
    setQuestionsLeft(10);
    setConfidence({
      A: 15,
      B: 20,
      C: 12
    });
    setSelectedCharacter('T');
    setGameState('PLAYING');
    setInputText('');
    setShowTimeOutReveal(false);
  };

  // Return to home dashboard helper
  const handleBackToDashboard = () => {
    playBeep(330, 0.15);
    const choices: CharacterId[] = ['A', 'B', 'C'];
    const newAi = choices[Math.floor(Math.random() * 3)];
    setAiCharacterId(newAi);

    setJudgments({ A: null, B: null, C: null });
    setQuestionsLeft(10);
    setConfidence({
      A: 15,
      B: 20,
      C: 12
    });
    setSelectedCharacter('T');
    setGameState('INTRO');
    setInputText('');
    setShowTimeOutReveal(false);
  };



  return (
    <div className="w-full min-h-screen lg:h-screen flex flex-col overflow-y-auto lg:overflow-hidden bg-[#050505] font-mono text-[#00ff41] antialiased select-none border-4 border-[#1a1a1a]" id="solstice-game-root">
      
      {/* HEADER BAR */}
      <header className="h-12 border-b border-[#333] bg-[#050505]/95 backdrop-blur-sm flex justify-between items-center px-4 shrink-0 sticky top-0 z-20 shadow-md" id="header-control-bar">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-none bg-[#00ff41] shadow-glow animate-pulse" />
          <h1 className="font-mono font-bold tracking-wider text-sm md:text-base text-[#00ff41] uppercase flex items-center gap-1.5">
            Solstice Turing Simulation <span className="text-[10px] px-2 py-0.5 rounded-none bg-[#111] border border-[#333] font-mono font-medium text-[#00ff41] uppercase opacity-90">v1.1</span>
          </h1>
        </div>

        {/* Desktop solstice info & Audio controls */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-1.5 font-mono text-xs text-[#00ff41] bg-emerald-950/20 px-2 py-1 rounded-none border border-[#00ff41]/20">
            <Clock className="w-3.5 h-3.5 text-[#00ff41]" />
            <span>June 20, Sunset Twilight - 23:29:33 UTC</span>
          </div>

          <button 
            id="toggle-sound-btn"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="md:flex p-1.5 rounded-none border border-[#333] bg-[#0d0d0d] text-[#00ff41] hover:text-white hover:bg-[#1a1a1a] transition-all cursor-pointer"
            title={soundEnabled ? "Mute audio bip comments" : "Enable sound feedback blips"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* INTRO SCREEN LEVEL PANEL */}
      {gameState === 'INTRO' && (
        <main className="flex-1 w-full flex flex-col items-center p-6 relative bg-[#050505] overflow-y-auto" style={{ background: 'radial-gradient(circle at center, #0e2014 0%, #050505 100%)' }} id="intro-screen">
          <div className="terminal-scanline" />
          
          {/* Retro Solstice Voxel graphic logo wrapper */}
          <div className="max-w-xl text-center space-y-6 md:space-y-8 animate-fade-in z-10 my-auto py-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-950/30 border border-[#00ff41]/30 rounded-none font-mono text-xs tracking-widest text-[#00ff41] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#00ff41] animate-spin-slow" />
                Dating Simulator & Turing Test
              </div>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-mono uppercase">
                Solstice Turing
              </h2>
              <p className="text-sm md:text-base font-mono tracking-widest text-[#00ff41] text-center uppercase">
                // Cybernetic Horizon Protocol
              </p>
            </div>

            {/* Blocky aesthetic content panel */}
            <div className="bg-[#0d0d0d] p-5 md:p-6 rounded-none border border-[#333] shadow-2xl backdrop-blur-md text-left space-y-4 font-normal text-[#ccc]">
              <p className="text-sm md:text-base leading-relaxed">
                Welcome to the warm sands of the June Solstice twilight party. Three low-poly voxel characters—<span className="text-[#4a9eff] font-semibold font-mono">Cube-A</span>, <span className="text-[#00ff41] font-semibold font-mono">Cube-B</span>, and <span className="text-[#ffca28] font-semibold font-mono">Cube-C</span>—are lounging by a cozy bonfire.
              </p>
              <div className="p-3 bg-[#080808] rounded-none border border-[#1a1a1a] space-y-2">
                <h3 className="text-xs font-mono font-medium tracking-wider text-[#00ff41] flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-[#00ff41]" /> MISSION CRITERIA:
                </h3>
                <ul className="list-none space-y-1.5 font-mono text-xs text-[#888] pl-1">
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#00ff41] font-bold">•</span> Two out of three characters are real, living humans.
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#00ff41] font-bold">•</span> One is a secret advanced AI bot masquerading as human to pass the test.
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#00ff41] font-bold">•</span> Chat with all of them, analyze their logic, check their quirks, and accuse the correct cyber-intruder!
                  </li>
                </ul>
              </div>
              
              <div className="flex gap-2.5 pt-1 overflow-x-auto pb-1 shrink-0">
                <div className="flex-1 min-w-[120px] p-3 rounded-none border border-[#333] bg-[#080808] text-center">
                  <span className="block font-mono text-xs font-bold text-[#4a9eff] uppercase">Cube-A</span>
                  <span className="block text-[11px] text-[#555] font-mono">Casual Slang</span>
                </div>
                <div className="flex-1 min-w-[120px] p-3 rounded-none border border-[#00ff41]/40 bg-[#080808] text-center">
                  <span className="block font-mono text-xs font-bold text-[#00ff41] uppercase">Cube-B</span>
                  <span className="block text-[11px] text-[#00ff41]/60 font-mono">Secretly Formal?</span>
                </div>
                <div className="flex-1 min-w-[120px] p-3 rounded-none border border-[#333] bg-[#080808] text-center">
                  <span className="block font-mono text-xs font-bold text-[#ffca28] uppercase">Cube-C</span>
                  <span className="block text-[11px] text-[#555] font-mono">Indie Guitarist</span>
                </div>
              </div>
            </div>

            <button 
              id="start-simulation-btn"
              onClick={() => {
                playBeep(600, 0.2);
                setGameState('PLAYING');
              }}
              className="w-full md:w-auto px-8 py-3.5 bg-[#00ff41] text-black rounded-none font-bold tracking-wider hover:bg-[#00cc33] transition-all cursor-pointer shadow-lg uppercase text-xs animate-pulse"
            >
              Initialize Connection
            </button>
          </div>
        </main>
      )}

      {/* GAMEPLAY ACTIVE PLAYING & REPORT CARD VIEW PANEL */}
      {(gameState === 'PLAYING' || gameState === 'REPORT_CARD') && (
        <main className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden w-full relative" id="gameplay-viewport">
          <div className="terminal-scanline" />
          
          {/* THREE.JS DYNAMIC TOP (or LEFT) HALF VIEWPORT CANVAS */}
          <section className="h-[320px] sm:h-[450px] lg:h-full lg:flex-1 relative overflow-hidden bg-[#050505] border-b lg:border-b-0 lg:border-r border-[#333]" id="canvas-container">
            {/* The canvas target container */}
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" id="threejs-target" />

            {/* Quick Interactive Panoramic View Buttons (Left/Right) so users can pan view easily with click */}
            <div className="absolute inset-y-0 left-2.5 flex items-center z-10" id="camera-pan-left-wrapper">
              <button
                type="button"
                onClick={() => {
                  playBeep(330, 0.08);
                  cameraOrbitRef.current = Math.max(-1.3, cameraOrbitRef.current - 0.45);
                }}
                className="p-2 sm:p-2.5 bg-black/75 hover:bg-[#00220a] hover:text-[#00ff41] border border-[#333] hover:border-[#00ff41] text-white/95 transition-all cursor-pointer rounded-none flex items-center justify-center shadow-md active:scale-95"
                title="Pan view left (Orbit counter-clockwise)"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>

            <div className="absolute inset-y-0 right-2.5 flex items-center z-10" id="camera-pan-right-wrapper">
              <button
                type="button"
                onClick={() => {
                  playBeep(330, 0.08);
                  cameraOrbitRef.current = Math.min(1.3, cameraOrbitRef.current + 0.45);
                }}
                className="p-2 sm:p-2.5 bg-black/75 hover:bg-[#00220a] hover:text-[#00ff41] border border-[#333] hover:border-[#00ff41] text-white/95 transition-all cursor-pointer rounded-none flex items-center justify-center shadow-md active:scale-95"
                title="Pan view right (Orbit clockwise)"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Float Ambient Solstice overlays inside 3D space */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-[#333] py-1.5 px-3 rounded-none flex items-center gap-2 pointer-events-none">
              <span className="w-2 h-2 rounded-none bg-[#00ff41] animate-pulse" />
              <div className="font-mono text-xs text-[#00ff41] tracking-wider uppercase">
                ACTIVE RADAR VIEWPORT
              </div>
            </div>

            {/* Interactive Bonfire Sparkles Overlay */}
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md border border-[#333] py-1.5 px-2.5 rounded-none flex items-center gap-2 pointer-events-none font-mono text-[11px] text-[#00ff41]/90">
              <Flame className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
              <span>Bonfire flame active (1400K)</span>
            </div>

            {/* Interactive Drag Pointer Camera Hint */}
            <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md border border-[#333] py-1.5 px-2.5 rounded-none flex items-center gap-1.5 pointer-events-none font-mono text-[10px] text-[#00ff41]/85">
              <Move className="w-3.5 h-3.5 text-[#00ff41] animate-pulse" />
              <span>DRAG WINDOW TO ROTATE PARTY VIEW</span>
            </div>

            {/* Quick Helper hint overlays */}
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md border border-[#333] p-2.5 rounded-none max-w-[210px] pointer-events-none text-[10px] space-y-1">
              {gameState === 'PLAYING' ? (
                <>
                  <p className="font-bold text-[#00ff41] font-mono uppercase tracking-wider text-center">Selected Participant</p>
                  <div className="flex items-center gap-2 justify-center py-0.5 border-b border-[#222] pb-1">
                    <span className={`w-2.5 h-2.5 rounded-none ${
                      selectedCharacter === 'A' ? 'bg-[#4a9eff]' :
                      selectedCharacter === 'B' ? 'bg-[#00ff41]' :
                      selectedCharacter === 'C' ? 'bg-[#ffca28]' : 'bg-[#a855f7]'
                    }`} />
                    <span className="font-mono text-[#ccc]">{gameHeroes[selectedCharacter].codename}</span>
                  </div>
                  <p className="text-[#666] text-center italic leading-tight">Observe speech anomalies to classify target nature</p>
                </>
              ) : (
                <>
                  <p className="font-bold text-[#a855f7] font-mono uppercase tracking-wider text-center">Diagnostics Finished</p>
                  <div className="text-[#888] text-[9.5px] text-center py-1 font-mono">
                    {scoreResult === 3 ? "SYSTEM DEGRADATION RETREATED. PERFECT VERDICT!" : "SIGNAL SPIKE DETECTED. CHASSIS OVERHEATED."}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* SPLIT TERM BOARD - RIGHT HALF SCREEN */}
          <section className="h-auto lg:h-full w-full lg:w-[495px] xl:w-[550px] flex flex-col shrink-0 bg-[#0d0d0d] border-t lg:border-t-0 lg:border-l border-[#333] relative overflow-y-auto lg:overflow-y-auto" id="terminal-interface">
            
            {gameState === 'PLAYING' ? (
              // RENDER PLAYING SCREEN (CHAT & METERS)
              <div className="flex flex-col flex-1">
                {showTimeOutReveal ? (
                  /* REVEAL PANEL WHEN ALL 10 CLOCKS EXHAUSTED */
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col bg-[#050505] min-h-0 font-mono text-[#ccc]" id="timeout-reveal-panel">
                    <div className="text-center space-y-3 py-2 border-b border-[#333]">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-red-950/40 border border-red-500/30 text-red-400 font-mono text-[10px] tracking-wider uppercase animate-pulse">
                        ⚠️ MIDNIGHT LIMIT EXHAUSTED (00:00)
                      </div>
                      <h2 className="text-xl font-bold tracking-tight text-[#00ff41] uppercase">
                        Simulation Decryption Key Released
                      </h2>
                    </div>

                    <div className="bg-[#0b1c10]/40 p-5 border border-[#00ff41]/30 rounded-none relative overflow-hidden space-y-4">
                      <div className="absolute top-0 right-0 p-1.5 font-bold text-[#00ff41] bg-[#00ff41]/10 text-[9px] tracking-widest uppercase">
                        ALIVE DECRYPTED
                      </div>
                      <h3 className="text-sm font-bold tracking-wide text-[#00ff41]">
                        🔍 SYSTEM ANOMALY EVALUATION
                      </h3>
                      <p className="text-xs leading-relaxed text-[#aaa]">
                        The Solstice Simulation midnight threshold has been passed. All cybernetic buffers have been decompressed. The secret synthetic intruder has been fully exposed:
                      </p>

                      <div className="p-3 bg-black/50 border border-[#333] space-y-3">
                        <div className="flex items-center justify-between text-xs pb-1 border-b border-zinc-900">
                          <span className="text-[#4a9eff] font-bold uppercase">Cube-A: Sunset Amber</span>
                          <span className="text-emerald-400 font-bold uppercase">🟢 HUMAN (ORGANIC)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs pb-1 border-b border-zinc-900 bg-red-950/20 px-1.5 py-0.5 font-semibold">
                          <span className="text-[#00ff41] font-bold uppercase">Cube-B: Sleek Billy</span>
                          <span className="text-red-400 font-bold uppercase animate-pulse">🤖 SECRET ARTIFICIAL INTELLIGENCE</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#ffca28] font-bold uppercase">Cube-C: Acoustic Clay</span>
                          <span className="text-emerald-400 font-bold uppercase">🟢 HUMAN (ORGANIC)</span>
                        </div>
                      </div>
                    </div>

                    {/* PLAYER ACCURACY CARD */}
                    <div className="bg-[#0d0d0d] p-4.5 border border-[#333] text-left space-y-3.5">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#00ff41]" /> YOUR FINAL ACCUSATION PROTOCOLS:
                      </h3>

                      <table className="w-full text-left text-xs font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-[#222] text-[#888]">
                            <th className="pb-1.5 font-bold uppercase">Candidate</th>
                            <th className="pb-1.5 font-bold uppercase text-center">Your Judgment</th>
                            <th className="pb-1.5 font-bold uppercase text-right">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#151515]">
                          {/* Cube A */}
                          <tr>
                            <td className="py-2 text-[#4a9eff] font-bold uppercase">Cube-A</td>
                            <td className="py-2 text-center">
                              {judgments.A ? (
                                <span className={judgments.A === 'HUMAN' ? "text-emerald-400" : "text-red-400"}>
                                  {judgments.A}
                                </span>
                              ) : (
                                <span className="text-[#555] italic">NO VERDICT</span>
                              )}
                            </td>
                            <td className="py-2 text-right">
                              {judgments.A === 'HUMAN' ? (
                                <span className="text-[#00ff41] font-bold">✓ CORRECT</span>
                              ) : (
                                <span className="text-red-500 font-bold">✗ FAULT</span>
                              )}
                            </td>
                          </tr>
                          {/* Cube B */}
                          <tr>
                            <td className="py-2 text-[#00ff41] font-bold uppercase">Cube-B (AI)</td>
                            <td className="py-2 text-center">
                              {judgments.B ? (
                                <span className={judgments.B === 'AI' ? "text-red-400 font-bold animate-pulse" : "text-emerald-400"}>
                                  {judgments.B}
                                </span>
                              ) : (
                                <span className="text-[#555] italic">NO VERDICT</span>
                              )}
                            </td>
                            <td className="py-2 text-right">
                              {judgments.B === 'AI' ? (
                                <span className="text-[#00ff41] font-bold">✓ CORRECT</span>
                              ) : (
                                <span className="text-red-500 font-bold">✗ FAULT</span>
                              )}
                            </td>
                          </tr>
                          {/* Cube C */}
                          <tr>
                            <td className="py-2 text-[#ffca28] font-bold uppercase">Cube-C</td>
                            <td className="py-2 text-center">
                              {judgments.C ? (
                                <span className={judgments.C === 'HUMAN' ? "text-emerald-400" : "text-red-400"}>
                                  {judgments.C}
                                </span>
                              ) : (
                                <span className="text-[#555] italic">NO VERDICT</span>
                              )}
                            </td>
                            <td className="py-2 text-right">
                              {judgments.C === 'HUMAN' ? (
                                <span className="text-[#00ff41] font-bold">✓ CORRECT</span>
                              ) : (
                                <span className="text-red-500 font-bold">✗ FAULT</span>
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="pt-3 border-t border-[#222] flex items-center justify-between text-xs font-mono">
                        <span className="text-[#888] uppercase">ACCURACY DIAGNOSIS:</span>
                        <strong className="text-sm text-yellow-400 font-mono">
                          {(() => {
                            let correct = 0;
                            if (judgments.A === 'HUMAN') correct++;
                            if (judgments.B === 'AI') correct++;
                            if (judgments.C === 'HUMAN') correct++;
                            return `${correct} / 3 Correct`;
                          })()}
                        </strong>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row gap-3 mt-auto shrink-0">
                      <button
                        onClick={handleRestartGame}
                        className="flex-1 py-3 border border-[#00ff41]/30 hover:border-[#00ff41] hover:bg-[#00ff41]/5 text-[#00ff41] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                      >
                        [↻] REBOOT SIMULATION
                      </button>
                      <button
                        onClick={handleBackToDashboard}
                        className="flex-1 py-3 bg-[#00ff41] hover:bg-[#00cc33] text-black text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/20"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-black" />
                        [⌨] RETURN TO DASHBOARD
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                
                {/* Sinking twilight status */}
                <div className="bg-[#050505] border-b border-[#333] p-2.5 px-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 shrink-0 font-mono text-[11px] text-[#00ff41]/90" id="solstice-hours-left">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00ff41]" />
                    <span>SUN ANGLE: <strong className="text-white">{(questionsLeft * 12)}° Sunk</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#555]">MIDNIGHT PROTOCOL:</span>
                    <span className="font-bold border border-red-500/30 bg-red-950/25 text-red-400 px-2 py-0.5 text-xs rounded-none shadow-glow animate-pulse">
                      {questionsLeft} CLOCKS LEFT
                    </span>
                  </div>
                </div>

                {/* Character Selector Grid Tabs */}
                <div className="bg-[#050505] border-b border-[#333] p-2 shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-1.5" id="character-selectors">
                  {(Object.keys(gameHeroes) as CharacterId[]).map((id) => {
                    const char = gameHeroes[id];
                    const active = selectedCharacter === id;
                    const statusJudgment = id !== 'T' ? judgments[id as 'A' | 'B' | 'C'] : null;

                    let activeStyle = "bg-[#1a1a1a] border-[#333] text-white";
                    if (active) {
                      if (id === 'A') activeStyle = "bg-[#0b1424] border-[#4a9eff] text-[#4a9eff]";
                      else if (id === 'B') activeStyle = "bg-[#0b2414] border-[#00ff41] text-[#00ff41]";
                      else if (id === 'C') activeStyle = "bg-[#241d0b] border-[#ffca28] text-[#ffca28]";
                      else activeStyle = "bg-[#1d0b24] border-[#a855f7] text-[#a855f7]";
                    }

                    return (
                      <button
                        key={id}
                        id={`select-cube-${id}`}
                        onClick={() => {
                          playBeep(280 + (id === 'A' ? 50 : id === 'B' ? 150 : id === 'C' ? -50 : 250), 0.12);
                          setSelectedCharacter(id);
                        }}
                        className={`w-full relative py-2 px-1.5 rounded-none border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          active
                            ? activeStyle
                            : 'bg-[#0a0a0a] border-[#1a1a1a] text-[#555] hover:border-[#222] hover:text-[#bbb]'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <span className={`w-2.5 h-2.5 rounded-none ${id === 'A' ? 'bg-[#4a9eff]' : id === 'B' ? 'bg-[#00ff41]' : id === 'C' ? 'bg-[#ffca28]' : 'bg-[#a855f7]'}`} />
                          <span className="font-mono text-[10.5px] font-bold tracking-tight uppercase">{id === 'T' ? 'Turing' : char.codename}</span>
                        </div>
                        
                        {/* Status/Progress indicator block right next to it */}
                        <div className="text-[9px] font-mono leading-none mt-0.5">
                          {id === 'T' ? (
                            <span className="text-[#a855f7] font-semibold tracking-wide flex items-center justify-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" /> HOST
                            </span>
                          ) : (
                            <>
                              {statusJudgment === 'HUMAN' && (
                                <span className="text-[#4a9eff] font-bold tracking-wide flex items-center justify-center gap-0.5">
                                  <CheckCircle2 className="w-2.5 h-2.5" /> Human
                                </span>
                              )}
                              {statusJudgment === 'AI' && (
                                <span className="text-red-500 font-bold tracking-wide flex items-center justify-center gap-0.5 animate-pulse">
                                  <Bot className="w-2.5 h-2.5 text-red-500" /> AI Bot
                                </span>
                              )}
                              {statusJudgment === null && (
                                <span className="text-[#3a3a3a] tracking-normal">UNKNOWN</span>
                              )}
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Info bar about selected candidate with decryption confidence rating progress bar */}
                <div className="bg-[#080808] border-b border-[#333] p-3 shrink-0 flex items-start gap-2.5" id="character-mini-bio">
                  <span className={`w-1 bg-[#1a1a1a] ${
                    selectedCharacter === 'A' ? 'bg-[#4a9eff]' :
                    selectedCharacter === 'B' ? 'bg-[#00ff41]' :
                    selectedCharacter === 'C' ? 'bg-[#ffca28]' : 'bg-[#a855f7]'
                  } self-stretch shrink-0`} />
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-mono font-bold text-[#ccc] text-sm leading-none">{gameHeroes[selectedCharacter].name}</h3>
                        <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded-none border border-[#222] text-[#444] leading-none bg-[#050505]">{gameHeroes[selectedCharacter].role}</span>
                      </div>
                      
                      {/* Decryption Confidence progress text inline */}
                      {selectedCharacter !== 'T' && (
                        <div className="text-[10px] font-mono text-emerald-500 font-semibold tracking-wider">
                          {(() => {
                            const val = confidence[selectedCharacter as 'A' | 'B' | 'C'];
                            const filled = Math.round(val / 10);
                            return `[${'█'.repeat(filled)}${'░'.repeat(10 - filled)}] ${val}% AI Certainty`;
                          })()}
                        </div>
                      )}
                    </div>
                    <p className="text-[#888] text-xs leading-normal font-mono">{gameHeroes[selectedCharacter].bio}</p>
                    {selectedCharacter !== 'T' && (
                      <div className="pt-1.5 flex justify-start">
                        <button
                          type="button"
                          onClick={() => {
                            talkingTimerRef.current[selectedCharacter] = Date.now() + 1800; // Trigger visual bounce dance animation!
                            playInstrumentSound(selectedCharacter);
                          }}
                          className="px-2.5 py-1 bg-[#121212] hover:bg-[#002e12] border border-[#222] hover:border-[#00ff41] text-[#00ff41]/90 hover:text-[#00ff41] text-[10.5px] font-mono font-bold uppercase transition-all rounded-none cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-md select-none"
                          title={`Click to hear ${gameHeroes[selectedCharacter].name} perform live`}
                        >
                          <Music className="w-3.5 h-3.5 text-[#00ff41]" />
                          Perform {selectedCharacter === 'A' ? 'Bamboo Flute' : selectedCharacter === 'B' ? 'Bongo Drum' : 'Acoustic Guitar'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* CHAT LOG VIEWPORT SCROLLER */}
                <div ref={chatScrollRef} className="flex-1 min-h-[100px] md:min-h-[120px] max-h-[250px] md:max-h-[360px] lg:max-h-[460px] overflow-y-auto p-3.5 space-y-3 flex flex-col bg-[#080808]" id="chat-messages-scroller">
                  {chatLogs[selectedCharacter].map((msg, idx) => {
                    const isPlayer = msg.sender === 'PLAYER';
                    const isSystem = msg.sender === 'SYSTEM';

                    if (isSystem) {
                      return (
                        <div key={idx} className="flex justify-center my-1.5 animate-pulse" id={`message-${idx}`}>
                          <div className="max-w-[95%] bg-black/60 text-[10px] font-mono text-amber-500/95 px-3 py-1.5 rounded-none border border-[#333] text-center tracking-normal uppercase leading-relaxed">
                            {msg.text}
                          </div>
                        </div>
                      );
                    }

                    const isTuring = msg.sender === 'T';
                    
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col max-w-[85%] ${isPlayer ? 'self-end items-end' : 'self-start items-start'}`}
                        id={`message-${idx}`}
                      >
                        {/* Sender Name/Timestamp line */}
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#555] mb-0.5 px-0.5">
                          <span className={isPlayer ? 'text-[#00ff41]' : isTuring ? 'text-[#a855f7]' : 'text-white'}>
                            {isPlayer ? 'Operator User' : isTuring ? 'simulation host' : gameHeroes[selectedCharacter].codename}
                          </span>
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                        </div>

                        {/* Chat Bubble box */}
                        <div className={`p-3 rounded-none text-xs md:text-sm shadow-md leading-relaxed ${
                          isPlayer 
                            ? 'bg-[#002211] border border-[#00ff41] text-[#00ff41] italic font-mono' 
                            : isTuring ? 'bg-[#150a24] border border-[#a855f7]/30 text-[#e0ccff] font-mono'
                            : 'bg-black/60 border border-[#333] text-[#ccc] font-mono'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}

                  {/* IS TYPING ANIMATOR PENDING AI THRESHOLD */}
                  {isTyping[selectedCharacter] && (
                    <div className="flex flex-col items-start max-w-[80%] self-start animate-pulse" id="is-typing-indicator">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#444] mb-0.5">
                        <span>{gameHeroes[selectedCharacter].codename}</span>
                        <span>•</span>
                        <span className="italic">processing feedback waves...</span>
                      </div>
                      <div className="px-4 py-2 bg-black/60 border border-[#333] rounded-none flex items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 bg-[#00ff41] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#00ff41] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#00ff41] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* CHAT INPUT FORM */}
                <form onSubmit={handleSendMessage} className="h-16 bg-[#0a0a0a] border-t border-[#333] flex items-center px-4 gap-4" id="chat-input-form">
                  <span className="text-[#00ff41] font-mono font-bold animate-pulse">&gt;</span>
                  <input
                    id="message-input-field"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Type query or prompt ${gameHeroes[selectedCharacter].codename}...`}
                    maxLength={200}
                    className="flex-1 bg-transparent border-none outline-none text-[#00ff41] placeholder-[#1a4a26] font-mono text-sm"
                    disabled={isTyping[selectedCharacter]}
                  />
                  <button
                    id="send-message-btn"
                    type="submit"
                    disabled={!inputText.trim() || isTyping[selectedCharacter]}
                    className="bg-[#00ff41] text-black px-4 py-1.5 text-xs font-bold font-mono hover:bg-[#00cc33] transition-colors rounded-none outline-none disabled:bg-transparent disabled:text-[#1a4a26] disabled:border-none cursor-pointer border border-[#00ff41]"
                  >
                    TRANSMIT
                  </button>
                </form>

                {/* DATING VERDICT JUDGMENT CONSOLE FOOTER */}
                <div className="p-2.5 md:p-4 bg-[#0d0d0d] border-t border-[#333] shrink-0 space-y-2.5 md:space-y-3" id="judgment-action-box">
                  {selectedCharacter !== 'T' ? (
                    <>
                      <div className="flex justify-between items-center px-1">
                        <span className="font-mono text-[11px] text-[#555] uppercase tracking-widest flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-[#555]" /> Assign Diagnostic Verifier:
                        </span>
                        <span className="font-mono text-[10.5px] text-[#888] uppercase font-bold text-[#00ff41]">
                          Target: {gameHeroes[selectedCharacter].codename}
                        </span>
                      </div>

                      {/* Main Decision Accuse vs verify icons buttons */}
                      <div className="grid grid-cols-2 gap-3" id="decision-buttons-grid">
                        <button
                          id={`accuse-bot-btn-${selectedCharacter}`}
                          type="button"
                          onClick={() => handleSetJudgment(selectedCharacter as 'A' | 'B' | 'C', 'AI')}
                          className={`py-2.5 px-3 rounded-none border font-bold text-[11px] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            judgments[selectedCharacter as 'A' | 'B' | 'C'] === 'AI'
                              ? 'bg-[#330000] border-2 border-[#ff3333] text-[#ff3333]'
                              : 'bg-[#1a1a1a] hover:bg-[#251010] border-[#333] text-red-500/70 hover:text-[#ff3333]'
                          }`}
                        >
                          <Bot className="w-4 h-4 shrink-0" />
                          [!] ACCUSE: AI BOT
                        </button>

                        <button
                          id={`verify-human-btn-${selectedCharacter}`}
                          type="button"
                          onClick={() => handleSetJudgment(selectedCharacter as 'A' | 'B' | 'C', 'HUMAN')}
                          className={`py-2.5 px-3 rounded-none border font-bold text-[11px] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            judgments[selectedCharacter as 'A' | 'B' | 'C'] === 'HUMAN'
                              ? 'bg-[#002211] border-2 border-[#00ff41] text-[#00ff41]'
                              : 'bg-[#1a1a1a] hover:bg-[#102518] border-[#333] text-[#00ff41]/70 hover:text-[#00ff41]'
                          }`}
                        >
                          <User className="w-4 h-4 shrink-0" />
                          [?] VERIFY: HUMAN
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-2.5 px-3.5 bg-[#150a24] border border-[#a855f7]/30 text-center font-mono text-[10.5px] text-[#c099ff] leading-relaxed">
                      💬 Need directions? Click on <strong>Cube-A, Cube-B, or Cube-C</strong> tabs above to interact, examine AI certainty levels, and set their human/bot statuses.
                    </div>
                  )}

                  {/* SIMULATION_PROGRESS Widget replicating Sophisticated Dark design */}
                  <div className="p-3 bg-[#111] border border-[#222] rounded-none">
                    <div className="text-[9px] text-[#555] mb-1 font-mono tracking-wider">SIMULATION PROTOCOLS ASSIGNED</div>
                    <div className="w-full h-1 bg-[#222]">
                      <div 
                        className="h-full bg-[#00ff41] transition-all duration-300" 
                        style={{ width: `${(Object.values(judgments).filter(j => j !== null).length / 3) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] mt-1 text-[#555] font-mono">
                      <span>{Object.values(judgments).filter(j => j !== null).length}/3 COMPLETED</span>
                      <span>DIAGNOSTICS CONFIDENCE: {
                        Object.values(judgments).filter(j => j !== null).length === 3 ? '100% SECURE' :
                        Object.values(judgments).filter(j => j !== null).length === 2 ? '72%' :
                        Object.values(judgments).filter(j => j !== null).length === 1 ? '38%' : '0%'
                      }</span>
                    </div>
                  </div>

                  {/* Submit Final Judgment Trigger when all 3 have verdicts */}
                  {allJudged ? (
                    <div className="space-y-2 mt-2">
                      <div className="text-[10px] text-[#00ff41] bg-[#002211]/60 border border-[#00ff41]/30 p-2 text-center uppercase tracking-wider font-bold animate-pulse">
                        🎉 ALL CANDIDATES VERIFIED & VERDICTS ASSIGNED!
                      </div>
                      <button
                        id="submit-verdicts-btn"
                        onClick={() => {
                          playBeep(880, 0.4);
                          setGameState('REPORT_CARD');
                        }}
                        className="w-full py-3 bg-[#00ff41] text-black font-extrabold text-xs uppercase hover:bg-white hover:text-black transition-all cursor-pointer shadow-xl border border-white flex flex-col justify-center items-center gap-1 active:scale-[0.99] select-none"
                      >
                        <span className="flex items-center gap-1">[✓] SUBMIT PHOTOCOL DATA & DECRYPT</span>
                        <span className="text-[8.5px] font-mono tracking-tight text-neutral-800 font-semibold normal-case">
                          (Completes game immediately without using remaining {questionsLeft} clocks)
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="py-2 px-3 bg-black/60 border border-[#222] text-center font-mono text-[9px] text-[#555]">
                      ⚠️ ASSIGN JUDGMENTS TO ALL 3 CODENAMES (A, B, C) TO UPLOAD PROTOCOL DATA
                    </div>
                  )}
                </div>
              </>
            )}
            </div>
            ) : (
              // RENDER RESULTS/REPORT CARD PANEL ON THE RIGHT IN PLAYING SPLIT LAYOUT
              <div className="flex flex-col flex-1 bg-[#0d0d0d] relative" id="results-panel-split">
                
                {/* Defeat System Overrun Overlay: AI Hacks Terminal with Green Binary Fall Waterfall */}
                {scoreResult < 3 && (
                  <div className="absolute inset-0 bg-[#020204] z-50 overflow-hidden pointer-events-none p-4 font-mono text-[9px] text-[#00ff41]/60 leading-tight select-none">
                    <div className="uppercase font-bold text-red-500 text-xs text-center border-2 border-red-500 bg-red-950/40 p-3 mb-4 animate-pulse">
                      🚨 SECURITY OVERRUN DETECTED: TERMINAL CONTROLS HIJACKED BY BOT ENTITY
                    </div>
                    <div className="grid grid-cols-6 gap-1.5 opacity-40 h-full overflow-hidden leading-none">
                      {Array.from({ length: 90 }).map((_, i) => (
                        <div key={i} className="text-[#00ff41] opacity-70 break-all text-center">
                          {Array.from({ length: 18 }).map(() => Math.round(Math.random())).join('')}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 md:p-5 space-y-4 flex-1">
                  <div className="text-center space-y-1">
                    <span className="font-mono text-[10px] text-purple-400 tracking-widest font-semibold uppercase">
                      // Solstice Imitation Game Lab Report
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold tracking-wide text-white uppercase font-mono">
                      Mainframe Analysis
                    </h2>
                    
                    {/* Diagnostic Score Circle badge */}
                    <div className="py-3 flex flex-col items-center justify-center">
                      <div className="w-20 h-20 rounded-none border border-dashed border-[#00ff41]/50 flex flex-col items-center justify-center bg-black/70 relative shadow-glow">
                        <span className="text-2xl font-extrabold text-[#00ff41] font-mono leading-none">
                          {scoreResult}/3
                        </span>
                        <span className="text-[9px] font-mono text-[#555] mt-1">VERIFIED</span>
                      </div>
                      
                      <div className="mt-3">
                        {scoreResult === 3 ? (
                          <span className="px-3.5 py-1 bg-[#002211] border border-[#00ff41] text-[#00ff41] font-bold uppercase rounded-none text-[10px] tracking-wider animate-bounce">
                            🏆 perfect detective
                          </span>
                        ) : scoreResult === 2 ? (
                          <span className="px-3.5 py-1 bg-[#1a1300] border border-[#ffaa00]/40 text-[#ffaa00] font-bold uppercase rounded-none text-[10px] tracking-wider">
                            ☀️ seasoned observer
                          </span>
                        ) : (
                          <span className="px-3.5 py-1 bg-[#330000] border border-[#ff3333]/40 text-red-500 font-bold uppercase rounded-none text-[10px] tracking-wider uppercase">
                            ⚙️ mainframe hijacked!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Individual Candidate Detailed Review */}
                  <div className="space-y-3" id="feedback-report-list">
                    {(Object.keys(gameHeroes) as CharacterId[]).filter(id => id !== 'T').map((id) => {
                      const char = gameHeroes[id];
                      const trueId = char.trueIdentity;
                      const playerGuess = judgments[id as 'A' | 'B' | 'C'];
                      const isCorrect = playerGuess === trueId;

                      return (
                        <div key={id} className="p-3 bg-black/60 border border-[#333] rounded-none space-y-1 relative">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2.5 h-2.5 rounded-none ${id === 'A' ? 'bg-[#4a9eff]' : id === 'B' ? 'bg-[#00ff41]' : 'bg-[#ffca28]'}`} />
                              <h3 className="font-mono font-bold text-white text-[12px] uppercase">{char.codename}: {char.name}</h3>
                            </div>
                            
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-none border uppercase flex items-center gap-1 font-bold ${
                              isCorrect
                                ? 'bg-[#002211] border border-[#00ff41] text-[#00ff41]'
                                : 'bg-[#330000] border border-[#ff3333] text-[#ff3333]'
                            }`}>
                              {isCorrect ? 'STABLE' : 'FAUL_OUT'}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 text-[10.5px] py-1 text-[#666] border-b border-[#1a1a1a] pb-1.5 font-mono">
                            <div>
                              Your Judgment: <strong className={isCorrect ? 'text-[#00ff41]' : 'text-red-400'}>{playerGuess || 'NONE'}</strong>
                            </div>
                            <div>
                              True Identity: <strong className="text-white">{trueId}</strong>
                            </div>
                          </div>

                          {/* Clues logs */}
                          <div className="text-[10px] text-[#aaa] leading-relaxed font-mono space-y-0.5 bg-[#0a0a0a] p-2 rounded-none border border-[#1b1b1b]">
                            <p className="font-mono text-[9px] uppercase font-bold text-[#00ff41]/80">Trace Records Found:</p>
                            <ul className="list-disc list-inside space-y-0.5 text-[#555] pr-1 mt-0.5">
                              {char.clues.slice(0, 2).map((clue, cIdx) => (
                                <li key={cIdx} className="text-[#888] text-[10px] leading-snug">{clue}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Performance Review Verdict Text */}
                  <div className="p-3 bg-[#0a0a0a] rounded-none border border-[#333] text-center text-xs text-[#bbb] italic leading-normal font-mono" id="narrative-conclusion-verdict">
                    {scoreResult === 3 ? (
                      <p>
                        "Remarkable, perfect imitation diagnostics! You correctly quarantined Billy (Cube B) the AI agent, isolating its mechanical leakage ('silicon dioxide substrate' particles and '450 Kelvin' heat thresholds). Dr. Alan Turing claps in approval while Billy unleashes a massive, spectrum-cycling rainbow Pride laser stream directly into the solstice skies to celebrate victory!"
                      </p>
                    ) : scoreResult === 2 ? (
                      <p>
                        "Very respectable observing! You tracked several organic profiles, but missed the correct classification. Perhaps Billy's advanced human dialogue logs deceived you, or you wrongly flagged Clay's acoustic focus as computing metrics. Feel free to restart and examine again!"
                      </p>
                    ) : (
                      <p>
                        "WARNING: mainframe compromise locked. Billy the AI completely hijacked the terminal, streaming green cascading code over your monitors. Amber and Clay looks totally confused. Reboot your security protocols to flush the server files and recover!"
                      </p>
                    )}
                  </div>

                  {/* Actions restart */}
                  <div className="flex gap-3 pt-1">
                    <button
                      id="reset-simulation-btn"
                      onClick={handleRestartGame}
                      className="flex-1 py-3 bg-[#00ff41] text-black border border-transparent rounded-none font-bold text-xs uppercase tracking-wider text-center hover:bg-[#00cc33] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                    >
                      <RefreshCw className="w-4 h-4 text-black animate-spin-hover" />
                      REBOOT MAINFLOW
                    </button>
                    
                    <button
                      id="back-intro-btn"
                      onClick={handleBackToDashboard}
                      className="py-3 px-4 bg-[#1a1a1a] border border-[#333] hover:border-[#4a9eff] text-[#ccc] hover:text-[#00ff41] text-xs font-bold uppercase rounded-none transition-all cursor-pointer"
                    >
                      MENU
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
