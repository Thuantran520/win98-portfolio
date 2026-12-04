import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, useGLTF, useProgress } from '@react-three/drei';
import Desktop from './Desktop';
import LaptopMusicPlayer from './LaptopMusicPlayer';
import {
  isBgmPlaying,
  isSfxEnabled,
  playChairSpin,
  playLampSwitch,
  playPcPowerOff,
  playPcPowerOn,
  playUiClick,
  setBgmEnabled,
  setSfxEnabled,
  startAmbientBgm,
  subscribeBgmState,
} from '../utils/retroSound';
import './Scene3D.css';

// Default calibrated placement based on exact GLB world bounding boxes:
// - desk_set.glb: mm -> m (scale 0.001), desk top at y = 0.816m
// - retro_style_computer.glb: m, flat 4:3 screen mesh at local (-0.024, 0.449, 0.066), size 0.432 x 0.316
// - psx_computer_case.glb: m, user-calibrated beside left of desk
const DEFAULT_CONFIG = {
  compX: 0.02,
  compY: 0.816,
  compZ: -0.05,
  compRotY: 0,
  compScale: 0.62,
  screenX: -0.0239,
  screenY: 0.4487,
  screenZ: 0.0672,
  screenRotX: 0,
  screenScale: 0.1688,
  focusDist: 0.42,
  kbX: 0.11,
  kbY: 0.833,
  kbZ: 0.16,
  kbRotY: 0.11,
  kbScale: 0.072,
  lapX: -0.42,
  lapY: 0.816,
  lapZ: 0.11,
  lapRotY: 0.42,
  lapScale: 0.48,
  caseX: -0.5,
  caseY: 0,
  caseZ: 0.06,
  caseRotY: 0.06,
  caseScale: 1.2,
  plantX: 1.08,
  plantY: 0,
  plantZ: -0.04,
  plantRotY: -0.35,
  plantScale: 0.88,
  chairRotY: -0.35,
  keyLight: 1.05,
  lampLight: 3.4,
  crtGlow: 2.2,
  exposure: 1.02,
  photo2X: 1615,
  photo2Z: 640,
  photo2RotY: 0,
  photo2Scale: 0.64,
  photo1X: 1750,
  photo1Z: 625,
  photo1RotY: -0.2,
  photo1Scale: 0.62,
  paintingX: 0.03,
  paintingY: 1.79,
  paintingZ: -0.8,
  paintingRotY: -1.58,
  paintingScale: 2.5,
};

