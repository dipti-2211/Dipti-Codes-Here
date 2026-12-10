import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Preload } from "@react-three/drei/core/Preload";
import { useGLTF } from "@react-three/drei/core/Gltf";

import useMediaQuery from "../../utils/useMediaQuery";
import CanvasLoader from "../Loader";

const Earth = () => {
  const earth = useGLTF("./planet/scene.gltf");

  return (
    <primitive object={earth.scene} scale={2.5} position-y={0} rotation-y={0} />
  );
};

const EarthCanvas = () => {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <Canvas
      frameloop='demand'
      dpr={1}
      gl={{ antialias: false, powerPreference: "low-power" }}
      camera={{
        fov: 45,
        near: 0.1,
        far: 200,
        // Start on the daylight side so the original ocean and land colors are visible.
        position: [5.5, 0, 5.5],
      }}
    >
      <Suspense fallback={<CanvasLoader />}>
        <OrbitControls
          autoRotate={!reduced}
          enableZoom={false}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
        />
        <Earth />

        <Preload all />
      </Suspense>
    </Canvas>
  );
};

export default EarthCanvas;
