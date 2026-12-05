'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface InfiniteMenuItem {
  image: string;
  /**
   * Softmato: a muted looping clip drawn into this item's tile on every
   * copy of it on the globe, about 24 times a second. `image` shows until
   * the clip can play, and stays if it never can.
   */
  video?: string;
  title?: string;
  description?: string;
  link?: string;
}

export interface InfiniteMenuProps {
  items?: InfiniteMenuItem[];
  count?: number;
  tileSize?: number;
  roundness?: number;
  zoom?: number;
  pullBack?: number;
  stretch?: number;
  inertia?: number;
  autoplay?: number;
  grayscale?: boolean;
  dim?: number;
  intro?: boolean;
  showInfo?: boolean;
  /**
   * Softmato: drawn under the default title and text, inside the same layer,
   * so it can sit over the front tile. `--infinite-menu-tile` (the front
   * tile's half-size in px) and `--infinite-menu-lift` (how far the globe is
   * raised in the stacked layout) place it.
   */
  overlay?: (
    item: InfiniteMenuItem,
    index: number,
    moving: boolean,
  ) => React.ReactNode;
  renderInfo?: (
    item: InfiniteMenuItem,
    index: number,
    moving: boolean,
  ) => React.ReactNode;
  theme?: 'dark' | 'light';
  accentColor?: string;
  backgroundColor?: string;
  onActiveChange?: (item: InfiniteMenuItem, index: number) => void;
  onItemClick?: (item: InfiniteMenuItem, index: number) => void;
  className?: string;
  /** Softmato: extra classes for the canvas alone (e.g. an edge fade). */
  canvasClassName?: string;
  style?: React.CSSProperties;
}

type Engine = {
  loadItems: (list: InfiniteMenuItem[]) => void;
  wake: () => void;
};

const VERTEX = `#version 300 es
in vec2 aCorner;
in vec4 aTile;
uniform vec4 uOrientation;
uniform mat4 uProjection;
uniform float uCamera;
uniform float uRadius;
uniform float uTileRadius;
uniform vec4 uSpin;
uniform float uStretch;
uniform float uShift;
out vec2 vUv;
out float vFront;
out float vItem;

vec3 rotate(vec4 q, vec3 v) {
  vec3 t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

void main() {
  vec3 center = normalize(rotate(uOrientation, aTile.xyz));
  vec3 reference = abs(center.y) > 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(reference, center));
  vec3 bitangent = cross(center, tangent);
  float front = max(center.z, 0.0);
  vec3 offset = (tangent * aCorner.x + bitangent * aCorner.y) * uTileRadius * mix(0.5, 1.0, front);
  vec3 motion = cross(uSpin.xyz, center);
  float sweep = length(motion);
  if (sweep > 0.0001) {
    vec3 direction = motion / sweep;
    float amount = min(0.9, uSpin.w * uStretch * 0.12) * sweep;
    offset += direction * dot(offset, direction) * amount;
  }
  vec3 world = normalize(center * uRadius + offset) * uRadius * (1.0 + 0.003 * center.z);
  gl_Position = uProjection * vec4(world.xy, world.z - uCamera, 1.0);
  gl_Position.y += uShift * gl_Position.w;
  vUv = aCorner;
  vFront = center.z;
  vItem = aTile.w;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform float uCells;
uniform float uInset;
uniform float uRoundness;
uniform float uGrayscale;
uniform float uDim;
uniform float uReveal;
uniform vec3 uPlaceholder;
uniform vec3 uTone;
in vec2 vUv;
in float vFront;
in float vItem;
out vec4 outColor;

void main() {
  float corner = clamp(uRoundness, 0.0, 1.0);
  vec2 q = abs(vUv) - (1.0 - corner);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  float aa = max(fwidth(d), 0.0001);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  float alpha = mask * smoothstep(0.02, 0.4, vFront) * uReveal;
  if (alpha < 0.002) discard;
  vec2 cell = vec2(mod(vItem, uCells), floor(vItem / uCells));
  vec2 local = vec2(vUv.x, -vUv.y) * 0.5 + 0.5;
  vec4 sampled = texture(uAtlas, (cell + uInset + local * (1.0 - 2.0 * uInset)) / uCells);
  vec3 color = mix(uPlaceholder, sampled.rgb, sampled.a);
  float focus = smoothstep(0.93, 0.997, vFront);
  float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(gray), uGrayscale * (1.0 - focus));
  color = mix(color, uTone, uDim * (1.0 - focus));
  outColor = vec4(color * alpha, alpha);
}`;