function DeskModel({ isNight, onToggleNight, chairRotY, config, onFocusPhoto, onLoaded }) {
  const { scene } = useGLTF('/models/desk_set.glb');
  const lampMaterialsRef = useRef([]);
  const lampEmissiveRef = useRef(0);
  const chairPivotRef = useRef(null);
  const chairSpinOffsetRef = useRef(0);
  const photo1PivotRef = useRef(null);
  const photo2PivotRef = useRef(null);

  useEffect(() => {
    const lampMats = [];
    const loader = new THREE.TextureLoader();
    const sherlockTex = loader.load('/textures/book_sherlock_holmes.jpg');
    sherlockTex.flipY = false;
    sherlockTex.colorSpace = THREE.SRGBColorSpace;
    const hpTex = loader.load('/textures/book_harry_potter.jpg');
    hpTex.flipY = false;
    hpTex.colorSpace = THREE.SRGBColorSpace;
    const frame1Tex = loader.load('/textures/frame_photo_1.jpg');
    frame1Tex.flipY = false;
    frame1Tex.colorSpace = THREE.SRGBColorSpace;
    const frame2Tex = loader.load('/textures/frame_photo_2.jpg');
    frame2Tex.flipY = false;
    frame2Tex.colorSpace = THREE.SRGBColorSpace;

    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.name.includes('Lamp-Decorative') && child.material) {
          child.material = child.material.clone();
          lampMats.push(child.material);
        }
        // Custom vintage book covers & desk photo frames
        if (child.material?.name === 'Book-Type_1') {
          child.material = child.material.clone();
          child.material.map = sherlockTex;
          child.material.needsUpdate = true;
        } else if (child.material?.name === 'Book-Type_2') {
          child.material = child.material.clone();
          child.material.map = hpTex;
          child.material.needsUpdate = true;
        } else if (child.material?.name === 'Photography-Type_1') {
          child.material = child.material.clone();
          child.material.map = frame1Tex;
          child.material.needsUpdate = true;
        } else if (child.material?.name === 'Photography-Type_2') {
          child.material = child.material.clone();
          child.material.map = frame2Tex;
          child.material.needsUpdate = true;
        }
      }
    });
    lampMaterialsRef.current = lampMats;
    onLoaded?.('desk');

    // Helper: wrap a node in a pivot centered on its own XZ bounding box (and optional Y base)
    const wrapPivot = (nodeName, baseY = 0) => {
      const node = scene.getObjectByName(nodeName);
      if (!node || !node.parent) return null;
      if (node.parent.name === `${nodeName}__pivot`) return node.parent;

      scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(node);
      const worldCenter = new THREE.Vector3();
      box.getCenter(worldCenter);
      const localCenter = node.parent.worldToLocal(worldCenter.clone());

      const pivot = new THREE.Group();
      pivot.name = `${nodeName}__pivot`;
      pivot.position.set(localCenter.x, baseY, localCenter.z);
      node.parent.add(pivot);
      node.position.x -= localCenter.x;
      node.position.y -= baseY;
      node.position.z -= localCenter.z;
      pivot.add(node);
      return pivot;
    };

    // 1. Re-pivot Office-Chair so it swivels smoothly on its own wheel axis
    chairPivotRef.current = wrapPivot('Office-Chair');

    // 2. Neatly arrange Book-Type1 & Book-Type2 parallel to the right edge of the desk
    const book1Pivot = wrapPivot('Book-Type1');
    const book2Pivot = wrapPivot('Book-Type2');
    if (book1Pivot && !book1Pivot.userData.arranged) {
      book1Pivot.position.x += 22; // shift slightly right toward desk edge (in mm)
      book1Pivot.position.z -= 18; // tidy toward back-right
      book1Pivot.rotation.y = 0.04;
      book1Pivot.userData.arranged = true;
    }
    if (book2Pivot && !book2Pivot.userData.arranged) {
      book2Pivot.position.x += 22;
      book2Pivot.position.z -= 18;
      book2Pivot.rotation.y = -0.1; // subtle natural top-book offset
      book2Pivot.userData.arranged = true;
    }

    // 3. Re-pivot both personal photo frames at tabletop height (y = 816mm) so scaling stays flush on the desk
    photo2PivotRef.current = wrapPivot('Photography_Type2', 816);
    photo1PivotRef.current = wrapPivot('Photography_Type1', 816);
  }, [scene, onLoaded]);

  // Live-update photo frame transforms from config sliders
  useEffect(() => {
    if (photo2PivotRef.current) {
      photo2PivotRef.current.position.x = config.photo2X;
      photo2PivotRef.current.position.z = config.photo2Z;
      photo2PivotRef.current.rotation.y = config.photo2RotY;
      photo2PivotRef.current.scale.setScalar(config.photo2Scale);
    }
    if (photo1PivotRef.current) {
      photo1PivotRef.current.position.x = config.photo1X;
      photo1PivotRef.current.position.z = config.photo1Z;
      photo1PivotRef.current.rotation.y = config.photo1RotY;
      photo1PivotRef.current.scale.setScalar(config.photo1Scale);
    }
  }, [
    config.photo1X,
    config.photo1Z,
    config.photo1RotY,
    config.photo1Scale,
    config.photo2X,
    config.photo2Z,
    config.photo2RotY,
    config.photo2Scale,
  ]);

  // Smooth damped swivel for Office Chair + smooth radiating bulb glow
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const targetGlow = isNight ? 1.85 : 0;
    if (Math.abs(lampEmissiveRef.current - targetGlow) > 0.005) {
      lampEmissiveRef.current = THREE.MathUtils.lerp(
        lampEmissiveRef.current,
        targetGlow,
        1 - Math.exp(-4.2 * d)
      );
      lampMaterialsRef.current.forEach((mat) => {
        mat.emissive.set('#ffca80');
        mat.emissiveIntensity = lampEmissiveRef.current;
      });
    }
    if (!chairPivotRef.current) return;
    const targetRot = chairRotY + chairSpinOffsetRef.current;
    chairPivotRef.current.rotation.y = THREE.MathUtils.lerp(
      chairPivotRef.current.rotation.y,
      targetRot,
      1 - Math.exp(-7 * d)
    );
  });

  const handleClick = (e) => {
    // Always stop raycast from passing through the solid desk to the PC Case underneath!
    e.stopPropagation();
    if (e.delta > 8) return;
    const obj = e.object;
    const name = obj?.name || '';
    const matName = obj?.material?.name || '';
    // Walk up parents too in case mesh name was sanitized by GLTFLoader
    let hasPhoto1 = name.includes('Photography_Type1') || matName === 'Photography-Type_1';
    let hasPhoto2 = name.includes('Photography_Type2') || matName === 'Photography-Type_2';
    let cur = obj?.parent;
    while (cur && !hasPhoto1 && !hasPhoto2) {
      if (cur.name?.includes('Photography_Type1')) hasPhoto1 = true;
      if (cur.name?.includes('Photography_Type2')) hasPhoto2 = true;
      cur = cur.parent;
    }

    if (name.includes('Lamp')) {
      onToggleNight();
    } else if (name.includes('Chair')) {
      chairSpinOffsetRef.current += Math.PI / 4; // Swivel chair 45° on click!
      playChairSpin();
    } else if (hasPhoto2) {
      onFocusPhoto?.('photo2');
    } else if (hasPhoto1) {
      onFocusPhoto?.('photo1');
    } else {
      // Clicking the desk surface itself while zoomed in exits back to 360° Free View
      onFocusPhoto?.(null);
    }
  };

  const handlePointerOver = (e) => {
    const name = e.object?.name || '';
    const matName = e.object?.material?.name || '';
    if (
      name.includes('Lamp') ||
      name.includes('Chair') ||
      name.includes('Photography') ||
      matName.includes('Photography')
    ) {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
  };

  return (
    <primitive
      object={scene}
      scale={0.001}
      position={[-1.288, 0, -0.834]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    />
  );
}

function DeskCables({ config }) {
  const {
    kbCable,
    monitorBaseCable,
    towerCable,
    psuFloorCable,
    laptopCable,
    crtPlugPos,
    towerPlugPos,
    psuPlugPos,
  } = useMemo(() => {
    const crtPort = new THREE.Vector3(config.compX - 0.04, 0.865, config.compZ - 0.195);
    // Motherboard I/O / VGA area on the left side of the PC tower back panel (clear of the exhaust fans!)
    const towerPort = new THREE.Vector3(config.caseX + 0.072, 0.24, config.caseZ - 0.255);
    // PSU 3-prong IEC power socket right above the red voltage switch on the PC tower back panel
    const psuPort = new THREE.Vector3(config.caseX + 0.06, 0.453, config.caseZ - 0.252);

    // 1. Beige PS/2 keyboard cable: Amiga 500 back -> CRT PC base back
    const kbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(config.kbX - 0.03, 0.826, config.kbZ - 0.085),
      new THREE.Vector3(config.kbX - 0.05, 0.822, config.kbZ - 0.16),
      new THREE.Vector3(config.compX + 0.06, 0.822, config.compZ - 0.14),
      new THREE.Vector3(config.compX + 0.03, 0.845, config.compZ - 0.19),
    ]);

    // 2. CRT Monitor Head -> Horizontal PC Base video/power interconnect cable
    const monBaseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(config.compX + 0.04, 1.01, config.compZ - 0.165),
      new THREE.Vector3(config.compX + 0.06, 0.96, config.compZ - 0.225),
      new THREE.Vector3(config.compX + 0.05, 0.90, config.compZ - 0.23),
      new THREE.Vector3(config.compX + 0.02, 0.865, config.compZ - 0.195),
    ]);

    // 3. Dark VGA cable: CRT back port -> over desk back edge -> directly into PC Tower I/O port
    const towerCurve = new THREE.CatmullRomCurve3([
      crtPort,
      new THREE.Vector3(config.compX - 0.14, 0.835, -0.255),
      new THREE.Vector3(-0.27, 0.818, -0.312),
      new THREE.Vector3(-0.36, 0.64, -0.322),
      new THREE.Vector3(config.caseX + 0.085, 0.37, -0.305),
      new THREE.Vector3(towerPort.x, towerPort.y, towerPort.z - 0.025),
      towerPort,
    ]);

    // 4. Thick black PSU power cord: PC Tower PSU socket -> down to the floor -> trailing behind desk
    const psuCurve = new THREE.CatmullRomCurve3([
      psuPort,
      new THREE.Vector3(psuPort.x, psuPort.y - 0.02, psuPort.z - 0.055),
      new THREE.Vector3(psuPort.x + 0.02, 0.24, psuPort.z - 0.095),
      new THREE.Vector3(psuPort.x + 0.03, 0.04, psuPort.z - 0.12),
      new THREE.Vector3(psuPort.x + 0.01, 0.008, psuPort.z - 0.24),
      new THREE.Vector3(psuPort.x - 0.08, 0.008, psuPort.z - 0.42),
    ]);

    // 5. Matte black AC adapter cable: 90s Laptop back -> routed cleanly around outer-left of photo frames
    const lapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(config.lapX - 0.08, 0.826, config.lapZ - 0.06),
      new THREE.Vector3(-0.62, 0.822, -0.08),
      new THREE.Vector3(-0.71, 0.82, -0.24),
      new THREE.Vector3(-0.72, 0.812, -0.312),
      new THREE.Vector3(-0.72, 0.48, -0.318),
      new THREE.Vector3(-0.71, 0.012, -0.30),
    ]);

    return {
      kbCable: new THREE.TubeGeometry(kbCurve, 28, 0.0042, 8, false),
      monitorBaseCable: new THREE.TubeGeometry(monBaseCurve, 24, 0.0052, 8, false),
      towerCable: new THREE.TubeGeometry(towerCurve, 44, 0.0055, 8, false),
      psuFloorCable: new THREE.TubeGeometry(psuCurve, 36, 0.0065, 8, false),
      laptopCable: new THREE.TubeGeometry(lapCurve, 32, 0.0038, 8, false),
      crtPlugPos: crtPort,
      towerPlugPos: towerPort,
      psuPlugPos: psuPort,
    };
  }, [config.kbX, config.kbZ, config.compX, config.compZ, config.caseX, config.caseZ, config.lapX, config.lapZ]);

  useEffect(() => {
    return () => {
      kbCable.dispose();
      monitorBaseCable.dispose();
      towerCable.dispose();
      psuFloorCable.dispose();
      laptopCable.dispose();
    };
  }, [kbCable, monitorBaseCable, towerCable, psuFloorCable, laptopCable]);

  return (
    <group>
      <mesh geometry={kbCable} castShadow receiveShadow>
        <meshStandardMaterial color="#b8b3a6" roughness={0.75} metalness={0.05} />
      </mesh>
      <mesh geometry={monitorBaseCable} castShadow receiveShadow>
        <meshStandardMaterial color="#2a2d33" roughness={0.68} metalness={0.12} />
      </mesh>
      <mesh geometry={towerCable} castShadow receiveShadow>
        <meshStandardMaterial color="#202328" roughness={0.65} metalness={0.15} />
      </mesh>
      <mesh geometry={psuFloorCable} castShadow receiveShadow>
        <meshStandardMaterial color="#14161a" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Molded VGA & IEC power plug connectors */}
      <mesh position={[crtPlugPos.x, crtPlugPos.y, crtPlugPos.z - 0.006]} castShadow>
        <boxGeometry args={[0.022, 0.016, 0.024]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </mesh>
      <mesh position={[towerPlugPos.x, towerPlugPos.y, towerPlugPos.z - 0.008]} castShadow>
        <boxGeometry args={[0.02, 0.026, 0.024]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
      </mesh>
      <mesh position={[psuPlugPos.x, psuPlugPos.y, psuPlugPos.z - 0.01]} castShadow>
        <boxGeometry args={[0.024, 0.018, 0.028]} />
        <meshStandardMaterial color="#111317" roughness={0.5} />
      </mesh>
      <mesh geometry={laptopCable} castShadow receiveShadow>
        <meshStandardMaterial color="#18181b" roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  );
}

