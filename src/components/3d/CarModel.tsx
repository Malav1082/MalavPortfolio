"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";
import * as THREE from "three";

export default function CarModel() {
    const groupRef = useRef<THREE.Group>(null);
    const wheelsRef = useRef<THREE.Group>(null);
    const appState = useStore((state) => state.appState);

    // Dynamic materials based on state
    const bodyMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#1a1a1a",
        metalness: 0.9,
        roughness: 0.2,
        envMapIntensity: 1.5,
    }), []);

    const glassMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
        color: "#000000",
        metalness: 0.9,
        roughness: 0.0,
        transmission: 0.2,
        transparent: true,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
    }), []);

    const lightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#ffffff",
        emissiveIntensity: 0,
        toneMapped: false,
    }), []);

    const brakeLightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#550000",
        emissive: "#ff0000",
        emissiveIntensity: 0,
        toneMapped: false,
    }), []);

    useFrame((state, delta) => {
        // Idle Animation
        if (groupRef.current) {
            if (appState === "IDLE") {
                groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
            } else {
                // Return to center
                groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, delta * 2);
            }
        }

        // Engine Start Logic
        if (appState !== "IDLE") {
            lightMaterial.emissiveIntensity = THREE.MathUtils.lerp(lightMaterial.emissiveIntensity, 5, delta * 2);
            brakeLightMaterial.emissiveIntensity = THREE.MathUtils.lerp(brakeLightMaterial.emissiveIntensity, 2, delta * 2);
        } else {
            lightMaterial.emissiveIntensity = THREE.MathUtils.lerp(lightMaterial.emissiveIntensity, 0, delta * 5);
            brakeLightMaterial.emissiveIntensity = THREE.MathUtils.lerp(brakeLightMaterial.emissiveIntensity, 0, delta * 5);
        }
    });

    return (
        <group ref={groupRef} position={[0, -0.5, 0]}>
            {/* --- ABSTRACT CAR GEOMETRY --- */}

            {/* Main Body (Chassis) */}
            <mesh position={[0, 0.6, 0]} material={bodyMaterial} castShadow receiveShadow>
                <boxGeometry args={[1.8, 0.6, 4.2]} />
            </mesh>

            {/* Cabin (Top) */}
            <mesh position={[0, 1.1, -0.2]} material={glassMaterial} castShadow>
                <boxGeometry args={[1.4, 0.5, 2.2]} />
            </mesh>

            {/* Hood Detail */}
            <mesh position={[0, 0.91, 1.2]} rotation={[0.05, 0, 0]} material={bodyMaterial} castShadow>
                <boxGeometry args={[1.6, 0.1, 1.8]} />
            </mesh>
            {/* Trunk Detail */}
            <mesh position={[0, 0.91, -1.6]} rotation={[-0.05, 0, 0]} material={bodyMaterial} castShadow>
                <boxGeometry args={[1.6, 0.1, 1.0]} />
            </mesh>

            {/* Headlights */}
            <mesh position={[0.6, 0.7, 2.11]} material={lightMaterial}>
                <boxGeometry args={[0.4, 0.15, 0.1]} />
            </mesh>
            <mesh position={[-0.6, 0.7, 2.11]} material={lightMaterial}>
                <boxGeometry args={[0.4, 0.15, 0.1]} />
            </mesh>

            {/* Taillights */}
            <mesh position={[0.6, 0.7, -2.11]} material={brakeLightMaterial}>
                <boxGeometry args={[0.4, 0.15, 0.1]} />
            </mesh>
            <mesh position={[-0.6, 0.7, -2.11]} material={brakeLightMaterial}>
                <boxGeometry args={[0.4, 0.15, 0.1]} />
            </mesh>

            {/* Wheels */}
            <group ref={wheelsRef}>
                <mesh position={[0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
                <mesh position={[-0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
                <mesh position={[0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
                <mesh position={[-0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
            </group>

            {/* Ground Shadow - simulated with simple plane if ContactShadows fails, but we'll use ContactShadows in Scene */}
        </group>
    );
}
