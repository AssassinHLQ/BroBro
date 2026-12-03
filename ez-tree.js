/*
 * ez-tree —— 程序化树木生成器
 * 源码：https://github.com/dgreenheck/ez-tree
 * 作者：Dan Greenheck  ·  MIT License
 *
 * 本文件是 src/lib/{tree,branch,rng,options}.js 与 src/lib/presets/*.json 的移植版：
 * 保留原来的枝条生长、分层子枝、叶片卡与叶片摆动着色器算法，
 * 只做了两处接入适配：
 *   1) 这里不加载图片贴图，树皮/叶片贴图改用 canvas 程序生成（保持零外部资源）；
 *   2) 去掉 Trellis（花架）与 LOD，场景里用不到。
 */

import * as THREE from 'three';

/* -------------------------------------------------------------------------- */
/* 随机数（src/lib/rng.js 原文）                                              */
/* -------------------------------------------------------------------------- */
class RNG {
  constructor(seed) {
    this.m_w = (123456789 + seed) & 0xffffffff;
    this.m_z = (987654321 - seed) & 0xffffffff;
  }
  random(max = 1, min = 0) {
    this.m_z = (36969 * (this.m_z & 65535) + (this.m_z >> 16)) & 0xffffffff;
    this.m_w = (18000 * (this.m_w & 65535) + (this.m_w >> 16)) & 0xffffffff;
    let result = ((this.m_z << 16) + (this.m_w & 65535)) >>> 0;
    result /= 4294967296;
    return (max - min) * result + min;
  }
}

/* -------------------------------------------------------------------------- */
/* 枝条（src/lib/branch.js 原文）                                             */
/* -------------------------------------------------------------------------- */
class Branch {
  constructor(origin = new THREE.Vector3(), orientation = new THREE.Euler(),
              length = 0, radius = 0, level = 0, sectionCount = 0, segmentCount = 0) {
    this.origin = origin.clone();
    this.orientation = orientation.clone();
    this.length = length;
    this.radius = radius;
    this.level = level;
    this.sectionCount = sectionCount;
    this.segmentCount = segmentCount;
  }
}