function PlantModel({ config, onLoaded }) {
  const { scene } = useGLTF('/models/ficus_elastica.glb?v=2');

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        // Three.js GLTFLoader replaces spaces with '_' in node names (Ficus_Elastica_...)
        const isFicus = /^Ficus[\s_]Elastica/i.test(child.name);
        child.visible = isFicus;
        if (isFicus) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      }
    });
    onLoaded?.('plant');
  }, [scene, onLoaded]);

  return (
    <group
      position={[config.plantX, config.plantY, config.plantZ]}
      rotation={[0, config.plantRotY, 0]}
      scale={config.plantScale}
    >
      {/* Offset by pot center (+0.52, 0, +0.05) so Ficus Elastica stands centered at local origin */}
      <primitive object={scene} position={[0.52, 0, 0.05]} />
    </group>
  );
}

function FramedPaintingModel({ config, onFocusPainting, onLoaded }) {
  const { scene } = useGLTF('/models/framed_painting.glb');

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material?.name === 'Image' && child.material.map) {
          child.material = child.material.clone();
          // Strip old stretched normal/roughness maps from original GLB texture so grazing angles stay crisp!
          child.material.normalMap = null;
          child.material.roughnessMap = null;
          child.material.metalnessMap = null;
          child.material.bumpMap = null;
          child.material.roughness = 0.68;
          child.material.metalness = 0.0;
          child.material.emissive = new THREE.Color('#ffffff');
          child.material.emissiveMap = child.material.map;
          child.material.emissiveIntensity = 0.22;
          child.material.needsUpdate = true;
        }
      }
    });
    onLoaded?.('painting');
  }, [scene, onLoaded]);

  return (
    <group
      position={[config.paintingX, config.paintingY, config.paintingZ]}
      rotation={[0, config.paintingRotY, 0]}
      scale={config.paintingScale}
      onClick={(e) => {
        if (e.delta > 8) return;
        e.stopPropagation();
        onFocusPainting?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <primitive object={scene} />
      {/* Solid dark wooden backing board so the back of the painting is never hollow/see-through */}
      <mesh position={[0.002, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.3, 0.008]} />
        <meshStandardMaterial color="#1c1613" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Invisible full-face hitbox so clicking anywhere on the painting always zooms smoothly */}
      <mesh position={[0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.62, 0.36]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PcCaseModel({ config, powerOn, onTogglePower, onLoaded }) {
  const { scene } = useGLTF('/models/psx_computer_case.glb');
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    onLoaded?.('case');
  }, [scene, onLoaded]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={[config.caseX, config.caseY, config.caseZ]}
      rotation={[0, config.caseRotY, 0]}
      scale={config.caseScale}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        if (e.delta > 4) return;
        e.stopPropagation();
        onTogglePower((p) => !p);
      }}
    >
      <primitive object={scene} />
      {/* Power status LED on the front of the PC Tower */}
      <mesh position={[0.045, 0.34, 0.224]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial
          color={powerOn ? '#22c55e' : '#ef4444'}
          emissive={powerOn ? '#22c55e' : '#ef4444'}
          emissiveIntensity={powerOn ? 2.4 : 0.7}
        />
      </mesh>
    </group>
  );
}

function LaptopModel({ config, isFocused, onFocusLaptop, onLoaded }) {
  const { scene } = useGLTF('/models/zennetz_90s_notebook.glb');
  const screenGroupRef = useRef();
  const wrapperRef = useRef();
  const frontFacingRef = useRef(true);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNormal = useMemo(() => new THREE.Vector3(), []);
  const tmpToCam = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        // Darken the laptop's underlying screen mesh (Object_9) right behind the YouTube Music Html plane
        if (child.name === 'Object_9' && child.material) {
          child.material = child.material.clone();
          child.material.color = new THREE.Color('#0a0c0e');
          child.material.roughness = 0.3;
        }
      }
    });
    onLoaded?.('laptop');
  }, [scene, onLoaded]);

  useFrame(({ camera }) => {
    if (!screenGroupRef.current || !wrapperRef.current) return;
    screenGroupRef.current.getWorldPosition(tmpPos);
    screenGroupRef.current.getWorldQuaternion(tmpQuat);
    tmpNormal.set(0, 0, 1).applyQuaternion(tmpQuat);
    tmpToCam.subVectors(camera.position, tmpPos).normalize();
    const facing = tmpNormal.dot(tmpToCam) > 0.02;
    if (facing !== frontFacingRef.current) {
      frontFacingRef.current = facing;
      wrapperRef.current.style.visibility = facing ? 'visible' : 'hidden';
      wrapperRef.current.style.pointerEvents = facing ? 'auto' : 'none';
    }
  });

  return (
    <group
      position={[config.lapX, config.lapY, config.lapZ]}
      rotation={[0, config.lapRotY, 0]}
      scale={config.lapScale}
    >
      <primitive object={scene} />

      {/* YouTube Music Player mounted directly onto the 90s laptop flat screen (Object_9) */}
      <group ref={screenGroupRef} position={[-0.001, 0.33, -0.165]}>
        <Html
          transform
          occlude="blending"
          material={
            <shaderMaterial
              side={THREE.FrontSide}
              fragmentShader="void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); }"
            />
          }
          distanceFactor={0.28}
          zIndexRange={[100, 0]}
        >
          <div ref={wrapperRef}>
            <LaptopMusicPlayer isFocused={isFocused} onFocusLaptop={onFocusLaptop} />
          </div>
        </Html>
      </group>
    </group>
  );
}

function KeyboardMouseModel({ config, onLoaded }) {
  const { scene } = useGLTF('/models/commodore_amiga_500__computer.glb');

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        // Hide flat floating logo/ground planes (Object_4, Object_6) if they sit on the desk surface
        if (child.name === 'Object_4' || child.name === 'Object_6') {
          child.visible = false;
          return;
        }
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    onLoaded?.('keyboard');
  }, [scene, onLoaded]);

  return (
    <group
      position={[config.kbX, config.kbY, config.kbZ]}
      rotation={[0, config.kbRotY, 0]}
      scale={config.kbScale}
    >
      <primitive object={scene} />
    </group>
  );
}

function CrtGlassSmudges() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Deterministic pseudo-random helper so smudge layout stays consistent
    let seed = 980520;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // 1. Soft translucent smudges / fingerprints on the CRT glass
    const smudges = [
      { x: w * 0.64, y: h * 0.28, rx: 22, ry: 34, rot: 0.2, a: 0.13 },
      { x: w * 0.79, y: h * 0.56, rx: 28, ry: 22, rot: -0.35, a: 0.12 },
      { x: w * 0.35, y: h * 0.68, rx: 32, ry: 20, rot: 0.15, a: 0.11 },
      { x: w * 0.23, y: h * 0.36, rx: 24, ry: 42, rot: -0.1, a: 0.09 },
      { x: w * 0.44, y: h * 0.11, rx: 34, ry: 18, rot: 0.05, a: 0.1 },
      { x: w * 0.72, y: h * 0.78, rx: 20, ry: 24, rot: 0.4, a: 0.09 },
    ];
    smudges.forEach((s) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(s.rx, s.ry));
      g.addColorStop(0, `rgba(255,255,255,${s.a})`);
      g.addColorStop(0.6, `rgba(240,248,255,${s.a * 0.55})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.scale(1, s.ry / s.rx);
      ctx.beginPath();
      ctx.arc(0, 0, s.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 2. Subtle fine dust specks & micro-scratches across glass
    for (let i = 0; i < 240; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.4 + rand() * 1.1;
      ctx.fillStyle = `rgba(255,255,255,${0.04 + rand() * 0.09})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 18; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 8 + rand() * 24;
      const ang = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
  }, []);

  return <canvas ref={canvasRef} width={512} height={375} className="crt-glass-overlay" />;
}

