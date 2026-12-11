import React, { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useCardFrame, type CardEvent, type CardRuntime } from '../../../runtime';
import { getTerrainHeight, getTerrainSlopeTilt } from '../utils/terrainMath';

export interface VillagePropsSectionProps {
  visible: boolean;
  cabinWindowGlow: number;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

interface CottageProps {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  windowGlow: number;
}

const WinterCottage: React.FC<CottageProps> = ({
  position,
  rotationY,
  scale = 1.0,
  windowGlow,
}) => {
  const [x, , z] = position;
  const groundY = getTerrainHeight(x, z);
  const { tiltX, tiltZ } = getTerrainSlopeTilt(x, z);

  const glowIntensity = Math.max(0.2, windowGlow);

  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.53, 0);
    shape.lineTo(0.53, 0);
    shape.lineTo(0, 0.46);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.46,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-0.73, 0.8, 0);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      gableGeo.dispose();
    };
  }, [gableGeo]);

  return (
    <group
      position={[x, groundY - 0.04, z]}
      rotation={[tiltX * 0.4, rotationY, tiltZ * 0.4]}
      scale={scale}
    >
      <mesh position={[0, 0.02, 0]} scale={[1.25, 0.16, 1.02]}>
        <sphereGeometry args={[1.0, 20, 14]} />
        <meshStandardMaterial color="#58718f" roughness={0.88} />
      </mesh>

      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[1.46, 0.72, 1.06]} />
        <meshStandardMaterial color="#2c403e" roughness={0.85} />
      </mesh>

      <mesh geometry={gableGeo}>
        <meshStandardMaterial color="#2a3d3b" roughness={0.86} />
      </mesh>

      {[
        [-0.72, 0.44, 0.52],
        [0.72, 0.44, 0.52],
        [-0.72, 0.44, -0.52],
        [0.72, 0.44, -0.52],
      ].map(([px, py, pz], idx) => (
        <mesh key={idx} position={[px, py, pz]}>
          <boxGeometry args={[0.07, 0.74, 0.07]} />
          <meshStandardMaterial color="#91a8be" roughness={0.82} />
        </mesh>
      ))}

      <group position={[0, 1.02, 0.31]} rotation={[0.715, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.64, 0.06, 0.86]} />
          <meshStandardMaterial color="#2d3b46" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[1.66, 0.075, 0.88]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.78} />
        </mesh>
      </group>
      <group position={[0, 1.02, -0.31]} rotation={[-0.715, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.64, 0.06, 0.86]} />
          <meshStandardMaterial color="#2d3b46" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[1.66, 0.075, 0.88]} />
          <meshStandardMaterial color="#cfe0f3" roughness={0.78} />
        </mesh>
      </group>
      <mesh position={[0, 1.31, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.068, 0.068, 1.66, 10]} />
        <meshStandardMaterial color="#e5f0fc" roughness={0.75} />
      </mesh>

      <group position={[0.04, 1.12, 0.32]}>
        <mesh>
          <boxGeometry args={[0.38, 0.28, 0.34]} />
          <meshStandardMaterial color="#314644" roughness={0.84} />
        </mesh>
        <mesh position={[-0.1, 0.21, 0.02]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.28, 0.05, 0.42]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.76} />
        </mesh>
        <mesh position={[0.1, 0.21, 0.02]} rotation={[0, 0, -0.55]}>
          <boxGeometry args={[0.28, 0.05, 0.42]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.01, 0.175]}>
          <planeGeometry args={[0.22, 0.18]} />
          <meshStandardMaterial
            color="#ffd88a"
            emissive="#ffaa33"
            emissiveIntensity={glowIntensity * 1.45}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.01, 0.18]}>
          <boxGeometry args={[0.24, 0.02, 0.015]} />
          <meshStandardMaterial color="#3a2b24" />
        </mesh>
        <mesh position={[0, 0.01, 0.18]}>
          <boxGeometry args={[0.02, 0.2, 0.015]} />
          <meshStandardMaterial color="#3a2b24" />
        </mesh>
      </group>

      <group position={[0.45, 1.38, -0.14]}>
        <mesh>
          <boxGeometry args={[0.22, 0.42, 0.22]} />
          <meshStandardMaterial color="#64748b" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.26, 0.06, 0.26]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.8} />
        </mesh>
      </group>

      <group position={[-0.38, 0.36, 0.54]}>
        <mesh>
          <boxGeometry args={[0.26, 0.48, 0.05]} />
          <meshStandardMaterial color="#5c3322" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.11, 0.03]}>
          <planeGeometry args={[0.16, 0.14]} />
          <meshStandardMaterial
            color="#ffe099"
            emissive="#ffaa33"
            emissiveIntensity={glowIntensity * 1.35}
          />
        </mesh>
        <mesh position={[-0.08, 0.31, 0.1]} rotation={[0, 0, 0.48]}>
          <boxGeometry args={[0.24, 0.04, 0.3]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.78} />
        </mesh>
        <mesh position={[0.08, 0.31, 0.1]} rotation={[0, 0, -0.48]}>
          <boxGeometry args={[0.24, 0.04, 0.3]} />
          <meshStandardMaterial color="#dce9f8" roughness={0.78} />
        </mesh>
        <mesh position={[0.18, 0.18, 0.04]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial
            color="#fff3c4"
            emissive="#ffb347"
            emissiveIntensity={glowIntensity * 2.0}
          />
        </mesh>
      </group>

      <group position={[0.28, 0.43, 0.535]}>
        <mesh>
          <boxGeometry args={[0.38, 0.32, 0.03]} />
          <meshStandardMaterial color="#9eb4c8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.32, 0.26]} />
          <meshStandardMaterial
            color="#ffdf94"
            emissive="#ffaa33"
            emissiveIntensity={glowIntensity * 1.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.33, 0.024, 0.015]} />
          <meshStandardMaterial color="#402b22" />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.024, 0.27, 0.015]} />
          <meshStandardMaterial color="#402b22" />
        </mesh>
      </group>

      <group position={[0.735, 0.45, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.32, 0.03]} />
          <meshStandardMaterial color="#9eb4c8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.3, 0.26]} />
          <meshStandardMaterial
            color="#ffdf94"
            emissive="#ffaa33"
            emissiveIntensity={glowIntensity * 1.45}
          />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.31, 0.024, 0.015]} />
          <meshStandardMaterial color="#402b22" />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.024, 0.27, 0.015]} />
          <meshStandardMaterial color="#402b22" />
        </mesh>
      </group>

      <group position={[-0.735, 0.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.32, 0.28, 0.03]} />
          <meshStandardMaterial color="#9eb4c8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.26, 0.22]} />
          <meshStandardMaterial
            color="#ffdf94"
            emissive="#ffaa33"
            emissiveIntensity={glowIntensity * 1.35}
          />
        </mesh>
      </group>

      {[-0.36, 0.36].map((wx, idx) => (
        <group key={idx} position={[wx, 0.44, -0.535]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <boxGeometry args={[0.34, 0.3, 0.03]} />
            <meshStandardMaterial color="#9eb4c8" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.28, 0.24]} />
            <meshStandardMaterial
              color="#ffdf94"
              emissive="#ffaa33"
              emissiveIntensity={glowIntensity * 1.4}
            />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.29, 0.022, 0.015]} />
            <meshStandardMaterial color="#402b22" />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.022, 0.25, 0.015]} />
            <meshStandardMaterial color="#402b22" />
          </mesh>
        </group>
      ))}

      {[
        { pos: [0.82, 0.16, 0.48] as [number, number, number], s: 0.24 },
        { pos: [-0.78, 0.13, 0.56] as [number, number, number], s: 0.18 },
        { pos: [0.64, 0.14, 0.62] as [number, number, number], s: 0.16 },
      ].map((b, i) => (
        <mesh key={i} position={b.pos}>
          <coneGeometry args={[b.s, b.s * 1.85, 9]} />
          <meshStandardMaterial color="#a6bed6" roughness={0.85} />
        </mesh>
      ))}

      <pointLight
        position={[0.1, 0.55, 0.95]}
        color="#ffb347"
        intensity={glowIntensity * 1.45}
        distance={4.2}
        decay={2}
      />
    </group>
  );
};

