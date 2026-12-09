import { useState, useRef, Suspense } from "react";
import useMediaQuery from "../../utils/useMediaQuery";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";
import * as random from "maath/random/dist/maath-random.esm";

const Stars = (props) => {
  const ref = useRef();
  const [sphere] = useState(() => random.inSphere(new Float32Array(600), { radius: 1.5 }));

  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 10;
    ref.current.rotation.y -= delta / 15;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled {...props}>
        <PointMaterial
          transparent
          color='#fff'
          size={0.002}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const StarsCanvas = () => {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    // Fixed to the viewport: an absolute full-page-height canvas was ~9000px
    // tall and redrawn every frame.
    <div className='w-full h-screen fixed inset-0 z-[-1] pointer-events-none'>
      <Canvas
        frameloop={reduced ? "demand" : "always"}
        camera={{ position: [0, 0, 1] }}
        dpr={1}
        gl={{ antialias: false, powerPreference: "low-power" }}
      >
        <Suspense fallback={null}>
          <Stars />
        </Suspense>

        <Preload all />
      </Canvas>
    </div>
  );
};

export default StarsCanvas;