function ComputerWithOS({ config, isFocused, onFocusScreen, powerOn, onTogglePower, onLoaded }) {
  const { scene } = useGLTF('/models/retro_style_computer.glb');
  const screenGroupRef = useRef();
  const frameRef = useRef();
  const frontFacingRef = useRef(true);
  const lastGlareRef = useRef({ x: -1, y: -1, a: -1 });
  const [bootPhase, setBootPhase] = useState(powerOn ? 'on' : 'off'); // 'off' | 'warming' | 'bios' | 'on' | 'shutting'
  const prevPowerRef = useRef(powerOn);

  useEffect(() => {
    const prev = prevPowerRef.current;
    prevPowerRef.current = powerOn;
    if (prev === powerOn) return;

    const timers = [];
    if (powerOn) {
      playPcPowerOn();
      timers.push(setTimeout(() => setBootPhase('warming'), 0));
      timers.push(setTimeout(() => setBootPhase('bios'), 420));
      timers.push(setTimeout(() => setBootPhase('on'), 1950));
    } else {
      playPcPowerOff();
      timers.push(setTimeout(() => setBootPhase('shutting'), 0));
      timers.push(setTimeout(() => setBootPhase('off'), 480));
    }
    return () => timers.forEach(clearTimeout);
  }, [powerOn]);
  const tmpScreenPos = useMemo(() => new THREE.Vector3(), []);
  const tmpScreenNormal = useMemo(() => new THREE.Vector3(), []);
  const tmpToCamera = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpInvQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpLocalDir = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        // Hide old built-in keyboard & wires so Commodore Amiga 500 keyboard+mouse takes its place cleanly
        if (child.name.includes('KeyboardAndWires')) {
          child.visible = false;
          return;
        }
        // Keep underlying CRT screen mesh pure dark black right behind the Html plane
        // so any margin around the 0.164 scaled screen is filled cleanly with dark CRT glass!
        if (child.name.includes('Screen_Channel') && child.material) {
          child.visible = true;
          child.material = child.material.clone();
          child.material.color = new THREE.Color('#0c0e10');
          child.material.emissive = new THREE.Color('#000000');
          child.material.emissiveIntensity = 0;
          child.material.roughness = 0.35;
          child.material.metalness = 0.05;
        }
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    onLoaded?.('crt');
  }, [scene, onLoaded]);

  // Hide HTML DOM behind 90° plane + drive dynamic 3D glass glare tracking the camera angle
  useFrame(({ camera }) => {
    if (!screenGroupRef.current || !frameRef.current) return;
    screenGroupRef.current.getWorldPosition(tmpScreenPos);
    screenGroupRef.current.getWorldQuaternion(tmpQuat);
    tmpScreenNormal.set(0, 0, 1).applyQuaternion(tmpQuat);
    tmpToCamera.subVectors(camera.position, tmpScreenPos).normalize();
    const dot = tmpScreenNormal.dot(tmpToCamera);
    const facing = dot > 0.005;

    if (facing !== frontFacingRef.current) {
      frontFacingRef.current = facing;
      frameRef.current.style.visibility = facing ? 'visible' : 'hidden';
      frameRef.current.style.pointerEvents = facing ? 'auto' : 'none';
    }

    if (facing) {
      // Only mutate CSS custom properties when camera actually moved (0 DOM work when idle!)
      tmpInvQuat.copy(tmpQuat).invert();
      tmpLocalDir.copy(tmpToCamera).applyQuaternion(tmpInvQuat);
      const glareX = Math.round(THREE.MathUtils.clamp(50 - tmpLocalDir.x * 42, 12, 88) * 2) / 2;
      const glareY = Math.round(THREE.MathUtils.clamp(42 + tmpLocalDir.y * 34, 14, 82) * 2) / 2;
      const fresnelAlpha = Math.round(THREE.MathUtils.clamp(0.14 + (1 - Math.max(0, dot)) * 0.28, 0.14, 0.42) * 50) / 50;
      const last = lastGlareRef.current;
      if (last.x !== glareX || last.y !== glareY || last.a !== fresnelAlpha) {
        last.x = glareX;
        last.y = glareY;
        last.a = fresnelAlpha;
        frameRef.current.style.setProperty('--glare-x', `${glareX}%`);
        frameRef.current.style.setProperty('--glare-y', `${glareY}%`);
        frameRef.current.style.setProperty('--glare-alpha', `${fresnelAlpha}`);
      }
    }
  });

  return (
    <group
      position={[config.compX, config.compY, config.compZ]}
      rotation={[0, config.compRotY, 0]}
      scale={config.compScale}
    >
      <primitive object={scene} />

      {/* Live Interactive Win98 OS with real 3D bezel occlusion */}
      <group
        ref={screenGroupRef}
        position={[config.screenX, config.screenY, config.screenZ]}
        rotation={[config.screenRotX, 0, 0]}
      >
        <Html
          transform
          occlude="blending"
          material={
            <shaderMaterial
              side={THREE.FrontSide}
              fragmentShader="void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); }"
            />
          }
          distanceFactor={config.screenScale}
          zIndexRange={[100, 0]}
        >
          <div
            ref={frameRef}
            className="crt-screen-frame"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`crt-os-wrapper ${bootPhase === 'shutting' ? 'crt-collapse-off' : ''}`}
              style={{ display: bootPhase === 'on' || bootPhase === 'shutting' ? 'block' : 'none' }}
            >
              <Desktop onPowerOff={() => onTogglePower(false)} />
              {!isFocused && bootPhase === 'on' && (
                <div
                  className="crt-focus-overlay"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFocusScreen();
                  }}
                >
                  <span className="crt-focus-hint">Click to Zoom In (Win98 OS)</span>
                </div>
              )}
            </div>

            {/* Classic 90s CRT electron-beam warm-up flash */}
            {bootPhase === 'warming' && (
              <div className="crt-warmup-layer">
                <div className="crt-warmup-beam" />
              </div>
            )}

            {/* Quick authentic BIOS POST + Windows 98 boot sequence */}
            {bootPhase === 'bios' && (
              <div className="crt-bios-screen">
                <div className="crt-bios-header">
                  <span>TAKATHUAN AWARD MODULAR BIOS v4.51PG</span>
                  <span>1998-2026</span>
                </div>
                <div className="crt-bios-lines">
                  <div>Intel Pentium II MMX Processor at 400MHz</div>
                  <div>Memory Test : 65536K OK</div>
                  <div>Detecting Primary Master ... WIN98-PORTFOLIO.HDD</div>
                  <div>Detecting Secondary Master ... AMIGA-KB / CRT-DISPLAY</div>
                  <div style={{ marginTop: '24px', color: '#5eead4' }}>
                    Starting Windows 98...
                  </div>
                </div>
                <div className="crt-bios-bar-track">
                  <div className="crt-bios-bar-fill" />
                </div>
              </div>
            )}

            {/* Pure dark CRT glass when powered off (no fake button floating on dead screen!) */}
            <div
              className="crt-power-off"
              style={{ display: bootPhase === 'off' ? 'block' : 'none' }}
              onClick={() => {
                onTogglePower(true);
                onFocusScreen();
              }}
              title="Bấm màn hình hoặc thùng PC bên dưới để bật máy tính"
            />

            {/* Always-on realistic CRT glass texture (smudges, dust, reflection glare & scanlines) */}
            <CrtGlassSmudges />
            <div className="crt-scanlines" />
          </div>
        </Html>
      </group>
    </group>
  );
}