const FluffySnowman: React.FC<{ runtime: CardRuntime }> = ({ runtime }) => {
  const groupRef = useRef<THREE.Group>(null);
  const x = -2.12;
  const z = -0.42;
  const baseY = getTerrainHeight(x, z);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    if (!groupRef.current || runtime.reducedMotion) return;
    groupRef.current.rotation.z = Math.sin(elapsedSeconds * 1.35) * 0.032;
    groupRef.current.position.y = baseY - 0.03 + Math.sin(elapsedSeconds * 2.1) * 0.012;
  });

  return (
    <group
      ref={groupRef}
      position={[x, baseY - 0.03, z]}
      rotation={[0, 0.34, 0]}
      scale={0.86}
    >
      <mesh position={[0, 0.02, 0]} scale={[1.05, 0.14, 1.05]}>
        <sphereGeometry args={[0.45, 16, 12]} />
        <meshStandardMaterial color="#6782a0" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.24, 0.44, 0.46, 20]} />
        <meshStandardMaterial color="#edf4fc" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.065, 10, 22]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.54, 0]} scale={[1, 0.92, 0.95]}>
        <sphereGeometry args={[0.29, 20, 16]} />
        <meshStandardMaterial color="#f2f7fd" roughness={0.8} />
      </mesh>

      <group position={[-0.28, 0.56, 0.03]} rotation={[0, 0, 0.65]}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.055, 0.14, 6, 10]} />
          <meshStandardMaterial color="#eef5fd" roughness={0.82} />
        </mesh>
        <mesh position={[-0.19, 0, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.28, 0.56, 0.03]} rotation={[0, 0, -0.58]}>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.055, 0.14, 6, 10]} />
          <meshStandardMaterial color="#eef5fd" roughness={0.82} />
        </mesh>
        <mesh position={[0.19, 0, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
      </group>

      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2 + 0.08, 0, 0]}>
        <torusGeometry args={[0.21, 0.055, 10, 20]} />
        <meshStandardMaterial color="#e6effa" roughness={0.85} />
      </mesh>
      <mesh position={[0.11, 0.62, 0.2]} rotation={[0.15, 0, -0.18]}>
        <boxGeometry args={[0.08, 0.24, 0.035]} />
        <meshStandardMaterial color="#e6effa" roughness={0.85} />
      </mesh>

      <group position={[0, 0.96, 0.02]} rotation={[-0.08, 0.12, 0.04]}>
        <mesh>
          <sphereGeometry args={[0.24, 22, 18]} />
          <meshStandardMaterial color="#f8fbff" roughness={0.76} />
        </mesh>
        <mesh position={[-0.085, 0.05, 0.215]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#161f2b" roughness={0.2} />
        </mesh>
        <mesh position={[0.085, 0.05, 0.215]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#161f2b" roughness={0.2} />
        </mesh>
        <mesh position={[-0.13, -0.02, 0.195]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#f9a8ba" roughness={0.85} />
        </mesh>
        <mesh position={[0.13, -0.02, 0.195]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#f9a8ba" roughness={0.85} />
        </mesh>
        <mesh position={[0.01, 0.015, 0.27]} rotation={[Math.PI / 2 - 0.12, 0, -0.15]}>
          <coneGeometry args={[0.032, 0.14, 10]} />
          <meshStandardMaterial color="#f97316" roughness={0.65} />
        </mesh>
        <group position={[-0.03, 0.16, -0.04]} rotation={[-0.25, 0, 0.24]}>
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.21, 0.048, 10, 22]} />
            <meshStandardMaterial color="#eff5fc" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <sphereGeometry args={[0.2, 18, 14]} />
            <meshStandardMaterial color="#e5effa" roughness={0.86} />
          </mesh>
          <mesh position={[-0.04, 0.3, -0.04]}>
            <sphereGeometry args={[0.115, 16, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const RedEnvelopeCenterpiece: React.FC<{
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}> = ({ runtime, emit }) => {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const sparkGroupRef = useRef<THREE.Group>(null);
  const [burstTimer, setBurstTimer] = useState<number>(0);
  const burstProgressRef = useRef<number>(0);

  const x = 0;
  const z = 0.25;
  const groundY = getTerrainHeight(x, z);

  const sparkSeeds = useMemo(() => {
    return Array.from({ length: 16 }, (_, idx) => {
      const ang = (idx / 16) * Math.PI * 2;
      return {
        vx: Math.cos(ang) * (0.45 + (idx % 3) * 0.22),
        vy: 0.9 + (idx % 4) * 0.32,
        vz: Math.sin(ang) * (0.45 + (idx % 3) * 0.22),
        color: idx % 2 === 0 ? '#fde047' : '#bae6fd',
      };
    });
  }, []);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (groupRef.current && !runtime.reducedMotion) {
      groupRef.current.position.y = groundY + 0.26 + Math.sin(elapsedSeconds * 1.8) * 0.014;
    }

    if (burstTimer > 0 && sparkGroupRef.current) {
      burstProgressRef.current += deltaSeconds;
      const t = burstProgressRef.current;
      sparkGroupRef.current.children.forEach((child, idx) => {
        const s = sparkSeeds[idx];
        if (!s) return;
        const life = Math.min(1, t / 1.4);
        child.position.set(s.vx * t, s.vy * t - 0.55 * t * t, s.vz * t);
        const sc = Math.max(0.001, (1 - life) * 1.15);
        child.scale.setScalar(sc);
      });
      if (t >= 1.45) {
        setBurstTimer(0);
        burstProgressRef.current = 0;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    burstProgressRef.current = 0;
    setBurstTimer((c) => c + 1);
    emit({ type: 'interaction', name: 'envelope-clicked', stageId: 'card-25' });
  };

  return (
    <group>
      <mesh position={[x, groundY + 0.01, z]} scale={[0.82, 0.12, 0.45]}>
        <sphereGeometry args={[0.68, 16, 12]} />
        <meshStandardMaterial color="#5b7594" roughness={0.88} />
      </mesh>

      <group
        ref={groupRef}
        position={[x, groundY + 0.26, z]}
        rotation={[-0.36, 0.04, 0]}
        onClick={handleClick}
        onPointerOver={() => {
          if (gl.domElement) gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (gl.domElement) gl.domElement.style.cursor = 'grab';
        }}
      >
        <mesh>
          <boxGeometry args={[0.98, 0.58, 0.065]} />
          <meshStandardMaterial color="#9e111b" roughness={0.52} metalness={0.08} />
        </mesh>

        <mesh position={[0, 0.282, 0.036]}>
          <boxGeometry args={[0.98, 0.018, 0.012]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.282, 0.036]}>
          <boxGeometry args={[0.98, 0.018, 0.012]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
        </mesh>

        <mesh position={[-0.245, 0.14, 0.037]} rotation={[0, 0, -0.52]}>
          <boxGeometry args={[0.56, 0.014, 0.012]} />
          <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.24} />
        </mesh>
        <mesh position={[0.245, 0.14, 0.037]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.56, 0.014, 0.012]} />
          <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.24} />
        </mesh>

        {[
          [-0.44, -0.24],
          [0.44, -0.24],
          [-0.44, 0.24],
          [0.44, 0.24],
        ].map(([cx, cy], idx) => (
          <mesh key={idx} position={[cx, cy, 0.036]}>
            <boxGeometry args={[0.09, 0.06, 0.012]} />
            <meshStandardMaterial color="#d97706" metalness={0.72} roughness={0.28} />
          </mesh>
        ))}

        <group position={[0, 0.01, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.095, 0.105, 0.025, 22]} />
            <meshStandardMaterial color="#ef4444" roughness={0.35} metalness={0.12} />
          </mesh>
          <mesh position={[0, 0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.072, 0.011, 8, 22]} />
            <meshStandardMaterial color="#fca5a5" roughness={0.3} />
          </mesh>
        </group>

        <pointLight position={[0, 0.15, 0.45]} color="#ff6b6b" intensity={0.85} distance={2.8} decay={2} />

        {burstTimer > 0 && (
          <group ref={sparkGroupRef} position={[0, 0.12, 0.1]}>
            {sparkSeeds.map((s, idx) => (
              <mesh key={idx}>
                <octahedronGeometry args={[0.045, 0]} />
                <meshBasicMaterial color={s.color} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};

export const VillageProps: React.FC<VillagePropsSectionProps> = ({
  visible,
  cabinWindowGlow,
  runtime,
  emit,
}) => {
  if (!visible) return null;

  return (
    <group>
      <WinterCottage
        position={[-4.5, 0, -0.35]}
        rotationY={0.56}
        scale={0.78}
        windowGlow={cabinWindowGlow}
      />
      <WinterCottage
        position={[4.65, 0, 0.45]}
        rotationY={-0.74}
        scale={0.82}
        windowGlow={cabinWindowGlow}
      />
      <FluffySnowman runtime={runtime} />
      <RedEnvelopeCenterpiece runtime={runtime} emit={emit} />
    </group>
  );
};
