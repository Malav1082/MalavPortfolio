"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

const ROAD_SCROLL_SCALE = 60; // how far road "moves" for full scroll

export default function Road() {
    const roadRef = useRef<THREE.Mesh>(null);
    const linesRef = useRef<THREE.Mesh>(null);
    const scrollProgress = useStore((state) => state.scrollProgress);

    // Asphalt base with subtle variation
    const asphaltTexture = useMemo(() => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        if (ctx) {
            ctx.fillStyle = "#2a2a2c";
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 8000; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const g = 38 + Math.random() * 12;
                ctx.fillStyle = `rgb(${g},${g},${g + 4})`;
                ctx.fillRect(x, y, 2, 2);
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 15);
        return tex;
    }, []);

    // Lane markings (dashed center + edges)
    const linesTexture = useMemo(() => {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 1024;
        const ctx = canvas.getContext("2d");
        if (ctx) {
            ctx.fillStyle = "rgba(0,0,0,0)";
            ctx.fillRect(0, 0, 256, 1024);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.9;
            // Center dashed line
            for (let y = 0; y < 1024; y += 60) {
                ctx.beginPath();
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(126, y, 4, 30);
                ctx.fill();
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 20);
        return tex;
    }, []);

    const isEnding = useStore((s) => s.isEnding);

    useFrame((_, delta) => {
        const offset = scrollProgress * ROAD_SCROLL_SCALE;
        if (roadRef.current) {
            const mat = roadRef.current.material as THREE.MeshStandardMaterial;
            if (mat.map) mat.map.offset.y = -offset * 0.15;

            // Fade to black on end
            const targetColor = isEnding ? new THREE.Color("#000000") : new THREE.Color("#1a1a1c");
            mat.color.lerp(targetColor, delta * 2);
            mat.roughness = THREE.MathUtils.lerp(mat.roughness, isEnding ? 1 : 0.8, delta); // Lose reflection
        }
        if (linesRef.current) {
            const mat = linesRef.current.material as THREE.MeshBasicMaterial;
            if (mat.map) mat.map.offset.y = -offset * 0.2;
            // Fade lines too
            mat.opacity = THREE.MathUtils.lerp(mat.opacity, isEnding ? 0 : 0.9, delta * 2);
        }
    });

    return (
        <group>
            {/* Main road strip - asphalt */}
            <mesh ref={roadRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
                <planeGeometry args={[4.8, 120]} />
                <meshStandardMaterial
                    map={asphaltTexture}
                    color="#1a1a1c"
                    roughness={0.8}
                    metalness={0.2}
                    envMapIntensity={0.5}
                />
            </mesh>
            {/* Lane markings on top */}
            <mesh ref={linesRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
                <planeGeometry args={[4.8, 120]} />
                <meshBasicMaterial
                    map={linesTexture}
                    transparent
                    opacity={0.9}
                    depthWrite={false}
                    toneMapped={false}
                />
            </mesh>
            {/* Ground below / sides */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
                <planeGeometry args={[80, 200]} />
                <meshStandardMaterial
                    color="#080808"
                    roughness={0.6} // Slightly wet look
                    metalness={0.4}
                    envMapIntensity={0.8}
                />
            </mesh>

            {/* Start Area Reflection Plane - Subtle "Wet Garage" look */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, -2]}>
                <planeGeometry args={[6, 10]} />
                <meshStandardMaterial
                    color="#000000"
                    roughness={0.2}
                    metalness={0.8}
                    opacity={0.3}
                    transparent
                    envMapIntensity={1}
                />
            </mesh>

            {/* Glowing Edge Lines / Barriers */}
            {/* Left Barrier Line */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.5, 0.01, 0]}>
                <planeGeometry args={[0.15, 120]} />
                <meshBasicMaterial color="#00C8FF" toneMapped={false} opacity={0.6} transparent />
            </mesh>
            {/* Right Barrier Line */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0.01, 0]}>
                <planeGeometry args={[0.15, 120]} />
                <meshBasicMaterial color="#00C8FF" toneMapped={false} opacity={0.6} transparent />
            </mesh>
        </group>
    );
}