function CameraRig({ focusTarget, config, isPortrait }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const transitioningRef = useRef(false);
  const prevTargetRef = useRef(focusTarget);
  const resumeTimerRef = useRef(null);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const crtWorldPos = useMemo(() => {
    const local = new THREE.Vector3(config.screenX, config.screenY, config.screenZ);
    local.multiplyScalar(config.compScale);
    local.applyAxisAngle(new THREE.Vector3(0, 1, 0), config.compRotY);
    local.add(new THREE.Vector3(config.compX, config.compY, config.compZ));
    return local;
  }, [config]);

  const crtForward = useMemo(() => {
    return new THREE.Vector3(0, 0, 1)
      .applyAxisAngle(new THREE.Vector3(1, 0, 0), config.screenRotX)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), config.compRotY);
  }, [config.compRotY, config.screenRotX]);

  const laptopWorldPos = useMemo(() => {
    const local = new THREE.Vector3(-0.001, 0.33, -0.165);
    local.multiplyScalar(config.lapScale);
    local.applyAxisAngle(new THREE.Vector3(0, 1, 0), config.lapRotY);
    local.add(new THREE.Vector3(config.lapX, config.lapY, config.lapZ));
    return local;
  }, [config]);

  const laptopForward = useMemo(() => {
    return new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), config.lapRotY);
  }, [config.lapRotY]);

  useEffect(() => {
    if (prevTargetRef.current !== focusTarget) {
      transitioningRef.current = true;
      prevTargetRef.current = focusTarget;
    }
  }, [focusTarget]);

  // Scale zoom distance slightly further on narrow portrait mobile screens so CRT/Laptop/Painting fit cleanly
  const mobileZoomMult = isPortrait ? 1.48 : 1.0;

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);

    if (focusTarget === 'crt') {
      desiredTarget.copy(crtWorldPos);
      desiredPos.copy(crtWorldPos).addScaledVector(crtForward, config.focusDist * mobileZoomMult);
      camera.position.lerp(desiredPos, 1 - Math.exp(-6.5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-6.5 * d));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget);
      }
    } else if (focusTarget === 'laptop') {
      desiredTarget.copy(laptopWorldPos);
      desiredPos.copy(laptopWorldPos).addScaledVector(laptopForward, 0.34 * mobileZoomMult);
      camera.position.lerp(desiredPos, 1 - Math.exp(-6.5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-6.5 * d));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget);
      }
    } else if (focusTarget === 'painting') {
      const fwdAngle = config.paintingRotY + Math.PI / 2;
      const zoomDist = 0.66 * config.paintingScale * mobileZoomMult;
      desiredTarget.set(config.paintingX, config.paintingY, config.paintingZ);
      desiredPos.set(
        config.paintingX + Math.sin(fwdAngle) * zoomDist,
        config.paintingY,
        config.paintingZ + Math.cos(fwdAngle) * zoomDist
      );
      camera.position.lerp(desiredPos, 1 - Math.exp(-6.5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-6.5 * d));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget);
      }
    } else if (focusTarget === 'photo2') {
      const px = -1.288 + config.photo2X * 0.001;
      const pz = -0.834 + config.photo2Z * 0.001;
      const py = 0.816 + 0.095 * config.photo2Scale;
      const dist = 0.22 * mobileZoomMult;
      desiredTarget.set(px, py, pz);
      desiredPos.set(
        px + Math.sin(config.photo2RotY) * dist,
        py + 0.015,
        pz + Math.cos(config.photo2RotY) * dist
      );
      camera.position.lerp(desiredPos, 1 - Math.exp(-6.5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-6.5 * d));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget);
      }
    } else if (focusTarget === 'photo1') {
      const px = -1.288 + config.photo1X * 0.001;
      const pz = -0.834 + config.photo1Z * 0.001;
      const py = 0.816 + 0.068 * config.photo1Scale;
      const dist = 0.21 * mobileZoomMult;
      desiredTarget.set(px, py, pz);
      desiredPos.set(
        px + Math.sin(config.photo1RotY) * dist,
        py + 0.02,
        pz + Math.cos(config.photo1RotY) * dist
      );
      camera.position.lerp(desiredPos, 1 - Math.exp(-6.5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-6.5 * d));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget);
      }
    } else if (transitioningRef.current) {
      if (isPortrait) {
        desiredPos.set(1.85, 2.35, 4.35);
      } else {
        desiredPos.set(1.35, 1.95, 2.85);
      }
      desiredTarget.set(0.1, 0.92, 0.0);
      camera.position.lerp(desiredPos, 1 - Math.exp(-5 * d));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-5 * d));
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(desiredPos) < 0.03) {
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!focusTarget}
      autoRotate={!focusTarget && autoRotateEnabled}
      autoRotateSpeed={0.09}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      target={[0.1, 0.92, 0.0]}
      minDistance={focusTarget ? 0.1 : 1.15}
      maxDistance={7.5}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.14}
      onStart={() => {
        transitioningRef.current = false;
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        setAutoRotateEnabled(false);
      }}
      onEnd={() => {
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = setTimeout(() => {
          setAutoRotateEnabled(true);
        }, 3500);
      }}
    />
  );
}

function createDioramaFloorAssets() {
  // 1. Organic hand-crafted oval island silhouette covering desk, PC tower, chair & Ficus plant
  const shape = new THREE.Shape();
  const segments = 72;
  const rx = 1.54;
  const rz = 1.24;
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const wobble =
      1 +
      0.042 * Math.sin(3 * a + 0.45) +
      0.026 * Math.cos(5 * a - 0.7) +
      0.014 * Math.sin(7 * a + 1.3);
    const x = Math.cos(a) * rx * wobble;
    const y = Math.sin(a) * rz * wobble;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 24,
  });
  // Rotate so extruded top surface sits cleanly at y = -0.001
  geo.rotateX(Math.PI / 2);
  geo.translate(0, -0.009, 0);

  // 2. Procedural high-res warm honey/oak wood plank diffuse + roughness textures
  const size = 1024;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const ctx = diffCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  // Deterministic pseudo-random helper
  let seed = 981337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const plankPalette = [
    [182, 114, 54],
    [166, 98, 44],
    [196, 128, 64],
    [152, 87, 38],
    [176, 108, 50],
    [204, 138, 72],
  ];

  const rows = 10;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * (size * 0.37) + rand() * 140;
    const cols = 3;
    const colW = size / cols;

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + (offset % colW) - colW * 0.5;
      const base = plankPalette[Math.floor(rand() * plankPalette.length)];
      const jitter = (rand() - 0.5) * 18;
      const cr = Math.min(255, Math.max(0, Math.round(base[0] + jitter)));
      const cg = Math.min(255, Math.max(0, Math.round(base[1] + jitter * 0.8)));
      const cb = Math.min(255, Math.max(0, Math.round(base[2] + jitter * 0.6)));

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, colW, rowH);

      // Roughness per plank (satin lacquered wood: ~0.48 - 0.66)
      const rv = Math.round(122 + rand() * 44);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x, y, colW, rowH);

      // Wood grain streaks
      for (let g = 0; g < 26; g++) {
        const gy = y + rand() * rowH;
        const dark = rand() > 0.35;
        ctx.strokeStyle = dark
          ? `rgba(74, 36, 12, ${0.06 + rand() * 0.14})`
          : `rgba(245, 198, 130, ${0.05 + rand() * 0.09})`;
        ctx.lineWidth = 0.8 + rand() * 2.2;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + colW * 0.33,
          gy + (rand() - 0.5) * 7,
          x + colW * 0.66,
          gy + (rand() - 0.5) * 7,
          x + colW,
          gy + (rand() - 0.5) * 4
        );
        ctx.stroke();
      }

      // Plank vertical end seam
      ctx.fillStyle = 'rgba(42, 20, 8, 0.52)';
      ctx.fillRect(x, y, 2, rowH);
      rctx.fillStyle = 'rgb(215,215,215)';
      rctx.fillRect(x, y, 2, rowH);
    }

    // Plank horizontal seam
    ctx.fillStyle = 'rgba(38, 18, 8, 0.58)';
    ctx.fillRect(0, y, size, 2.2);
    rctx.fillStyle = 'rgb(220,220,220)';
    rctx.fillRect(0, y, size, 2.2);
  }

  const wMap = new THREE.CanvasTexture(diffCanvas);
  wMap.colorSpace = THREE.SRGBColorSpace;
  wMap.wrapS = THREE.RepeatWrapping;
  wMap.wrapT = THREE.RepeatWrapping;
  wMap.repeat.set(0.42, 0.42);
  wMap.anisotropy = 8;

  const rMap = new THREE.CanvasTexture(roughCanvas);
  rMap.wrapS = THREE.RepeatWrapping;
  rMap.wrapT = THREE.RepeatWrapping;
  rMap.repeat.set(0.42, 0.42);

  // 3. Soft warm under-rim glow halo around the floating island
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 512;
  glowCanvas.height = 512;
  const gctx = glowCanvas.getContext('2d');
  const grad = gctx.createRadialGradient(256, 256, 130, 256, 256, 256);
  grad.addColorStop(0, 'rgba(255, 168, 72, 0.0)');
  grad.addColorStop(0.58, 'rgba(255, 152, 56, 0.24)');
  grad.addColorStop(0.76, 'rgba(255, 128, 42, 0.14)');
  grad.addColorStop(1, 'rgba(255, 110, 32, 0.0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 512, 512);
  const gMap = new THREE.CanvasTexture(glowCanvas);

  return { islandGeo: geo, woodMap: wMap, roughnessMap: rMap, glowMap: gMap };
}

