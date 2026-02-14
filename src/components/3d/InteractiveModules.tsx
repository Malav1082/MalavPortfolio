"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useStore, AppState } from "@/store/useStore";

interface ModuleProps {
    position: [number, number, number];
    label: string;
    stateTarget: AppState;
    color: string;
    onClick: () => void;
}

function Module({ position, label, stateTarget, color, onClick }: ModuleProps) {
    const meshRef = useRef<THREE.Group>(null);
    const [hovered, setHovered] = useState(false);
    const appState = useStore((state) => state.appState);

    useFrame((state) => {
        if (meshRef.current) {
            // Float animation
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.05;
            // Look at camera
            meshRef.current.lookAt(state.camera.position);
        }
    });

    const isVisible = appState === "IDLE";

    return (
        <group ref={meshRef} position={new THREE.Vector3(...position)} visible={isVisible}>
            <mesh
                onClick={onClick}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
            >
                <planeGeometry args={[0.1, 0.1]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0} // Invisible hit target
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Visual Marker (Line + Text) */}
            <lineSegments>
                <edgesGeometry args={[new THREE.CircleGeometry(0.1, 32)]} />
                <lineBasicMaterial color={color} opacity={hovered ? 1 : 0.5} transparent />
            </lineSegments>
            <mesh position={[0, -0.5, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 1]} />
                <meshBasicMaterial color={color} opacity={0.5} transparent />
            </mesh>

            <Text
                position={[0, 0.2, 0]}
                fontSize={0.15}
                color={color}
                anchorX="center"
                anchorY="bottom"
                font="https://fonts.gstatic.com/s/orbitron/v25/yMJRMIlzdpvBhQQL_Qq7dy0.woff"
            >
                {label}
            </Text>
        </group>
    );
}

export default function InteractiveModules() {
    const setAppState = useStore((state) => state.setAppState);
    const appState = useStore((state) => state.appState);

    // Only show modules when IDLE (Garage Mode) or specific checkpoints
    // Actually, in the Ride flow, these might be floating markers or hidden. 
    // For now, let's hide them during the ride to avoid clutter, or make them valid targets if we want a "Garage" phase.
    // Given the user wants a straightforward ride, let's make them clickable in IDLE to jump to sections, OR just comment them out if they conflict.
    // But to fix the errors, I will align them with AppState.

    // If not IDLE, hide them for now to keep the Ride clean
    if (appState !== "IDLE") return null;

    return (
        <group>
            {/* Engine / Backend */}
            <Module
                position={[0, 1.2, 1.5]}
                label="ENGINE [BACKEND]"
                stateTarget="CHECKPOINT_BACKEND"
                color="#00C8FF"
                onClick={() => setAppState("CHECKPOINT_BACKEND")}
            />
            {/* Trunk / ECU / IoT */}
            <Module
                position={[0, 1.2, -1.8]}
                label="ECU [IoT]"
                stateTarget="CHECKPOINT_IOT"
                color="#00C8FF"
                onClick={() => setAppState("CHECKPOINT_IOT")}
            />
            {/* Dashboard / Projects */}
            <Module
                position={[-0.8, 1.5, 0.2]}
                label="DASHBOARD [PROJECTS]"
                stateTarget="CHECKPOINT_PROJECTS"
                color="#ff3333"
                onClick={() => setAppState("CHECKPOINT_PROJECTS")}
            />
            {/* AI Drive / ML */}
            <Module
                position={[1.2, 0.5, 0]}
                label="AI DRIVE [ML]"
                stateTarget="CHECKPOINT_AI"
                color="#00C8FF"
                onClick={() => setAppState("CHECKPOINT_AI")}
            />
        </group>
    );
}
