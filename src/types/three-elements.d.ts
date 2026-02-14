import { Object3DNode } from "@react-three/fiber";
import { ShaderMaterial } from "three";

declare global {
    namespace JSX {
        interface IntrinsicElements {
            coreMaterial: Object3DNode<ShaderMaterial, typeof ShaderMaterial>;
        }
    }
}