// Procedural floating organic wooden floor island (cozy diorama style)
function DioramaFloorIsland({ isNight }) {
  const glowMatRef = useRef();
  const glowMixRef = useRef(isNight ? 1 : 0);

  const { islandGeo, woodMap, roughnessMap, glowMap } = useMemo(() => createDioramaFloorAssets(), []);

  useEffect(() => {
    return () => {
      islandGeo.dispose();
      woodMap.dispose();
      roughnessMap.dispose();
      glowMap.dispose();
    };
  }, [islandGeo, woodMap, roughnessMap, glowMap]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const target = isNight ? 1 : 0;
    glowMixRef.current = THREE.MathUtils.lerp(glowMixRef.current, target, 1 - Math.exp(-3.6 * d));
    if (glowMatRef.current) {
      glowMatRef.current.opacity = 0.85 * glowMixRef.current;
    }
  });

  return (
    <group position={[0.18, 0, 0.18]}>
      {/* Main beveled wooden floor island */}
      <mesh geometry={islandGeo} receiveShadow>
        <meshStandardMaterial
          map={woodMap}
          roughnessMap={roughnessMap}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle warm golden edge halo in Night Mode (matches diorama glow) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.042, 0]} scale={[3.75, 3.05, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={glowMatRef}
          map={glowMap}
          transparent
          opacity={isNight ? 0.85 : 0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// Smooth radiating Day <-> Night lighting controller (Night = lit ONLY by Desk Lamp + CRT & Laptop screens!)
function AnimatedSceneLighting({ isNight, powerOn, config }) {
  const mixRef = useRef(isNight ? 1 : 0);
  const crtMixRef = useRef(powerOn ? 1 : 0);
  const ambientRef = useRef();
  const hemiRef = useRef();
  const keyRef = useRef();
  const rimRef = useRef();
  const spotRef = useRef();
  const bulbRef = useRef();
  const crtSpotRef = useRef();
  const crtFillRef = useRef();
  const lapLightRef = useRef();

  const { spotTarget, crtTarget } = useMemo(() => {
    const sTarget = new THREE.Object3D();
    sTarget.position.set(0.548, 0.816, -0.148);

    // Exact CRT screen center in world space: (0.005, 1.094, -0.008), facing +Z
    // Aim straight forward out of the CRT glass with a gentle downward angle onto keyboard & chair
    const cTarget = new THREE.Object3D();
    cTarget.position.set(config.compX - 0.015, 0.76, config.compZ + 1.65);
    return { spotTarget: sTarget, crtTarget: cTarget };
  }, [config.compX, config.compZ]);

  const colors = useMemo(
    () => ({
      dayBg: new THREE.Color('#d4cec6'),
      nightBg: new THREE.Color('#1f1314'),
      dayAmbient: new THREE.Color('#fffaf4'),
      nightAmbient: new THREE.Color('#4a2c24'),
      dayKey: new THREE.Color('#fff5e6'),
      nightKey: new THREE.Color('#5a3d34'),
      dayRim: new THREE.Color('#e2e8f0'),
      nightRim: new THREE.Color('#9c5f3c'),
      curBg: new THREE.Color('#1f1314'),
    }),
    []
  );

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const target = isNight ? 1 : 0;
    const prev = mixRef.current;
    const next = THREE.MathUtils.lerp(prev, target, 1 - Math.exp(-3.6 * d));
    const settled = Math.abs(next - target) < 0.002;
    mixRef.current = settled ? target : next;
    const t = mixRef.current;

    const crtTarget = powerOn ? 1 : 0;
    crtMixRef.current = THREE.MathUtils.lerp(crtMixRef.current, crtTarget, 1 - Math.exp(-5.0 * d));
    const crtEase = crtMixRef.current;

    colors.curBg.copy(colors.dayBg).lerp(colors.nightBg, t);
    if (state.scene.background?.isColor) state.scene.background.copy(colors.curBg);

    state.gl.toneMappingExposure = THREE.MathUtils.lerp(config.exposure * 0.94, config.exposure * 0.96, t);
    state.scene.environmentIntensity = THREE.MathUtils.lerp(0.3, 0.05, t);

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(0.4, 0.06, t);
      ambientRef.current.color.copy(colors.dayAmbient).lerp(colors.nightAmbient, t);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.46, 0.05, t);
    }
    if (keyRef.current) {
      // In Night Mode, turn OFF studio key light so ONLY Desk Lamp & Screens illuminate the island!
      keyRef.current.intensity = THREE.MathUtils.lerp(config.keyLight, 0.0, t);
      keyRef.current.color.copy(colors.dayKey).lerp(colors.nightKey, t);
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(0.28, 0.08, t);
      rimRef.current.color.copy(colors.dayRim).lerp(colors.nightRim, t);
    }

    // Radiating warm desk lamp: 360° shadow-casting Edison bulb + focused tabletop cone
    const lampEase = t * t * (3 - 2 * t);
    if (bulbRef.current) {
      bulbRef.current.intensity = config.lampLight * 1.15 * lampEase;
      bulbRef.current.distance = 0.4 + lampEase * 5.2;
    }
    if (spotRef.current) {
      spotRef.current.intensity = config.lampLight * 0.95 * lampEase;
      spotRef.current.angle = 0.2 + lampEase * 0.95;
      spotRef.current.distance = 0.35 + lampEase * 3.8;
    }

    // CRT screen light: casts cool Win98 teal-cyan glow forward across keyboard, chair & wooden floor
    const screenNightBoost = THREE.MathUtils.lerp(0.18, 1.0, t);
    if (crtSpotRef.current) {
      crtSpotRef.current.intensity = config.crtGlow * crtEase * screenNightBoost;
    }
    if (crtFillRef.current) {
      crtFillRef.current.intensity = config.crtGlow * 0.24 * crtEase * screenNightBoost;
    }

    // Laptop screen warm YouTube Music glow on left side of desk & island
    if (lapLightRef.current) {
      lapLightRef.current.intensity = 0.55 * lampEase;
    }
  });

  return (
    <>
      <color attach="background" args={[isNight ? '#1f1314' : '#d4cec6']} />

      <ambientLight ref={ambientRef} intensity={isNight ? 0.06 : 0.4} color={isNight ? '#4a2c24' : '#fffaf4'} />
      <hemisphereLight ref={hemiRef} intensity={isNight ? 0.05 : 0.46} color="#fff7ed" groundColor="#4a2c24" />

      {/* Studio Day key light (always castShadow=true so toggling Day/Night NEVER triggers WebGL shader recompile!) */}
      <directionalLight
        ref={keyRef}
        position={[2.2, 3.8, 2.5]}
        intensity={isNight ? 0 : config.keyLight}
        color="#fff5e6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
      />

      <directionalLight ref={rimRef} position={[-2.4, 2.4, -2.0]} intensity={isNight ? 0.08 : 0.28} color="#9c5f3c" />

      {/* 1. Primary Night Light Source: Edison Desk Lamp Bulb (360° shadow-casting warm golden light!) */}
      <pointLight
        ref={bulbRef}
        position={[0.548, 1.085, -0.148]}
        intensity={0}
        distance={0.4}
        decay={1.45}
        color="#ffbc69"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.025}
        shadow-camera-near={0.08}
        shadow-camera-far={5.8}
      />

      {/* Focused downward tabletop warm pool directly centered under the bulb */}
      <primitive object={spotTarget} />
      <spotLight
        ref={spotRef}
        target={spotTarget}
        position={[0.548, 1.14, -0.148]}
        angle={0.2}
        penumbra={0.85}
        intensity={0}
        distance={0.35}
        decay={1.6}
        color="#ffd094"
      />

      {/* 2. CRT Screen Light Source (projects straight forward +Z out of CRT glass onto keyboard, chair & floor) */}
      <primitive object={crtTarget} />
      <spotLight
        ref={crtSpotRef}
        target={crtTarget}
        position={[config.compX - 0.015, config.compY + 0.278, config.compZ + 0.145]}
        angle={0.92}
        penumbra={0.86}
        intensity={0}
        distance={3.6}
        decay={1.55}
        color="#7ceee8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-camera-near={0.12}
        shadow-camera-far={4.0}
      />
      <pointLight
        ref={crtFillRef}
        position={[config.compX - 0.015, config.compY + 0.278, config.compZ + 0.16]}
        intensity={0}
        distance={1.35}
        decay={1.8}
        color="#a6f7f2"
      />

      {/* 3. Laptop Screen Light Source (subtle warm YouTube Music glow on left desk & floor) */}
      <pointLight
        ref={lapLightRef}
        position={[config.lapX + 0.06, config.lapY + 0.18, config.lapZ + 0.08]}
        intensity={0}
        distance={1.8}
        decay={1.7}
        color="#ff9b7a"
      />

      {/* Floating Organic Wooden Floor Island */}
      <DioramaFloorIsland isNight={isNight} />
    </>
  );
}

