/**
 * Reusable WebGL Liquid Glass Transition Canvas
 * Matches the exact GLSL glassEffect shader, chromatic aberration, liquid ripple,
 * rim glow, aspect-preserving getCoverUV, and 2.5s power2.inOut transition timing
 * from the previous WebGLGlassGallery component.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface WebGLGlassTransitionCanvasProps {
  images: string[];
  activeIndex: number;
  fallbackAlt?: string;
  onTransitionStateChange?: (transitioning: boolean) => void;
}

const TRANSITION_SECONDS = 2.5;

function easePower2InOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture1, uTexture2;
  uniform float uProgress;
  uniform vec2 uResolution, uTexture1Size, uTexture2Size;
  varying vec2 vUv;

  vec2 getCoverUV(vec2 uv, vec2 textureSize) {
    vec2 s = uResolution / textureSize;
    float scale = max(s.x, s.y);
    vec2 scaledSize = textureSize * scale;
    vec2 offset = (uResolution - scaledSize) * 0.5;
    return (uv * uResolution - offset) / scaledSize;
  }

  vec4 glassEffect(vec2 uv, float progress) {
    vec2 uv1 = getCoverUV(uv, uTexture1Size);
    vec2 uv2 = getCoverUV(uv, uTexture2Size);
    if (progress <= 0.0001) {
      return texture2D(uTexture1, uv1);
    }
    float time = progress * 5.0;
    float maxR = length(uResolution) * 0.85;
    float br = progress * maxR;
    vec2 p = uv * uResolution;
    vec2 c = uResolution * 0.5;
    float d = length(p - c);
    float nd = d / max(br, 0.001);
    float param = smoothstep(br + 3.0, br - 3.0, d);
    vec4 img;
    if (param > 0.0) {
      float ro = 0.08 * pow(smoothstep(0.3, 1.0, nd), 1.5);
      vec2 dir = (d > 0.0) ? (p - c) / d : vec2(0.0);
      vec2 distUV = uv2 - dir * ro;
      distUV += vec2(sin(time + nd * 10.0), cos(time * 0.8 + nd * 8.0)) * 0.015 * nd * param;
      float ca = 0.02 * pow(smoothstep(0.3, 1.0, nd), 1.2);
      img = vec4(
        texture2D(uTexture2, distUV + dir * ca * 1.2).r,
        texture2D(uTexture2, distUV + dir * ca * 0.2).g,
        texture2D(uTexture2, distUV - dir * ca * 0.8).b,
        1.0
      );
      float rim = smoothstep(0.95, 1.0, nd) * (1.0 - smoothstep(1.0, 1.01, nd));
      img.rgb += rim * 0.08;
    } else {
      img = texture2D(uTexture2, uv2);
    }
    vec4 oldImg = texture2D(uTexture1, uv1);
    if (progress > 0.95) img = mix(img, texture2D(uTexture2, uv2), (progress - 0.95) / 0.05);
    return mix(oldImg, img, param);
  }

  void main() {
    gl_FragColor = glassEffect(vUv, uProgress);
  }
`;

export function WebGLGlassTransitionCanvas({
  images,
  activeIndex,
  fallbackAlt = 'Rochas Hotel editorial photography',
  onTransitionStateChange,
}: WebGLGlassTransitionCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [webglReady, setWebglReady] = useState(false);

  const transitionCbRef = useRef(onTransitionStateChange);
  transitionCbRef.current = onTransitionStateChange;

  const controllerRef = useRef<{
    triggerIndex: (nextIdx: number) => void;
    displayedIndex: number;
  }>({
    triggerIndex: () => {},
    displayedIndex: activeIndex,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || images.length === 0) return;

    let isMounted = true;
    let rafId = 0;
    let tweenRafId = 0;

    // Detect software WebGL to adjust pixelRatio cleanly without disabling the glass transition
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const rect = container.getBoundingClientRect();
    const initW = rect.width || window.innerWidth;
    const initH = rect.height || window.innerHeight;
    renderer.setSize(initW, initH, false);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const shaderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture1: { value: null },
        uTexture2: { value: null },
        uProgress: { value: 0 },
        uResolution: { value: new THREE.Vector2(initW, initH) },
        uTexture1Size: { value: new THREE.Vector2(1600, 1067) },
        uTexture2Size: { value: new THREE.Vector2(1600, 1067) },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    const planeGeo = new THREE.PlaneGeometry(2, 2);
    const planeMesh = new THREE.Mesh(planeGeo, shaderMaterial);
    scene.add(planeMesh);

    const loadedTextures: (THREE.Texture & { userData: { size: THREE.Vector2 } })[] = [];
    let currentIdx = controllerRef.current.displayedIndex;
    let isAnimating = false;
    let queuedIdx: number | null = null;
    let dirty = true;

    const loadTex = (src: string) =>
      new Promise<THREE.Texture & { userData: { size: THREE.Vector2 } }>((resolve, reject) => {
        const loader = new THREE.TextureLoader();
        const safeSrc = src.includes(' ') ? encodeURI(src) : src;
        loader.load(
          safeSrc,
          (tex) => {
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.colorSpace = THREE.NoColorSpace;
            tex.userData = {
              size: new THREE.Vector2(tex.image?.width || 1600, tex.image?.height || 1067),
            };
            resolve(tex as THREE.Texture & { userData: { size: THREE.Vector2 } });
          },
          undefined,
          reject
        );
      });

    const runTransition = (targetIndex: number) => {
      if (!isMounted || loadedTextures.length === 0) {
        currentIdx = targetIndex;
        controllerRef.current.displayedIndex = targetIndex;
        return;
      }

      if (targetIndex === currentIdx && !isAnimating) return;

      if (isAnimating) {
        queuedIdx = targetIndex;
        return;
      }

      const currentTex = loadedTextures[currentIdx];
      const targetTex = loadedTextures[targetIndex];
      if (!currentTex || !targetTex) return;

      isAnimating = true;
      transitionCbRef.current?.(true);

      shaderMaterial.uniforms.uTexture1.value = currentTex;
      shaderMaterial.uniforms.uTexture2.value = targetTex;
      shaderMaterial.uniforms.uTexture1Size.value = currentTex.userData.size;
      shaderMaterial.uniforms.uTexture2Size.value = targetTex.userData.size;
      shaderMaterial.uniforms.uProgress.value = 0;
      dirty = true;

      currentIdx = targetIndex;
      controllerRef.current.displayedIndex = targetIndex;

      const startTime = performance.now();
      const durationMs = TRANSITION_SECONDS * 1000;

      const step = (now: number) => {
        if (!isMounted) return;
        const linear = Math.min(1, (now - startTime) / durationMs);
        shaderMaterial.uniforms.uProgress.value = easePower2InOut(linear);
        dirty = true;

        if (linear < 1) {
          tweenRafId = requestAnimationFrame(step);
        } else {
          shaderMaterial.uniforms.uProgress.value = 0;
          shaderMaterial.uniforms.uTexture1.value = targetTex;
          shaderMaterial.uniforms.uTexture1Size.value = targetTex.userData.size;
          isAnimating = false;
          dirty = true;
          transitionCbRef.current?.(false);

          if (queuedIdx !== null && queuedIdx !== currentIdx) {
            const nextQueued = queuedIdx;
            queuedIdx = null;
            runTransition(nextQueued);
          } else {
            queuedIdx = null;
          }
        }
      };

      tweenRafId = requestAnimationFrame(step);
    };

    controllerRef.current.triggerIndex = runTransition;

    const preload = async () => {
      try {
        const textures = await Promise.all(images.map((src) => loadTex(src)));
        if (!isMounted) {
          textures.forEach((t) => t.dispose());
          return;
        }
        loadedTextures.push(...textures);
        const initialIdx = controllerRef.current.displayedIndex;
        currentIdx = initialIdx;
        const nextIdx = (initialIdx + 1) % loadedTextures.length;
        shaderMaterial.uniforms.uTexture1.value = loadedTextures[initialIdx];
        shaderMaterial.uniforms.uTexture2.value = loadedTextures[nextIdx];
        shaderMaterial.uniforms.uTexture1Size.value = loadedTextures[initialIdx].userData.size;
        shaderMaterial.uniforms.uTexture2Size.value = loadedTextures[nextIdx].userData.size;
        dirty = true;
        setWebglReady(true);
      } catch {
        // Silent graceful fallback to crisp CSS image layer if WebGL textures fail
      }
    };
    void preload();

    const renderTick = () => {
      if (!isMounted) return;
      if (dirty || isAnimating) {
        renderer.render(scene, camera);
        dirty = false;
      }
      rafId = requestAnimationFrame(renderTick);
    };
    rafId = requestAnimationFrame(renderTick);

    const resizeObserver = new ResizeObserver((entries) => {
      if (!isMounted) return;
      const box = entries[0]?.contentRect;
      if (!box || box.width === 0 || box.height === 0) return;
      renderer.setSize(box.width, box.height, false);
      shaderMaterial.uniforms.uResolution.value.set(box.width, box.height);
      dirty = true;
    });
    resizeObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(tweenRafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      loadedTextures.forEach((t) => t.dispose());
      planeGeo.dispose();
      shaderMaterial.dispose();
      renderer.dispose();
    };
  }, [images]);

  // Synchronize external activeIndex changes to the shader transition
  useEffect(() => {
    controllerRef.current.triggerIndex(activeIndex);
  }, [activeIndex]);

  const activeSrc = images[activeIndex] || images[0];

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden bg-[#241C1B]">
      {/* Initial / fallback image layer behind canvas */}
      <img
        src={activeSrc}
        alt={fallbackAlt}
        className={`w-full h-full object-cover object-center ${
          webglReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />

      {/* WebGL Liquid Glass Shader Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ${
          webglReady ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
