/**
 * Procedural 3D Earth-to-Oshakati Orbital Descent Scene (Three.js)
 * Zero external texture dependencies; generates geographic continent & Namibia
 * terrain maps on HTML5 2D canvas, pairs PBR ocean/land shading with an
 * atmospheric limb shader, starfield InstancedMesh, and a composite 3D
 * terracotta/ochre location beacon at Oshakati, Namibia.
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type DescentStage = 'orbit' | 'southern-africa' | 'namibia' | 'oshakati';

export interface EarthZoomSceneProps {
  targetLat: number;
  targetLng: number;
  skipToEnd: boolean;
  replaySignal: number;
  onStageChange?: (stage: DescentStage) => void;
  onArrived?: () => void;
  onWebGLFailure?: () => void;
}

const EARTH_RADIUS = 1.0;

// Module-level reusable math helpers (zero per-frame GC)
const _upVec = new THREE.Vector3(0, 1, 0);
const _targetNormal = new THREE.Vector3();
const _orbitPos = new THREE.Vector3();
const _midPos = new THREE.Vector3();
const _arrivedPos = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _tangentEast = new THREE.Vector3();
const _tangentNorth = new THREE.Vector3();
const _bezierA = new THREE.Vector3();
const _bezierB = new THREE.Vector3();

/**
 * Converts geographic (lat, lng) to Three.js SphereGeometry Cartesian coordinates.
 * SphereGeometry computes u = phi / (2*PI) and v = 1 - theta / PI where:
 *   x = -r * cos(phi) * sin(theta), y = r * cos(theta), z = r * sin(phi) * sin(theta)
 */