const MODEL_MANIFEST = [
  { key: 'desk', label: 'Desk & Lamp Set' },
  { key: 'crt', label: 'CRT Monitor & PC Base' },
  { key: 'keyboard', label: 'Amiga 500 Keyboard & Mouse' },
  { key: 'laptop', label: 'Zennetz 90s Notebook' },
  { key: 'case', label: 'PSX PC Tower Case' },
  { key: 'plant', label: 'Ficus Elastica Tineke' },
  { key: 'painting', label: 'Framed Wall Painting' },
];

function LoadingOverlay({ loadedModels }) {
  const { active, progress } = useProgress();
  const [hidden, setHidden] = useState(false);

  const loadedCount = loadedModels.size;
  const allModelsReady = loadedCount >= MODEL_MANIFEST.length && !active;

  useEffect(() => {
    if (!allModelsReady) return;
    const id = setTimeout(() => setHidden(true), 560);
    return () => clearTimeout(id);
  }, [allModelsReady]);

  if (hidden) return null;

  const modelPct = Math.round((loadedCount / MODEL_MANIFEST.length) * 100);
  const displayPct = allModelsReady ? 100 : Math.min(99, Math.max(Math.round(progress * 0.65), modelPct));

  return (
    <div className={`scene-loader ${allModelsReady ? 'fade-out' : ''}`}>
      <div className="window scene-loader-window">
        <div className="title-bar">
          <div className="title-bar-text">Windows 98 3D — System Boot</div>
        </div>
        <div className="window-body" style={{ padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
            <b style={{ fontSize: '12px' }}>Đang khởi tạo bàn làm việc 3D...</b>
            <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '11px', fontWeight: 700 }}>
              {displayPct}%
            </span>
          </div>

          <div className="loader-checklist">
            {MODEL_MANIFEST.map((m) => {
              const done = loadedModels.has(m.key);
              return (
                <div key={m.key} className="loader-item">
                  <span>{m.label}</span>
                  <span className={done ? 'ok' : 'wait'}>{done ? '[ OK ]' : '[ ... ]'}</span>
                </div>
              );
            })}
          </div>

          <div className="progress-indicator segmented">
            <span className="progress-indicator-bar" style={{ width: `${displayPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Isolated HUD clock so ticking every second NEVER re-renders Scene3D / WebGL Canvas!
function HudClock() {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  useEffect(() => {
    const id = setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <div className="hud-badge">{clock}</div>;
}

// Monochrome vintage pixel-style SVG weather icon (0 colorful emojis)
function WeatherGlyph({ code }) {
  // WMO weather codes: 0-1 Clear, 2-3 Cloudy, 45-48 Fog, 51-67/80-82 Rain, 95-99 Storm
  if (code >= 95) {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 9h8a2.5 2.5 0 0 0 0-5h-.5A3.5 3.5 0 0 0 4.5 5 2 2 0 0 0 4 9Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8.5 9.5 6.5 13h2l-1 2.5 3.5-4h-2l1-2Z" fill="currentColor" />
      </svg>
    );
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 9h8a2.5 2.5 0 0 0 0-5h-.5A3.5 3.5 0 0 0 4.5 5 2 2 0 0 0 4 9Z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5.5 11.5v2.5M8.5 11.5v2.5M11.5 11.5v2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      </svg>
    );
  }
  if (code >= 2) {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 11.5h8.2a2.5 2.5 0 0 0 0-5h-.6A3.6 3.6 0 0 0 4.5 7.2 2.2 2.2 0 0 0 4 11.5Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

// Isolated IP-based live weather badge (never re-renders WebGL Canvas!)
function HudWeather() {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadWeather() {
      try {
        let city = '';
        let lat = null;
        let lon = null;

        // Primary IP geolocation
        try {
          const r1 = await fetch('https://ipwho.is/');
          const d1 = await r1.json();
          if (d1?.success && typeof d1.latitude === 'number') {
            city = d1.city || d1.region || d1.country || '';
            lat = d1.latitude;
            lon = d1.longitude;
          }
        } catch {
          // fallback below
        }

        // Fallback IP geolocation
        if (lat === null || lon === null) {
          const r2 = await fetch('https://get.geojs.io/v1/ip/geo.json');
          const d2 = await r2.json();
          if (d2?.latitude && d2?.longitude) {
            city = d2.city || d2.region || d2.country || '';
            lat = Number(d2.latitude);
            lon = Number(d2.longitude);
          }
        }

        if (lat === null || lon === null || cancelled) return;

        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`
        );
        const wData = await wRes.json();
        const temp = wData?.current?.temperature_2m;
        const code = wData?.current?.weather_code ?? 0;

        if (!cancelled && typeof temp === 'number') {
          setWeather({
            city: city.toUpperCase(),
            temp: Math.round(temp),
            code,
          });
        }
      } catch {
        // Fail silently if offline or blocked
      }
    }
    loadWeather();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!weather) return null;

  return (
    <div
      className="hud-badge"
      title={`Thời tiết hiện tại theo IP tại ${weather.city}`}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
    >
      <WeatherGlyph code={weather.code} />
      <span>
        {weather.temp}°C{weather.city ? ` · ${weather.city}` : ''}
      </span>
    </div>
  );
}

