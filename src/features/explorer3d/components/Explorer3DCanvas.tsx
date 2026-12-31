import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js';
import { Line } from '@react-three/drei/core/Line.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
type OrbitControlsImpl = React.ComponentRef<typeof OrbitControls>;
import type {
  DestinationProfile,
  LandmarkRecord,
  OsmBuilding,
  OsmCityData,
  RouteResult,
} from '../types/index.ts';
import { latLngToLocalXZ, SCENE_SCALE } from '../utils/geo.ts';

interface Explorer3DCanvasProps {
  destination: DestinationProfile;
  osmData: OsmCityData | null;
  osmLoading: boolean;
  selectedLandmark: LandmarkRecord | null;
  onSelectLandmark: (landmark: LandmarkRecord) => void;
  selectedBuilding: OsmBuilding | null;
  onSelectBuilding: (building: OsmBuilding | null) => void;
  routeFrom: LandmarkRecord | null;
  routeTo: LandmarkRecord | null;
  routeResult: RouteResult | null;
  cinematicActive: boolean;
  cinematicPaused: boolean;
  resetSignal: number;
  showLabels: boolean;
  isDark: boolean;
  onFallbackTo2D: () => void;
}

// Detect WebGL2 + software GL renderer once per page load
function detectWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

// Error boundary so any unexpected GPU error falls back cleanly to 2D Map
class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; onFallback: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onFallback: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#09231E] text-white p-8 text-center">
          <h3 className="font-serif text-2xl font-bold mb-2">3D View Unavailable</h3>
          <p className="text-sm text-white/75 max-w-md mb-5">
            Your device could not initialize the interactive WebGL 3D view. You can continue exploring landmarks, routes, and heritage trails in the 2D OpenStreetMap view.
          </p>
          <button
            type="button"
            onClick={this.props.onFallback}
            className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#09231E] font-bold text-sm hover:brightness-105"
          >
            Switch to 2D Map View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Procedural studio environment reflection using Three.js RoomEnvironment
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const target = pmrem.fromScene(env, 0.04);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Procedural subtle architectural ground texture (zero external image files)
function useGroundTexture(isDark: boolean) {
  return useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = isDark ? '#0e1d26' : '#e6e1d5';
      ctx.fillRect(0, 0, size, size);

      // Subtle architectural survey grid
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(9,35,30,0.065)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= size; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
      }
      ctx.strokeStyle = isDark ? 'rgba(245,158,11,0.06)' : 'rgba(180,130,40,0.08)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [isDark]);
}

// Extruded real OpenStreetMap building footprint
function OsmBuildingMesh({
  building,
  originLat,
  originLng,
  isSelected,
  isDark,
  onSelect,
}: {
  building: OsmBuilding;
  originLat: number;
  originLng: number;
  isSelected: boolean;
  isDark: boolean;
  onSelect: () => void;
}) {
  const geometry = useMemo(() => {
    const rawPts = building.footprint
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng))
      .map(([lat, lng]) => latLngToLocalXZ(lat, lng, originLat, originLng, SCENE_SCALE));

    // Deduplicate adjacent vertices so ExtrudeGeometry never creates degenerate zero-area faces
    const pts: Array<[number, number]> = [];
    for (const pt of rawPts) {
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 0.02) {
        pts.push(pt);
      }
    }
    if (pts.length >= 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) <= 0.02) {
      pts.pop();
    }
    if (pts.length < 3) return null;

    let area2 = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      area2 += x1 * y2 - x2 * y1;
    }
    if (Math.abs(area2) < 0.01) return null;

    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], -pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], -pts[i][1]);
    }
    shape.closePath();

    const extrudedHeight = Math.max(0.45, Math.min(12, building.height * SCENE_SCALE * 1.15));
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: extrudedHeight,
      bevelEnabled: false,
    });
    // Rotate so extrusion rises along +Y from ground plane y=0
    geom.rotateX(-Math.PI / 2);
    geom.computeVertexNormals();
    return geom;
  }, [building, originLat, originLng]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
    };
  }, [geometry]);

  if (!geometry) return null;

  const baseColor = isSelected
    ? '#F59E0B'
    : isDark
    ? '#2b404e'
    : '#cfc7b5';

  return (
    <mesh
      geometry={geometry}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <meshStandardMaterial
        color={baseColor}
        roughness={isSelected ? 0.35 : 0.78}
        metalness={isSelected ? 0.25 : 0.05}
      />
    </mesh>
  );
}

