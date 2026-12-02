"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface AgentGraphSceneProps {
  activePillarId: string;
  isLight: boolean;
  reducedMotion: boolean;
}

const NODE_COUNT = 24;
const PHOTON_COUNT = 14;

interface EdgeDef {
  a: number;
  b: number;
}

const EDGES: readonly EdgeDef[] = [
  // Core spine & inter-cluster links
  { a: 0, b: 1 },
  { a: 1, b: 2 },
  { a: 2, b: 3 },
  { a: 3, b: 4 },
  { a: 4, b: 5 },
  { a: 5, b: 0 },
  // Branch 1
  { a: 0, b: 6 },
  { a: 6, b: 7 },
  { a: 7, b: 8 },
  { a: 8, b: 9 },
  { a: 9, b: 1 },
  // Branch 2
  { a: 2, b: 10 },
  { a: 10, b: 11 },
  { a: 11, b: 12 },
  { a: 12, b: 13 },
  { a: 13, b: 3 },
  // Branch 3
  { a: 4, b: 14 },
  { a: 14, b: 15 },
  { a: 15, b: 16 },
  { a: 16, b: 17 },
  { a: 17, b: 5 },
  // Outer verification / MCP bridges
  { a: 7, b: 18 },
  { a: 18, b: 19 },
  { a: 19, b: 11 },
  { a: 12, b: 20 },
  { a: 20, b: 21 },
  { a: 21, b: 15 },
  { a: 16, b: 22 },
  { a: 22, b: 23 },
  { a: 23, b: 8 },
  { a: 19, b: 22 },
  { a: 20, b: 23 },
];

function computeTopology(mode: string): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];

  for (let i = 0; i < NODE_COUNT; i++) {
    if (mode === "harnesses") {
      // 3 parallel agent pipelines converging on central verification nodes
      const lane = i % 3;
      const step = Math.floor(i / 3);
      const x = -2.1 + step * 0.6;
      const y = (lane - 1) * 0.72 + Math.sin(step * 0.9 + lane) * 0.14;
      const z = Math.cos(step * 0.8 + lane * 1.3) * 0.45;
      pts.push(new THREE.Vector3(x, y, z));
    } else if (mode === "graphify") {
      // 4 clustered 3D AST communities
      const cluster = Math.floor(i / 6);
      const local = i % 6;
      const angle = (cluster / 4) * Math.PI * 2 + 0.4;
      const cx = Math.cos(angle) * 1.45;
      const cy = Math.sin(angle * 2) * 0.48;
      const cz = Math.sin(angle) * 1.05;
      const subA = (local / 6) * Math.PI * 2;
      const r = local === 0 ? 0.08 : 0.54;
      pts.push(
        new THREE.Vector3(
          cx + Math.cos(subA) * r,
          cy + Math.sin(subA * 1.5) * r * 0.65,
          cz + Math.sin(subA) * r
        )
      );
    } else if (mode === "skills") {
      // Concentric tilted guardrail rings wrapping execution core
      if (i < 4) {
        const a = (i / 4) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0));
      } else if (i < 12) {
        const a = ((i - 4) / 8) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * 1.15,
            Math.sin(a) * 0.72,
            Math.sin(a) * 0.75
          )
        );
      } else {
        const a = ((i - 12) / 12) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * 1.95,
            -Math.sin(a) * 0.65,
            Math.sin(a) * 0.95
          )
        );
      }
    } else {
      // "mcp": Core hub radiating spokes to 4 external MCP service satellites
      if (i < 6) {
        const a = (i / 6) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * 0.46,
            Math.sin(a) * 0.36,
            Math.cos(a * 2) * 0.25
          )
        );
      } else {
        const spoke = Math.floor((i - 6) / 4);
        const slot = (i - 6) % 4;
        const baseAngle = (spoke / 5) * Math.PI * 2 - 0.3;
        const radius = 1.25 + slot * 0.28;
        pts.push(
          new THREE.Vector3(
            Math.cos(baseAngle) * radius,
            Math.sin(baseAngle + slot * 0.35) * 0.72,
            Math.sin(baseAngle) * radius * 0.75
          )
        );
      }
    }
  }

  return pts;
}