/* -------------------------------------------------------------------------- */
/* 预设（src/lib/presets/*.json 原文数值）                                    */
/* -------------------------------------------------------------------------- */
export const PRESETS = {
  oak_large: {
    seed: 23399, type: 'deciduous',
    bark: { type: 'Bark001', tint: 16774097, flatShading: false, textured: true, textureScale: { x: 1, y: 10 } },
    branch: {
      levels: 3, angle: { 1: 54, 2: 43, 3: 32 }, children: { 0: 9, 1: 5, 2: 3 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.02 },
      gnarliness: { 0: -0.04, 1: 0.16, 2: -0.06, 3: 0.09 },
      length: { 0: 47.7, 1: 29.39, 2: 17.62, 3: 7.16 },
      radius: { 0: 3, 1: 0.69, 2: 0.69, 3: 1.19 },
      sections: { 0: 16, 1: 9, 2: 8, 3: 3 }, segments: { 0: 12, 1: 5, 2: 3, 3: 3 },
      start: { 1: 0.35, 2: 0.1, 3: 0.0 }, taper: { 0: 0.73, 1: 0.42, 2: 0.69, 3: 0.75 },
      twist: { 0: -0.23, 1: 0.42, 2: 0, 3: 0 },
    },
    leaves: { type: 'oak', billboard: 'double', angle: 36, count: 10, start: 0.16, size: 4.5, sizeVariance: 0.7, tint: 14013901, alphaTest: 0.5 },
    trellis: { enabled: false },
  },
  oak_medium: {
    seed: 35729, type: 'deciduous',
    bark: { type: 'Bark001', tint: 16774097, flatShading: false, textured: true, textureScale: { x: 1, y: 10 } },
    branch: {
      levels: 3, angle: { 1: 54, 2: 58, 3: 32 }, children: { 0: 6, 1: 4, 2: 3 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.02 },
      gnarliness: { 0: 0, 1: -0.1, 2: -0.15, 3: 0.09 },
      length: { 0: 37.24, 1: 11.08, 2: 12.39, 3: 7.16 },
      radius: { 0: 1.41, 1: 0.9, 2: 0.69, 3: 1.19 },
      sections: { 0: 8, 1: 6, 2: 3, 3: 1 }, segments: { 0: 7, 1: 5, 2: 3, 3: 3 },
      start: { 1: 0.49, 2: 0.06, 3: 0.12 }, taper: { 0: 0.73, 1: 0.42, 2: 0.69, 3: 0.75 },
      twist: { 0: -0.23, 1: 0.42, 2: 0, 3: 0 },
    },
    leaves: { type: 'oak', billboard: 'double', angle: 42, count: 18, start: 0.16, size: 2.5, sizeVariance: 0.7, tint: 14013901, alphaTest: 0.5 },
    trellis: { enabled: false },
  },
  ash_medium: {
    seed: 36330, type: 'deciduous',
    bark: { type: 'Bark001', tint: 13552830, flatShading: false, textured: true, textureScale: { x: 0.5, y: 5.0 } },
    branch: {
      levels: 3, angle: { 1: 48, 2: 75, 3: 60 }, children: { 0: 7, 1: 4, 2: 3 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.01 },
      gnarliness: { 0: 0.03, 1: 0.25, 2: 0.2, 3: 0.09 },
      length: { 0: 43.47, 1: 27.14, 2: 9.51, 3: 4.6 },
      radius: { 0: 2, 1: 0.63, 2: 0.76, 3: 0.7 },
      sections: { 0: 12, 1: 8, 2: 6, 3: 4 }, segments: { 0: 12, 1: 6, 2: 4, 3: 3 },
      start: { 1: 0.23, 2: 0.33, 3: 0 }, taper: { 0: 0.7, 1: 0.7, 2: 0.7, 3: 0.7 },
      twist: { 0: 0.09, 1: -0.07, 2: 0, 3: 0 },
    },
    leaves: { type: 'ash', billboard: 'double', angle: 55, count: 16, start: 0, size: 2.67, sizeVariance: 0.72, tint: 16777215, alphaTest: 0.5 },
    trellis: { enabled: false },
  },
  aspen_medium: {
    seed: 18020, type: 'deciduous',
    bark: { type: 'Bark002', tint: 16777215, flatShading: false, textured: true, textureScale: { x: 1, y: 1 } },
    branch: {
      levels: 2, angle: { 1: 75, 2: 32, 3: 7 }, children: { 0: 10, 1: 3, 2: 3 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.0148 },
      gnarliness: { 0: 0.05, 1: 0.12, 2: 0.12, 3: 0.02 },
      length: { 0: 50, 1: 6.07, 2: 11.19, 3: 1 },
      radius: { 0: 0.72, 1: 0.41, 2: 0.7, 3: 0.7 },
      sections: { 0: 12, 1: 10, 2: 8, 3: 6 }, segments: { 0: 8, 1: 6, 2: 4, 3: 3 },
      start: { 1: 0.59, 2: 0.35, 3: 0 }, taper: { 0: 0.37, 1: 0.13, 2: 0.7, 3: 0.7 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 },
    },
    leaves: { type: 'aspen', billboard: 'double', angle: 30, count: 11, start: 0.124, size: 2.5, sizeVariance: 0.7, tint: 16775778, alphaTest: 0.5 },
    trellis: { enabled: false },
  },
  pine_medium: {
    seed: 13977, type: 'evergreen',
    bark: { type: 'Bark003', tint: 16777215, flatShading: false, textured: true, textureScale: { x: 1, y: 1 } },
    branch: {
      levels: 1, angle: { 1: 110, 2: 16, 3: 60 }, children: { 0: 82, 1: 3, 2: 5 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: -0.003 },
      gnarliness: { 0: 0.05, 1: 0.08, 2: 0, 3: 0 },
      length: { 0: 50, 1: 23.87, 2: 14.08, 3: 1 },
      radius: { 0: 1.05, 1: 0.36, 2: 0.7, 3: 0.7 },
      sections: { 0: 12, 1: 10, 2: 8, 3: 6 }, segments: { 0: 8, 1: 6, 2: 4, 3: 3 },
      start: { 1: 0.27, 2: 0.14, 3: 0.3 }, taper: { 0: 0.7, 1: 0.7, 2: 0.7, 3: 0.7 },
      twist: { 0: 0, 1: 0, 2: 0, 3: 0 },
    },
    leaves: { type: 'pine', billboard: 'double', angle: 39, count: 30, start: 0.09, size: 1.435, sizeVariance: 0.201, tint: 16777215, alphaTest: 0.3 },
    trellis: { enabled: false },
  },
  bush_1: {
    seed: 45590, type: 'deciduous',
    bark: { type: 'Bark001', tint: 13552830, flatShading: false, textured: true, textureScale: { x: 0.5, y: 5 } },
    branch: {
      levels: 3, angle: { 1: 21.521739130434785, 2: 62.608695652173914, 3: 60 }, children: { 0: 7, 1: 3, 2: 2 },
      force: { direction: { x: 0, y: 1, z: 0 }, strength: 0.0 },
      gnarliness: { 0: 0.11, 1: 0.09, 2: 0.05, 3: 0.09 },
      length: { 0: 0.1, 1: 15.302173913043479, 2: 5.59, 3: 4.6 },
      radius: { 0: 0.5793478260869566, 1: 0.9521739130434783, 2: 0.76, 3: 0.7 },
      sections: { 0: 6, 1: 6, 2: 10, 3: 10 }, segments: { 0: 4, 1: 4, 2: 4, 3: 3 },
      start: { 1: 0.53, 2: 0.33, 3: 0 }, taper: { 0: 0.7, 1: 0.7, 2: 0.7, 3: 0.7 },
      twist: { 0: 0.3, 1: -0.07, 2: 0, 3: 0 },
    },
    leaves: { type: 'ash', billboard: 'double', angle: 55, count: 12, start: 0, size: 2.4456521739130435, sizeVariance: 0.717, tint: 14745557, alphaTest: 0.5 },
    trellis: { enabled: false },
  },
};

