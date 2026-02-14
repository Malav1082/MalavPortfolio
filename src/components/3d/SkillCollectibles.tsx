"use client";

import { useRef, useState, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Text } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

// Sequential Skill List
const SKILLS = [
    "Spring Boot Backend Systems",
    "REST API Architecture",
    "RCAC / ICAC Certificate Security",
    "AWS IoT Integration",
    "Matter Device Provisioning",
    "React Frontend Systems",
    "Docker Deployment",
    "Machine Learning Foundations",
];

const TRIGGER_START = 0.24;
const TRIGGER_END = 0.85; // Ends earlier to leave gap for Finish Line
const TOTAL_DIST = TRIGGER_END - TRIGGER_START;
const STEP = TOTAL_DIST / (SKILLS.length - 1);

export default function SkillCollectibles() {
    const scrollProgress = useStore((state) => state.scrollProgress);
    const isRideStarted = useStore((state) => state.isRideStarted);

    const [collected, setCollected] = useState<{ [key: number]: boolean }>({});
    const [activeSkill, setActiveSkill] = useState<string | null>(null);
    const [popupVisible, setPopupVisible] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const particleRef = useRef<THREE.InstancedMesh>(null);

    // Reset state when ride restarts
    useEffect(() => {
        if (!isRideStarted) {
            setCollected({});
            setActiveSkill(null);
            setPopupVisible(false);
            setBursts([]);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        }
    }, [isRideStarted]);

    // Particle Burst State
    const [bursts, setBursts] = useState<{ position: [number, number, number], time: number }[]>([]);

    const coins = useMemo(() => {
        return SKILLS.map((skill, i) => {
            const triggerPoint = TRIGGER_START + i * STEP;
            const startZ = -(triggerPoint * 60);
            const x = 0; // Centered
            return { id: i, skill, startZ, x, triggerPoint };
        });
    }, []);

    const coinRefs = useRef<(THREE.Group | null)[]>([]);

    // BURST QUEUE REFS
    const burstQueue = useRef<[number, number, number][]>([]);

    const handleCollect = (index: number, skillName: string, position: [number, number, number]) => {
        setCollected((prev) => ({ ...prev, [index]: true }));
        useStore.getState().triggerCollect();

        setActiveSkill(skillName);
        setPopupVisible(true);

        // Queue visual burst
        burstQueue.current.push(position);

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setPopupVisible(false);
        }, 3500); // Extended reading time (was 2500)
    };

    useFrame((state, delta) => {
        const offset = scrollProgress * 60;
        const time = state.clock.elapsedTime;

        // update coins
        coins.forEach((coin, i) => {
            const ref = coinRefs.current[i];
            if (!ref) return;

            const currentZ = coin.startZ + offset;
            ref.position.set(coin.x, 1, currentZ);

            // CINEMATIC POLISH: Slower rotation
            ref.rotation.y += delta * 0.5;
            // CINEMATIC POLISH: Gentle float
            ref.rotation.z = Math.sin(time * 2 + i) * 0.05;

            if (!collected[i]) {
                if (currentZ > -1 && currentZ < 2) {
                    handleCollect(i, coin.skill, [coin.x, 1, currentZ]);
                }
            } else {
                if (ref.scale.x > 0) {
                    // Slower shrink on collect
                    const s = THREE.MathUtils.lerp(ref.scale.x, 0, delta * 5);
                    ref.scale.set(s, s, s);
                }
            }
        });

        // Update Particles
        if (particleRef.current) {
            let idx = 0;
            const dummy = new THREE.Object3D();

            // Clean up old bursts (lasts 1s)
            const activeBursts = bursts.filter(b => time - b.time < 1.0);
            if (activeBursts.length !== bursts.length) {
                setBursts(activeBursts);
            }

            activeBursts.forEach(burst => {
                const elapsed = time - burst.time;
                const progress = elapsed / 0.8; // 0.8s lifetime
                if (progress >= 1) return;

                const count = 20; // particles per burst
                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2;
                    const spread = 2 * progress; // Expand out

                    // Sphere burst shape
                    const x = burst.position[0] + Math.cos(angle) * spread;
                    const y = burst.position[1] + Math.sin(angle) * spread * 0.5; // flatter burst
                    const z = burst.position[2] + (Math.random() - 0.5) * spread;

                    dummy.position.set(x, y, z);

                    const scale = (1 - progress) * (0.5 + Math.random() * 0.5);
                    dummy.scale.set(scale, scale, scale);

                    dummy.rotation.set(Math.random(), Math.random(), Math.random());

                    dummy.updateMatrix();
                    particleRef.current!.setMatrixAt(idx++, dummy.matrix);
                }
            });

            // Hide unused instances
            for (let i = idx; i < 200; i++) {
                dummy.scale.set(0, 0, 0);
                dummy.updateMatrix();
                particleRef.current!.setMatrixAt(i, dummy.matrix);
            }
            particleRef.current.instanceMatrix.needsUpdate = true;
        }
    });

    // Process Burst Queue
    useFrame((state) => {
        while (burstQueue.current.length > 0) {
            const pos = burstQueue.current.shift();
            if (pos) {
                setBursts(prev => [...prev, { position: pos, time: state.clock.elapsedTime }]);
            }
        }
    });

    return (
        <group>
            {/* Coins */}
            {coins.map((coin, i) => (
                <group
                    key={coin.id}
                    ref={(el) => { coinRefs.current[i] = el; }}
                    position={[coin.x, 1, coin.startZ]}
                >
                    {!collected[i] && (
                        <>
                            <mesh rotation={[Math.PI / 2, 0, 0]}>
                                <torusGeometry args={[0.4, 0.02, 16, 32]} />
                                <meshBasicMaterial color="#00ffff" toneMapped={false} />
                            </mesh>
                            <mesh rotation={[Math.PI / 2, 0, 0]}>
                                <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
                                <meshBasicMaterial color="#0088ff" opacity={0.6} transparent toneMapped={false} />
                            </mesh>
                            <mesh>
                                <sphereGeometry args={[0.15, 16, 16]} />
                                <meshBasicMaterial color="#ffffff" toneMapped={false} opacity={0.8} transparent />
                            </mesh>
                        </>
                    )}
                </group>
            ))}

            {/* Particle Busts Mesh */}
            <instancedMesh ref={particleRef} args={[undefined, undefined, 200]}>
                <planeGeometry args={[0.1, 0.1]} />
                <meshBasicMaterial color="#00ffff" toneMapped={false} side={THREE.DoubleSide} transparent opacity={0.8} />
            </instancedMesh>

            {/* POPUP OVERLAY */}
            <Html
                position={[-1, 1.5, 0]}
                center
                style={{
                    pointerEvents: "none",
                    transformOrigin: "center left",
                    // CINEMATIC POLISH: Slower scale, longer transition
                    transform: popupVisible ? "scale(1) translate3d(0, 0, 0)" : "scale(0.8) translate3d(-10px, 0, 0)",
                    opacity: popupVisible ? 1 : 0,
                    transition: "all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                }}
            >
                <div className="flex flex-col items-start pointer-events-none w-[400px]">
                    {/* Game Achievement Card */}
                    <div className="relative group">
                        {/* Animated Border Gradient */}
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-lg blur opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>

                        <div className="relative bg-black/90 border border-cyan-500/50 p-6 rounded-lg shadow-[0_0_50px_rgba(0,255,255,0.3)] clip-path-polygon">

                            {/* Header Row */}
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-400 box-shadow-[0_0_10px_cyan]">
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                                </div>
                                <span className="text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase font-[family-name:var(--font-orbitron)]">
                                    UNLOCKED
                                </span>
                            </div>

                            {/* Main Title */}
                            <h2 className="text-white text-2xl font-black italic tracking-wide drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] font-[family-name:var(--font-orbitron)] leading-none mb-1">
                                {activeSkill}
                            </h2>

                            {/* Decorative line */}
                            <div className="h-1 w-24 bg-gradient-to-r from-cyan-500 to-transparent mt-2" />

                            {/* Scanline Overlay */}
                            <div
                                className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
                                style={{
                                    backgroundImage: "repeating-linear-gradient(to bottom, transparent, transparent 2px, rgba(0, 255, 255, 0.5) 3px)"
                                }}
                            />
                        </div>
                    </div>
                </div>
            </Html>
        </group>
    );
}
