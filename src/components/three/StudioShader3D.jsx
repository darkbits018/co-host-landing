import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const STAGE_RGB = {
  0: [0.0, 0.9, 0.69],   // Teal
  1: [1.0, 0.72, 0.0],   // Amber
  2: [0.22, 0.74, 0.97], // Sky
  3: [0.96, 0.45, 0.71], // Rose
  4: [1.0, 0.23, 0.19],  // Broadcast Red
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uColor;
  uniform float uEnergy;

  // Smooth value noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;
    float t = uTime * (0.28 + uEnergy * 0.25);

    vec2 warp = vec2(
      fbm(uv * 3.0 + vec2(t * 0.4, -t * 0.2) + uMouse * 0.25),
      fbm(uv * 3.0 + vec2(-t * 0.3, t * 0.35) - uMouse * 0.25)
    );

    float ribbon = sin((uv.y + warp.x * 0.45) * 9.0 + t * 1.4) * 0.5 + 0.5;
    float ribbon2 = cos((uv.x * 0.7 - uv.y + warp.y * 0.4) * 6.0 - t) * 0.5 + 0.5;
    float glow = pow(ribbon * ribbon2, 2.2);

    float vignette = 1.0 - smoothstep(0.25, 0.85, length(centered));
    vec3 baseDark = vec3(0.02, 0.022, 0.032);
    vec3 warmWhite = vec3(0.95, 0.94, 0.91);

    vec3 col = baseDark;
    col += uColor * glow * (0.42 + uEnergy * 0.32) * vignette;
    col += warmWhite * pow(glow, 3.8) * 0.16 * vignette;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function StudioShader3D({ stageIndex = 0, isSpeaking = false }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ stageIndex, isSpeaking });

  useEffect(() => {
    stateRef.current = { stageIndex, isSpeaking };
  }, [stageIndex, isSpeaking]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColor: { value: new THREE.Color(...STAGE_RGB[0]) },
      uEnergy: { value: 0.2 },
    };

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
      })
    );
    scene.add(mesh);

    const targetMouse = new THREE.Vector2(0, 0);
    const onPointer = (e) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onResize = () => {
      if (!container) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const clock = new THREE.Clock();
    const targetColor = new THREE.Color();
    let frameId;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      uniforms.uTime.value = clock.getElapsedTime();

      const { stageIndex: idx, isSpeaking: speaking } = stateRef.current;
      const rgb = STAGE_RGB[idx] || STAGE_RGB[0];
      targetColor.setRGB(rgb[0], rgb[1], rgb[2]);
      uniforms.uColor.value.lerp(targetColor, 0.05);

      const desiredEnergy = speaking ? 0.9 : 0.25;
      uniforms.uEnergy.value += (desiredEnergy - uniforms.uEnergy.value) * 0.08;
      uniforms.uMouse.value.lerp(targetMouse, 0.05);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      renderer.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
