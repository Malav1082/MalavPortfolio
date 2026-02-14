"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { Environment, ContactShadows, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

import SceneCoordinator from "./SceneCoordinator";
import BoyCharacter from "./BoyCharacter";
import BikeModel from "./BikeModel";
import ParticleSystem from "./ParticleSystem";
import Road from "./Road";
import SoundController from "./SoundController";
import SkillCollectibles from "./SkillCollectibles";
import FinishLine from "./FinishLine";
import RoadSideObjects from "./RoadSideObjects";

function EnvironmentWrapper() {
    const isEnding = useStore((s) => s.isEnding);
    const envIntensity = useRef(0.5);

    useFrame((_, delta) => {
        const target = isEnding ? 0 : 0.5;
        envIntensity.current = THREE.MathUtils.lerp(envIntensity.current, target, delta * 2);
    });

    return <Environment preset="night" environmentIntensity={envIntensity.current} />;
}

function CinematicLighting() {
    const isEnding = useStore((s) => s.isEnding);
    const fogRef = useRef<THREE.Fog>(null);
    // Refs for light intensities
    const keyLightRef = useRef<THREE.DirectionalLight>(null);
    const rimBlueRef = useRef<THREE.SpotLight>(null);
    const rimOrangeRef = useRef<THREE.SpotLight>(null);

    useFrame((_, delta) => {
        const damping = delta * 1.5;

        // Fog Transition
        if (fogRef.current) {
            const targetNear = isEnding ? 1 : 5;
            const targetFar = isEnding ? 10 : 25; // Close in fog to black out
            fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, targetNear, damping);
            fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, targetFar, damping);
        }

        // Light Dimming
        if (keyLightRef.current) keyLightRef.current.intensity = THREE.MathUtils.lerp(keyLightRef.current.intensity, isEnding ? 0 : 2, damping);
        if (rimBlueRef.current) rimBlueRef.current.intensity = THREE.MathUtils.lerp(rimBlueRef.current.intensity, isEnding ? 0 : 30, damping);
        if (rimOrangeRef.current) rimOrangeRef.current.intensity = THREE.MathUtils.lerp(rimOrangeRef.current.intensity, isEnding ? 0 : 15, damping);
    });

    return (
        <>
            <SkyGradient />
            <Stars radius={80} depth={20} count={isEnding ? 0 : 5000} factor={4} saturation={0} fade speed={0.5} />
            <fog ref={fogRef} attach="fog" args={['#020202', 5, 25]} />

            {/* 1. Moon/Key Light - Cool Blue */}
            <directionalLight
                ref={keyLightRef}
                position={[-10, 20, 5]}
                intensity={2}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0001}
                color="#aaccff"
            />

            {/* 2. Rim Light 1 (Cool Blue) */}
            <spotLight
                ref={rimBlueRef}
                position={[2, 4, -8]}
                angle={0.6}
                penumbra={0.5}
                intensity={30}
                color="#0088ff"
                distance={20}
            />

            {/* 3. Rim Light 2 (Warm Orange) */}
            <spotLight
                ref={rimOrangeRef}
                position={[-3, 2, -5]}
                angle={0.8}
                penumbra={1}
                intensity={15}
                color="#ff8800"
                distance={15}
            />
        </>
    );
}

function SkyGradient() {
    // ... (Keep existing SkyGradient code, or move it inside if needed. Since I replaced it, I need to check if I cut it off.)
    // Wait, I am replacing lines 1-56. SkyGradient was at lines 22-56. I need to include it.
    return (
        <mesh scale={[100, 100, 100]}>
            <sphereGeometry args={[1, 32, 32]} />
            <shaderMaterial
                side={THREE.BackSide}
                uniforms={{
                    topColor: { value: new THREE.Color("#020210") },
                    bottomColor: { value: new THREE.Color("#000000") },
                    offset: { value: 10 },
                    exponent: { value: 0.6 },
                }}
                vertexShader={`
                    varying vec3 vWorldPosition;
                    void main() {
                        vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
                        vWorldPosition = worldPosition.xyz;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
                    }
                `}
                fragmentShader={`
                    uniform vec3 topColor;
                    uniform vec3 bottomColor;
                    uniform float offset;
                    uniform float exponent;
                    varying vec3 vWorldPosition;
                    void main() {
                        float h = normalize( vWorldPosition + offset ).y;
                        gl_FragColor = vec4( mix( bottomColor, topColor, max( pow( max( h, 0.0 ), exponent ), 0.0 ) ), 1.0 );
                    }
                `}
            />
        </mesh>
    );
}

export default function Scene() {
    return (
        <div className="fixed top-0 left-0 w-full h-full z-0 bg-black">
            <Canvas
                camera={{ position: [5, 2, 5], fov: 35 }}
                gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
                dpr={[1, 2]}
                shadows
            >
                <CinematicLighting />

                <Suspense fallback={null}>
                    <EnvironmentWrapper />

                    <SceneCoordinator />
                    <BoyCharacter />
                    <BikeModel />
                    <ParticleSystem />
                    <Road />
                    <RoadSideObjects />
                    <SkillCollectibles />
                    <FinishLine />
                    <SoundController />

                    {/* City Glow on Horizon (Fake distant lights) */}
                    <mesh position={[0, -5, -60]} scale={[80, 20, 1]}>
                        <planeGeometry />
                        <meshBasicMaterial color="#0a2a4a" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
                    </mesh>

                    {/* Realistic Soft Contact Shadow */}
                    <ContactShadows
                        resolution={1024}
                        scale={20}
                        blur={2.5}
                        opacity={0.6}
                        far={10}
                        color="#000000"
                    />

                    {/* LIGHTING SETUP - CINEMATIC IDLE */}

                    {/* 1. Moon/Key Light - Cool Blue */}
                    <directionalLight
                        position={[-10, 20, 5]}
                        intensity={2}
                        castShadow
                        shadow-mapSize={[2048, 2048]}
                        shadow-bias={-0.0001}
                        color="#aaccff"
                    />

                    {/* 2. Rim Light 1 (Cool Blue) - Silhouette Definition */}
                    <spotLight
                        position={[2, 4, -8]}
                        angle={0.6}
                        penumbra={0.5}
                        intensity={30}
                        color="#0088ff"
                        distance={20}
                    />

                    {/* 3. Rim Light 2 (Warm Orange) - Contrast */}
                    <spotLight
                        position={[-3, 2, -5]}
                        angle={0.8}
                        penumbra={1}
                        intensity={15}
                        color="#ff8800"
                        distance={15}
                    />

                    {/* 3. Warm ambient bounce */}
                    <ambientLight intensity={0.1} color="#111111" />

                    {/* POST PROCESSING */}
                    <EffectComposer>
                        <Bloom
                            luminanceThreshold={0.8}
                            mipmapBlur
                            intensity={0.6}
                            radius={0.4}
                        />
                        <Vignette eskil={false} offset={0.3} darkness={0.7} />
                    </EffectComposer>
                </Suspense>
            </Canvas>
        </div>
    );
}
