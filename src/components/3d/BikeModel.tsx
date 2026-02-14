"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";
import * as THREE from "three";
import VolumetricBeam from "./VolumetricBeam";


const WHEEL_RADIUS = 0.35;
const WHEEL_ROTATION_PER_UNIT = 1 / WHEEL_RADIUS; // radians per unit forward

export default function BikeModel() {
    const groupRef = useRef<THREE.Group>(null);
    const bodyRef = useRef<THREE.Group>(null);
    const frontWheelRef = useRef<THREE.Group>(null);
    const rearWheelRef = useRef<THREE.Group>(null);
    const scrollProgress = useStore((state) => state.scrollProgress);
    const prevScrollRef = useRef(0);

    // Materials - improved bike look
    const bodyMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#1a1a1a",
        metalness: 0.7,
        roughness: 0.35,
        envMapIntensity: 1,
    }), []);

    const accentMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#e85d04",
        emissive: "#e85d04",
        emissiveIntensity: 0.15,
        metalness: 0.5,
        roughness: 0.25,
    }), []);

    const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
        color: "#00C8FF",
        transparent: true,
        opacity: 0.7,
    }), []);

    const lightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#ffffff",
        emissiveIntensity: 0.3,
        toneMapped: false,
    }), []);

    useFrame((state, delta) => {
        const isIgniting = useStore.getState().isIgniting;
        const isEnding = useStore.getState().isEnding;
        const RIDE_START = 0.22;
        const moving = scrollProgress > RIDE_START && !isEnding;
        const scrollDelta = scrollProgress - prevScrollRef.current;
        prevScrollRef.current = scrollProgress;

        // Revving phase
        const isRevving = (scrollProgress > 0.20 && scrollProgress <= RIDE_START) || isIgniting;

        // Subtle bike bounce when "moving" OR "revving"
        if (groupRef.current) {
            const baseY = -0.5;
            let bounce = 0;

            if (moving) {
                bounce = Math.sin(state.clock.elapsedTime * 8) * 0.008;
            } else if (isRevving) {
                // High frequency vibration
                bounce = Math.sin(state.clock.elapsedTime * 40) * 0.004;
            }

            groupRef.current.position.y = baseY + bounce;
            const lean = moving ? Math.sin(state.clock.elapsedTime * 2) * 0.03 : 0;
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, lean, delta * 4);
        }

        // Wheel spin from scroll (distance = scrollProgress * scale)
        if (frontWheelRef.current && rearWheelRef.current && moving) {
            const dist = scrollDelta * 60;
            const angle = dist * WHEEL_ROTATION_PER_UNIT;
            frontWheelRef.current.rotation.x += angle;
            rearWheelRef.current.rotation.x += angle;
        }

        // Headlight brighter when scrolling OR igniting OR Ending
        let targetEmissive = 0.2;
        if (isEnding) targetEmissive = 10.0; // Max glow at end
        else if (moving) targetEmissive = 4;
        else if (isIgniting) {
            // Flicker effect
            targetEmissive = 2 + Math.random() * 2;
        }

        lightMaterial.emissiveIntensity = THREE.MathUtils.lerp(lightMaterial.emissiveIntensity, targetEmissive, delta * 2); // Slow ramp
        accentMaterial.emissiveIntensity = THREE.MathUtils.lerp(accentMaterial.emissiveIntensity, (moving || isIgniting || isEnding) ? 0.4 : 0.15, delta * 3);
    });

    return (
        <group ref={groupRef} position={[0, -0.5, 0]}>
            <group ref={bodyRef}>
                {/* ... existing chassis meshes ... */}

                {/* --- LIGHTS --- */}
                {/* Headlight */}
                <mesh position={[0, 0.65, 1.35]} rotation={[0.2, 0, 0]} material={lightMaterial}>
                    <boxGeometry args={[0.3, 0.1, 0.05]} />
                </mesh>

                {/* Volumetric Beam attached to headlight position */}
                <group position={[0, 0.65, 1.35]} rotation={[0.2, 0, 0]}>
                    <VolumetricBeam />
                </group>

                {/* Tail Light */}
                {/* ... */}
                <mesh position={[0, 0.8, -1.0]} material={accentMaterial}>
                    <boxGeometry args={[0.2, 0.05, 0.05]} />
                </mesh>
            </group>

            {/* ... wheels ... */}
            {/* Main Tank/Body */}
            <mesh position={[0, 0.8, 0.3]} material={bodyMaterial} castShadow>
                <boxGeometry args={[0.5, 0.4, 1.2]} />
            </mesh>
            {/* Seat Section */}
            <mesh position={[0, 0.75, -0.6]} material={bodyMaterial} castShadow>
                <boxGeometry args={[0.4, 0.15, 0.8]} />
            </mesh>
            {/* Front Fairing */}
            <mesh position={[0, 0.7, 1.0]} rotation={[0.5, 0, 0]} material={bodyMaterial} castShadow>
                <boxGeometry args={[0.5, 0.5, 0.6]} />
            </mesh>

            {/* --- ACCENTS --- */}
            {/* Side Panels */}
            <mesh position={[0.26, 0.6, 0.3]} rotation={[0, 0, 0.1]} material={accentMaterial}>
                <planeGeometry args={[0.2, 0.8]} />
            </mesh>
            <mesh position={[-0.26, 0.6, 0.3]} rotation={[0, 0, -0.1]} material={accentMaterial}>
                <planeGeometry args={[0.2, 0.8]} />
            </mesh>

            {/* --- LIGHTS --- */}
            {/* Headlight */}
            <mesh position={[0, 0.65, 1.35]} rotation={[0.2, 0, 0]} material={lightMaterial}>
                <boxGeometry args={[0.3, 0.1, 0.05]} />
            </mesh>

            {/* ATTACH BEAM HERE */}
            <group position={[0, 0.65, 1.35]} rotation={[0.1, 0, 0]}>
                {/* Slight adjustment to rotation to point down/forward */}
                <VolumetricBeam />
            </group>

            {/* Tail Light */}
            <mesh position={[0, 0.8, -1.0]} material={accentMaterial}>
                <boxGeometry args={[0.2, 0.05, 0.05]} />
            </mesh>


            {/* --- WHEELS --- */}
            {/* Front Wheel */}
            <group position={[0, 0.35, 1.1]} ref={frontWheelRef}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.15, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
                {/* Rim Glow */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[0.25, 0.02, 16, 32]} />
                    <primitive object={glowMaterial} />
                </mesh>
            </group>

            {/* Rear Wheel */}
            <group position={[0, 0.35, -0.8]} ref={rearWheelRef}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
                    <meshStandardMaterial color="#111" roughness={0.8} />
                </mesh>
                {/* Rim Glow */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[0.25, 0.02, 16, 32]} />
                    <primitive object={glowMaterial} />
                </mesh>
            </group>

            {/* Swingarm / Forks (Simplified) */}
            <mesh position={[0.15, 0.35, 1.1]} rotation={[0.2, 0, 0]} material={bodyMaterial}>
                <boxGeometry args={[0.05, 0.6, 0.05]} />
            </mesh>
            <mesh position={[-0.15, 0.35, 1.1]} rotation={[0.2, 0, 0]} material={bodyMaterial}>
                <boxGeometry args={[0.05, 0.6, 0.05]} />
            </mesh>
        </group >
    );
}
