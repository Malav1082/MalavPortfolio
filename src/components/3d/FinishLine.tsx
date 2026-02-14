"use client";

import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

const SCROLL_SPEED = 60;
const FINISH_POS_Z = -SCROLL_SPEED; // At scroll=1.0, offset=60, so Z=0.

export default function FinishLine() {
    const scrollProgress = useStore((state) => state.scrollProgress);
    const groupRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!groupRef.current) return;
        const offset = scrollProgress * SCROLL_SPEED;

        // Move closer to 0 as scroll increases
        groupRef.current.position.z = FINISH_POS_Z + offset;
    });

    return (
        <group ref={groupRef} position={[0, 0, FINISH_POS_Z]}>
            {/* Archway Structure */}

            {/* Pillars */}
            <mesh position={[-3.5, 2.5, 0]} castShadow>
                <boxGeometry args={[0.5, 5, 0.5]} />
                <meshStandardMaterial color="#333" roughness={0.5} />
            </mesh>
            <mesh position={[3.5, 2.5, 0]} castShadow>
                <boxGeometry args={[0.5, 5, 0.5]} />
                <meshStandardMaterial color="#333" roughness={0.5} />
            </mesh>

            {/* Top Beam */}
            <mesh position={[0, 5, 0]} castShadow>
                <boxGeometry args={[8, 0.8, 0.8]} />
                <meshStandardMaterial color="#111" />
            </mesh>

            {/* Holographic Banner - CHECKERED */}
            <mesh position={[0, 4.2, 0]}>
                <planeGeometry args={[7, 1]} />
                <meshBasicMaterial color="#000" />
            </mesh>

            <Text
                position={[0, 4.2, 0.05]}
                fontSize={0.5}
                color="#00ffff"
                anchorX="center"
                anchorY="middle"
            >
                FINISH
            </Text>

            <TFWPop />
        </group>
    );
}

function TFWPop() {
    const scrollProgress = useStore((s) => s.scrollProgress);
    const group = useRef<THREE.Group>(null);
    const particles = useRef<THREE.Group>(null);
    const [popped, setPopped] = useState(false);

    // Confetti / Balloon particles
    const confetti = useMemo(() => {
        const temp = [];
        for (let i = 0; i < 60; i++) {
            temp.push({
                velocity: new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random()) * 6 + 2, (Math.random() - 0.5) * 6),
                color: new THREE.Color().setHSL(Math.random(), 1, 0.6),
                scale: 0.1 + Math.random() * 0.15 // Random sizes
            });
        }
        return temp;
    }, []);

    useFrame((state, delta) => {
        // Trigger
        if (scrollProgress > 0.98 && !popped) {
            setPopped(true);
        }

        if (popped && group.current) {
            // Elastic Scale Pop
            group.current.scale.lerp(new THREE.Vector3(1, 1, 1), delta * 8);

            // Float somewhat above ground
            group.current.position.y = 0.5 + Math.abs(Math.sin(state.clock.elapsedTime * 3)) * 0.1;
        }

        // Particles Animation
        if (popped && particles.current) {
            particles.current.children.forEach((child, i) => {
                const mesh = child as THREE.Mesh;
                const data = confetti[i];

                // Apply gravity to velocity
                data.velocity.y -= delta * 3; // Slower fall for balloons

                // Move
                mesh.position.addScaledVector(data.velocity, delta);
                mesh.rotation.x += delta * 2;
                mesh.rotation.y += delta * 2;

                // Shrink slowly
                if (mesh.scale.x > 0) mesh.scale.subScalar(delta * 0.2);
            });
        }
    });

    return (
        <group>
            {/* Text Group */}
            <group ref={group} scale={[0, 0, 0]} position={[0, 0.5, -4]}>
                {/* <Text
                    position={[0, 0, 0]}
                    fontSize={0.15}
                    color="#ffffff"
                    anchorX="center"
                    anchorY="middle"
                    outlineWidth={0.01}
                    outlineColor="#000000"
                >
                    THANKS FOR WATCHING!
                </Text> */}
            </group>

            {/* Balloon Particles */}
            {popped && (
                <group ref={particles} position={[0, 0.5, -4]}>
                    {confetti.map((c, i) => (
                        <mesh key={i} position={[0, 0, 0]} scale={[c.scale, c.scale, c.scale]}>
                            <sphereGeometry args={[1, 16, 16]} />
                            <meshStandardMaterial color={c.color} roughness={0.3} metalness={0.1} />
                        </mesh>
                    ))}
                </group>
            )}
        </group>
    );
}
