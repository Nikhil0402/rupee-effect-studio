// The 3D renderer and its look: neutral tone curve, soft shadows, bloom, depth of field, vignette and a little grain.
// Works without a GPU (swangle), so everything here is kept cheap. `res` renders the 3D smaller and scales it up.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uVig: { value: 0.32 }, uGrain: { value: 0.01 }, uTime: { value: 0 }, uWarm: { value: 0.03 }, uSat: { value: 1.12 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uGrain, uTime, uWarm, uSat; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= 0.5625;
      c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.75, length(d) * 1.4);
      c.rgb += (h(vUv * 1000.0) - 0.5) * uGrain; c.r += uWarm * 0.5; c.b -= uWarm * 0.5;
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(vec3(l), c.rgb, uSat); gl_FragColor = c; }`,
};

// Depth of field in one pass. It reuses the depth of the main render; three's BokehPass draws the whole room a second time.
const DOF = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.05 }, far: { value: 100 }, focus: { value: 3 }, aperture: { value: 0.0016 }, maxblur: { value: 0.007 } },
  vertexShader: GRADE.vertexShader,
  fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, aperture, maxblur; varying vec2 vUv;
    void main(){
      float dist = near * far / (far - texture2D(tDepth, vUv).x * (far - near));
      float r = clamp((abs(dist - focus) - 0.5) * aperture, 0.0, maxblur); // half a metre either way stays sharp: that is where people stand
      vec4 sum = texture2D(tDiffuse, vUv); float n = 1.0;
      if (r > 0.0004) for (int i = 0; i < 18; i++) {
        float a = float(i) * 2.39996, k = sqrt((float(i) + 0.5) / 18.0) * r;
        sum += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a) * 1.7778) * k); n += 1.0;
      }
      gl_FragColor = vec4(sum.rgb / n, 1.0); }`,
};

export function makeEngine(canvas, { w, h, samples = 4 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, depthTexture: new THREE.DepthTexture(w, h) }));
  composer.setSize(w, h);
  const main = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  const dof = new ShaderPass(DOF);
  const drawDof = dof.render.bind(dof);
  dof.render = (gl, write, read, ...rest) => { dof.uniforms.tDepth.value = read.depthTexture; drawDof(gl, write, read, ...rest); };
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.6, 0.88);
  const grade = new ShaderPass(GRADE);
  for (const p of [main, dof, bloom, new OutputPass(), grade]) composer.addPass(p);
  bloom.setSize(Math.round(w / 2), Math.round(h / 2)); // a soft glow needs no detail, and this halves its cost
  return {
    envMap,
    /** look: { focus (metres), aperture (0 = all sharp), exposure, warm, bloom, vignette, t } */
    render(scene, camera, look = {}) {
      main.scene = scene;
      main.camera = camera;
      dof.enabled = (look.aperture ?? 0.0016) > 0;
      dof.uniforms.near.value = camera.near;
      dof.uniforms.far.value = camera.far;
      dof.uniforms.focus.value = look.focus ?? 3;
      dof.uniforms.aperture.value = look.aperture ?? 0.0016;
      bloom.strength = look.bloom ?? 0.28;
      renderer.toneMappingExposure = look.exposure ?? 1.05;
      grade.uniforms.uVig.value = look.vignette ?? 0.32;
      grade.uniforms.uWarm.value = look.warm ?? 0.03;
      grade.uniforms.uTime.value = look.t ?? 0;
      composer.render();
    },
    dispose() { composer.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