export default function Scene3D({ onSwitchTo2D }) {
  const rootRef = useRef();
  const [focusTarget, setFocusTarget] = useState(null); // null | 'crt' | 'laptop'
  const [isNight, setIsNight] = useState(true);
  const [powerOn, setPowerOn] = useState(false);
  const [loadedModels, setLoadedModels] = useState(() => new Set());
  const [lampWave, setLampWave] = useState(null);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const [bgmOn, setBgmOn] = useState(() => isBgmPlaying());
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 || window.innerHeight > window.innerWidth : false
  );
  const config = DEFAULT_CONFIG;

  useEffect(() => {
    const unsub = subscribeBgmState(setBgmOn);
    // Start gentle ambient BGM automatically on the visitor's very first interaction (if enabled)
    const unlockBgm = () => {
      startAmbientBgm();
      window.removeEventListener('pointerdown', unlockBgm);
      window.removeEventListener('keydown', unlockBgm);
    };
    window.addEventListener('pointerdown', unlockBgm, { passive: true });
    window.addEventListener('keydown', unlockBgm, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlockBgm);
      window.removeEventListener('keydown', unlockBgm);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsPortrait(window.innerWidth <= 768 || window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleBgm = () => {
    const next = !bgmOn;
    setBgmEnabled(next);
    setBgmOn(next);
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) playUiClick();
  };

  const markModelLoaded = useMemo(
    () => (name) => {
      setLoadedModels((prev) => {
        if (prev.has(name)) return prev;
        const next = new Set(prev);
        next.add(name);
        return next;
      });
    },
    []
  );

  const toggleNightWithWave = () => {
    setIsNight((prev) => {
      const next = !prev;
      playLampSwitch(next);
      setLampWave({ key: Date.now(), toNight: next });
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && focusTarget) {
        setFocusTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusTarget]);

  const bgColor = isNight ? '#1f1314' : '#d4cec6';

  const last3dFocusRef = useRef(0);
  const trigger3dFocus = (targetId) => {
    last3dFocusRef.current = Date.now();
    if (!targetId) {
      setFocusTarget(null);
      return;
    }
    playUiClick();
    setFocusTarget((cur) => (cur === targetId ? null : targetId));
  };

  return (
    <div
      ref={rootRef}
      className="scene3d-root"
      style={{ backgroundColor: bgColor }}
      onClick={() => {
        // Ignore the bubbled DOM click that just triggered a 3D mesh focus!
        if (Date.now() - last3dFocusRef.current < 180) return;
        if (focusTarget) setFocusTarget(null);
      }}
    >
      <LoadingOverlay loadedModels={loadedModels} />

      {/* Subtle vintage analog film grain ("cát mờ") + soft warm vignette */}
      <div
        className={`vintage-film-overlay ${focusTarget ? 'is-focused' : ''} ${isNight ? 'is-night' : 'is-day'}`}
        aria-hidden="true"
      />
      <div
        className={`vintage-vignette-overlay ${focusTarget ? 'is-focused' : ''} ${isNight ? 'is-night' : 'is-day'}`}
        aria-hidden="true"
      />

      {/* Radiating light pulse wave when toggling Day/Night */}
      {lampWave && (
        <div
          key={lampWave.key}
          className={`lamp-wave-fx ${lampWave.toNight ? 'to-night' : 'to-day'}`}
          onAnimationEnd={() => setLampWave(null)}
        />
      )}

      {/* --- Top-Left Minimalist Monochrome Retro HUD (No colorful modern emojis) --- */}
      <div
        className="hud-overlay"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hud-badge">TRẦN PHAN MINH THUẬN</div>
        <div className="hud-badge sub">SOFTWARE ENGINEERING</div>
        <div className="hud-controls">
          <HudClock />
          <HudWeather />
          <button
            type="button"
            className={`hud-btn ${isNight ? 'active' : ''}`}
            onClick={toggleNightWithWave}
            title="Bật / Tắt đèn (Chế độ Ngày / Đêm)"
          >
            {isNight ? 'NIGHT' : 'DAY'}
          </button>
          <button
            type="button"
            className={`hud-btn ${bgmOn ? 'active' : ''}`}
            onClick={toggleBgm}
            aria-label={bgmOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={bgmOn ? 'Nhạc nền đang phát (bấm để tắt)' : 'Bấm để bật nhạc nền du dương'}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 8px' }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 6h3l4-3v10l-4-3H2V6Z" fill="currentColor" />
              {bgmOn ? (
                <>
                  <path d="M11 5.5c1.1.9 1.1 4.1 0 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  <path d="M13 3.5c2 1.8 2 7.2 0 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                </>
              ) : (
                <path d="M11.5 5.5 15 10.5M15 5.5l-3.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              )}
            </svg>
          </button>
          <button
            type="button"
            className={`hud-btn ${sfxOn ? '' : 'active'}`}
            onClick={toggleSfx}
            title="Bật / Tắt âm thanh hiệu ứng retro"
          >
            {sfxOn ? 'SFX: ON' : 'SFX: OFF'}
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              playUiClick();
              onSwitchTo2D();
            }}
            title="Mở Win98 OS toàn màn hình 2D"
          >
            2D FULL
          </button>
        </div>
      </div>

      {/* Mobile-only quick touch bar (hidden on desktop) */}
      <div
        className="mobile-quick-bar"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {focusTarget && (
          <button
            type="button"
            className="hud-btn active"
            onClick={() => {
              playUiClick();
              setFocusTarget(null);
            }}
          >
            ← 360°
          </button>
        )}
        <button
          type="button"
          className="hud-btn"
          onClick={() => {
            playUiClick();
            onSwitchTo2D();
          }}
        >
          Mở Win98 2D Toàn Màn Hình
        </button>
      </div>

      {/* --- 3D Canvas (performance-tuned: dpr <= 1.5, 1024 shadows, baked ContactShadows) --- */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        eventSource={rootRef}
        eventPrefix="client"
        camera={{
          position: isPortrait ? [1.85, 2.35, 4.35] : [1.35, 1.95, 2.85],
          fov: isPortrait ? 42 : 36,
          near: 0.05,
          far: 45,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isNight ? config.exposure * 0.92 : config.exposure,
        }}
      >
        <AnimatedSceneLighting isNight={isNight} powerOn={powerOn} config={config} />

        {/* 100% local procedural Environment (0 external CDN fetch = zero lag on slow networks!) */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.8} color="#fff5e6" position={[0, 4, 2]} rotation={[Math.PI / 3, 0, 0]} scale={[8, 4, 1]} />
          <Lightformer form="rect" intensity={0.9} color="#ffd7aa" position={[4, 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={0.7} color="#dbeafe" position={[-4, 2, -2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} />
        </Environment>

        <Suspense fallback={null}>
          <DeskModel
            isNight={isNight}
            onToggleNight={toggleNightWithWave}
            chairRotY={config.chairRotY}
            config={config}
            onFocusPhoto={trigger3dFocus}
            onLoaded={markModelLoaded}
          />
        </Suspense>

        <DeskCables config={config} />

        <Suspense fallback={null}>
          <ComputerWithOS
            config={config}
            isFocused={focusTarget === 'crt'}
            onFocusScreen={() => setFocusTarget('crt')}
            powerOn={powerOn}
            onTogglePower={setPowerOn}
            onLoaded={markModelLoaded}
          />
        </Suspense>

        <Suspense fallback={null}>
          <KeyboardMouseModel config={config} onLoaded={markModelLoaded} />
        </Suspense>

        <Suspense fallback={null}>
          <LaptopModel
            config={config}
            isFocused={focusTarget === 'laptop'}
            onFocusLaptop={() => setFocusTarget('laptop')}
            onLoaded={markModelLoaded}
          />
        </Suspense>

        <Suspense fallback={null}>
          <PcCaseModel config={config} powerOn={powerOn} onTogglePower={setPowerOn} onLoaded={markModelLoaded} />
        </Suspense>

        <Suspense fallback={null}>
          <PlantModel config={config} onLoaded={markModelLoaded} />
        </Suspense>

        <Suspense fallback={null}>
          <FramedPaintingModel
            config={config}
            onFocusPainting={() => trigger3dFocus('painting')}
            onLoaded={markModelLoaded}
          />
        </Suspense>

        {/* Bake soft floor contact shadow ONLY after all 6 GLB models have mounted (constant props = never re-bakes on Day/Night!) */}
        {loadedModels.size >= MODEL_MANIFEST.length && (
          <ContactShadows
            frames={1}
            resolution={512}
            position={[0.18, 0.002, 0.18]}
            opacity={0.48}
            scale={3.6}
            blur={1.8}
            far={2.2}
          />
        )}

        <CameraRig focusTarget={focusTarget} config={config} isPortrait={isPortrait} />
      </Canvas>
    </div>
  );
}

useGLTF.preload('/models/desk_set.glb');
useGLTF.preload('/models/retro_style_computer.glb');
useGLTF.preload('/models/commodore_amiga_500__computer.glb');
useGLTF.preload('/models/zennetz_90s_notebook.glb');
useGLTF.preload('/models/psx_computer_case.glb');
useGLTF.preload('/models/ficus_elastica.glb?v=2');
useGLTF.preload('/models/framed_painting.glb');
