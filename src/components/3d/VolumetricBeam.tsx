"use client";

import * as THREE from "three";
import { useMemo } from "react";

export default function VolumetricBeam() {
    const geometry = useMemo(() => {
        // Cone that starts narrow and gets wider
        // radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded
        const geo = new THREE.CylinderGeometry(0.1, 1.5, 15, 32, 1, true);
        // Translate so the top (narrow part) is at origin `0,0,0` and it extends along -Z or +Y?
        // Default cylinder is Y-up.
        geo.translate(0, -7.5, 0);
        geo.rotateX(-Math.PI / 2); // Now points -Z
        return geo;
    }, []);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                uniforms: {
                    color: { value: new THREE.Color("#4bc0ff") }, // Cyan-ish headlight
                },
                vertexShader: `
          varying vec2 vUv;
          varying float vDist;
          void main() {
            vUv = uv;
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vDist = -position.z; // Approximate distance along beam
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `,
                fragmentShader: `
          uniform vec3 color;
          varying vec2 vUv;
          varying float vDist;

          void main() {
            // Fade out as we go further (vDist)
            // Fade out at edges (vUv.x)
            
            float fadeZ = 1.0 - smoothstep(0.0, 15.0, vDist);
            float fadeEdge = 1.0 - abs(vUv.x - 0.5) * 2.0;
            
            // Soften edges
            float alpha = fadeZ * pow(fadeEdge, 3.0) * 0.15; // Low opacity
            
            gl_FragColor = vec4(color, alpha);
          }
        `,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
            }),
        []
    );

    return <mesh geometry={geometry} material={material} />;
}