const ROOT =
  'relative h-full w-full overflow-hidden outline-none @container text-[var(--infinite-menu-text)] [-webkit-tap-highlight-color:transparent] focus-visible:shadow-[inset_0_0_0_2px_var(--infinite-menu-text)]';
const CANVAS =
  'absolute inset-0 block h-full w-full cursor-grab touch-none active:cursor-grabbing';
const LAYER = 'group pointer-events-none absolute inset-0';
const CUSTOM = 'pointer-events-none absolute inset-0';
const MOTION =
  'transition-[opacity,translate,scale] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[moving=true]:opacity-0 group-data-[moving=true]:duration-[180ms]';
const TITLE =
  MOTION +
  ' absolute top-1/2 right-[calc(50%_+_var(--infinite-menu-tile,160px)_+_48px)] m-0 max-w-[min(11ch,calc(50%_-_var(--infinite-menu-tile,160px)_-_72px))] -translate-y-1/2 text-right text-[clamp(1.4rem,calc((50cqw_-_var(--infinite-menu-tile,160px))_*_0.16),2.75rem)] leading-[1.08] font-[family-name:var(--font-heading)] font-medium tracking-[-0.035em] text-balance [text-shadow:var(--infinite-menu-shadow)] group-data-[moving=true]:translate-x-4 group-data-[layout=stacked]:top-auto group-data-[layout=stacked]:right-[88px] group-data-[layout=stacked]:bottom-[52px] group-data-[layout=stacked]:left-5 group-data-[layout=stacked]:max-w-none group-data-[layout=stacked]:translate-y-0 group-data-[layout=stacked]:text-left group-data-[layout=stacked]:text-[clamp(1.3rem,6cqw,1.8rem)] group-data-[layout=stacked]:group-data-[moving=true]:translate-x-0 group-data-[layout=stacked]:group-data-[moving=true]:translate-y-3';
const DESCRIPTION =
  MOTION +
  ' absolute top-1/2 left-[calc(50%_+_var(--infinite-menu-tile,160px)_+_48px)] m-0 max-w-[min(20ch,calc(50%_-_var(--infinite-menu-tile,160px)_-_72px))] -translate-y-1/2 text-[clamp(0.95rem,1.45cqw,1.2rem)] leading-[1.5] text-[color-mix(in_oklab,var(--infinite-menu-text)_62%,transparent)] [text-shadow:var(--infinite-menu-shadow)] group-data-[moving=true]:-translate-x-4 group-data-[layout=stacked]:top-auto group-data-[layout=stacked]:right-[88px] group-data-[layout=stacked]:bottom-[22px] group-data-[layout=stacked]:left-5 group-data-[layout=stacked]:max-w-[36ch] group-data-[layout=stacked]:translate-y-0 group-data-[layout=stacked]:truncate group-data-[layout=stacked]:group-data-[moving=true]:translate-x-0 group-data-[layout=stacked]:group-data-[moving=true]:translate-y-3';
const ACTION =
  'absolute bottom-[7%] left-1/2 grid h-[52px] w-[52px] -translate-x-1/2 cursor-pointer place-items-center rounded-full border-0 bg-[var(--infinite-menu-accent)] p-0 text-[var(--infinite-menu-on-accent)] pointer-events-auto transition-[opacity,translate,scale] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--infinite-menu-accent)] group-data-[moving=true]:pointer-events-none group-data-[moving=true]:translate-y-4 group-data-[moving=true]:scale-[0.6] group-data-[moving=true]:opacity-0 group-data-[moving=true]:duration-[180ms] group-data-[layout=stacked]:right-5 group-data-[layout=stacked]:bottom-[22px] group-data-[layout=stacked]:left-auto group-data-[layout=stacked]:translate-x-0 group-data-[layout=stacked]:group-data-[moving=true]:translate-y-3';

type V3 = [number, number, number];
type Q = [number, number, number, number];

const GRID = 12;
const RADIUS = 2;
const FOV = (30 * Math.PI) / 180;
const FRONT: V3 = [0, 0, 1];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const dot = (a: V3 | Q, b: V3 | Q) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3 | Q, b: V3 | Q): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v: V3): V3 => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const quatMultiply = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const quatAxisAngle = (axis: V3, angle: number): Q => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
const quatNormalize = (q: Q): Q => {
  const length = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
};
const rotate = (q: Q, v: V3): V3 => {
  const c = cross(q, v);
  const t: V3 = [c[0] * 2, c[1] * 2, c[2] * 2];
  const u = cross(q, t);
  return [
    v[0] + q[3] * t[0] + u[0],
    v[1] + q[3] * t[1] + u[1],
    v[2] + q[3] * t[2] + u[2],
  ];
};

