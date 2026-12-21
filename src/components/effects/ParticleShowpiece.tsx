"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 2200;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;

  attribute float aSeed;
  attribute float aSize;

  varying float vMix;
  varying float vAlpha;

  void main() {
    float angle = uTime * 0.16 + aSeed * 6.28318;
    vec3 p = position;

    // Gentle swirling harmonic motion around a tilted orbital torus
    float swirl = 0.24 * sin(angle * 1.4 + p.x * 1.8) + 0.18 * cos(angle + p.z * 1.5);
    float c = cos(uTime * 0.11);
    float s = sin(uTime * 0.11);
    mat2 rot = mat2(c, -s, s, c);
    p.xz = rot * p.xz;
    p.y += swirl * 0.55;

    // Bend softly toward pointer position in NDC space
    vec2 toPointer = uPointer - p.xy * 0.28;
    float dist = length(toPointer);
    float pull = exp(-dist * 1.55) * 0.55;
    p.xy += toPointer * pull;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp((aSize * 26.0 * uPixelRatio) / max(-mvPosition.z, 1.0), 1.0, 9.0);

    vMix = clamp(0.5 + 0.5 * sin(aSeed * 6.28318 + uTime * 0.35 + p.x * 0.7), 0.0, 1.0);
    vAlpha = clamp(0.35 + 0.65 * (1.0 - smoothstep(1.8, 5.2, length(p))), 0.2, 0.92);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, 2.1);
    vec3 violet = vec3(0.545, 0.361, 0.965); // #8B5CF6
    vec3 cyan = vec3(0.133, 0.827, 0.933);   // #22D3EE
    vec3 color = mix(violet, cyan, vMix);

    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;

interface SwirlingFieldProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isActive: boolean;
}

function SwirlingParticleField({ pointerRef, isActive }: SwirlingFieldProps) {
  const { gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const timeRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const seeds = new Float32Array(PARTICLE_COUNT);
    const sizes = new Float32Array(PARTICLE_COUNT);

    // Deterministic pseudo-random generator for clean hydration/render stability
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = (i / PARTICLE_COUNT) * Math.PI * 2;
      const arm = i % 3;
      const radius = 1.15 + rand() * 1.45;
      const spiral = t * 2.2 + (arm * Math.PI * 2) / 3;
      const spread = (rand() - 0.5) * 0.58;

      const x = Math.cos(spiral) * radius + spread * 0.45;
      const y = (rand() - 0.5) * 1.1 + Math.sin(spiral * 1.5) * 0.45;
      const z = Math.sin(spiral) * radius + spread * 0.45;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      seeds[i] = rand();
      sizes[i] = 0.65 + rand() * 1.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!isActive || !pointsRef.current) return;
    const shaderMat = pointsRef.current.material as THREE.ShaderMaterial;
    timeRef.current += Math.min(delta, 0.05);
    smoothPointer.current.x += (pointerRef.current.x - smoothPointer.current.x) * 0.06;
    smoothPointer.current.y += (pointerRef.current.y - smoothPointer.current.y) * 0.06;
    if (shaderMat.uniforms.uTime) {
      shaderMat.uniforms.uTime.value = timeRef.current;
    }
    if (shaderMat.uniforms.uPointer?.value instanceof THREE.Vector2) {
      shaderMat.uniforms.uPointer.value.copy(smoothPointer.current);
    }
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      rotation={[0.38, 0.15, -0.18]}
    />
  );
}

interface ParticleShowpieceProps {
  isActive: boolean;
}

export default function ParticleShowpiece({ isActive }: ParticleShowpieceProps) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -(event.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.x = nx * 0.9;
      pointerRef.current.y = ny * 0.9;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isActive ? "always" : "never"}
      camera={{ position: [0, 0, 5.2], fov: 46 }}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <SwirlingParticleField pointerRef={pointerRef} isActive={isActive} />
    </Canvas>
  );
}
