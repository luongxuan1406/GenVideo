import React, { Suspense, useMemo } from "react";
import * as THREE from "three";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";

export const INK_COLOR = "#1f1a18";

let cachedGradientMap: THREE.DataTexture | null = null;
let cachedCelGradientMap: THREE.DataTexture | null = null;

export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;
  const colors = new Uint8Array([95, 175, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedGradientMap = tex;
  return tex;
}

export function getCelGradientMap(): THREE.DataTexture {
  if (cachedCelGradientMap) return cachedCelGradientMap;
  const colors = new Uint8Array([122, 255]);
  const tex = new THREE.DataTexture(colors, 2, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedCelGradientMap = tex;
  return tex;
}

export const ToonBox: React.FC<{
  args?: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  outline?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  map?: THREE.Texture | null;
}> = ({
  args = [1, 1, 1],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  outline = 0.035,
  castShadow = true,
  receiveShadow = true,
  map = null,
}) => {
  const gradientMap = useMemo(() => getCelGradientMap(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow={castShadow} receiveShadow={receiveShadow}>
        <boxGeometry args={args} />
        <meshToonMaterial color={color} gradientMap={gradientMap} map={map} />
      </mesh>
      {outline > 0 && (
        <mesh scale={[1 + outline, 1 + outline, 1 + outline]}>
          <boxGeometry args={args} />
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

export const ToonCylinder: React.FC<{
  args?: [number, number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  outline?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  args = [0.5, 0.5, 1, 16],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  outline = 0.04,
  castShadow = true,
  receiveShadow = true,
}) => {
  const gradientMap = useMemo(() => getCelGradientMap(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow={castShadow} receiveShadow={receiveShadow}>
        <cylinderGeometry args={args} />
        <meshToonMaterial color={color} gradientMap={gradientMap} />
      </mesh>
      {outline > 0 && (
        <mesh scale={[1 + outline, 1 + outline * 0.5, 1 + outline]}>
          <cylinderGeometry args={args} />
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

export const ToonSphere: React.FC<{
  args?: [number, number, number];
  position?: [number, number, number];
  scale?: [number, number, number];
  color: string;
  outline?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  args = [0.5, 20, 16],
  position = [0, 0, 0],
  scale = [1, 1, 1],
  color,
  outline = 0.045,
  castShadow = true,
  receiveShadow = true,
}) => {
  const gradientMap = useMemo(() => getCelGradientMap(), []);
  return (
    <group position={position} scale={scale}>
      <mesh castShadow={castShadow} receiveShadow={receiveShadow}>
        <sphereGeometry args={args} />
        <meshToonMaterial color={color} gradientMap={gradientMap} />
      </mesh>
      {outline > 0 && (
        <mesh scale={[1 + outline, 1 + outline, 1 + outline]}>
          <sphereGeometry args={args} />
          <meshBasicMaterial color={INK_COLOR} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

const GlbToonInner: React.FC<{
  src: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  outline?: number;
  tintColor?: string;
}> = ({
  src,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  outline = 0.03,
  tintColor,
}) => {
  const gltf = useLoader(GLTFLoader, staticFile(src));
  const celMap = useMemo(() => getCelGradientMap(), []);

  const toonScene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    const meshes: THREE.Mesh[] = [];
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        meshes.push(obj as THREE.Mesh);
      }
    });

    for (const mesh of meshes) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const stdMat = origMat as THREE.MeshStandardMaterial | undefined;
      const baseColor = tintColor
        ? new THREE.Color(tintColor)
        : stdMat?.color
        ? stdMat.color.clone()
        : new THREE.Color("#e2e8f0");
      mesh.material = new THREE.MeshToonMaterial({
        color: baseColor,
        map: stdMat?.map ?? null,
        gradientMap: celMap,
      });

      if (outline > 0 && mesh.geometry) {
        const outlineMesh = new THREE.Mesh(
          mesh.geometry,
          new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
        );
        outlineMesh.scale.setScalar(1 + outline);
        mesh.add(outlineMesh);
      }
    }
    return cloned;
  }, [gltf.scene, celMap, outline, tintColor]);

  const scaleArr: [number, number, number] = Array.isArray(scale)
    ? scale
    : [scale, scale, scale];

  return <primitive object={toonScene} position={position} rotation={rotation} scale={scaleArr} />;
};

export const GlbToonModel: React.FC<{
  src: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  outline?: number;
  tintColor?: string;
}> = (props) => {
  return (
    <Suspense fallback={null}>
      <GlbToonInner {...props} />
    </Suspense>
  );
};