// Composite multi-part architectural landmark monument (4-10 distinct sub-parts, flush at y=0)
function LandmarkMonument({
  landmark,
  positionXZ,
  isSelected,
  isRouteEnd,
  showLabel,
  onSelect,
}: {
  landmark: LandmarkRecord;
  positionXZ: [number, number];
  isSelected: boolean;
  isRouteEnd: boolean;
  showLabel: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const hScale = Math.max(0.85, Math.min(2.1, (landmark.heightMeters || 20) / 18));

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (isSelected ? 1.4 : 0.45);
    }
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const accentColor = isSelected ? '#F59E0B' : isRouteEnd ? '#10B981' : hovered ? '#FBBF24' : '#D4AF37';
  const bodyColor =
    landmark.category === 'Palace'
      ? '#EFE6D5'
      : landmark.category === 'Fort' || landmark.category === 'Gateway'
      ? '#B96A4D'
      : landmark.category === 'Temple'
      ? '#D9B182'
      : landmark.category === 'Nature'
      ? '#3F7D58'
      : '#F3EFE6';

  const roofColor =
    landmark.category === 'Temple'
      ? '#C07A3A'
      : landmark.category === 'Nature'
      ? '#25523B'
      : isSelected
      ? '#F59E0B'
      : '#D8C7A4';

  const isTowerStyle = landmark.category === 'Temple' || landmark.category === 'Monument';
  const isGateStyle = landmark.category === 'Gateway' || landmark.category === 'Fort';

  return (
    <group
      position={[positionXZ[0], 0, positionXZ[1]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stepped Plinth Base — sits flush at y = 0 */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.36, 3.4]} />
        <meshStandardMaterial color="#8A7E6B" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 0.22, 2.7]} />
        <meshStandardMaterial color="#B5A892" roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Architectural Primary & Secondary Silhouette */}
      {isGateStyle ? (
        <>
          <mesh position={[-0.9, 0.56 + 1.3 * hScale, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 2.6 * hScale, 1.35]} />
            <meshStandardMaterial color={bodyColor} roughness={0.72} metalness={0.05} />
          </mesh>
          <mesh position={[0.9, 0.56 + 1.3 * hScale, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 2.6 * hScale, 1.35]} />
            <meshStandardMaterial color={bodyColor} roughness={0.72} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.56 + 2.35 * hScale, 0]} castShadow>
            <boxGeometry args={[2.65, 0.65 * hScale, 1.3]} />
            <meshStandardMaterial color={bodyColor} roughness={0.68} metalness={0.08} />
          </mesh>
          {/* Twin chhatri finials */}
          <mesh position={[-0.85, 0.56 + 2.85 * hScale, 0]} castShadow>
            <sphereGeometry args={[0.38, 16, 12]} />
            <meshStandardMaterial color={roofColor} roughness={0.4} metalness={0.25} />
          </mesh>
          <mesh position={[0.85, 0.56 + 2.85 * hScale, 0]} castShadow>
            <sphereGeometry args={[0.38, 16, 12]} />
            <meshStandardMaterial color={roofColor} roughness={0.4} metalness={0.25} />
          </mesh>
        </>
      ) : landmark.category === 'Nature' ? (
        <>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.3, 1.0, 8]} />
            <meshStandardMaterial color="#5E4632" roughness={0.9} metalness={0} />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <coneGeometry args={[1.25, 1.9 * hScale, 9]} />
            <meshStandardMaterial color={bodyColor} roughness={0.82} metalness={0.02} />
          </mesh>
          <mesh position={[0.7, 1.35, 0.5]} castShadow>
            <dodecahedronGeometry args={[0.62, 0]} />
            <meshStandardMaterial color={roofColor} roughness={0.85} metalness={0.02} />
          </mesh>
          <mesh position={[-0.65, 1.25, -0.45]} castShadow>
            <dodecahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#2D6A4F" roughness={0.85} metalness={0.02} />
          </mesh>
        </>
      ) : (
        <>
          {/* Main sanctuary body */}
          <mesh position={[0, 0.56 + 1.05 * hScale, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 2.1 * hScale, 2.1]} />
            <meshStandardMaterial color={bodyColor} roughness={0.62} metalness={0.06} />
          </mesh>
          {/* Corner minarets / turrets */}
          {[
            [-1.15, -1.15],
            [1.15, -1.15],
            [-1.15, 1.15],
            [1.15, 1.15],
          ].map(([cx, cz], i) => (
            <mesh key={i} position={[cx, 0.56 + 1.1 * hScale, cz]} castShadow>
              <cylinderGeometry args={[0.14, 0.19, 2.2 * hScale, 10]} />
              <meshStandardMaterial color="#E6DEC8" roughness={0.58} metalness={0.08} />
            </mesh>
          ))}
          {/* Upper drum & dome or stepped shikhara */}
          {isTowerStyle && landmark.category === 'Temple' ? (
            <mesh position={[0, 0.56 + 2.85 * hScale, 0]} castShadow>
              <coneGeometry args={[1.05, 1.8 * hScale, 4]} />
              <meshStandardMaterial color={roofColor} roughness={0.48} metalness={0.18} />
            </mesh>
          ) : (
            <>
              <mesh position={[0, 0.56 + 2.22 * hScale, 0]} castShadow>
                <cylinderGeometry args={[0.88, 0.96, 0.45, 20]} />
                <meshStandardMaterial color={bodyColor} roughness={0.5} metalness={0.08} />
              </mesh>
              <mesh position={[0, 0.56 + 2.55 * hScale, 0]} castShadow>
                <sphereGeometry args={[0.92, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                <meshStandardMaterial color={roofColor} roughness={0.34} metalness={0.15} />
              </mesh>
            </>
          )}
          {/* Metallic finial spire */}
          <mesh position={[0, 0.56 + 3.65 * hScale, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.1, 0.75, 10]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.22} metalness={0.85} />
          </mesh>
        </>
      )}

      {/* Ground highlight halo ring */}
      <mesh ref={ringRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.15, isSelected ? 2.58 : 2.38, 36]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={isSelected ? 0.95 : hovered || isRouteEnd ? 0.78 : 0.42}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical gold selection beacon */}
      {(isSelected || isRouteEnd) && (
        <mesh position={[0, 4.8 * hScale, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 5.2, 8]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.55} />
        </mesh>
      )}

      {/* Crisp native Three.js sprite label (avoids React 19 nested createRoot/unmount race from Drei <Html>) */}
      {showLabel && (
        <LandmarkLabelSprite
          text={landmark.name}
          position={[0, 4.6 * hScale + 1.15, 0]}
          isSelected={isSelected}
          onSelect={onSelect}
        />
      )}
    </group>
  );
}

