"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";
import * as THREE from "three";

const WALK_END = 0.12;
const SIT_END = 0.20;
const BOY_START_Z = -5;
// Bike seat is at world (0, 0.25, -0.6) — boy sits here
const SEAT_Y = 0.25;
const SEAT_Z = -0.6;

export default function BoyCharacter() {
    const groupRef = useRef<THREE.Group>(null);
    const leftUpperLegRef = useRef<THREE.Group>(null);
    const rightUpperLegRef = useRef<THREE.Group>(null);
    const leftLowerLegRef = useRef<THREE.Group>(null);
    const rightLowerLegRef = useRef<THREE.Group>(null);
    const leftArmRef = useRef<THREE.Group>(null);
    const rightArmRef = useRef<THREE.Group>(null);
    const torsoRef = useRef<THREE.Group>(null);
    const scrollProgress = useStore((s) => s.scrollProgress);

    const skinMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: "#e0a890",
                roughness: 0.85,
                metalness: 0,
            }),
        []
    );
    const shirtMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: "#1e1e1e",
                roughness: 0.65,
                metalness: 0.05,
            }),
        []
    );

    const isWalking = scrollProgress >= 0 && scrollProgress < WALK_END;
    const isSitting = scrollProgress >= WALK_END && scrollProgress < SIT_END;
    const visible = scrollProgress < SIT_END;

    useFrame((state) => {
        if (!groupRef.current) return;
        if (!visible) {
            groupRef.current.visible = false;
            return;
        }
        groupRef.current.visible = true;

        if (isWalking) {
            const t = scrollProgress / WALK_END;
            const z = BOY_START_Z + t * (0 - BOY_START_Z);
            groupRef.current.position.set(0.5, -0.5, z);
            groupRef.current.rotation.y = 0;

            const cycle = Math.sin(state.clock.elapsedTime * 5) * 0.5 + 0.5;
            const L = cycle * 0.7 - 0.35;
            const R = -L;

            leftUpperLegRef.current && (leftUpperLegRef.current.rotation.x = L);
            rightUpperLegRef.current && (rightUpperLegRef.current.rotation.x = R);
            leftLowerLegRef.current && (leftLowerLegRef.current.rotation.x = -Math.abs(L) * 1.2);
            rightLowerLegRef.current && (rightLowerLegRef.current.rotation.x = -Math.abs(R) * 1.2);
            leftArmRef.current && (leftArmRef.current.rotation.x = R * 0.9);
            rightArmRef.current && (rightArmRef.current.rotation.x = L * 0.9);
            torsoRef.current && (torsoRef.current.rotation.x = 0);
        }

        if (isSitting) {
            const t = (scrollProgress - WALK_END) / (SIT_END - WALK_END);
            groupRef.current.position.set(0, SEAT_Y, SEAT_Z);
            groupRef.current.rotation.y = 0;

            const bodyLean = 0.55 * t;
            const thighAngle = 0.85 * t;
            const kneeBend = -0.9 * t;
            const armReach = 0.5 * t;

            torsoRef.current && (torsoRef.current.rotation.x = bodyLean);
            leftUpperLegRef.current && (leftUpperLegRef.current.rotation.x = thighAngle);
            rightUpperLegRef.current && (rightUpperLegRef.current.rotation.x = thighAngle);
            leftLowerLegRef.current && (leftLowerLegRef.current.rotation.x = kneeBend);
            rightLowerLegRef.current && (rightLowerLegRef.current.rotation.x = kneeBend);
            leftArmRef.current && (leftArmRef.current.rotation.x = armReach);
            rightArmRef.current && (rightArmRef.current.rotation.x = armReach);
        }
    });

    if (!visible) return null;

    return (
        <group ref={groupRef} position={[0.5, -0.5, BOY_START_Z]}>
            {/* Head — proportional size */}
            <mesh position={[0, 0.88, 0]} material={skinMaterial} castShadow>
                <sphereGeometry args={[0.12, 20, 16]} />
            </mesh>

            {/* Torso (chest + shoulders) */}
            <group ref={torsoRef} position={[0, 0.52, 0]}>
                <mesh position={[0, 0, 0]} material={shirtMaterial} castShadow>
                    <boxGeometry args={[0.2, 0.38, 0.1]} />
                </mesh>
            </group>

            {/* Arms — from shoulder height, reaching forward when sitting */}
            <group ref={leftArmRef} position={[-0.14, 0.68, 0]}>
                <mesh position={[0, -0.12, 0]} material={shirtMaterial} castShadow>
                    <boxGeometry args={[0.06, 0.24, 0.05]} />
                </mesh>
            </group>
            <group ref={rightArmRef} position={[0.14, 0.68, 0]}>
                <mesh position={[0, -0.12, 0]} material={shirtMaterial} castShadow>
                    <boxGeometry args={[0.06, 0.24, 0.05]} />
                </mesh>
            </group>

            {/* Left leg */}
            <group ref={leftUpperLegRef} position={[-0.06, 0.28, 0]}>
                <mesh position={[0, -0.18, 0]} material={shirtMaterial} castShadow>
                    <boxGeometry args={[0.09, 0.36, 0.07]} />
                </mesh>
                <group ref={leftLowerLegRef} position={[0, -0.36, 0]}>
                    <mesh position={[0, -0.14, 0]} material={skinMaterial} castShadow>
                        <boxGeometry args={[0.07, 0.28, 0.06]} />
                    </mesh>
                </group>
            </group>
            {/* Right leg */}
            <group ref={rightUpperLegRef} position={[0.06, 0.28, 0]}>
                <mesh position={[0, -0.18, 0]} material={shirtMaterial} castShadow>
                    <boxGeometry args={[0.09, 0.36, 0.07]} />
                </mesh>
                <group ref={rightLowerLegRef} position={[0, -0.36, 0]}>
                    <mesh position={[0, -0.14, 0]} material={skinMaterial} castShadow>
                        <boxGeometry args={[0.07, 0.28, 0.06]} />
                    </mesh>
                </group>
            </group>
        </group>
    );
}