/* -------------------------------------------------------------------------- */
/* 贴图：canvas 程序生成（替代原项目的 png/jpg）                              */
/* -------------------------------------------------------------------------- */
function canvasTexture(size, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** 叶片簇贴图：直接画成绿色（原项目用带颜色的 png，这里用 canvas 复刻） */
export function makeLeafTexture(kind = 'oak', size = 256) {
  const PALETTE = {
    oak:   ['#5b9440', '#6aa849', '#4d8135', '#7ab353'],
    ash:   ['#5f9a3d', '#6fae4b', '#4f8632', '#7cbb56'],
    aspen: ['#74ae45', '#84c052', '#659b3a', '#93cc63'],
    pine:  ['#3f7046', '#4b7f50', '#345e3b', '#568c58'],
  };
  const cols = PALETTE[kind] || PALETTE.oak;
  let ci = 0;
  const nextCol = () => cols[(ci++) % cols.length];

  const leaf = (g, x, y, len, wid, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    const col = nextCol();
    if (kind === 'pine') {
      // 针叶：一束细长线
      g.strokeStyle = col;
      g.lineWidth = Math.max(1.2, size * 0.007);
      g.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.4, i * wid * 0.9, len * (0.75 + 0.25 * Math.cos(i)), i * wid * 1.5);
        g.stroke();
      }
    } else if (kind === 'ash') {
      // 羽状复叶：中轴 + 一排小叶
      g.strokeStyle = col;
      g.lineWidth = Math.max(1, size * 0.006);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(len, 0);
      g.stroke();
      const n = 4;
      for (let i = 1; i <= n; i++) {
        const px = (i / (n + 0.35)) * len;
        for (const s of [-1, 1]) {
          g.beginPath();
          g.ellipse(px, s * wid * 0.42, wid * 0.44, wid * 0.2, s * 0.55, 0, Math.PI * 2);
          g.fillStyle = col;
          g.fill();
        }
      }
    } else {
      // 橡树 / 白杨：单叶
      g.beginPath();
      const steps = 16;
      if (kind === 'aspen') {
        g.ellipse(len * 0.5, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
      } else {
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const ang = (t - 0.5) * Math.PI;
          const r = wid * (0.5 + 0.3 * Math.cos(t * Math.PI * 6));
          const px = len * 0.5 + Math.cos(ang) * len * 0.5;
          const py = Math.sin(ang) * r;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
      }
      g.fillStyle = col;
      g.fill();
      // 叶脉/高光，避免整片死板
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.lineWidth = Math.max(1, size * 0.004);
      g.beginPath();
      g.moveTo(len * 0.08, 0);
      g.lineTo(len * 0.9, 0);
      g.stroke();
    }
    g.restore();
  };

  return canvasTexture(size, (g, w) => {
    g.clearRect(0, 0, w, w);
    // 三层叠加，铺满画布，叶片小而多 → 轮廓更碎更自然
    const rings = [
      { n: 10, rf: 0.30, lf: 0.20, wf: 0.10 },
      { n: 12, rf: 0.20, lf: 0.24, wf: 0.12 },
      { n: 8, rf: 0.06, lf: 0.26, wf: 0.13 },
    ];
    for (const ring of rings) {
      for (let i = 0; i < ring.n; i++) {
        const a = (i / ring.n) * Math.PI * 2 + ring.rf * 17;
        const r = w * ring.rf * (0.55 + ((i * 37) % 100) / 100 * 0.6);
        leaf(g, w * 0.5 + Math.cos(a) * r, w * 0.52 + Math.sin(a) * r * 0.92,
          w * ring.lf * (0.85 + ((i * 53) % 100) / 100 * 0.45), w * ring.wf * 1.6, a + Math.PI);
      }
    }
  });
}

