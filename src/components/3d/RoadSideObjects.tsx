"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";

const COUNT_TREES = 40; // 20 per side
const COUNT_POLES = 20; // 10 per side
const ROAD_LENGTH = 200; // Render distance
const SCROLL_SPEED = 60;

// Structured layout
const TREE_SPACING = 20;
const POLE_SPACING = 40;
const MAX_Z = 20; // Start behind camera
const MIN_Z = -ROAD_LENGTH;

export default function RoadSideObjects() {
    const treeMeshRef = useRef<THREE.InstancedMesh>(null);
    const poleMeshRef = useRef<THREE.InstancedMesh>(null);
    const lightMeshRef = useRef<THREE.InstancedMesh>(null);

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const scrollProgress = useStore((state) => state.scrollProgress);

    // Static Layout Data
    const { treeData, poleData } = useMemo(() => {
        const treeData = [];
        const poleData = [];

        // TREES - Even evenly spaced rows
        // Z range: from 20 down to -180
        for (let z = 20; z > -180; z -= 10) {
            // Left Tree
            treeData.push({ x: -8, z, scale: 0.8 + Math.random() * 0.4, rotY: Math.random() * 6 });
            // Right Tree
            treeData.push({ x: 8, z, scale: 0.8 + Math.random() * 0.4, rotY: Math.random() * 6 });
        }

        // POLES - Evenly spaced, sparser
        for (let z = 20; z > -180; z -= 40) {
            // Left Pole
            poleData.push({ x: -3.5, z });
            // Right Pole
            poleData.push({ x: 3.5, z });
        }

        return { treeData, poleData };
    }, []);

    useFrame(() => {
        // We simulate infinite road by offsetting objects based on scroll
        // The road texture offsets by scroll * 80.
        // So objects should move +Z by scroll * 80?
        // Wait, if texture moves -Y (visual +Z movement of road surface),
        // objects must move +Z to match the road surface.
        // Yes, texture offset y = -offset => texture moves DOWN (UV), visual surface moves TOWARDS camera?
        // Actually, usually tex offset -y means texture slides "up" the UVs.
        // If plane is rotated -90 X, UV (0,0) is bottom-left?
        // Let's assume standard behavior:
        // Movement logic:
        // Virtual Z = original Z + (scrollProgress * SCROLL_SPEED)
        // Modular arithmetic if we want infinite.
        // But the scene is short? "SceneCoordinator" has finite ride phase?
        // SCROLL_SCALe in Road.tsx is 60.
        // If scroll goes 0 -> 1, offset goes 0 -> 60.
        // So objects should move +60 Z total.

        const offset = scrollProgress * 60;

        // Update Trees
        if (treeMeshRef.current) {
            treeData.forEach((d, i) => {
                // Infinite scrolling logic:
                // Global Z = d.z + offset
                // If Z > 20 (behind camera), wrap to -180?
                // Visual check: d.z is static.
                let z = d.z + offset;
                // If we want infinite loop:
                // const span = 200;
                // z = ((z - 20) % span) + 20;
                // if (z > 20) z -= span;

                // For now, let's just let them move. The ride is likely finite or matches the 80 units?
                // Road.tsx length is 120.
                // Scroll scale is 80.
                // If scroll=1, z moves +80. If start z=-180, end z=-100. Still visible.
                // If we want them to pass BY the camera, they need to start far negative and move positive.

                // Let's implement simple infinite recycling for immersion
                const range = 200;
                if (z > 20) {
                    z -= range;
                }

                dummy.position.set(d.x, 0, z);
                dummy.rotation.set(0, d.rotY, 0);
                dummy.scale.set(d.scale, d.scale, d.scale);
                dummy.updateMatrix();
                treeMeshRef.current!.setMatrixAt(i, dummy.matrix);
            });
            treeMeshRef.current.instanceMatrix.needsUpdate = true;
        }

        // Update Poles
        if (poleMeshRef.current && lightMeshRef.current) {
            poleData.forEach((d, i) => {
                let z = d.z + offset;
                const range = 200;
                while (z > 20) z -= range; // wrap

                // Pole
                dummy.position.set(d.x, 2, z);
                dummy.rotation.set(0, 0, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                poleMeshRef.current!.setMatrixAt(i, dummy.matrix);

                // Light Bulb (atop pole)
                dummy.position.set(d.x, 4, z);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                lightMeshRef.current!.setMatrixAt(i, dummy.matrix);
            });
            poleMeshRef.current.instanceMatrix.needsUpdate = true;
            lightMeshRef.current.instanceMatrix.needsUpdate = true;
        }
    });

    return (
        <group>
            {/* TREES */}
            <instancedMesh ref={treeMeshRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
                <coneGeometry args={[1.5, 5, 8]} />
                <meshStandardMaterial color="#051005" roughness={0.9} metalness={0.1} />
            </instancedMesh>

            {/* POLES */}
            <instancedMesh ref={poleMeshRef} args={[undefined, undefined, poleData.length]} castShadow>
                <cylinderGeometry args={[0.05, 0.1, 4, 8]} />
                <meshStandardMaterial color="#222" roughness={0.5} metalness={0.8} />
            </instancedMesh>

            {/* POLE LIGHTS */}
            <instancedMesh ref={lightMeshRef} args={[undefined, undefined, poleData.length]}>
                <boxGeometry args={[0.4, 0.1, 0.2]} />
                <meshStandardMaterial
                    color="#ffaa00"
                    emissive="#ffaa00"
                    emissiveIntensity={2}
                    toneMapped={false}
                />
            </instancedMesh>
        </group>
    );
}
