import {
  BackSide, BufferGeometry, Float32BufferAttribute, Group, Mesh, NoBlending,
  OrthographicCamera, Points, Scene, ShaderMaterial, Vector2,
  WebGLRenderer, WebGLRenderTarget, MathUtils,
} from "three";
import { makeFold } from "./sculptureGeometry";
import { ribbonVertex, ribbonFragment } from "./sculptureMaterial";

const { smoothstep, lerp } = MathUtils;

function motes(compact) {
  let seed = 191;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const positions = [], sizes = [];
  for (let i = 0; i < (compact ? 24 : 52); i++) {
    positions.push((random()-.5)*6.4, (random()-.5)*4.0, (random()-.5)*2.8);
    sizes.push(.7+random()*1.8);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions,3));
  geometry.setAttribute("size", new Float32BufferAttribute(sizes,1));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, opacity: { value: 1 }, dpr: { value: 1 } },
    vertexShader: `attribute float size; uniform float time,dpr; void main(){
      vec3 p=position; p.xy+=.045*vec2(sin(time*.19+p.z),cos(time*.15+p.x));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=size*dpr;
    }`,
    fragmentShader: `uniform float opacity; void main(){
      float a=1.-smoothstep(.05,.50,length(gl_PointCoord-.5));
      gl_FragColor=vec4(vec3(.77),a*opacity*.36);
    }`,
  });
  return new Points(geometry,material);
}

export function createSculpture(canvas, context, compact) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new Scene(), studio = new Group();
  scene.add(studio);
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 32);
  camera.position.z = 9;
  const back = new WebGLRenderTarget(1,1);
  const dust = motes(compact);
  scene.add(dust);
  const parts = [0, 1].map(i => {
    const uniforms = {
      silver: { value: i ? .93 : .16 },
      resolution: { value: new Vector2(1,1) },
      backGlass: { value: back.texture },
    };
    const options = { uniforms, vertexShader: ribbonVertex, fragmentShader: ribbonFragment, blending: NoBlending };
    const front = new ShaderMaterial(options);
    const rear = new ShaderMaterial({ ...options, side: BackSide, defines: { REAR_PASS: 1 } });
    const mesh = new Mesh(makeFold(i,compact), front);
    studio.add(mesh);
    return { mesh, front, rear, uniforms };
  });
  let px = 0, py = 0;
  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.35 : 1.65);
      const unitsPerPixel = Math.max(3.58/height, 3.22/width, 1/219);
      camera.right = width*unitsPerPixel/2;
      camera.left = -camera.right;
      camera.top = height*unitsPerPixel/2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      back.setSize(Math.ceil(width*dpr*.5),Math.ceil(height*dpr*.5));
      dust.material.uniforms.dpr.value = dpr;
      parts.forEach(({uniforms}) => renderer.getDrawingBufferSize(uniforms.resolution.value));
    },
    render(progress, seconds, pointer, dt) {
      const unfold = smoothstep(progress,.025,.49);
      const idle = 1-unfold;
      const damp = 1-Math.exp(-4.2*dt);
      px = lerp(px,pointer.x,damp);
      py = lerp(py,pointer.y,damp);
      studio.rotation.set(
        idle*(-.09+.068*Math.sin(seconds*.19)+py*.065),
        idle*(-.12+.24*Math.sin(seconds*.15)+px*.10),
        idle*(.035+.037*Math.sin(seconds*.21))
      );
      studio.position.y = idle*.043*Math.sin(seconds*.46);
      for (const [i,part] of parts.entries()) {
        const direction = i ? 1 : -1;
        part.mesh.rotation.y = direction * unfold * .94;
        part.mesh.rotation.z = direction * unfold * .44;
        part.mesh.position.set(direction * unfold * camera.right * .66, direction * unfold * .69, direction * unfold * .55);
        part.mesh.material = part.rear;
      }
      dust.visible = false;
      renderer.setRenderTarget(back);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      parts.forEach(part => { part.mesh.material = part.front; });
      dust.visible = idle>.01;
      dust.material.uniforms.time.value = seconds;
      dust.material.uniforms.opacity.value = idle;
      renderer.render(scene,camera);
    },
    dispose() {
      parts.forEach(({mesh, front, rear}) => { mesh.geometry.dispose(); front.dispose(); rear.dispose(); });
      dust.geometry.dispose();
      dust.material.dispose();
      back.dispose();
      renderer.dispose();
    },
  };
}