// Crisp HiDPI rounded-pill label rendered as a native WebGL sprite
function LandmarkLabelSprite({
  text,
  position,
  isSelected,
  onSelect,
}: {
  text: string;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { texture, scale } = useMemo(() => {
    const fontSize = 28;
    const padX = 24;
    const padY = 14;
    const radius = 16;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallback = new THREE.CanvasTexture(canvas);
      return { texture: fallback, scale: [6, 1.4, 1] as [number, number, number] };
    }

    const font = `600 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.font = font;
    const measured = Math.min(ctx.measureText(text).width, 460);
    const width = Math.ceil(measured + padX * 2);
    const height = fontSize + padY * 2;
    const dpr = 2;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Rounded pill background
    ctx.beginPath();
    ctx.moveTo(radius, 1);
    ctx.lineTo(width - radius, 1);
    ctx.quadraticCurveTo(width - 1, 1, width - 1, radius);
    ctx.lineTo(width - 1, height - radius);
    ctx.quadraticCurveTo(width - 1, height - 1, width - radius, height - 1);
    ctx.lineTo(radius, height - 1);
    ctx.quadraticCurveTo(1, height - 1, 1, height - radius);
    ctx.lineTo(1, radius);
    ctx.quadraticCurveTo(1, 1, radius, 1);
    ctx.closePath();

    ctx.fillStyle = isSelected ? '#FBBF24' : 'rgba(9, 35, 30, 0.92)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isSelected ? '#FDE68A' : 'rgba(251, 191, 36, 0.45)';
    ctx.stroke();

    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isSelected ? '#09231E' : '#F4F1EA';
    ctx.fillText(text, width / 2, height / 2 + 1, 460);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    const worldHeight = 1.45;
    const worldWidth = (width / height) * worldHeight;
    return { texture: tex, scale: [worldWidth, worldHeight, 1] as [number, number, number] };
  }, [text, isSelected]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite
      position={position}
      scale={scale}
      renderOrder={10}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}

// Smooth camera controller for landmark focus, reset, and Cinematic Exploration Mode
function CameraRig({
  controlsRef,
  destination,
  selectedLandmark,
  cinematicActive,
  cinematicPaused,
  resetSignal,
  landmarkPositions,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  destination: DestinationProfile;
  selectedLandmark: LandmarkRecord | null;
  cinematicActive: boolean;
  cinematicPaused: boolean;
  resetSignal: number;
  landmarkPositions: Array<{ landmark: LandmarkRecord; xz: [number, number] }>;
}) {
  const { camera } = useThree();
  const targetGoal = useRef(new THREE.Vector3(0, 1.5, 0));
  const posGoal = useRef(new THREE.Vector3(28, 24, 34));
  const desiredPosRef = useRef(new THREE.Vector3());
  const desiredTargetRef = useRef(new THREE.Vector3());
  const transitioning = useRef(true);
  const cinematicAngle = useRef(0);
  const lastDestId = useRef(destination.id);

  // Compute overview framing based on spread of landmarks
  const overviewPos = useMemo(() => {
    let maxDist = 24;
    landmarkPositions.forEach(({ xz }) => {
      const d = Math.hypot(xz[0], xz[1]);
      if (d > maxDist) maxDist = d;
    });
    const dist = Math.min(82, Math.max(30, maxDist * 1.45));
    return new THREE.Vector3(dist * 0.78, dist * 0.68, dist * 0.88);
  }, [landmarkPositions]);

  // Reset camera when destination changes or user clicks Reset
  useEffect(() => {
    if (lastDestId.current !== destination.id || resetSignal > 0) {
      targetGoal.current.set(0, 1.2, 0);
      posGoal.current.copy(overviewPos);
      transitioning.current = true;
      lastDestId.current = destination.id;
    }
  }, [destination.id, resetSignal, overviewPos]);

  // Smoothly focus clicked landmark
  useEffect(() => {
    if (!selectedLandmark || cinematicActive) return;
    const match = landmarkPositions.find((p) => p.landmark.id === selectedLandmark.id);
    if (!match) return;
    const [x, z] = match.xz;
    targetGoal.current.set(x, 1.8, z);
    posGoal.current.set(x + 14, 12, z + 16);
    transitioning.current = true;
  }, [selectedLandmark?.id, cinematicActive, landmarkPositions]);

  // Stop automated lerp immediately if the user grabs the controls
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancel = () => {
      transitioning.current = false;
    };
    controls.addEventListener('start', cancel);
    return () => {
      controls.removeEventListener('start', cancel);
    };
  }, [controlsRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const controls = controlsRef.current;
    if (!controls) return;

    if (cinematicActive && !cinematicPaused) {
      cinematicAngle.current += delta * 0.22;
      const focusIdx = Math.floor(cinematicAngle.current / (Math.PI * 0.8)) % Math.max(1, landmarkPositions.length);
      const focus = landmarkPositions[focusIdx];
      const fx = focus ? focus.xz[0] : 0;
      const fz = focus ? focus.xz[1] : 0;
      const orbitR = 24;
      desiredPosRef.current.set(
        fx + Math.cos(cinematicAngle.current) * orbitR,
        14 + Math.sin(cinematicAngle.current * 0.7) * 4,
        fz + Math.sin(cinematicAngle.current) * orbitR
      );
      desiredTargetRef.current.set(fx, 2.0, fz);
      camera.position.lerp(desiredPosRef.current, delta * 1.6);
      controls.target.lerp(desiredTargetRef.current, delta * 1.6);
      controls.update();
      return;
    }

    if (transitioning.current) {
      camera.position.lerp(posGoal.current, delta * 3.0);
      controls.target.lerp(targetGoal.current, delta * 3.0);
      controls.update();
      if (
        camera.position.distanceTo(posGoal.current) < 0.25 &&
        controls.target.distanceTo(targetGoal.current) < 0.25
      ) {
        transitioning.current = false;
      }
    }
  });

  return null;
}

function CitySceneContent({
  destination,
  osmData,
  selectedLandmark,
  onSelectLandmark,
  selectedBuilding,
  onSelectBuilding,
  routeFrom,
  routeTo,
  routeResult,
  cinematicActive,
  cinematicPaused,
  resetSignal,
  showLabels,
  isDark,
  isSoftwareGl,
}: Omit<Explorer3DCanvasProps, 'osmLoading' | 'onFallbackTo2D'> & { isSoftwareGl: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const groundTex = useGroundTexture(isDark);

  useEffect(() => {
    return () => {
      groundTex.dispose();
    };
  }, [groundTex]);

  // Project landmarks around destination center, clamping outliers so distant attractions stay visible on-stage
  const landmarkPositions = useMemo(() => {
    return destination.landmarks.map((lm, i) => {
      let [x, z] = latLngToLocalXZ(lm.latitude, lm.longitude, destination.latitude, destination.longitude, SCENE_SCALE);
      const dist = Math.hypot(x, z);
      // If a landmark is many kilometers away (e.g. Amber Fort or Sarnath), place it accurately along its true bearing on the outer horizon ring
      if (dist > 48) {
        const clamped = 42 + (i % 3) * 3;
        x = (x / dist) * clamped;
        z = (z / dist) * clamped;
      }
      return { landmark: lm, xz: [x, z] as [number, number] };
    });
  }, [destination]);

  // Road polylines from OSM
  const roadLines = useMemo(() => {
    if (!osmData || osmData.roads.length === 0) return [];
    return osmData.roads.slice(0, 120).map((road) => ({
      id: road.id,
      roadType: road.roadType,
      pts: road.points.map(([lat, lng]) => {
        const [x, z] = latLngToLocalXZ(lat, lng, destination.latitude, destination.longitude, SCENE_SCALE);
        return [x, 0.04, z] as [number, number, number];
      }),
    }));
  }, [osmData, destination]);

  // Active 3D route ribbon between two selected landmarks
  const routeLinePts = useMemo(() => {
    if (!routeFrom || !routeTo || routeFrom.id === routeTo.id) return null;
    if (routeResult?.routingAvailable && routeResult.geometry.length >= 2) {
      const pts: Array<[number, number, number]> = [];
      for (let i = 0; i < routeResult.geometry.length; i++) {
        const [lat, lng] = routeResult.geometry[i];
        const [x, z] = latLngToLocalXZ(lat, lng, destination.latitude, destination.longitude, SCENE_SCALE);
        if (Math.hypot(x, z) <= 68) {
          pts.push([x, 0.45, z]);
        }
      }
      if (pts.length >= 2) return pts;
    }
    const fromPos = landmarkPositions.find((p) => p.landmark.id === routeFrom.id)?.xz;
    const toPos = landmarkPositions.find((p) => p.landmark.id === routeTo.id)?.xz;
    if (!fromPos || !toPos) return null;
    const midX = (fromPos[0] + toPos[0]) / 2;
    const midZ = (fromPos[1] + toPos[1]) / 2;
    const arcHeight = Math.max(4, Math.hypot(toPos[0] - fromPos[0], toPos[1] - fromPos[1]) * 0.22);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fromPos[0], 0.8, fromPos[1]),
      new THREE.Vector3(midX, arcHeight, midZ),
      new THREE.Vector3(toPos[0], 0.8, toPos[1])
    );
    return curve.getPoints(32).map((v) => [v.x, v.y, v.z] as [number, number, number]);
  }, [routeFrom, routeTo, routeResult, landmarkPositions, destination]);

  const skyColor = isDark ? '#0b1822' : '#dce6e3';
  const fogColor = isDark ? '#0b1822' : '#dce6e3';

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, 65, 190]} />
      <StudioEnvironment />

      {/* Natural outdoor lighting rig */}
      <hemisphereLight args={[isDark ? '#8ab4f8' : '#fffdf5', isDark ? '#1a2f2a' : '#8d826e', isDark ? 0.65 : 0.9]} />
      <directionalLight
        position={[48, 64, 42]}
        intensity={isDark ? 1.25 : 1.75}
        color={isDark ? '#dbeafe' : '#fff3d6'}
        castShadow={!isSoftwareGl}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-75}
        shadow-camera-right={75}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
      />

      {/* Broad horizon ground plane fading cleanly into fog */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={() => onSelectBuilding(null)}
      >
        <circleGeometry args={[220, 64]} />
        <meshStandardMaterial map={groundTex} roughness={0.96} metalness={0.0} />
      </mesh>

      {/* OpenStreetMap roads */}
      {roadLines.map((road) => (
        <Line
          key={road.id}
          points={road.pts}
          color={
            road.roadType === 'primary' || road.roadType === 'secondary'
              ? isDark
                ? '#4e6775'
                : '#968b76'
              : isDark
              ? '#2e414c'
              : '#b8ae99'
          }
          lineWidth={road.roadType === 'primary' ? 2.4 : 1.2}
          transparent
          opacity={0.78}
        />
      ))}

      {/* Real OpenStreetMap extruded buildings */}
      {osmData?.buildings.map((b) => (
        <OsmBuildingMesh
          key={b.id}
          building={b}
          originLat={destination.latitude}
          originLng={destination.longitude}
          isSelected={selectedBuilding?.id === b.id}
          isDark={isDark}
          onSelect={() => onSelectBuilding(b)}
        />
      ))}

      {/* Curated composite architectural landmarks */}
      {landmarkPositions.map(({ landmark, xz }) => (
        <LandmarkMonument
          key={landmark.id}
          landmark={landmark}
          positionXZ={xz}
          isSelected={selectedLandmark?.id === landmark.id}
          isRouteEnd={routeFrom?.id === landmark.id || routeTo?.id === landmark.id}
          showLabel={showLabels}
          onSelect={() => onSelectLandmark(landmark)}
        />
      ))}

      {/* 3D Route connection */}
      {routeLinePts && (
        <Line
          points={routeLinePts}
          color="#F59E0B"
          lineWidth={3.5}
          dashed={!(routeResult?.routingAvailable)}
          dashSize={1.4}
          gapSize={1.0}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping={!isSoftwareGl}
        dampingFactor={0.07}
        minDistance={7}
        maxDistance={120}
        maxPolarAngle={Math.PI * 0.48}
        minPolarAngle={0.14}
      />

      <CameraRig
        controlsRef={controlsRef}
        destination={destination}
        selectedLandmark={selectedLandmark}
        cinematicActive={cinematicActive}
        cinematicPaused={cinematicPaused}
        resetSignal={resetSignal}
        landmarkPositions={landmarkPositions}
      />
    </>
  );
}

export default function Explorer3DCanvas(props: Explorer3DCanvasProps) {
  const webglInfo = useMemo(() => detectWebGL(), []);

  if (!webglInfo.supported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#09231E] text-white p-8 text-center">
        <h3 className="font-serif text-2xl font-bold mb-2">WebGL Not Available</h3>
        <p className="text-sm text-white/75 max-w-md mb-5">
          This browser does not support WebGL 3D graphics. Explore landmarks, distances, and walking routes in the 2D OpenStreetMap view instead.
        </p>
        <button
          type="button"
          onClick={props.onFallbackTo2D}
          className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#09231E] font-bold text-sm"
        >
          Open 2D Map View
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <SceneErrorBoundary onFallback={props.onFallbackTo2D}>
        <Canvas
          shadows={!webglInfo.isSoftwareGl}
          dpr={webglInfo.isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [34, 28, 38], fov: 44, near: 0.5, far: 420 }}
          gl={{
            antialias: !webglInfo.isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <CitySceneContent {...props} isSoftwareGl={webglInfo.isSoftwareGl} />
        </Canvas>
      </SceneErrorBoundary>

      {/* Honest coverage status pill (quiet, single line) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-md text-[11px] text-white/90">
          {props.osmLoading
            ? `Loading OpenStreetMap footprints for ${props.destination.name}...`
            : props.osmData?.status === 'osm-live'
            ? `3D City View · ${props.osmData.buildings.length} OSM buildings · ${props.osmData.roads.length} roads`
            : `3D Orientation View · Limited OSM footprints (switch to 2D Map for full streets)`}
        </div>
        {props.selectedBuilding && (
          <div className="pointer-events-auto px-3 py-1.5 rounded-lg bg-amber-400 text-[#09231E] text-[11px] font-semibold flex items-center gap-2 shadow-lg">
            <span>
              {props.selectedBuilding.name || props.selectedBuilding.buildingType || 'Mapped Building'}
              {props.selectedBuilding.height ? ` · ~${Math.round(props.selectedBuilding.height)} m` : ''}
            </span>
            <button
              type="button"
              onClick={() => props.onSelectBuilding(null)}
              className="underline font-bold"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