export default function AgentGraphScene({
  activePillarId,
  isLight,
  reducedMotion,
}: AgentGraphSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const photonsRef = useRef<THREE.InstancedMesh>(null);

  const targets = useMemo(
    () => computeTopology(activePillarId),
    [activePillarId]
  );

  const currentPositionsRef = useRef<THREE.Vector3[]>(
    computeTopology("harnesses").map((v) => v.clone())
  );
  const pulseBoostRef = useRef(1.0);
  const prevPillarRef = useRef(activePillarId);
  const hoverRef = useRef({ x: 0, y: 0 });

  const scratchRef = useRef({
    dummy: new THREE.Object3D(),
    tempColor: new THREE.Color(),
    tempVec: new THREE.Vector3(),
    photons: Array.from({ length: PHOTON_COUNT }, (_, i) => ({
      edgeIdx: (i * 3) % EDGES.length,
      t: (i / PHOTON_COUNT) % 1,
      speed: 0.36 + (i % 4) * 0.11,
    })),
  });

  const geometries = useMemo(() => {
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 1);
    const photonGeo = new THREE.SphereGeometry(0.042, 10, 10);
    const lineGeo = new THREE.BufferGeometry();
    const lineCoords = new Float32Array(EDGES.length * 2 * 3);
    lineGeo.setAttribute("position", new THREE.BufferAttribute(lineCoords, 3));
    return { nodeGeo, photonGeo, lineGeo };
  }, []);

  const materials = useMemo(() => {
    const nodeMat = new THREE.MeshStandardMaterial({
      roughness: 0.2,
      metalness: 0.45,
      emissive: new THREE.Color(isLight ? "#0d7a6c" : "#14b8a6"),
      emissiveIntensity: isLight ? 0.14 : 0.28,
    });

    const photonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? "#d97706" : "#fbbf24"),
    });

    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isLight ? "#0f766e" : "#2dd4bf"),
      transparent: true,
      opacity: isLight ? 0.32 : 0.38,
    });

    return { nodeMat, photonMat, lineMat };
  }, [isLight]);

  useEffect(() => {
    return () => {
      geometries.nodeGeo.dispose();
      geometries.photonGeo.dispose();
      geometries.lineGeo.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materials.nodeMat.dispose();
      materials.photonMat.dispose();
      materials.lineMat.dispose();
    };
  }, [materials]);

  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (prevPillarRef.current !== activePillarId) {
      prevPillarRef.current = activePillarId;
      pulseBoostRef.current = 2.8;
    }
    invalidate();
  }, [activePillarId, isLight, invalidate]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    const nodesMesh = nodesRef.current;
    const photonsMesh = photonsRef.current;
    if (!group || !nodesMesh || !photonsMesh) return;

    const damp = reducedMotion ? 1 : 1 - Math.exp(-delta * 6.5);
    pulseBoostRef.current = THREE.MathUtils.lerp(
      pulseBoostRef.current,
      1.0,
      0.06
    );

    if (!reducedMotion) {
      hoverRef.current.x = THREE.MathUtils.lerp(
        hoverRef.current.x,
        state.pointer.x * 0.22,
        0.08
      );
      hoverRef.current.y = THREE.MathUtils.lerp(
        hoverRef.current.y,
        -state.pointer.y * 0.12,
        0.08
      );
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        Math.sin(state.clock.elapsedTime * 0.28) * 0.25 + hoverRef.current.x,
        0.04
      );
      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        0.16 + hoverRef.current.y,
        0.04
      );
    }

    const { dummy, tempColor, tempVec, photons: photonOffsets } = scratchRef.current;
    const curPositions = currentPositionsRef.current;
    for (let i = 0; i < NODE_COUNT; i++) {
      const cur = curPositions.at(i);
      const tgt = targets.at(i);
      if (!cur || !tgt) continue;
      cur.lerp(tgt, damp);

      const scale = i < 6 ? 1.28 : i % 3 === 0 ? 1.05 : 0.84;
      dummy.position.copy(cur);
      dummy.scale.setScalar(scale);
      if (!reducedMotion) {
        dummy.rotation.y = state.clock.elapsedTime * 0.6 + i * 0.3;
      }
      dummy.updateMatrix();
      nodesMesh.setMatrixAt(i, dummy.matrix);

      if (i < 6) {
        tempColor.set(isLight ? "#0d7a6c" : "#17d4b8");
      } else if (i % 2 === 0) {
        tempColor.set(isLight ? "#1d4ed8" : "#38bdf8");
      } else {
        tempColor.set(isLight ? "#475569" : "#94a3b8");
      }
      nodesMesh.setColorAt(i, tempColor);
    }
    nodesMesh.instanceMatrix.needsUpdate = true;
    if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;

    const lineGeo = lineRef.current?.geometry;
    const posAttr = lineGeo?.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (posAttr) {
      for (let eIdx = 0; eIdx < EDGES.length; eIdx++) {
        const edge = EDGES.at(eIdx);
        if (!edge) continue;
        const pA = curPositions.at(edge.a);
        const pB = curPositions.at(edge.b);
        if (!pA || !pB) continue;
        posAttr.setXYZ(eIdx * 2, pA.x, pA.y, pA.z);
        posAttr.setXYZ(eIdx * 2 + 1, pB.x, pB.y, pB.z);
      }
      posAttr.needsUpdate = true;
    }

    for (let pIdx = 0; pIdx < photonOffsets.length; pIdx++) {
      const photon = photonOffsets.at(pIdx);
      if (!photon) continue;
      if (!reducedMotion) {
        photon.t += photon.speed * delta * pulseBoostRef.current;
        if (photon.t >= 1) {
          photon.t -= 1;
          photon.edgeIdx = (photon.edgeIdx + 5) % EDGES.length;
        }
      }
      const edge = EDGES.at(photon.edgeIdx);
      if (!edge) continue;
      const pA = curPositions.at(edge.a);
      const pB = curPositions.at(edge.b);
      if (!pA || !pB) continue;

      tempVec.lerpVectors(pA, pB, photon.t);
      dummy.position.copy(tempVec);
      dummy.scale.setScalar(reducedMotion ? 0 : 1);
      dummy.updateMatrix();
      photonsMesh.setMatrixAt(pIdx, dummy.matrix);
    }
    photonsMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <ambientLight intensity={isLight ? 1.15 : 0.75} />
      <directionalLight position={[4, 5, 4]} intensity={1.3} />
      <pointLight
        position={[-3, 2, 3]}
        intensity={1.1}
        color={isLight ? "#0d9488" : "#17d4b8"}
      />

      <group ref={groupRef}>
        <lineSegments
          ref={lineRef}
          geometry={geometries.lineGeo}
          material={materials.lineMat}
        />
        <instancedMesh
          ref={nodesRef}
          args={[geometries.nodeGeo, materials.nodeMat, NODE_COUNT]}
        />
        <instancedMesh
          ref={photonsRef}
          args={[geometries.photonGeo, materials.photonMat, PHOTON_COUNT]}
        />
      </group>
    </>
  );
}
