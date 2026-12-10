import {
  HemisphereLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  WebGLRenderer,
  sRGBEncoding,
} from "three";

import { getSceneContext } from "../../utils/webGL";

// A repeating architectural casting panel, including the formwork seam and ties.
function castingPanel(floor) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const pixels = ctx.createImageData(512, 512);
  let seed = 713;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const coarse = Array.from({ length: 32 * 32 }, noise);
  function cloud(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const at = (a, b) => coarse[(a % 32) + (b % 32) * 32];
    const u = x - i,
      v = y - j;
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    );
  }
  for (let y = 0; y < 512; y++) {
    const streak = noise() * 3;
    for (let x = 0; x < 512; x++) {
      const tone =
        105 +
        noise() * 15 +
        cloud(x / 16, y / 16) * 9 +
        cloud(x / 64, y / 64) * 13 +
        streak;
      const i = (y * 512 + x) * 4;
      pixels.data[i] = tone + 2;
      pixels.data[i + 1] = tone;
      pixels.data[i + 2] = tone - 5;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.fillStyle = "rgba(12,12,12,.32)";
  ctx.fillRect(0, 0, 512, 1.3);
  ctx.fillRect(0, 0, 1.3, 512);
  if (!floor)
    for (const x of [62, 450])
      for (const y of [80, 430]) {
        const recess = ctx.createRadialGradient(x - 1, y - 1, 0, x, y, 3.6);
        recess.addColorStop(0, "#393936");
        recess.addColorStop(0.7, "#5e5e59");
        recess.addColorStop(1, "#94948b");
        ctx.fillStyle = recess;
        ctx.fillRect(x - 3.6, y - 3.6, 7.2, 7.2);
      }
  const map = new CanvasTexture(canvas);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.encoding = sRGBEncoding;
  return map;
}

export function createPassage(canvas) {
  const context = getSceneContext(canvas, {
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputEncoding = sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  scene.background = new Color(0xd6d0bd);
  scene.fog = new FogExp2(0xb2aca0, 0.012);
  const camera = new PerspectiveCamera(42, 1, 0.08, 100);
  const textures = [castingPanel(false), castingPanel(true)];
  const stone = new MeshStandardMaterial({
    map: textures[0],
    color: 0xd9d6cd,
    roughness: 0.94,
  });
  const paving = new MeshStandardMaterial({
    map: textures[1],
    color: 0xe5e0d3,
    roughness: 0.79,
  });
  // Darken sheltered concrete beneath the lintel and the joints where floor and walls meet.
  for (const material of [stone, paving]) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 vSite;\n" +
        shader.vertexShader.replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\n vSite = (modelMatrix * vec4(transformed,1.)).xyz;",
        );
      shader.fragmentShader =
        "varying vec3 vSite;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        float shelter = smoothstep(-4.,3.,vSite.z);
        float atFloor = exp(-2.5 * max(vSite.y,0.));
        float joint = exp(-4.*abs(abs(vSite.x) - 2.4));
        diffuseColor.rgb *= 1. - .45*shelter - .16*atFloor*joint;
      `,
        );
    };
  }
  const gallery = new Group();
  scene.add(gallery);
  function block(x, y, z, w, h, d, material = stone) {
    const geo = new BoxGeometry(w, h, d);
    const pos = geo.attributes.position,
      norm = geo.attributes.normal,
      uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const side = Math.abs(norm.getX(i)) > 0.5,
        top = Math.abs(norm.getY(i)) > 0.5;
      uv.setXY(
        i,
        (side ? pos.getZ(i) + z : pos.getX(i) + x) / 3.4,
        (top ? pos.getZ(i) + z : pos.getY(i) + y) / 2.2,
      );
    }
    const mesh = new Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    gallery.add(mesh);
  }
  block(0, -0.18, -10, 45, 0.36, 64, paving);
  // The front lintel spans two monoliths, the second gallery opens to the sky.
  block(-5.65, 3.4, 1.8, 6.5, 6.8, 3.0);
  block(5.85, 3.4, 1.25, 6.9, 6.8, 4.1);
  block(0, 5.01, 1.8, 5.0, 2.68, 3.0);
  block(-5.48, 3.85, -7, 3.1, 7.7, 11.0);
  for (const z of [-3.7, -8.5, -13.3, -18.1])
    block(4.4, 3.3, z, 2.0, 6.6, 1.05);
  block(6.5, 3.6, -15, 1.0, 7.2, 29);
  block(-5.4, 4.1, -23, 8.3, 8.2, 2);
  block(5.1, 5.5, -26, 10.3, 11, 2.8);
  // A low retaining wall gives the waist-up photograph a physical sightline.
  block(-1.45, 0.33, -12.4, 5.0, 0.66, 0.48);
  // Recessed vertical fins catch raking light on the back wall.
  for (let i = 0; i < 27; i++)
    block(0.04 + i * 0.2, 4.35, -24.5, 0.055, 8.7, 0.22);
  for (let i = 0; i < 3; i++)
    block(-4 + i * 0.26, 0.075 * (3 - i), -8, 0.27, 0.15 * (3 - i), 13, paving);
  scene.add(new HemisphereLight(0xf5f2ea, 0x433f39, 0.65));
  const fill = new DirectionalLight(0xd5d3cd, 0.34);
  fill.position.set(-6, 4, 10);
  scene.add(fill);
  const sun = new DirectionalLight(0xffeccb, 2.8);
  sun.position.set(10, 13, -13);
  sun.target.position.set(0, 0, -3);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -18,
    right: 18,
    top: 18,
    bottom: -18,
    near: 0.2,
    far: 62,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00025;
  scene.add(sun, sun.target);
  return {
    resize(w, h) {
      camera.aspect = w / h;
      gallery.scale.x = Math.min(1, camera.aspect / 1.45);
      sun.position.x = 10 * gallery.scale.x;
      renderer.shadowMap.needsUpdate = true;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.2 : 1.6));
      renderer.setSize(w, h, false);
    },
    draw(z, eye) {
      camera.position.set(0, eye, z);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => o.geometry?.dispose());
      stone.dispose();
      paving.dispose();
      textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
