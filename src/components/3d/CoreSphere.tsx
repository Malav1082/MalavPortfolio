"use client";

import { useRef } from "react";
import { useFrame, extend } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/useStore";
import { shaderMaterial } from "@react-three/drei";

// Define the shader material
const CoreMaterial = shaderMaterial(
    {
        time: 0,
        color: new THREE.Color("#00C8FF"),
        hover: 0,
    },
    // Vertex Shader
    `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    uniform float time;

    // Simplex noise function
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute( permute( permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                    dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      
      // Noise based displacement
      float noiseVal = snoise(position * 2.0 + time * 0.2);
      vec3 newPos = position + normal * noiseVal * 0.05;
      
      vPosition = newPos;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
    }
  `,
    // Fragment Shader
    `
    uniform float time;
    uniform vec3 color;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      // Fresnel glow
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      float fresnel = pow(1.0 - dot(vNormal, viewDir), 3.0);
      
      // Grid pattern
      float gridX = step(0.98, fract(vUv.x * 30.0 + time * 0.1));
      float gridY = step(0.98, fract(vUv.y * 30.0));
      float grid = gridX + gridY;

      // Pulse
      float pulse = sin(time * 2.0) * 0.5 + 0.5;
      
      vec3 finalColor = color * (0.2 + fresnel * 2.0) + vec3(1.0) * grid * (0.5 + pulse * 0.5);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
);

extend({ CoreMaterial });

export default function CoreSphere() {
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<THREE.ShaderMaterial>(null);
    const outerGroupRef = useRef<THREE.Group>(null);

    useFrame((state, delta) => {
        const time = state.clock.elapsedTime;

        // Rotation logic
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 0.2;
        }

        if (outerGroupRef.current) {
            outerGroupRef.current.rotation.z += delta * 0.05;
        }

        if (materialRef.current) {
            materialRef.current.uniforms.time.value = time;
        }

        // State-based animation logic
        const appState = useStore.getState().appState;

        let targetScale = 1.0;
        switch (appState) {
            case "IDLE":
                targetScale = 0.8;
                break;
            case "IGNITION": // Mapped from BOOTING
                targetScale = 1.5;
                break;
            default: // FOCUS states, RIDING, etc.
                targetScale = 0.5;
                break;
        }

        // Apply values with lerp
        if (meshRef.current) {
            meshRef.current.rotation.x = Math.sin(time * 0.5) * 0.1;
            meshRef.current.position.y = Math.sin(time) * 0.1;

            // Smoothly interpolate scale
            const currentScale = meshRef.current.scale.x;
            const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
            meshRef.current.scale.set(newScale, newScale, newScale);
        }
    });

    // We need to get the appState here for the initial render of the outerGroupRef visibility
    const appStateForInitialRender = useStore((state) => state.appState);

    return (
        <group>
            {/* Core Sphere */}
            <mesh ref={meshRef}>
                <sphereGeometry args={[1, 64, 64]} />
                {/* @ts-ignore */}
                <coreMaterial ref={materialRef} transparent />
            </mesh>

            {/* Outer Rings - Only visible after boot */}
            <group ref={outerGroupRef} visible={appStateForInitialRender !== "IDLE"}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[1.5, 0.02, 16, 100]} />
                    <meshBasicMaterial color="#00C8FF" transparent opacity={0.3} />
                </mesh>
                <mesh rotation={[Math.PI / 3, 0, 0]}>
                    <torusGeometry args={[1.8, 0.01, 16, 100]} />
                    <meshBasicMaterial color="#00C8FF" transparent opacity={0.2} />
                </mesh>
            </group>
        </group>
    );
}
