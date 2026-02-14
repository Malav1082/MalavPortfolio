"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

const COUNT = 800; // Reduced from 3000 for performance

export default function ParticleSystem() {
    const mesh = useRef<THREE.InstancedMesh>(null);
    const scrollProgress = useStore((state) => state.scrollProgress);

    // Initial random positions
    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < COUNT; i++) {
            const t = Math.random();
            const r = 10 + Math.random() * 30; // Radius
            const angle = Math.random() * Math.PI * 2;

            const x = Math.cos(angle) * r;
            const y = (Math.random() - 0.5) * 10 + 2;
            const z = (Math.random() - 0.5) * 100 - 20;

            const speed = 0.2 + Math.random() * 0.5;
            temp.push({ x, y, z, textX: x, textY: y, textZ: z, speed, angle, r });
        }
        return temp;
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state, delta) => {
        if (!mesh.current) return;

        // Ride Phase Check
        const isRiding = scrollProgress > 0.22;
        const isIgniting = useStore.getState().isIgniting;
        const isIgnition = (scrollProgress > 0.15 && scrollProgress <= 0.22) || isIgniting;

        // Speed multiplier based on state
        // Higher speed during ride
        const globalSpeed = isRiding ? 20 - (1 - scrollProgress) * 10 : 0.5;

        particles.forEach((particle, i) => {
            // Update Z
            // Move particles towards camera to simulate speed
            let dz = particle.speed * globalSpeed * delta * 10;

            if (isIgnition) {
                // Shake / Turbulence
                particle.textX += (Math.random() - 0.5) * 0.1;
                particle.textY += (Math.random() - 0.5) * 0.1;
            }

            particle.textZ += dz;

            // Reset if behind camera
            if (particle.textZ > 10) {
                particle.textZ = -100;
                particle.textX = (Math.random() - 0.5) * 40;
                particle.textY = Math.random() * 10;
            }

            dummy.position.set(particle.textX, particle.textY, particle.textZ);

            // Scaled based on distance/speed
            const scale = isIgnition ? Math.random() * 0.2 : 0.05 + Math.random() * 0.05;
            dummy.scale.set(scale, scale, scale);

            dummy.updateMatrix();
            mesh.current!.setMatrixAt(i, dummy.matrix);
        });

        mesh.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
            <sphereGeometry args={[0.2, 8, 8]} /> {/* Slightly bigger particles */}
            <meshBasicMaterial color="#44aaff" transparent opacity={0.4} blending={THREE.AdditiveBlending} />
        </instancedMesh>
    );
}
