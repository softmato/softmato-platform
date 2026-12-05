'use client';

import { useEffect, useRef } from 'react';

import { prefersReducedMotion } from '@/lib/motion/reduced-motion';

/**
 * Mint smoke folding over white, after the founder's reference film
 * (2026-12-06): domain-warped noise, drifting up and turning on itself.
 *
 * Cheap on purpose: the canvas draws at about a sixth of the screen's width
 * and CSS stretches it (smoke is soft, so nobody sees the pixels), it only
 * runs while on screen, and reduced motion gets one still frame.
 */
const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.45;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=uv*vec2(r.x/r.y,1.)*.85;
  float s=t*.13;
  p.y-=s*.8;
  vec2 q=vec2(fbm(p+vec2(0.,s)),fbm(p+vec2(5.2,1.3)-s*.7));
  vec2 w=vec2(fbm(p+2.4*q+vec2(1.7,9.2)+s*.9),fbm(p+2.4*q+vec2(8.3,2.8)-s*.6));
  float f=fbm(p+2.2*w);
  float fold=pow(1.-abs(f*2.-1.),8.);
  float k=clamp(smoothstep(.38,.7,f)*.95+fold*.25,0.,1.);
  vec3 c=mix(vec3(.985,.996,.99),vec3(.47,.93,.75),k);
  gl_FragColor=vec4(c,1.);
}`;

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

/** Canvas pixels per CSS pixel: the smoke is drawn small and stretched. */
const RES = 1 / 6;

export function SmokeCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', {
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!canvas || !gl) return; // the CSS background stands in

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');

    const size = () => {
      const w = Math.max(64, Math.round(canvas.clientWidth * RES));
      const h = Math.max(36, Math.round(canvas.clientHeight * RES));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uR, w, h);
    };
    const draw = (ms: number) => {
      gl.uniform1f(uT, ms / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    if (prefersReducedMotion()) {
      draw(12000);
      return () => ro.disconnect();
    }

    let raf = 0;
    const loop = (ms: number) => {
      draw(ms);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