/** 树皮贴图：竖向条纹 + 噪点 */
export function makeBarkTexture(tint = 0xffffff, size = 256) {
  const br = (tint >> 16) & 255, bg = (tint >> 8) & 255, bb = tint & 255;
  const t = canvasTexture(size, (g, w) => {
    g.fillStyle = `rgb(${br},${bg},${bb})`;
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * w;
      const wd = 1 + Math.random() * w * 0.05;
      const dark = Math.random() < 0.5;
      g.fillStyle = dark ? 'rgba(52,38,28,0.14)' : 'rgba(245,238,222,0.14)';
      g.fillRect(x, Math.random() * w, wd, w * (0.15 + Math.random() * 0.6));
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,30,22' : '240,232,214'},${0.04 + Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * w, 2, 2 + Math.random() * 6);
    }
  }, { repeat: true });
  return t;
}

/** 叶材质：ez-tree 原文的顶点摆动着色器（simplex 噪声驱动，每片叶子随机相位） */
export function makeLeafMaterial({ map, tint = 0xffffff, alphaTest = 0.5, roundedNormals = true } = {}) {
  const mat = new THREE.MeshStandardMaterial({
    name: 'ez-leaves',
    map: map ?? null,
    color: new THREE.Color(tint),
    side: THREE.DoubleSide,
    alphaTest,
    metalness: 0.0,
    roughness: 1.0,
    dithering: true,
    // 树冠背光面容易压成死黑，给一点暗绿自发光把阴影提亮
    emissive: new THREE.Color(0x16240f),
    emissiveIntensity: 1.0,
  });
  mat.userData.wind = { value: 1 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = { value: 0 };
    shader.uniforms.uWindStrength = { value: new THREE.Vector3(0.5, 0, 0.5) };
    shader.uniforms.uWindFrequency = { value: 0.5 };
    shader.uniforms.uWindScale = { value: 70 };
    shader.uniforms.uCustomNormals = { value: roundedNormals };
    shader.uniforms.uWindOn = mat.userData.wind;

    shader.vertexShader = `
uniform float uTime;
uniform vec3 uWindStrength;
uniform float uWindFrequency;
uniform float uWindScale;
uniform float uWindOn;
` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace('void main() {', `
// GLSL Simplex Noise 3D — https://github.com/ashima/webgl-noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float simplex3(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x);
  vec3 g1 = vec3(a0.zw, h.y);
  vec3 g2 = vec3(a1.xy, h.z);
  vec3 g3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g0,g0), dot(g1,g1), dot(g2,g2), dot(g3,g3)));
  g0 *= norm.x; g1 *= norm.y; g2 *= norm.z; g3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(g0,x0), dot(g1,x1), dot(g2,x2), dot(g3,x3)));
}
void main() {`);

    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        float windOffset = 2.0 * 3.14 * simplex3(mvPosition.xyz / uWindScale);
        vec3 windSway = uv.y * uWindStrength * uWindOn * (
          0.5 * sin(uTime * uWindFrequency + windOffset) +
          0.3 * sin(2.0 * uTime * uWindFrequency + 1.3 * windOffset) +
          0.2 * sin(5.0 * uTime * uWindFrequency + 1.5 * windOffset)
        );
        mvPosition.xyz += windSway;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
    `);

    shader.fragmentShader = 'uniform bool uCustomNormals;\n' + shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      THREE.ShaderChunk.normal_fragment_begin.replace(
        'normal *= faceDirection;',
        'if (!uCustomNormals) { normal *= faceDirection; }',
      ),
    );

    Object.defineProperty(mat.userData, 'shader', { value: shader, configurable: true, enumerable: false });
  };

  return mat;
}

export function makeBarkMaterial({ map, tint = 0xffffff, flatShading = false } = {}) {
  return new THREE.MeshStandardMaterial({
    name: 'ez-bark',
    map: map ?? null,
    color: new THREE.Color(tint),
    flatShading,
    metalness: 0.0,
    roughness: 1.0,
  });
}

/* -------------------------------------------------------------------------- */
/* 树本体：src/lib/tree.js（去 LOD / Trellis）                                */
/* -------------------------------------------------------------------------- */
export class EzTree extends THREE.Group {
  constructor(presetName, { seed, barkMaterial, leafMaterial, targetHeight } = {}) {
    super();
    this.name = 'EzTree';
    const preset = PRESETS[presetName];
    if (!preset) throw new Error('unknown ez-tree preset: ' + presetName);
    this.options = JSON.parse(JSON.stringify(preset));
    if (seed !== undefined) this.options.seed = seed;
    // 接入适配：本文件的叶片簇贴图比原项目 png 略稀疏，叶片数量和尺寸补一点，
    // 让冠层密度接近 eztree.dev 的效果。
    this.options.leaves.size *= 1.22;
    this.options.leaves.count = Math.max(1, Math.round(this.options.leaves.count * 1.35));
    this.barkMaterial = barkMaterial;
    this.leafMaterial = leafMaterial;
    this.branchQueue = [];
    this.generate();
    if (targetHeight) {
      const box = new THREE.Box3().setFromObject(this);
      const h = Math.max(0.001, box.max.y - box.min.y);
      this.scale.setScalar(targetHeight / h);
    }
  }

  generate() {
    this.skeleton = { branches: [], leaves: [] };
    this.branchQueue = [];
    this.rng = new RNG(this.options.seed);

    const b = this.options.branch;
    this.branchQueue.push(new Branch(new THREE.Vector3(), new THREE.Euler(),
      b.length[0], b.radius[0], 0, b.sections[0], b.segments[0]));

    while (this.branchQueue.length > 0) {
      this.#growBranch(this.branchQueue.shift());
    }

    const buffers = this.#meshSkeleton();
    this.branches = buffers.branches;
    this.leaves = buffers.leaves;

    this.clear();
    const branchesMesh = new THREE.Mesh(this.#buildBufferGeometry(buffers.branches), this.barkMaterial);
    const leavesMesh = new THREE.Mesh(this.#buildBufferGeometry(buffers.leaves), this.leafMaterial);
    branchesMesh.castShadow = branchesMesh.receiveShadow = true;
    leavesMesh.castShadow = leavesMesh.receiveShadow = true;
    this.add(branchesMesh, leavesMesh);
    this.branchesMesh = branchesMesh;
    this.leavesMesh = leavesMesh;
  }

  #growBranch(branch) {
    let sectionOrientation = branch.orientation.clone();
    let sectionOrigin = branch.origin.clone();
    let sectionLength = branch.length / branch.sectionCount /
      (this.options.type === 'Deciduous' ? this.options.branch.levels - 1 : 1);
    const sections = [];

    for (let i = 0; i <= branch.sectionCount; i++) {
      let sectionRadius = branch.radius;
      if (i === branch.sectionCount && branch.level === this.options.branch.levels) {
        sectionRadius = 0.001;
      } else if (this.options.type === 'deciduous') {
        sectionRadius *= 1 - this.options.branch.taper[branch.level] * (i / branch.sectionCount);
      } else if (this.options.type === 'evergreen') {
        sectionRadius *= 1 - (i / branch.sectionCount);
      }

      sections.push({
        origin: sectionOrigin.clone(),
        orientation: sectionOrientation.clone(),
        radius: sectionRadius,
      });

      sectionOrigin.add(new THREE.Vector3(0, sectionLength, 0).applyEuler(sectionOrientation));

      const gnarliness = Math.max(1, 1 / Math.sqrt(sectionRadius)) *
        this.options.branch.gnarliness[branch.level];
      sectionOrientation.x += this.rng.random(gnarliness, -gnarliness);
      sectionOrientation.z += this.rng.random(gnarliness, -gnarliness);

      const qSection = new THREE.Quaternion().setFromEuler(sectionOrientation);
      const qTwist = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0), this.options.branch.twist[branch.level]);
      qSection.multiply(qTwist);

      const sectionUp = new THREE.Vector3(0, 1, 0).applyQuaternion(qSection);
      const target = new THREE.Vector3().copy(this.options.branch.force.direction).normalize();
      const axis = new THREE.Vector3().crossVectors(sectionUp, target);
      const sinFull = axis.length();
      if (sinFull > 1e-6) {
        axis.divideScalar(sinFull);
        const fullAngle = Math.atan2(sinFull, sectionUp.dot(target));
        const step = this.options.branch.force.strength / sectionRadius;
        const clamped = Math.max(-fullAngle, Math.min(fullAngle, step));
        qSection.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, clamped));
      }
      sectionOrientation.setFromQuaternion(qSection);
    }

    this.skeleton.branches.push({
      sections,
      segmentCount: branch.segmentCount,
      baseRadius: branch.radius,
    });

    if (this.options.type === 'deciduous') {
      const last = sections[sections.length - 1];
      if (branch.level < this.options.branch.levels) {
        this.branchQueue.push(new Branch(
          last.origin, last.orientation,
          this.options.branch.length[branch.level + 1], last.radius,
          branch.level + 1, branch.sectionCount, branch.segmentCount));
      } else {
        this.#recordLeaf(last.origin, last.orientation);
      }
    }

    if (branch.level === this.options.branch.levels) {
      this.generateLeaves(sections);
    } else if (branch.level < this.options.branch.levels) {
      this.generateChildBranches(this.options.branch.children[branch.level], branch.level + 1, sections);
    }
  }

  generateChildBranches(count, level, sections) {
    const radialOffset = this.rng.random();
    const startMin = this.options.branch.start[level];
    const heightStep = (1.0 - startMin) / count;
    const angleSlots = this.shuffledIndices(count);

    for (let i = 0; i < count; i++) {
      const childBranchStart = startMin + (i + this.rng.random()) * heightStep;
      const sectionIndex = Math.floor(childBranchStart * (sections.length - 1));
      const sectionA = sections[sectionIndex];
      const sectionB = sectionIndex === sections.length - 1 ? sectionA : sections[sectionIndex + 1];
      const alpha = (childBranchStart - sectionIndex / (sections.length - 1)) /
        (1 / (sections.length - 1));

      const childBranchOrigin = new THREE.Vector3().lerpVectors(sectionA.origin, sectionB.origin, alpha);
      const childBranchRadius = this.options.branch.radius[level] *
        ((1 - alpha) * sectionA.radius + alpha * sectionB.radius);

      const qA = new THREE.Quaternion().setFromEuler(sectionA.orientation);
      const qB = new THREE.Quaternion().setFromEuler(sectionB.orientation);
      const parentOrientation = new THREE.Euler().setFromQuaternion(qB.slerp(qA, alpha));

      const radialJitter = this.rng.random(0.5, -0.5);
      const radialAngle = 2.0 * Math.PI * (radialOffset + (angleSlots[i] + radialJitter) / count);
      const q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0),
        this.options.branch.angle[level] / (180 / Math.PI));
      const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), radialAngle);
      const q3 = new THREE.Quaternion().setFromEuler(parentOrientation);

      const childBranchOrientation = new THREE.Euler().setFromQuaternion(q3.multiply(q2.multiply(q1)));

      const childBranchLength = this.options.branch.length[level] *
        (this.options.type === 'evergreen' ? 1.0 - childBranchStart : 1.0);

      this.branchQueue.push(new Branch(childBranchOrigin, childBranchOrientation,
        childBranchLength, childBranchRadius, level,
        this.options.branch.sections[level], this.options.branch.segments[level]));
    }
  }

  generateLeaves(sections) {
    const radialOffset = this.rng.random();
    const count = this.options.leaves.count;
    const startMin = this.options.leaves.start;
    const heightStep = (1.0 - startMin) / count;
    const angleSlots = this.shuffledIndices(count);

    for (let i = 0; i < count; i++) {
      const leafStart = startMin + (i + this.rng.random()) * heightStep;
      const sectionIndex = Math.floor(leafStart * (sections.length - 1));
      const sectionA = sections[sectionIndex];
      const sectionB = sectionIndex === sections.length - 1 ? sectionA : sections[sectionIndex + 1];
      const alpha = (leafStart - sectionIndex / (sections.length - 1)) /
        (1 / (sections.length - 1));

      const leafOrigin = new THREE.Vector3().lerpVectors(sectionA.origin, sectionB.origin, alpha);

      const qA = new THREE.Quaternion().setFromEuler(sectionA.orientation);
      const qB = new THREE.Quaternion().setFromEuler(sectionB.orientation);
      const parentOrientation = new THREE.Euler().setFromQuaternion(qB.slerp(qA, alpha));

      const radialJitter = this.rng.random(0.5, -0.5);
      const radialAngle = 2.0 * Math.PI * (radialOffset + (angleSlots[i] + radialJitter) / count);
      const q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0),
        this.options.leaves.angle / (180 / Math.PI));
      const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), radialAngle);
      const q3 = new THREE.Quaternion().setFromEuler(parentOrientation);

      const leafOrientation = new THREE.Euler().setFromQuaternion(q3.multiply(q2.multiply(q1)));
      this.#recordLeaf(leafOrigin, leafOrientation);
    }
  }

  #recordLeaf(origin, orientation) {
    const size = this.options.leaves.size *
      (1 + this.rng.random(this.options.leaves.sizeVariance, -this.options.leaves.sizeVariance));
    this.skeleton.leaves.push({ origin: origin.clone(), orientation: orientation.clone(), size });
  }

  #meshSkeleton() {
    const branches = { verts: [], normals: [], indices: [], uvs: [] };
    const leaves = { verts: [], normals: [], indices: [], uvs: [] };
    for (const b of this.skeleton.branches) this.#meshBranch(branches, b);
    for (const l of this.skeleton.leaves) this.#meshLeaf(leaves, l);
    return { branches, leaves };
  }

  #meshLeaf(buffers, leaf) {
    let i = buffers.verts.length / 3;
    const { origin, orientation } = leaf;
    const W = leaf.size;
    const L = leaf.size;

    const createLeaf = (rotation) => {
      const v = [
        new THREE.Vector3(-W / 2, L, 0),
        new THREE.Vector3(-W / 2, 0, 0),
        new THREE.Vector3(W / 2, 0, 0),
        new THREE.Vector3(W / 2, L, 0),
      ].map((p) => p.applyEuler(new THREE.Euler(0, rotation, 0)).applyEuler(orientation).add(origin));

      buffers.verts.push(v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z,
        v[2].x, v[2].y, v[2].z, v[3].x, v[3].y, v[3].z);

      const n = new THREE.Vector3(0, 0, 1).applyEuler(orientation);
      if (this.options.leaves.roundedNormals) {
        for (let k = 0; k < 4; k++) {
          const nn = new THREE.Vector3().copy(n).add(v[k]).sub(origin).normalize();
          buffers.normals.push(nn.x, nn.y, nn.z);
        }
      } else {
        for (let k = 0; k < 4; k++) buffers.normals.push(n.x, n.y, n.z);
      }
      buffers.uvs.push(0, 1, 0, 0, 1, 0, 1, 1);
      buffers.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
      i += 4;
    };

    createLeaf(0);
    if (this.options.leaves.billboard === 'double') createLeaf(Math.PI / 2);
  }

  #meshBranch(buffers, skeletonBranch) {
    const { sections, segmentCount, baseRadius } = skeletonBranch;
    const segments = Math.max(3, Math.round(segmentCount));
    const wrapsX = Math.max(1, Math.round(baseRadius * this.options.bark.textureScale.x));
    const indexOffset = buffers.verts.length / 3;

    for (let k = 0; k < sections.length; k++) {
      const section = sections[k];
      let first;
      for (let j = 0; j < segments; j++) {
        const angle = (2.0 * Math.PI * j) / segments;
        const vertex = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
          .multiplyScalar(section.radius).applyEuler(section.orientation).add(section.origin);
        const normal = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
          .applyEuler(section.orientation).normalize();
        const uv = new THREE.Vector2((j / segments) * wrapsX, (k % 2 === 0) ? 0 : 1);
        buffers.verts.push(vertex.x, vertex.y, vertex.z);
        buffers.normals.push(normal.x, normal.y, normal.z);
        buffers.uvs.push(uv.x, uv.y);
        if (j === 0) first = { vertex, normal, uv };
      }
      buffers.verts.push(first.vertex.x, first.vertex.y, first.vertex.z);
      buffers.normals.push(first.normal.x, first.normal.y, first.normal.z);
      buffers.uvs.push(wrapsX, first.uv.y);
    }

    const N = segments + 1;
    for (let i = 0; i < sections.length - 1; i++) {
      for (let j = 0; j < segments; j++) {
        const v1 = indexOffset + i * N + j;
        const v2 = indexOffset + i * N + (j + 1);
        const v3 = v1 + N;
        const v4 = v2 + N;
        buffers.indices.push(v1, v3, v2, v2, v3, v4);
      }
    }
  }

  #buildBufferGeometry(buffers) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffers.verts), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(buffers.normals), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buffers.uvs), 2));
    g.setIndex(new THREE.BufferAttribute(
      new Uint32Array(buffers.indices), 1));
    g.computeBoundingSphere();
    return g;
  }

  shuffledIndices(count) {
    const arr = Array.from({ length: count }, (_, k) => k);
    for (let k = count - 1; k > 0; k--) {
      const r = Math.floor(this.rng.random() * (k + 1));
      [arr[k], arr[r]] = [arr[r], arr[k]];
    }
    return arr;
  }
}

/* -------------------------------------------------------------------------- */
/* 材质库：每个树种共享一套材质（树皮 + 叶），降低 draw call 与 shader 编译数 */
/* -------------------------------------------------------------------------- */
const SPECIES = {
  oak:   { leaf: 'oak',   barkTint: 0x9c7a5b },
  ash:   { leaf: 'ash',   barkTint: 0x8a8378 },
  aspen: { leaf: 'aspen', barkTint: 0xd8d4c6 },
  pine:  { leaf: 'pine',  barkTint: 0x6f5b4a },
  bush:  { leaf: 'ash',   barkTint: 0x7a6a55 },
};

export function createEzTreeLibrary() {
  const lib = {};
  const leafCache = {};
  const barkCache = {};
  for (const [key, cfg] of Object.entries(SPECIES)) {
    if (!leafCache[cfg.leaf]) leafCache[cfg.leaf] = makeLeafTexture(cfg.leaf);
    if (!barkCache[key]) barkCache[key] = makeBarkTexture(cfg.barkTint);
    const preset = key === 'bush' ? PRESETS.bush_1 : PRESETS[key + '_medium'] || PRESETS.oak_medium;
    lib[key] = {
      bark: makeBarkMaterial({ map: barkCache[key], tint: 0xffffff, flatShading: preset.bark.flatShading }),
      leaf: makeLeafMaterial({
        map: leafCache[cfg.leaf],
        tint: 0xffffff,
        alphaTest: 0.42,
        roundedNormals: true,
      }),
      leafMaterial: null,
    };
    lib[key].leafMaterial = lib[key].leaf;
  }
  return lib;
}
