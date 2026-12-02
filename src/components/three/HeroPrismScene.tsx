"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

interface HeroPrismSceneProps {
  isLight: boolean;
  reducedMotion: boolean;
}

interface CubieState {
  id: number;
  gx: number;
  gy: number;
  gz: number;
  quat: THREE.Quaternion;
  isAccentFacet: boolean;
}

type AxisName = "x" | "y" | "z";

interface TurnAnimation {
  axis: AxisName;
  layer: -1 | 0 | 1;
  direction: 1 | -1;
  progress: number;
}

const SLICE_CANDIDATES: readonly { axis: AxisName; layer: -1 | 0 | 1; direction: 1 | -1 }[] = [
  { axis: "y", layer: 1, direction: 1 },
  { axis: "x", layer: -1, direction: 1 },
  { axis: "z", layer: 1, direction: -1 },
  { axis: "y", layer: 0, direction: -1 },
  { axis: "x", layer: 1, direction: -1 },
  { axis: "z", layer: -1, direction: 1 },
];

function createInitialCubies(): CubieState[] {
  const list: CubieState[] = [];
  let id = 0;
  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      for (let gz = -1; gz <= 1; gz++) {
        if (gx === 0 && gy === 0 && gz === 0) continue;
        const isAccentFacet =
          Math.abs(gx) + Math.abs(gy) + Math.abs(gz) === 1 ||
          (gx === 1 && gy === 1 && gz === 1) ||
          (gx === -1 && gy === -1 && gz === 1);
        list.push({
          id: id++,
          gx,
          gy,
          gz,
          quat: new THREE.Quaternion(),
          isAccentFacet,
        });
      }
    }
  }
  return list;
}

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

function getAxisVector(axis: AxisName): THREE.Vector3 {
  switch (axis) {
    case "x":
      return AXIS_X;
    case "y":
      return AXIS_Y;
    case "z":
      return AXIS_Z;
  }
}