function latLngToVector3(lat: number, lng: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = ((lng + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function lngToX(lng: number, width: number): number {
  return ((lng + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function tracePoly(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  width: number,
  height: number
) {
  if (coords.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(lngToX(coords[0][0], width), latToY(coords[0][1], height));
  for (let i = 1; i < coords.length; i++) {
    ctx.lineTo(lngToX(coords[i][0], width), latToY(coords[i][1], height));
  }
  ctx.closePath();
}

// Simplified geographic continent & Namibia polygons [lng, lat]
const AFRICA_POLY: [number, number][] = [
  [-6, 35.8], [3, 36.8], [11, 37], [12, 33], [20, 32.5], [25, 31.5], [32.5, 31.2],
  [35, 26], [38, 20], [43, 12.5], [51.3, 11.8], [49, 5], [41, -1.5], [40.5, -10.5],
  [35, -18], [35.5, -24], [32.8, -26.8], [28, -33], [20, -34.8], [18.4, -34],
  [16.4, -28.6], [14.5, -23], [11.8, -17.2], [12.3, -12], [13.2, -8.8], [12, -5.5],
  [9.4, 0.8], [8.5, 4.5], [3, 6.4], [-4, 5.2], [-8, 4.5], [-13.5, 9], [-16.8, 12.5],
  [-17.5, 14.7], [-16, 20], [-13, 27.5], [-9.5, 31], [-6, 35.8],
];

const MADAGASCAR_POLY: [number, number][] = [
  [49.3, -12], [50.4, -15.5], [47.5, -25], [44.2, -25.2], [43.5, -21], [46.5, -15], [49.3, -12],
];

const NAMIBIA_BORDER: [number, number][] = [
  [11.75, -17.25], [14.2, -17.4], [18.4, -17.4], [21.0, -17.9], [25.2, -17.8],
  [23.5, -18.3], [21.0, -18.3], [21.0, -22.0], [20.0, -22.0], [20.0, -28.8],
  [17.5, -28.9], [16.45, -28.63], [15.1, -26.6], [14.5, -23.0], [13.5, -20.5],
  [12.2, -18.5], [11.75, -17.25],
];

const EUROPE_POLY: [number, number][] = [
  [-9.5, 37], [-9.2, 43], [-2, 43.4], [-4.5, 48.3], [2, 51], [8.5, 54], [8, 57],
  [12, 56], [11, 59], [5, 61], [15, 69], [28, 71], [42, 67], [60, 68], [58, 55],
  [48, 46], [38, 45], [29, 41], [23, 37], [16, 38], [12, 44], [8, 44], [3, 42.5],
  [-5.5, 36], [-9.5, 37],
];

const UK_POLY: [number, number][] = [
  [-5.5, 50.2], [-3, 51.5], [-5, 55], [-6, 58], [-2, 57.5], [1.5, 52.5], [1, 51], [-5.5, 50.2],
];

const ASIA_POLY: [number, number][] = [
  [27, 41], [40, 42], [52, 45], [58, 55], [60, 68], [75, 73], [105, 77], [140, 73],
  [175, 66], [162, 55], [142, 53], [132, 43], [122, 39], [121, 31], [114, 22],
  [109, 12], [103.8, 1.3], [98, 10], [92, 22], [80, 10], [77, 8], [68, 23],
  [58, 25], [56, 22], [44, 12.8], [35, 29.5], [35.5, 36], [27, 41],
];

const AUSTRALIA_POLY: [number, number][] = [
  [114, -22], [122, -17], [130, -12], [136, -12], [142.5, -11], [150, -22],
  [153.5, -28], [150, -37.5], [141, -38.5], [135, -35], [124, -34], [115, -34],
  [113.5, -26], [114, -22],
];

const NORTH_AMERICA_POLY: [number, number][] = [
  [-166, 65], [-155, 71], [-128, 70], [-95, 74], [-78, 70], [-65, 62], [-55, 52],
  [-65, 44], [-75, 35], [-81, 25], [-89, 29], [-97, 26], [-95, 19], [-88, 21],
  [-83, 10], [-78, 8], [-85, 11], [-93, 15], [-105, 20], [-112, 29], [-117, 32.5],
  [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-162, 55], [-166, 65],
];

const GREENLAND_POLY: [number, number][] = [
  [-52, 60], [-42, 60], [-22, 70], [-18, 81], [-58, 82], [-70, 76], [-54, 68], [-52, 60],
];

const SOUTH_AMERICA_POLY: [number, number][] = [
  [-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-39, -18], [-48, -28],
  [-58, -38], [-66, -46], [-69, -55], [-74, -52], [-73, -38], [-71, -18], [-81, -5],
  [-78, 9],
];

const ANTARCTICA_POLY: [number, number][] = [
  [-180, -72], [-120, -74], [-60, -64], [0, -70], [60, -68], [120, -67], [180, -72],
  [180, -90], [-180, -90],
];

function createProceduralEarthTextures(targetLat: number, targetLng: number) {
  const width = 2048;
  const height = 1024;

  // 1. Albedo Canvas (sRGB)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d')!;

  // 2. Roughness / Land Mask Canvas (Linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 1024;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  // 3. Bump / Topographic Relief Canvas (Linear)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Deep Charcoal Earth ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#141B24');
  oceanGrad.addColorStop(0.5, '#19232E');
  oceanGrad.addColorStop(1, '#121820');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Ocean roughness (medium satin ~0.34)
  rCtx.fillStyle = 'rgb(88, 88, 88)';
  rCtx.fillRect(0, 0, 1024, 512);

  // Ocean bump base
  bCtx.fillStyle = 'rgb(40, 40, 40)';
  bCtx.fillRect(0, 0, 1024, 512);

  // Subtle orbital graticule grid
  ctx.strokeStyle = 'rgba(239, 230, 213, 0.045)';
  ctx.lineWidth = 1;
  for (let lng = -180; lng <= 180; lng += 15) {
    const x = lngToX(lng, width);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = latToY(lat, height);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw landmasses onto albedo, roughness, and bump canvases
  const otherContinents = [
    EUROPE_POLY,
    UK_POLY,
    ASIA_POLY,
    AUSTRALIA_POLY,
    NORTH_AMERICA_POLY,
    GREENLAND_POLY,
    SOUTH_AMERICA_POLY,
    MADAGASCAR_POLY,
  ];

  // Continental shelf halo around coastlines
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(196, 139, 59, 0.14)';
  ctx.lineWidth = 12;
  [AFRICA_POLY, ...otherContinents].forEach((poly) => {
    tracePoly(ctx, poly, width, height);
    ctx.stroke();
  });
  ctx.restore();

  // Fill global continents in muted slate-ochre earth tone
  ctx.fillStyle = '#4B3E36';
  rCtx.fillStyle = 'rgb(218, 218, 218)';
  bCtx.fillStyle = 'rgb(138, 138, 138)';

  otherContinents.forEach((poly) => {
    tracePoly(ctx, poly, width, height);
    ctx.fill();
    tracePoly(rCtx, poly, 1024, 512);
    rCtx.fill();
    tracePoly(bCtx, poly, 1024, 512);
    bCtx.fill();
  });

  // Antarctica muted polar ice-sand
  ctx.fillStyle = '#5B5550';
  tracePoly(ctx, ANTARCTICA_POLY, width, height);
  ctx.fill();

  // Detailed Africa fill with warm Sahara / Savanna / Kalahari / Namib richness
  const africaGrad = ctx.createLinearGradient(
    lngToX(-15, width),
    latToY(35, height),
    lngToX(40, width),
    latToY(-34, height)
  );
  africaGrad.addColorStop(0, '#8A6D4E');
  africaGrad.addColorStop(0.35, '#594D3B');
  africaGrad.addColorStop(0.68, '#755A43');
  africaGrad.addColorStop(1, '#8D6949');
  ctx.fillStyle = africaGrad;
  tracePoly(ctx, AFRICA_POLY, width, height);
  ctx.fill();

  tracePoly(rCtx, AFRICA_POLY, 1024, 512);
  rCtx.fill();
  tracePoly(bCtx, AFRICA_POLY, 1024, 512);
  bCtx.fillStyle = 'rgb(165, 165, 165)';
  bCtx.fill();

  // Equatorial Africa lush shadow hint
  ctx.save();
  tracePoly(ctx, AFRICA_POLY, width, height);
  ctx.clip();
  const eqGrad = ctx.createRadialGradient(
    lngToX(22, width),
    latToY(-2, height),
    10,
    lngToX(22, width),
    latToY(-2, height),
    width * 0.08
  );
  eqGrad.addColorStop(0, 'rgba(54, 68, 49, 0.55)');
  eqGrad.addColorStop(1, 'rgba(54, 68, 49, 0)');
  ctx.fillStyle = eqGrad;
  ctx.fillRect(lngToX(-5, width), latToY(12, height), width * 0.2, height * 0.25);

  // Subtle organic earth texture grain across Southern Africa
  for (let i = 0; i < 420; i++) {
    const rx = lngToX(10 + ((i * 73) % 26), width);
    const ry = latToY(-34 + ((i * 37) % 24), height);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(184, 83, 53, 0.14)' : 'rgba(239, 230, 213, 0.08)';
    ctx.beginPath();
    ctx.arc(rx, ry, 1.8 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Namibia Highlight Polygon (Makalani Sand + Namib Terracotta coastal glow)
  const namibiaGrad = ctx.createLinearGradient(
    lngToX(12, width),
    latToY(-26, height),
    lngToX(22, width),
    latToY(-17.5, height)
  );
  namibiaGrad.addColorStop(0, '#B85335');
  namibiaGrad.addColorStop(0.55, '#9F6A47');
  namibiaGrad.addColorStop(1, '#C48B3B');
  ctx.fillStyle = namibiaGrad;
  tracePoly(ctx, NAMIBIA_BORDER, width, height);
  ctx.fill();

  // Crisp ivory hairline border around Namibia
  ctx.strokeStyle = 'rgba(239, 230, 213, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Etosha Salt Pan subtle pale oval just south of Oshakati (-18.8, 16.3)
  ctx.fillStyle = 'rgba(239, 230, 213, 0.42)';
  ctx.beginPath();
  ctx.ellipse(
    lngToX(16.3, width),
    latToY(-18.8, height),
    8.5,
    3.5,
    -0.25,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Elevated plateau bump over Namibia
  bCtx.fillStyle = 'rgb(205, 205, 205)';
  tracePoly(bCtx, NAMIBIA_BORDER, 1024, 512);
  bCtx.fill();

  // Oshakati surface beacon halo on the texture
  const tx = lngToX(targetLng, width);
  const ty = latToY(targetLat, height);
  const beaconGrad = ctx.createRadialGradient(tx, ty, 1, tx, ty, 18);
  beaconGrad.addColorStop(0, 'rgba(239, 230, 213, 0.95)');
  beaconGrad.addColorStop(0.28, 'rgba(184, 83, 53, 0.85)');
  beaconGrad.addColorStop(1, 'rgba(184, 83, 53, 0)');
  ctx.fillStyle = beaconGrad;
  ctx.beginPath();
  ctx.arc(tx, ty, 18, 0, Math.PI * 2);
  ctx.fill();

  // Main Road / B1 arterial hairline passing near Oshakati
  ctx.strokeStyle = 'rgba(239, 230, 213, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(lngToX(14.8, width), latToY(-17.4, height));
  ctx.lineTo(tx, ty);
  ctx.lineTo(lngToX(17.1, width), latToY(-22.5, height));
  ctx.stroke();

  // 4. Procedural Soft Cloud Layer (CanvasTexture)
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 1024;
  cloudCanvas.height = 512;
  const cCtx = cloudCanvas.getContext('2d')!;
  cCtx.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 220; i++) {
    const cx = ((i * 197) % 1024);
    const cy = 40 + ((i * 89) % 432);
    // Keep northern Namibia clear of heavy clouds so Oshakati shines crisply
    const distFromOshakati = Math.hypot(cx - lngToX(targetLng, 1024), cy - latToY(targetLat, 512));
    if (distFromOshakati < 38) continue;

    const r = 14 + (i % 34);
    const cg = cCtx.createRadialGradient(cx, cy, 1, cx, cy, r);
    cg.addColorStop(0, 'rgba(239, 230, 213, 0.22)');
    cg.addColorStop(1, 'rgba(239, 230, 213, 0)');
    cCtx.fillStyle = cg;
    cCtx.beginPath();
    cCtx.ellipse(cx, cy, r * 1.9, r * 0.65, (i % 5) * 0.15, 0, Math.PI * 2);
    cCtx.fill();
  }

  const albedoTexture = new THREE.CanvasTexture(albedoCanvas);
  albedoTexture.colorSpace = THREE.SRGBColorSpace;
  albedoTexture.wrapS = THREE.RepeatWrapping;

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = THREE.RepeatWrapping;

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = THREE.RepeatWrapping;

  const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
  cloudTexture.colorSpace = THREE.SRGBColorSpace;
  cloudTexture.wrapS = THREE.RepeatWrapping;

  return { albedoTexture, roughnessTexture, bumpTexture, cloudTexture };
}

export function EarthZoomScene({
  targetLat,
  targetLng,
  skipToEnd,
  replaySignal,
  onStageChange,
  onArrived,
  onWebGLFailure,
}: EarthZoomSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const callbacksRef = useRef({ onStageChange, onArrived, onWebGLFailure });
  callbacksRef.current = { onStageChange, onArrived, onWebGLFailure };

  const skipRequestedRef = useRef(skipToEnd);
  skipRequestedRef.current = skipToEnd;

  const replayCounterRef = useRef(replaySignal);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect Software WebGL without disturbing visual scene content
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
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      callbacksRef.current.onWebGLFailure?.();
      return;
    }

    const initWidth = container.clientWidth || window.innerWidth;
    const initHeight = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initWidth, initHeight);
    renderer.setClearColor(0x161213, 1);

    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      callbacksRef.current.onWebGLFailure?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161213);
    scene.fog = new THREE.FogExp2(0x161213, 0.045);

    const camera = new THREE.PerspectiveCamera(38, initWidth / initHeight, 0.05, 50);

    // Studio Reflection Environment (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm / Cool Lighting Rig (Sun over Southern Africa)
    const hemiLight = new THREE.HemisphereLight(0x889ab5, 0x241c1b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(2.4, -0.6, -2.1);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb85335, 0.85);
    rimLight.position.set(-2.5, 1.8, 2.0);
    scene.add(rimLight);

    // Build Procedural Earth Textures
    const { albedoTexture, roughnessTexture, bumpTexture, cloudTexture } =
      createProceduralEarthTextures(targetLat, targetLng);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    albedoTexture.anisotropy = maxAniso;
    roughnessTexture.anisotropy = maxAniso;
    bumpTexture.anisotropy = maxAniso;

    // 1. Earth Sphere
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 96, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: albedoTexture,
      roughnessMap: roughnessTexture,
      roughness: 0.9,
      metalness: 0.08,
      bumpMap: bumpTexture,
      bumpScale: 0.012,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // 2. Wispy Cloud Shell
    const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.012, 64, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      roughness: 1,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(cloudMesh);

    // 3. Atmospheric Rim Fresnel Shell
    const atmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.065, 64, 48);
    const atmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        glowColor: { value: new THREE.Color(0xc48b3b) },
        rimColor: { value: new THREE.Color(0xb85335) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform vec3 glowColor;
        uniform vec3 rimColor;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          vec3 col = mix(rimColor, glowColor, clamp(intensity * 1.2, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(intensity * 0.72, 0.0, 0.85));
        }
      `,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // 4. Cosmic Starfield via InstancedMesh (zero individual Mesh draw calls)
    const starCount = 460;
    const starGeo = new THREE.OctahedronGeometry(0.022, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    const starColor = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      // Deterministic golden-spiral spherical distribution
      const t = (i + 0.5) / starCount;
      const inc = Math.acos(1 - 2 * t);
      const az = Math.PI * (1 + Math.sqrt(5)) * i;
      const dist = 12 + (i % 7) * 1.9;
      dummy.position.set(
        dist * Math.sin(inc) * Math.cos(az),
        dist * Math.cos(inc),
        dist * Math.sin(inc) * Math.sin(az)
      );
      const s = 0.45 + ((i * 19) % 10) * 0.1;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      starsMesh.setMatrixAt(i, dummy.matrix);

      if (i % 7 === 0) starColor.setHex(0xc48b3b);
      else if (i % 11 === 0) starColor.setHex(0xb85335);
      else starColor.setHex(0xefe6d5);
      starsMesh.setColorAt(i, starColor);
    }
    starsMesh.instanceMatrix.needsUpdate = true;
    if (starsMesh.instanceColor) starsMesh.instanceColor.needsUpdate = true;
    starsMesh.computeBoundingSphere();
    scene.add(starsMesh);

    // 5. Composite 4-Part 3D Rochas Location Beacon Group anchored at Oshakati
    latLngToVector3(targetLat, targetLng, EARTH_RADIUS, _targetNormal);
    const beaconSurfacePos = _targetNormal.clone();
    const surfaceUnitNormal = _targetNormal.clone().normalize();

    const beaconGroup = new THREE.Group();
    beaconGroup.position.copy(beaconSurfacePos);
    beaconGroup.quaternion.setFromUnitVectors(_upVec, surfaceUnitNormal);
    scene.add(beaconGroup);

    // Part A: Grounding Makalani Ochre Ring
    const ringGeo = new THREE.RingGeometry(0.012, 0.017, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xc48b3b,
      emissive: 0xc48b3b,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.7,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.0015;
    beaconGroup.add(ringMesh);

    // Part B: Outer Pulse Halo Ring (scale animated cleanly without CSS pulse)
    const waveGeo = new THREE.RingGeometry(0.018, 0.022, 48);
    waveGeo.rotateX(-Math.PI / 2);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0xb85335,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.position.y = 0.002;
    beaconGroup.add(waveMesh);

    // Part C: Terracotta Plinth + Sculpted Pin Spire (LatheGeometry)
    const spirePoints = [
      new THREE.Vector2(0.0001, 0.0),
      new THREE.Vector2(0.0045, 0.004),
      new THREE.Vector2(0.0028, 0.012),
      new THREE.Vector2(0.0082, 0.028),
      new THREE.Vector2(0.009, 0.036),
      new THREE.Vector2(0.0001, 0.041),
    ];
    const spireGeo = new THREE.LatheGeometry(spirePoints, 28);
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0xb85335,
      emissive: 0x3b130a,
      emissiveIntensity: 0.35,
      roughness: 0.38,
      metalness: 0.18,
    });
    const spireMesh = new THREE.Mesh(spireGeo, spireMat);
    spireMesh.position.y = 0.002;
    beaconGroup.add(spireMesh);

    // Part D: Ondelela Rose Metallic Finial Jewel
    const jewelGeo = new THREE.OctahedronGeometry(0.0055, 0);
    const jewelMat = new THREE.MeshStandardMaterial({
      color: 0xefe6d5,
      emissive: 0x9e3b4b,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.85,
    });
    const jewelMesh = new THREE.Mesh(jewelGeo, jewelMat);
    jewelMesh.position.y = 0.048;
    beaconGroup.add(jewelMesh);

    // 6. Subtle Orbital Flight Arc leading toward Namibia during descent
    latLngToVector3(14, -22, EARTH_RADIUS * 1.02, _bezierA);
    latLngToVector3(targetLat, targetLng, EARTH_RADIUS * 1.02, _bezierB);
    const arcMid = _bezierA.clone().add(_bezierB).multiplyScalar(0.5).normalize().multiplyScalar(1.24);
    const flightCurve = new THREE.QuadraticBezierCurve3(_bezierA.clone(), arcMid, _bezierB.clone());
    const arcGeo = new THREE.TubeGeometry(flightCurve, 48, 0.0025, 8, false);
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xc48b3b,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    scene.add(arcMesh);

    // Key camera flight waypoints (Right-handed Spherical -> Oshakati)
    const startOrbit = latLngToVector3(10, -24, 3.25, _orbitPos).clone();
    const midSouthernAfrica = latLngToVector3(-19, 10, 1.72, _midPos).clone();
    // Final resting view floats slightly south-west & above Oshakati looking toward destination
    const arrivedUnit = latLngToVector3(targetLat - 2.2, targetLng - 1.6, 1.24, _arrivedPos).clone();

    // Tangent basis around Oshakati for subtle gentle float once arrived
    _tangentEast.crossVectors(_upVec, surfaceUnitNormal).normalize();
    _tangentNorth.crossVectors(surfaceUnitNormal, _tangentEast).normalize();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let flightElapsed = 0;
    const FLIGHT_DURATION = 4.6;
    let hasArrived = false;
    let lastStage: DescentStage | null = null;
    let lastReplaySignal = replayCounterRef.current;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const totalTime = clock.getElapsedTime();

      // Check replay trigger
      if (replayCounterRef.current !== lastReplaySignal) {
        lastReplaySignal = replayCounterRef.current;
        flightElapsed = 0;
        hasArrived = false;
        lastStage = null;
      }

      if (skipRequestedRef.current) {
        flightElapsed = FLIGHT_DURATION;
      } else if (flightElapsed < FLIGHT_DURATION) {
        flightElapsed = Math.min(FLIGHT_DURATION, flightElapsed + delta);
      }

      const rawT = flightElapsed / FLIGHT_DURATION;
      // Smooth quintic ease-in-out curve
      const easeT = rawT < 0.5
        ? 16 * Math.pow(rawT, 5)
        : 1 - Math.pow(-2 * rawT + 2, 5) / 2;

      // Update regional stage callback cleanly
      let nextStage: DescentStage = 'orbit';
      if (rawT >= 0.94) nextStage = 'oshakati';
      else if (rawT >= 0.62) nextStage = 'namibia';
      else if (rawT >= 0.30) nextStage = 'southern-africa';

      if (nextStage !== lastStage) {
        lastStage = nextStage;
        callbacksRef.current.onStageChange?.(nextStage);
      }

      if (rawT >= 0.96 && !hasArrived) {
        hasArrived = true;
        callbacksRef.current.onArrived?.();
      }

      // Interpolate camera along 2-segment orbital descent curve
      if (easeT < 0.52) {
        const sub = easeT / 0.52;
        _camPos.lerpVectors(startOrbit, midSouthernAfrica, sub);
        // Push outward slightly along spherical arc so we never clip the globe
        const targetDist = THREE.MathUtils.lerp(3.25, 1.72, sub);
        _camPos.normalize().multiplyScalar(targetDist);
      } else {
        const sub = (easeT - 0.52) / 0.48;
        _camPos.lerpVectors(midSouthernAfrica, arrivedUnit, sub);
        const targetDist = THREE.MathUtils.lerp(1.72, 1.24, sub);
        _camPos.normalize().multiplyScalar(targetDist);
      }

      // Gentle orbital hover motion on arrival (compensated for mobile aspect)
      if (hasArrived) {
        const driftX = Math.sin(totalTime * 0.42) * 0.014;
        const driftY = Math.cos(totalTime * 0.34) * 0.01;
        _camPos.addScaledVector(_tangentEast, driftX);
        _camPos.addScaledVector(_tangentNorth, driftY);
      }

      // Exponentially damp camera position on first frames / arrival float
      if (rawT < 0.02 && !skipRequestedRef.current) {
        camera.position.copy(_camPos);
      } else {
        const dampLambda = skipRequestedRef.current ? 10 : 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, dampLambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, dampLambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, dampLambda, delta);
      }

      // Blend lookAt target from Earth center (0,0,0) in orbit -> Oshakati surface beacon
      const lookWeight = THREE.MathUtils.smoothstep(easeT, 0.25, 0.92);
      _lookTarget.copy(beaconSurfacePos).multiplyScalar(lookWeight);
      camera.lookAt(_lookTarget);

      // Gentle cloud drift & fading near ground
      cloudMesh.rotation.y += delta * 0.012;
      cloudMat.opacity = THREE.MathUtils.lerp(0.42, 0.08, easeT);
      arcMat.opacity = THREE.MathUtils.lerp(0.52, 0.0, THREE.MathUtils.smoothstep(easeT, 0.72, 0.98));

      // Beacon subtle ambient motion (jewel rotation & calm expanding wave ring)
      jewelMesh.rotation.y = totalTime * 1.4;
      const waveCycle = (totalTime * 0.55) % 1;
      const waveScale = 1 + waveCycle * 1.9;
      waveMesh.scale.set(waveScale, 1, waveScale);
      waveMat.opacity = (1 - waveCycle) * (0.28 + easeT * 0.45);

      // Scale beacon comfortably so it's readable from medium orbit AND refined up close
      const bScale = THREE.MathUtils.lerp(1.45, 0.65, easeT);
      beaconGroup.scale.set(bScale, bScale, bScale);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    // Start animation loop
    camera.position.copy(startOrbit);
    camera.lookAt(0, 0, 0);
    tick();

    // Responsive ResizeObserver for container (desktop & mobile aspect support)
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width === 0 || rect.height === 0) return;
      camera.aspect = rect.width / rect.height;
      // Slightly widen FOV on narrow portrait mobile screens so Earth & destination stay well-framed
      camera.fov = rect.width < 640 ? 46 : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      // Dispose all GPU geometries, materials, textures, and render targets
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      starsMesh.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      spireGeo.dispose();
      spireMat.dispose();
      jewelGeo.dispose();
      jewelMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();

      albedoTexture.dispose();
      roughnessTexture.dispose();
      bumpTexture.dispose();
      cloudTexture.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [targetLat, targetLng]);

  // Keep replaySignal ref fresh inside animation loop
  replayCounterRef.current = replaySignal;

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
