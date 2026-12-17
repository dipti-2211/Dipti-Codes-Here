import {
  CanvasTexture,
  MeshBasicMaterial,
  Raycaster,
  AlwaysStencilFunc,
  EqualStencilFunc,
  KeepStencilOp,
  ReplaceStencilOp,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import { getSceneContext } from "../../utils/webGL";

// The camera looks straight down -Z. One world unit fills the viewport height
// at rest, matching the opening rectangle measured in CSS pixels.
const cameraDistance = 1.6;
const vertexShader = `
  varying vec2 printUv;
  void main() {
    printUv = vec2(uv.x, 1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

export function createPhotographicScene(canvas, portrait, inkCanvas) {
  const options = {
    alpha: true,
    stencil: true,
    antialias: true,
    powerPreference: "low-power",
  };
  const context = getSceneContext(canvas, options);
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, ...options });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(
    (2 * Math.atan(0.5 / cameraDistance) * 180) / Math.PI,
    1,
    0.05,
    20,
  );
  const geometry = new PlaneGeometry(1, 1);
  // The stencil keeps the original camera framing. The page itself supplies
  // the gradient everywhere, including behind the hair and shoulders.
  const aperture = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    stencilWrite: true,
    stencilFunc: AlwaysStencilFunc,
    stencilRef: 1,
    stencilZPass: ReplaceStencilOp,
  });
  const texture = new Texture(portrait);
  const ink = new CanvasTexture(inkCanvas);
  for (const map of [texture, ink]) {
    map.flipY = false;
    map.minFilter = LinearFilter;
    map.generateMipmaps = false;
    map.needsUpdate = true;
  }
  const uniforms = {
    image: { value: texture },
    ink: { value: ink },
    inkActive: { value: 0 },
    origin: { value: new Vector2() },
    extent: { value: new Vector2(1, 1) },
    solidTo: { value: 0.78 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    transparent: true,
    depthWrite: false,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: EqualStencilFunc,
    stencilZPass: KeepStencilOp,
    fragmentShader: `
      uniform sampler2D image, ink;
      uniform vec2 origin, extent;
      uniform float inkActive, solidTo;
      varying vec2 printUv;
      void main() {
        vec2 point = (printUv - origin) / extent;
        if (min(point.x, point.y) < 0.0 || max(point.x, point.y) > 1.0) discard;
        vec4 portrait = texture2D(image, point);
        if (inkActive > 0.5) {
          vec4 brush = texture2D(ink, point);
          portrait.rgb = mix(portrait.rgb, brush.rgb, brush.a);
        }
        portrait.a *= 1.0 - smoothstep(solidTo, 1.0, printUv.y);
        gl_FragColor = portrait;
      }`,
  });
  const back = new Mesh(geometry, aperture);
  const front = new Mesh(geometry, material);
  const ray = new Raycaster(),
    pointer = new Vector2();
  let screenHeight = 1;
  scene.add(back, front);
  let width = 0,
    height = 0;
  return {
    render(frame) {
      const {
        w,
        h,
        x,
        y,
        sheetW,
        sheetH,
        zoom,
        enter,
        imageX,
        imageY,
        imageW,
        imageH,
        pointerX,
        pointerY,
      } = frame;
      if (width !== w || height !== h) {
        width = w;
        height = h;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const cameraZ = cameraDistance / zoom;
      camera.position.set(
        (w / 2 - x) / h / zoom + pointerX,
        (y - h / 2) / h / zoom + pointerY,
        cameraZ,
      );
      back.scale.set(sheetW / h, sheetH / h, 1);
      // Begin on the print surface. As the lens approaches, lift the subject
      // slightly toward it so the hair and shoulders move against the backing.
      const depth = 0.022 * Math.sin(Math.PI * enter);
      front.position.set(0, 0, depth);
      front.scale.copy(back.scale);
      uniforms.origin.value.set(imageX, imageY);
      uniforms.extent.value.set(imageW, imageH);
      uniforms.solidTo.value = 0.78 + 0.21 * enter;
      screenHeight = (sheetH * zoom * imageH * cameraZ) / (cameraZ - depth);
      renderer.render(scene, camera);
    },
    pick(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      pointer.set(
        (2 * (clientX - box.left)) / box.width - 1,
        1 - (2 * (clientY - box.top)) / box.height,
      );
      ray.setFromCamera(pointer, camera);
      if (!ray.intersectObject(back, false).length) return null;
      const hit = ray.intersectObject(front, false)[0];
      if (!hit) return null;
      const { origin, extent } = uniforms;
      return {
        u: (hit.uv.x - origin.value.x) / extent.value.x,
        v: (1 - hit.uv.y - origin.value.y) / extent.value.y,
        screenHeight,
      };
    },
    updateInk(visible) {
      if (!visible && !uniforms.inkActive.value) return;
      uniforms.inkActive.value = Number(visible);
      if (visible) ink.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      aperture.dispose();
      material.dispose();
      texture.dispose();
      ink.dispose();
      geometry.dispose();
      renderer.dispose();
    },
  };
}