function rotateGridCoords(
  gx: number,
  gy: number,
  gz: number,
  axis: AxisName,
  direction: 1 | -1
): [number, number, number] {
  if (axis === "x") {
    return [gx, -direction * gz, direction * gy];
  }
  if (axis === "y") {
    return [direction * gz, gy, -direction * gx];
  }
  return [-direction * gy, direction * gx, gz];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function HeroPrismScene({
  isLight,
  reducedMotion,
}: HeroPrismSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const cubieRefs = useRef<Map<number, THREE.Group>>(new Map());

  const invalidate = useThree((s) => s.invalidate);
  const [cubieDescriptors] = useState(createInitialCubies);
  const cubiesRef = useRef<CubieState[] | null>(null);
  const turnRef = useRef<TurnAnimation | null>(null);
  const turnIndexRef = useRef(0);
  const idleTimerRef = useRef(1.2);
  const cleanupDragRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupDragRef.current?.();
      cleanupDragRef.current = null;
    };
  }, []);

  useEffect(() => {
    invalidate();
  }, [isLight, invalidate]);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    velX: 0.0022,
    velY: 0.0045,
    hoverX: 0,
    hoverY: 0,
  });

  const scratch = useMemo(
    () => ({
      axisVec: new THREE.Vector3(),
      turnQuat: new THREE.Quaternion(),
      finalQuat: new THREE.Quaternion(),
      posVec: new THREE.Vector3(),
    }),
    []
  );

  const geometries = useMemo(() => {
    const cubie = new RoundedBoxGeometry(0.56, 0.56, 0.56, 4, 0.055);
    const edges = new THREE.EdgesGeometry(cubie, 28);
    const core = new THREE.OctahedronGeometry(0.42, 0);
    const ringA = new THREE.TorusGeometry(0.76, 0.012, 12, 64);
    const ringB = new THREE.TorusGeometry(0.94, 0.009, 12, 64);
    return { cubie, edges, core, ringA, ringB };
  }, []);

  const materials = useMemo(() => {
    const obsidianShell = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isLight ? "#e6e4dc" : "#0b1119"),
      metalness: isLight ? 0.3 : 0.72,
      roughness: isLight ? 0.2 : 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: isLight ? 0.45 : 0.85,
      iridescenceIOR: 1.38,
    });

    const accentShell = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isLight ? "#0f766e" : "#133a3d"),
      emissive: new THREE.Color(isLight ? "#0d7a6c" : "#17d4b8"),
      emissiveIntensity: isLight ? 0.18 : 0.26,
      metalness: 0.55,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      iridescence: 0.9,
      iridescenceIOR: 1.42,
    });

    const edgeLine = new THREE.LineBasicMaterial({
      color: new THREE.Color(isLight ? "#0d7a6c" : "#2dd4bf"),
      transparent: true,
      opacity: isLight ? 0.34 : 0.42,
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? "#0f766e" : "#17d4b8"),
      emissive: new THREE.Color(isLight ? "#14b8a6" : "#2dd4bf"),
      emissiveIntensity: isLight ? 0.9 : 1.4,
      roughness: 0.15,
      metalness: 0.4,
      wireframe: false,
    });

    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? "#1d4ed8" : "#38bdf8"),
      transparent: true,
      opacity: isLight ? 0.55 : 0.65,
    });

    return { obsidianShell, accentShell, edgeLine, coreMat, ringMat };
  }, [isLight]);

  useEffect(() => {
    return () => {
      geometries.cubie.dispose();
      geometries.edges.dispose();
      geometries.core.dispose();
      geometries.ringA.dispose();
      geometries.ringB.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materials.obsidianShell.dispose();
      materials.accentShell.dispose();
      materials.edgeLine.dispose();
      materials.coreMat.dispose();
      materials.ringMat.dispose();
    };
  }, [materials]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    cleanupDragRef.current?.();
    const drag = dragRef.current;
    drag.active = true;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    const onWindowMove = (ev: PointerEvent) => {
      if (!drag.active) return;
      const dx = ev.clientX - drag.lastX;
      const dy = ev.clientY - drag.lastY;
      drag.lastX = ev.clientX;
      drag.lastY = ev.clientY;
      drag.velY = dx * 0.0038;
      drag.velX = dy * 0.0038;
    };

    const onWindowUp = (ev: PointerEvent) => {
      if (drag.active && !reducedMotion) {
        const dist = Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY);
        if (dist < 6 && !turnRef.current) {
          const next = SLICE_CANDIDATES.at(
            turnIndexRef.current % SLICE_CANDIDATES.length
          );
          if (next) {
            turnIndexRef.current += 1;
            turnRef.current = { ...next, progress: 0 };
            drag.velY += 0.015;
          }
        }
      }
      drag.active = false;
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
      cleanupDragRef.current = null;
    };

    window.addEventListener("pointermove", onWindowMove, { passive: true });
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    cleanupDragRef.current = () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current;
    if (!drag.active && typeof window !== "undefined" && window.innerWidth > 0) {
      drag.hoverX = (e.clientX / window.innerWidth - 0.5) * 0.35;
      drag.hoverY = (e.clientY / window.innerHeight - 0.5) * 0.25;
    }
  };

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const root = rootRef.current;
    if (!root) return;
    const cubies = (cubiesRef.current ??= createInitialCubies());

    const scrollRatio =
      typeof window !== "undefined"
        ? Math.min(1, Math.max(0, window.scrollY / 680))
        : 0;
    const explodeScale = reducedMotion ? 0 : scrollRatio * 0.62;
    const spacing = 0.61 + explodeScale * 0.42;

    if (!reducedMotion) {
      const drag = dragRef.current;
      const rotLerp = 1 - Math.exp(-delta * 2.5);
      const velDecay = Math.exp(-delta * 4.2);
      root.rotation.y += drag.velY + delta * 0.18;
      root.rotation.x += drag.velX;
      root.rotation.x = THREE.MathUtils.lerp(
        root.rotation.x,
        0.38 - drag.hoverY + scrollRatio * 0.35,
        rotLerp
      );
      root.rotation.z = THREE.MathUtils.lerp(
        root.rotation.z,
        -0.16 + drag.hoverX * 0.4,
        rotLerp
      );

      if (!drag.active) {
        drag.velX *= velDecay;
        drag.velY *= velDecay;
      }

      if (coreRef.current) {
        coreRef.current.rotation.y -= delta * 0.85;
        coreRef.current.rotation.x += delta * 0.45;
        const coreScale = 0.72 + scrollRatio * 0.55;
        coreRef.current.scale.setScalar(coreScale);
      }

      if (ringARef.current && ringBRef.current) {
        ringARef.current.rotation.z += delta * 0.55;
        ringARef.current.rotation.x += delta * 0.22;
        ringBRef.current.rotation.y -= delta * 0.48;
        const ringScale = 0.75 + scrollRatio * 0.48;
        ringARef.current.scale.setScalar(ringScale);
        ringBRef.current.scale.setScalar(ringScale);
      }

      if (!turnRef.current) {
        idleTimerRef.current += delta;
        if (idleTimerRef.current >= 3.8) {
          idleTimerRef.current = 0;
          const next = SLICE_CANDIDATES.at(
            turnIndexRef.current % SLICE_CANDIDATES.length
          );
          if (next) {
            turnIndexRef.current += 1;
            turnRef.current = { ...next, progress: 0 };
          }
        }
      } else {
        turnRef.current.progress = Math.min(
          1,
          turnRef.current.progress + delta * 1.45
        );
      }
    }

    const turn = turnRef.current;
    const easedAngle = turn
      ? easeOutCubic(turn.progress) * (Math.PI / 2) * turn.direction
      : 0;
    if (turn) {
      scratch.axisVec.copy(getAxisVector(turn.axis));
      scratch.turnQuat.setFromAxisAngle(scratch.axisVec, easedAngle);
    }

    for (const cubie of cubies) {
      const group = cubieRefs.current.get(cubie.id);
      if (!group) continue;

      scratch.posVec.set(
        cubie.gx * spacing,
        cubie.gy * spacing,
        cubie.gz * spacing
      );

      const inSlice =
        turn !== null &&
        ((turn.axis === "x" && cubie.gx === turn.layer) ||
          (turn.axis === "y" && cubie.gy === turn.layer) ||
          (turn.axis === "z" && cubie.gz === turn.layer));

      if (inSlice && turn) {
        scratch.posVec.applyQuaternion(scratch.turnQuat);
        scratch.finalQuat.copy(scratch.turnQuat).multiply(cubie.quat);
        group.position.copy(scratch.posVec);
        group.quaternion.copy(scratch.finalQuat);
      } else {
        group.position.copy(scratch.posVec);
        group.quaternion.copy(cubie.quat);
      }
    }

    if (turn && turn.progress >= 1) {
      scratch.axisVec.copy(getAxisVector(turn.axis));
      scratch.turnQuat.setFromAxisAngle(
        scratch.axisVec,
        (Math.PI / 2) * turn.direction
      );

      for (const cubie of cubies) {
        const inSlice =
          (turn.axis === "x" && cubie.gx === turn.layer) ||
          (turn.axis === "y" && cubie.gy === turn.layer) ||
          (turn.axis === "z" && cubie.gz === turn.layer);
        if (inSlice) {
          const [nx, ny, nz] = rotateGridCoords(
            cubie.gx,
            cubie.gy,
            cubie.gz,
            turn.axis,
            turn.direction
          );
          cubie.gx = nx;
          cubie.gy = ny;
          cubie.gz = nz;
          cubie.quat.premultiply(scratch.turnQuat).normalize();
        }
      }
      turnRef.current = null;
    }
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.9 : 0.45} />
      <directionalLight
        position={[5, 6, 5]}
        intensity={isLight ? 1.4 : 2.1}
        color={isLight ? "#ffffff" : "#e2f8f5"}
      />
      <pointLight
        position={[-4, -3, 4]}
        intensity={isLight ? 0.8 : 1.6}
        color={isLight ? "#0d9488" : "#17d4b8"}
      />
      <pointLight
        position={[3, -4, -3]}
        intensity={isLight ? 0.65 : 1.2}
        color={isLight ? "#2563eb" : "#38bdf8"}
      />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color={isLight ? "#ffffff" : "#99f6e4"}
          position={[4, 4, 3]}
          scale={[6, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color={isLight ? "#dbeafe" : "#38bdf8"}
          position={[-5, -2, 3]}
          scale={[5, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color={isLight ? "#f59e0b" : "#f59e0b"}
          position={[0, 5, -4]}
          scale={4}
          target={[0, 0, 0]}
        />
      </Environment>

      <group
        ref={rootRef}
        rotation={[0.42, -0.58, -0.14]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        {/* Inner glowing systems core + precision telemetry rings */}
        <mesh ref={coreRef} geometry={geometries.core} material={materials.coreMat} />
        <mesh
          ref={ringARef}
          geometry={geometries.ringA}
          material={materials.ringMat}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <mesh
          ref={ringBRef}
          geometry={geometries.ringB}
          material={materials.ringMat}
          rotation={[0, Math.PI / 4, Math.PI / 2]}
        />

        {cubieDescriptors.map((cubie) => (
          <group
            key={cubie.id}
            ref={(el) => {
              if (el) {
                cubieRefs.current.set(cubie.id, el);
              } else {
                cubieRefs.current.delete(cubie.id);
              }
            }}
            position={[cubie.gx * 0.61, cubie.gy * 0.61, cubie.gz * 0.61]}
          >
            <mesh
              geometry={geometries.cubie}
              material={
                cubie.isAccentFacet
                  ? materials.accentShell
                  : materials.obsidianShell
              }
            />
            <lineSegments
              geometry={geometries.edges}
              material={materials.edgeLine}
            />
          </group>
        ))}
      </group>
    </>
  );
}
