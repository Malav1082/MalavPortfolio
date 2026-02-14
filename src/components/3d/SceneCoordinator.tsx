"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

const WALK_END = 0.12;
const SIT_END = 0.20;
const RIDE_START = 0.22; // Ignition gap

// Camera: 0 = behind boy walking, 1 = boy at bike, 2-6 = ride checkpoints
const RIDE_CAMERA_KEYFRAMES: [number, number, number][] = [
    [0, 2.5, 6],
    [0, 2.5, 5],
    [0, 2.5, 5],
    [0, 2.5, 5],
    [0, 1.2, 3.5],
];

function lerpPositions(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
    return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ];
}

function easeInOutCubic(x: number): number {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Simple pseudo-random function for noise
function cheapNoise(time: number) {
    return Math.sin(time) + Math.sin(time * 2.5) * 0.5 + Math.sin(time * 10) * 0.2;
}

export default function SceneCoordinator() {
    const scrollProgress = useStore((state) => state.scrollProgress);
    const lastCollectTime = useStore((state) => state.lastCollectTime);
    const { camera } = useThree();

    // Refs for smooth damping
    const zoomRef = { value: 0 };
    const shakeRef = { intensity: 0 };

    useFrame((_state, delta) => {
        const time = _state.clock.elapsedTime;
        let targetPos: [number, number, number];
        let lookAt: [number, number, number];

        // Default rotation reset - Slower damping
        camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, 0, delta * 1.0);
        camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, 0, delta * 1.0);

        const isIgniting = useStore.getState().isIgniting;

        if (scrollProgress < WALK_END) {
            // ... (keep existing logic)
            const t = scrollProgress / WALK_END;
            const boyZ = -5 + t * 5;
            targetPos = [2, 1, boyZ - 2.5];

            // IDLE ORBIT: Gentle sway when at start
            if (scrollProgress < 0.01) {
                targetPos[0] += Math.sin(time * 0.2) * 0.5; // Slow drift L/R
                targetPos[2] += Math.cos(time * 0.15) * 0.2; // Slow breathing In/Out
            }

            lookAt = [0.4, 0.2, boyZ];
        } else if (scrollProgress < SIT_END) {
            // ...
            const t = (scrollProgress - WALK_END) / (SIT_END - WALK_END);
            targetPos = [2.2 - t * 2.2, 1.1, 2.5 - t * 1.2];
            lookAt = [0, 0.15, -0.5];
        } else if (scrollProgress < RIDE_START || isIgniting) {
            // ...
            targetPos = [0, 1.1, 1.3];
            lookAt = [0, 0.15, -0.5];

            // Revving shake
            targetPos[1] += Math.sin(time * 60) * 0.005;

            if (isIgniting) {
                // Dramatic Push-in - Slower, more deliberate
                targetPos = [0.2, 1.0, 1.0];
                // Less jitter for cinematic feel
                targetPos[0] += (Math.random() - 0.5) * 0.01;
                targetPos[1] += (Math.random() - 0.5) * 0.01;
            }

        } else {
            // ... (Ride logic)
            const rawProgress = (scrollProgress - RIDE_START) / (1 - RIDE_START);
            const rideProgress = easeInOutCubic(rawProgress);

            const keyframeCount = RIDE_CAMERA_KEYFRAMES.length;
            const scaled = rideProgress * (keyframeCount - 1);
            const index = Math.min(Math.floor(scaled), keyframeCount - 2);
            const t = Math.min(1, scaled - index);
            targetPos = lerpPositions(RIDE_CAMERA_KEYFRAMES[index], RIDE_CAMERA_KEYFRAMES[index + 1], t);
            lookAt = [0, 0, -2];

            // ... (Noise/Shake logic - reduced intensity)
            // ONLY APPLY NOISE/SWAY IF NOT ENDING
            const isClosing = useStore.getState().isEnding;

            if (!isClosing) {
                const speedFactor = 0.5 + rideProgress * 0.5;
                const noiseX = cheapNoise(time * 20) * 0.015 * speedFactor;
                const noiseY = cheapNoise(time * 15 + 100) * 0.015 * speedFactor;

                targetPos[0] += noiseX;
                targetPos[1] += noiseY;

                // Sway
                const sway = Math.sin(time * 1.5) * 0.1 * speedFactor;
                targetPos[0] += sway;

                // Roll/Tilt
                const targetRoll = -sway * 0.5;
                camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, targetRoll, delta * 1.0);

                // Forward Tilt
                const targetPitch = -0.05 * rideProgress;
                camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, targetPitch, delta * 1.0);

                // Boost
                const timeSinceCollect = Date.now() - lastCollectTime;
                const isBoosting = timeSinceCollect < 800;

                const boostZ = isBoosting ? -0.5 : 0;
                zoomRef.value = THREE.MathUtils.lerp(zoomRef.value, boostZ, delta * 3);
                targetPos[2] += zoomRef.value;

                if (isBoosting) {
                    shakeRef.intensity = 0.08;
                } else {
                    shakeRef.intensity = THREE.MathUtils.lerp(shakeRef.intensity, 0, delta * 3);
                }

                targetPos[0] += (Math.random() - 0.5) * shakeRef.intensity;
                targetPos[1] += (Math.random() - 0.5) * shakeRef.intensity;
            } else {
                // Reset rotations when ending
                camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, 0, delta * 2);
                camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, 0, delta * 2);
            }
        }


        // ENDING SEQUENCE OVERRIDE
        const isEnding = useStore.getState().isEnding;
        if (isEnding) {
            // Cinematic Front View (Looking back at the rider)
            // Position: Slightly low angle, front-facing
            const endPos: [number, number, number] = [0, 1.2, 5.0];
            const endLookAt: [number, number, number] = [0, 1.0, 0]; // Look at rider's face area

            targetPos = lerpPositions(targetPos, endPos, delta * 0.8); // Slow transition overlap
            lookAt = lerpPositions(lookAt, endLookAt, delta * 2.0);

            // Kill shake/sway by directly setting position towards endPos
            // These lines are redundant with the lerpPositions above if targetPos is updated.
            // Keeping them commented out or removed for clarity.
            // targetPos[0] = THREE.MathUtils.lerp(camera.position.x, endPos[0], delta * 0.5);
            // targetPos[1] = THREE.MathUtils.lerp(camera.position.y, endPos[1], delta * 0.5);
            // targetPos[2] = THREE.MathUtils.lerp(camera.position.z, endPos[2], delta * 0.5);

            // Force reset rotation to look at target
            // This will be handled by the final camera.lookAt call after the if block
            // camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
            // return; // Skip normal update - removed to allow final lerp/lookAt
        }

        const targetVec = new THREE.Vector3(...targetPos);
        // HEAVY DAMPING: delta * 1.0 for cinematic "weight"
        camera.position.lerp(targetVec, delta * 1.0);
        camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    });

    return null;
}