const sphere = (count: number) => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i): V3 => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * ring, y, Math.sin(golden * i) * ring];
  });
};

const luminance = (hex: string) => {
  const value = hex.replace('#', '');
  const full =
    value.length === 3 ? value.replace(/./g, (c) => c + c) : value.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return 0;
  return (
    (0.2126 * ((n >> 16) & 255) +
      0.7152 * ((n >> 8) & 255) +
      0.0722 * (n & 255)) /
    255
  );
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const ArrowIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7 17L17 7M17 7H9M17 7V15"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const InfiniteMenu = ({
  items = [],
  count = 160,
  tileSize = 0.63,
  roundness = 0.2,
  zoom = 1.65,
  pullBack = 1,
  stretch = 0.6,
  inertia = 0.6,
  autoplay = 3,
  grayscale = true,
  dim = 0.5,
  intro = true,
  showInfo = true,
  renderInfo,
  overlay,
  canvasClassName,
  theme = 'dark',
  accentColor,
  backgroundColor,
  onActiveChange,
  onItemClick,
  className = '',
  style,
}: InfiniteMenuProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [active, setActive] = useState(0);
  const [moving, setMoving] = useState(true);
  const [layout, setLayout] = useState('side');
  const settings = {
    count: clamp(Math.round(count), 6, 400),
    tileSize: clamp(tileSize, 0.2, 1.2),
    roundness: clamp(roundness, 0, 1),
    zoom: clamp(zoom, 0.2, 4),
    pullBack: clamp(pullBack, 0, 3),
    stretch: clamp(stretch, 0, 3),
    inertia: clamp(inertia, 0, 1),
    autoplay: Math.max(0, autoplay),
    grayscale,
    dim: clamp(dim, 0, 1),
    intro,
    theme: theme === 'light' ? 'light' : 'dark',
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const callbacksRef = useRef({ onActiveChange, onItemClick });
  callbacksRef.current = { onActiveChange, onItemClick };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });
    if (!root || !canvas || !gl) return undefined;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return undefined;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);

    const UNIFORM_NAMES = [
      'uOrientation',
      'uProjection',
      'uCamera',
      'uRadius',
      'uTileRadius',
      'uSpin',
      'uStretch',
      'uShift',
      'uAtlas',
      'uCells',
      'uInset',
      'uRoundness',
      'uGrayscale',
      'uDim',
      'uReveal',
      'uPlaceholder',
      'uTone',
    ] as const;
    const uniforms = {} as Record<
      (typeof UNIFORM_NAMES)[number],
      WebGLUniformLocation | null
    >;
    for (const name of UNIFORM_NAMES) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    const corners: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= GRID; y++) {
      for (let x = 0; x <= GRID; x++)
        corners.push((x / GRID) * 2 - 1, (y / GRID) * 2 - 1);
    }
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const i = y * (GRID + 1) + x;
        indices.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1);
      }
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const cornerBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
    const cornerLocation = gl.getAttribLocation(program, 'aCorner');
    gl.enableVertexAttribArray(cornerLocation);
    gl.vertexAttribPointer(cornerLocation, 2, gl.FLOAT, false, 0, 0);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    const tileBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
    const tileLocation = gl.getAttribLocation(program, 'aTile');
    gl.enableVertexAttribArray(tileLocation);
    gl.vertexAttribPointer(tileLocation, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(tileLocation, 1);
    gl.bindVertexArray(null);

    const atlasTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0]),
    );
    gl.uniform1i(uniforms.uAtlas, 0);

    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const atlas = {
      canvas: document.createElement('canvas'),
      cells: 1,
      cell: 512,
      request: 0,
      dirty: false,
    };
    /** Softmato: clips streamed into their atlas cells. */
    type Clip = { el: HTMLVideoElement; index: number };
    let clips: Clip[] = [];
    let clipDrawn = 0;
    let clipFrames = 0;
    const clipCell = document.createElement('canvas');
    const clipCtx = clipCell.getContext('2d');
    const stopClips = () => {
      clips.forEach(({ el }) => {
        el.pause();
        el.removeAttribute('src');
        el.load();
        el.remove();
      });
      clips = [];
      playing = new Set();
    };
    // Softmato: the tiles facing the visitor play their clips (front plus
    // up to three neighbours); tiles turned away pause on their last frame.
    // Measured on a real GPU: four clips at 60 fps once the video elements
    // are kept out of the page (see where they are made).
    const CLIP_TICK = 100;
    const VISIBLE_Z = 0.3;
    const MAX_PLAYING = 4;
    let playing = new Set<number>();
    const facingClips = () => {
      const set = new Set<number>();
      if (!visible || reduce || !state.count || !clips.length) return set;
      const item = (i: number) => (state.assign[i] ?? 0) % clips.length;
      set.add(item(state.front));
      state.tiles
        .map((t, i) => [rotate(state.orientation, t)[2], i] as const)
        .filter(([z]) => z > VISIBLE_Z)
        .sort((x, y) => y[0] - x[0])
        .forEach(([, i]) => {
          if (set.size < MAX_PLAYING) set.add(item(i));
        });
      return set;
    };
    const syncClips = () => {
      const next = facingClips();
      clips.forEach(({ el, index }) => {
        const on = next.has(index);
        if (on && !playing.has(index)) void el.play().catch(() => {});
        else if (!on && playing.has(index)) el.pause();
      });
      playing = next;
    };
    const drawClips = (now: number) => {
      if (!clips.length || !clipCtx || now - clipDrawn < CLIP_TICK) return;
      clipDrawn = now;
      syncClips();
      const size = atlas.cell;
      if (clipCell.width !== size) {
        clipCell.width = size;
        clipCell.height = size;
      }
      let drew = false;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      clips.forEach(({ el, index }) => {
        if (!playing.has(index)) return;
        if (el.readyState < 2 || !el.videoWidth) return;
        const scale = Math.max(size / el.videoWidth, size / el.videoHeight);
        const w = el.videoWidth * scale;
        const h = el.videoHeight * scale;
        clipCtx.drawImage(el, (size - w) / 2, (size - h) / 2, w, h);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          (index % atlas.cells) * size,
          Math.floor(index / atlas.cells) * size,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          clipCell,
        );
        drew = true;
      });
      if (drew) {
        gl.generateMipmap(gl.TEXTURE_2D);
        clipFrames += 1;
        if (clipFrames % 24 === 0) root.dataset.clipFrames = String(clipFrames);
      }
    };
    const playClips = (on: boolean) => {
      if (!on) {
        playing = new Set();
        clips.forEach(({ el }) => el.pause());
      } else syncClips();
    };
    const drag = {
      active: false,
      id: -1,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      moved: 0,
      start: 0,
    };
    const state = {
      width: 1,
      height: 1,
      tiles: [] as V3[],
      assign: [] as number[],
      count: 0,
      orientation: quatNormalize([0.08, -0.3, 0, 1]),
      axis: [0, 1, 0] as V3,
      // Softmato: a gentle push, like a short drag, not a fast spin.
      speed: settingsRef.current.intro && !reduce ? 1.3 : 0,
      // Softmato: 1 while the entrance holds the globe pulled back, easing
      // to 0 once the tiles have loaded.
      introHold: settingsRef.current.intro && !reduce ? 1 : 0,
      camera: 0,
      target: -1,
      front: 0,
      shown: -1,
      moving: true,
      reveal: 0,
      hovered: false,
      focused: false,
      idle: 0,
      settle: 0,
      tilePx: 0,
      layout: 'side',
      shift: 0,
      started: false,
    };
    let raf = 0;
    let timer = 0;
    let last = 0;
    let visible = true;
    let alive = true;

    const layout = () => {
      const s = settingsRef.current;
      if (s.count === state.count) return;
      state.count = s.count;
      state.tiles = sphere(s.count);
      const items = Math.max(1, itemsRef.current.length);
      const usage = new Array(items).fill(0);
      state.assign = state.tiles.map(() => -1);
      state.tiles.forEach((tile, i) => {
        const near = state.tiles
          .map((other, j): [number, number] => [
            j === i ? -2 : dot(tile, other),
            j,
          ])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 6)
          .map(([, j]) => state.assign[j]);
        let pick = -1;
        for (let k = 0; k < items; k++) {
          const candidate = (i + k) % items;
          if (near.includes(candidate)) continue;
          if (pick < 0 || usage[candidate]! < usage[pick]!) pick = candidate;
        }
        if (pick < 0) pick = i % items;
        state.assign[i] = pick;
        usage[pick] = (usage[pick] ?? 0) + 1;
      });
      const data = new Float32Array(s.count * 4);
      state.tiles.forEach((tile, i) =>
        data.set([tile[0], tile[1], tile[2], state.assign[i] ?? 0], i * 4),
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      let first = -1;
      let firstZ = -2;
      state.tiles.forEach((tile, i) => {
        const z = rotate(state.orientation, tile)[2];
        if (state.assign[i] === 0 && z > firstZ) {
          firstZ = z;
          first = i;
        }
      });
      state.target = first;
    };

    const uploadAtlas = () => {
      atlas.dirty = false;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        atlas.canvas,
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    const loadItems = (list: InfiniteMenuItem[]) => {
      const request = ++atlas.request;
      const total = Math.max(1, list.length);
      atlas.cells = Math.ceil(Math.sqrt(total));
      // Softmato: 384px cells (was up to 512) keep each clip upload under
      // 60% of the old size; the front tile still looks sharp.
      atlas.cell = clamp(Math.floor(4096 / atlas.cells), 64, 384);
      atlas.canvas.width = atlas.cells * atlas.cell;
      atlas.canvas.height = atlas.cells * atlas.cell;
      const ctx = atlas.canvas.getContext('2d');
      ctx?.clearRect(0, 0, atlas.canvas.width, atlas.canvas.height);
      uploadAtlas();
      state.count = 0;
      layout();
      stopClips();
      let pending = list.length;
      if (!pending) state.started = true;
      list.forEach((item, index) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.decoding = 'async';
        const done = () => {
          pending -= 1;
          if (pending <= 0) state.started = true;
          wake();
        };
        image.onload = () => {
          if (!alive || request !== atlas.request || !ctx) return;
          const size = atlas.cell;
          const scale = Math.max(
            size / image.naturalWidth,
            size / image.naturalHeight,
          );
          const width = image.naturalWidth * scale;
          const height = image.naturalHeight * scale;
          const x = (index % atlas.cells) * size;
          const y = Math.floor(index / atlas.cells) * size;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, size, size);
          ctx.clip();
          ctx.drawImage(
            image,
            x + (size - width) / 2,
            y + (size - height) / 2,
            width,
            height,
          );
          ctx.restore();
          atlas.dirty = true;
          done();
        };
        image.onerror = () => {
          if (!alive || request !== atlas.request) return;
          done();
        };
        image.src = item?.image ?? '';
        if (item?.video && !reduce) {
          const el = document.createElement('video');
          el.muted = true;
          el.loop = true;
          el.playsInline = true;
          // Only the facing clips play; the rest just need to be ready.
          el.preload = 'metadata';
          el.crossOrigin = 'anonymous';
          el.src = item.video;
          // Not added to the page: a playing video in the page is a layer
          // the compositor redraws, and two of them halved the frame rate.
          // Detached, started by play(), it keeps decoding (checked 30 s).
          clips.push({ el, index });
        }
      });
    };

    const tileRadius = () =>
      0.5 *
      RADIUS *
      Math.sqrt((4 * Math.PI) / Math.max(1, state.count)) *
      settingsRef.current.tileSize;

    const restDistance = () => {
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const span = Math.tan(FOV / 2) * Math.min(1, aspect);
      return RADIUS + tileRadius() / (0.46 * s.zoom * span);
    };

    const measure = () => {
      const rest = restDistance();
      const radius =
        (tileRadius() / ((rest - RADIUS) * Math.tan(FOV / 2))) *
        (state.height / 2);
      const rounded = Math.round(radius);
      if (rounded !== state.tilePx) {
        state.tilePx = rounded;
        root.style.setProperty('--infinite-menu-tile', `${rounded}px`);
      }
      const mode = state.width / 2 - radius < 120 ? 'stacked' : 'side';
      if (mode !== state.layout) {
        state.layout = mode;
        setLayout(mode);
      }
    };

    const nearest = () => {
      let best = 0;
      let bestZ = -2;
      for (let i = 0; i < state.tiles.length; i++) {
        const z = rotate(state.orientation, state.tiles[i]!)[2];
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      }
      return best;
    };

    const neighbor = (from: number, direction: [number, number]) => {
      const origin = rotate(state.orientation, state.tiles[from]!);
      let best = -1;
      let bestScore = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        if (i === from) continue;
        const c = rotate(state.orientation, state.tiles[i]!);
        if (c[2] < 0) continue;
        const dx = c[0] - origin[0];
        const dy = c[1] - origin[1];
        const length = Math.hypot(dx, dy);
        if (length < 0.0001) continue;
        const align = (dx * direction[0] + dy * direction[1]) / length;
        if (align < 0.55) continue;
        const score = length * (2.2 - align);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      return best;
    };

    const goTo = (index: number) => {
      if (index < 0) return;
      state.target = index;
      state.speed = 0;
      state.idle = 0;
      wake();
    };

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / rect.height;
      const span = Math.tan(FOV / 2);
      const x = (((clientX - rect.left) / rect.width) * 2 - 1) * aspect;
      const y = 1 - ((clientY - rect.top) / rect.height) * 2 - state.shift;
      const radius = tileRadius();
      let best = -1;
      let bestDistance = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        const c = rotate(state.orientation, state.tiles[i]!);
        if (c[2] < 0.2) continue;
        const depth = state.camera - c[2] * RADIUS;
        const sx = (c[0] * RADIUS) / (depth * span);
        const sy = (c[1] * RADIUS) / (depth * span);
        const reach = (radius * (0.5 + 0.5 * c[2])) / (depth * span);
        const distance = Math.hypot(sx - x, sy - y);
        if (distance < reach && distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      }
      return best;
    };

    const activate = (index: number) => {
      const list = itemsRef.current;
      if (!list.length) return;
      const itemIndex = (state.assign[index] ?? 0) % list.length;
      const item = list[itemIndex];
      const handler = callbacksRef.current.onItemClick;
      if (handler && item) handler(item, itemIndex);
      else if (item?.link)
        window.open(
          item.link,
          item.link.startsWith('http') ? '_blank' : '_self',
          'noopener',
        );
    };

    const report = () => {
      const list = itemsRef.current;
      const index = list.length
        ? (state.assign[state.front] ?? 0) % list.length
        : 0;
      if (!state.moving && index !== state.shown) {
        state.shown = index;
        setActive(index);
        const settled = list[index];
        if (settled) callbacksRef.current.onActiveChange?.(settled, index);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      layout();
      if (atlas.dirty) uploadAtlas();
      drawClips(now);
      if (state.started)
        state.reveal = Math.min(1, state.reveal + dt / (reduce ? 0.01 : 0.7));
      const minSide = Math.min(state.width, state.height);

      if (drag.active) {
        if (drag.dx || drag.dy) {
          const length = Math.hypot(drag.dx, drag.dy);
          const angle = (length / minSide) * 2.6;
          const axis = normalize([drag.dy, drag.dx, 0]);
          state.orientation = quatNormalize(
            quatMultiply(quatAxisAngle(axis, angle), state.orientation),
          );
          const blend = 1 - Math.exp(-dt * 30);
          state.axis = normalize([
            state.axis[0] + (axis[0] - state.axis[0]) * blend,
            state.axis[1] + (axis[1] - state.axis[1]) * blend,
            state.axis[2] + (axis[2] - state.axis[2]) * blend,
          ]);
          state.speed += (angle / dt - state.speed) * blend;
          drag.dx = 0;
          drag.dy = 0;
        } else {
          state.speed *= Math.exp(-dt * 14);
        }
      } else {
        if (state.speed > 0.0005) {
          state.orientation = quatNormalize(
            quatMultiply(
              quatAxisAngle(state.axis, state.speed * dt),
              state.orientation,
            ),
          );
          // Softmato: the entrance spin holds until the tiles have loaded,
          // so it plays as the visitor arrives instead of burning out
          // behind blank tiles.
          if (state.started)
            state.speed *= Math.exp(
              // Softer decay during the entrance, so the glide lasts as long
              // as the pull-back and ends with it.
              -dt * (6 - 5 * s.inertia) * (1 - 0.6 * state.introHold),
            );
        } else {
          state.speed = 0;
        }
        const goal = state.target >= 0 ? state.target : nearest();
        const current = rotate(state.orientation, state.tiles[goal]!);
        const angle = Math.acos(clamp(dot(current, FRONT), -1, 1));
        const pull = clamp(1 - state.speed / 1.4, 0, 1);
        if (angle > 0.0002 && pull > 0) {
          const axis = cross(current, FRONT);
          const step =
            angle * (1 - Math.exp(-dt * (state.target >= 0 ? 6 : 8))) * pull;
          if (Math.hypot(axis[0], axis[1], axis[2]) > 1e-6) {
            state.orientation = quatNormalize(
              quatMultiply(
                quatAxisAngle(normalize(axis), step),
                state.orientation,
              ),
            );
          }
        } else if (state.target >= 0 && state.speed === 0) {
          state.target = -1;
        }
        state.front = goal;
      }

      const settledAngle = Math.acos(
        clamp(rotate(state.orientation, state.tiles[state.front]!)[2], -1, 1),
      );
      const moving = drag.active || state.speed > 0.08 || settledAngle > 0.01;
      if (moving !== state.moving) {
        state.moving = moving;
        setMoving(moving);
      }
      state.settle +=
        ((moving ? 0 : 1) - state.settle) *
        (1 - Math.exp(-dt * (moving ? 10 : 3)));
      if (!moving) report();

      const rest = restDistance();
      if (state.started && state.introHold > 0)
        state.introHold = Math.max(0, state.introHold - dt / 1.8);
      const hold = state.introHold;
      // Ease in-out, so the glide out of the held view starts and ends soft.
      const introPull = hold * hold * (3 - 2 * hold);
      const pullAmount = clamp(
        drag.active ? 1 : Math.max(state.speed / 2.2, introPull),
        0,
        1,
      );
      // Softmato: no fly-in from the whole globe. The entrance is the spin
      // alone: it starts in the pulled-back "held" view (from the speed
      // above) and settles into the close-up as the spin slows.
      const target = rest + s.pullBack * pullAmount * RADIUS * 1.25;
      if (!state.camera) state.camera = target;
      state.camera += (target - state.camera) * (1 - Math.exp(-dt * 4.5));

      if (
        s.autoplay > 0 &&
        !moving &&
        // Softmato: hover and focus no longer pause it. Clicking the globe
        // focused it, and the turning then stopped for good, which read as a
        // bug. A drag still pauses it, and the wait restarts after one.
        !reduce
      ) {
        state.idle += dt;
        if (state.idle >= s.autoplay) {
          state.idle = 0;
          goTo(neighbor(state.front, [1, 0]));
        }
      } else {
        state.idle = 0;
      }

      measure();
      const shiftTarget =
        state.layout === 'stacked' ? Math.min(0.3, 72 / state.height) : 0;
      state.shift += (shiftTarget - state.shift) * (1 - Math.exp(-dt * 6));
      root.style.setProperty(
        '--infinite-menu-lift',
        `${((state.shift * state.height) / 2).toFixed(1)}px`,
      );
      render();

      const busy =
        moving ||
        Math.abs(target - state.camera) > 0.001 ||
        Math.abs(
          (state.layout === 'stacked' ? Math.min(0.3, 72 / state.height) : 0) -
            state.shift,
        ) > 0.0005 ||
        Math.abs((moving ? 0 : 1) - state.settle) > 0.002 ||
        state.reveal < 1 ||
        state.introHold > 0 ||
        atlas.dirty ||
        !state.started;
      if (busy) raf = requestAnimationFrame(frame);
      else {
        last = 0;
        const auto =
          s.autoplay > 0 && !reduce
            ? Math.max(16, (s.autoplay - state.idle) * 1000)
            : Infinity;
        // Clips keep the globe drawing at their own pace while it rests.
        const wait = Math.min(auto, clips.length ? CLIP_TICK : Infinity);
        if (wait < Infinity) {
          clearTimeout(timer);
          timer = window.setTimeout(wake, wait);
        }
      }
    };

    const render = () => {
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const f = 1 / Math.tan(FOV / 2);
      const near = 0.05;
      const far = 50;
      const projection = new Float32Array([
        f / aspect,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0,
      ]);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      const [qx, qy, qz, qw] = state.orientation;
      gl.uniform4f(uniforms.uOrientation, qx, qy, qz, qw);
      gl.uniformMatrix4fv(uniforms.uProjection, false, projection);
      gl.uniform1f(uniforms.uCamera, state.camera);
      gl.uniform1f(uniforms.uRadius, RADIUS);
      gl.uniform1f(uniforms.uTileRadius, tileRadius());
      gl.uniform4f(
        uniforms.uSpin,
        state.axis[0],
        state.axis[1],
        state.axis[2],
        reduce ? 0 : state.speed,
      );
      gl.uniform1f(uniforms.uStretch, s.stretch);
      gl.uniform1f(uniforms.uShift, state.shift);
      gl.uniform1f(uniforms.uCells, atlas.cells);
      gl.uniform1f(uniforms.uInset, 2 / atlas.cell);
      gl.uniform1f(uniforms.uRoundness, s.roundness);
      gl.uniform1f(uniforms.uGrayscale, s.grayscale ? 1 : 0);
      gl.uniform1f(uniforms.uDim, s.dim * (0.45 + 0.55 * state.settle));
      gl.uniform1f(uniforms.uReveal, state.reveal);
      if (s.theme === 'light') {
        gl.uniform3f(uniforms.uPlaceholder, 0.9, 0.9, 0.91);
        gl.uniform3f(uniforms.uTone, 1, 1, 1);
      } else {
        gl.uniform3f(uniforms.uPlaceholder, 0.13, 0.12, 0.15);
        gl.uniform3f(uniforms.uTone, 0.04, 0.035, 0.05);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        indices.length,
        gl.UNSIGNED_SHORT,
        0,
        state.tiles.length,
      );
      gl.bindVertexArray(null);
    };

    const wake = () => {
      clearTimeout(timer);
      if (raf || !alive || !visible) return;
      raf = requestAnimationFrame(frame);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      canvas.setPointerCapture?.(event.pointerId);
      drag.active = true;
      drag.id = event.pointerId;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx = 0;
      drag.dy = 0;
      drag.moved = 0;
      drag.start = performance.now();
      state.target = -1;
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx += dx;
      drag.dy += dy;
      drag.moved += Math.hypot(dx, dy);
      wake();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.id) return;
      drag.active = false;
      canvas.releasePointerCapture?.(event.pointerId);
      if (drag.moved < 6 && performance.now() - drag.start < 450) {
        const index = pick(event.clientX, event.clientY);
        if (index >= 0 && index === state.front) activate(index);
        else if (index >= 0) goTo(index);
      }
      wake();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const directions: Record<string, [number, number]> = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      };
      const direction = directions[event.key];
      if (direction) {
        event.preventDefault();
        goTo(
          neighbor(state.target >= 0 ? state.target : state.front, direction),
        );
      } else if (event.key === 'Enter' && event.target === root) {
        event.preventDefault();
        activate(state.front);
      }
    };

    const onEnter = () => {
      state.hovered = true;
    };
    const onLeave = () => {
      state.hovered = false;
      wake();
    };
    const onFocusIn = () => {
      state.focused = true;
    };
    const onFocusOut = (event: FocusEvent) => {
      if (root.contains(event.relatedTarget as Node | null)) return;
      state.focused = false;
      wake();
    };

    const resize = () => {
      // Softmato: 1.25, not 1.5: the canvas fills the screen's width, and
      // on a laptop the extra pixels halved the page's frame rate.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      state.width = Math.max(1, root.clientWidth);
      state.height = Math.max(1, root.clientHeight);
      canvas.width = Math.round(state.width * dpr);
      canvas.height = Math.round(state.height * dpr);
      render();
      wake();
    };

    engineRef.current = { loadItems, wake };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const visibility = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      playClips(visible);
      if (visible) {
        last = 0;
        wake();
      }
    });
    visibility.observe(root);
    layout();
    resize();

    return () => {
      alive = false;
      stopClips();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      engineRef.current = null;
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      resizeObserver.disconnect();
      visibility.disconnect();
      gl.deleteTexture(atlasTexture);
      gl.deleteBuffer(cornerBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteBuffer(tileBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.loadItems(items);
  }, [items]);

  useEffect(() => {
    engineRef.current?.wake();
  });

  const current = items.length ? items[active % items.length] : null;
  const ink = settings.theme === 'light' ? '#120f17' : '#ffffff';
  const accent = accentColor || ink;
  const onAccent = luminance(accent) > 0.5 ? '#120f17' : '#ffffff';
  const hasAction = Boolean(current?.link || onItemClick);

  const handleAction = (event: React.MouseEvent) => {
    if (!current) return;
    if (onItemClick) {
      onItemClick(current, active % items.length);
      if (!current.link) event.preventDefault();
    }
  };

  return (
    <div
      ref={rootRef}
      className={`${ROOT}${className ? ` ${className}` : ''}`}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label={current?.title || 'Infinite menu'}
      style={
        {
          backgroundColor,
          '--infinite-menu-text': ink,
          '--infinite-menu-accent': accent,
          '--infinite-menu-on-accent': onAccent,
          '--infinite-menu-shadow':
            settings.theme === 'light'
              ? '0 2px 18px rgba(255, 255, 255, 0.7)'
              : '0 2px 18px rgba(0, 0, 0, 0.45)',
          ...style,
        } as React.CSSProperties
      }
    >
      <canvas
        ref={canvasRef}
        className={canvasClassName ? `${CANVAS} ${canvasClassName}` : CANVAS}
      />
      {showInfo &&
        current &&
        (renderInfo ? (
          <div className={CUSTOM}>
            {renderInfo(current, active % items.length, moving)}
          </div>
        ) : (
          <div className={LAYER} data-moving={moving} data-layout={layout}>
            {overlay?.(current, active % items.length, moving)}
            {current.title && <h2 className={TITLE}>{current.title}</h2>}
            {current.description && (
              <p className={DESCRIPTION}>{current.description}</p>
            )}
            {hasAction &&
              (current.link ? (
                <a
                  className={ACTION}
                  href={current.link}
                  target={
                    current.link.startsWith('http') ? '_blank' : undefined
                  }
                  rel={
                    current.link.startsWith('http') ? 'noreferrer' : undefined
                  }
                  aria-label={current.title ? `Open ${current.title}` : 'Open'}
                  onClick={handleAction}
                >
                  <ArrowIcon />
                </a>
              ) : (
                <button
                  type="button"
                  className={ACTION}
                  aria-label={current.title ? `Open ${current.title}` : 'Open'}
                  onClick={handleAction}
                >
                  <ArrowIcon />
                </button>
              ))}
          </div>
        ))}
    </div>
  );
};

export default InfiniteMenu;
