"use client";

import { useEffect, useRef, useState } from "react";

// Escena 3D de la portada: "gotas" de metal líquido en los colores de Enlazo.
// Está hecha con un solo shader WebGL (≈4 KB, sin librerías ni modelos que descargar).
// Reglas de rendimiento:
//  - No se carga en teléfonos con poca memoria / pocos núcleos, con "ahorro de datos"
//    o con "reducir movimiento": ahí se queda el fondo CSS de siempre.
//  - Dibuja a resolución reducida y a máx. 30 cuadros por segundo.
//  - Se pausa cuando no está en pantalla o la pestaña está oculta.
//  - Si el teléfono va lento, baja la calidad; si aun así va lento, se apaga sola.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c1;uniform vec3 c2;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float map(vec3 p){
  float d=length(p-vec3(sin(t*.7)*.55+m.x*.3,cos(t*.5)*.35+m.y*.2,0.))-.52;
  d=sm(d,length(p-vec3(cos(t*.6)*.7,sin(t*.8)*.45,sin(t*.4)*.3))-.36,.45);
  d=sm(d,length(p-vec3(sin(t*.9+2.)*.5,-cos(t*.55)*.55,cos(t*.7)*.25))-.3,.45);
  vec3 q=p;float a=t*.3;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;q.yz=mat2(.8,-.6,.6,.8)*q.yz;
  float tor=length(vec2(length(q.xz)-1.05,q.y))-.035;
  return min(d,tor);
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
  vec3 ro=vec3(0.,0.,3.2),rd=normalize(vec3(uv,-1.6));
  float d=0.,mh=1e3;bool hit=false;
  for(int i=0;i<44;i++){float h=map(ro+rd*d);mh=min(mh,h);if(h<.003){hit=true;break;}d+=h;if(d>6.)break;}
  // Borde suave (antialias): a resolución reducida el borde duro se veía en escalones
  if(!hit){float a=1.-smoothstep(.003,.03,mh);gl_FragColor=vec4(mix(c1,c2,.5)*.85,a*.9);return;}
  vec3 p=ro+rd*d,n=nor(p);
  float fr=pow(1.-max(dot(n,-rd),0.),2.5);
  vec3 l=normalize(vec3(.6,.8,.5));
  float dif=max(dot(n,l),0.);
  float spe=pow(max(dot(reflect(-l,n),-rd),0.),40.);
  vec3 iri=.5+.5*cos(6.28*(n.y*.5+fr+vec3(0.,.25,.5))+t*.4);
  vec3 col=mix(c1,c2,.5+.5*n.x)*(.35+.65*dif)+iri*fr*.55+spe*.9;
  gl_FragColor=vec4(col,1.);
}`;

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function canRun3D(): boolean {
  if (typeof window === "undefined") return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  if (nav.deviceMemory && nav.deviceMemory < 3) return false;
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl");
  } catch {
    return false;
  }
}

export default function HeroScene({
  colors = ["#a879ff", "#ff70bc"],
  className = "hero-scene",
}: {
  colors?: [string, string];
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"off" | "on" | "gone">("off");

  useEffect(() => {
    if (!canRun3D()) return;
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uM = gl.getUniformLocation(prog, "m");
    gl.uniform3fv(gl.getUniformLocation(prog, "c1"), hex(colors[0]));
    gl.uniform3fv(gl.getUniformLocation(prog, "c2"), hex(colors[1]));

    let scale = window.innerWidth < 700 ? 0.5 : 0.75; // resolución interna
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uR, w, h);
    };
    resize();

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) loop(performance.now());
    });
    io.observe(canvas);
    const onVis = () => {
      if (!document.hidden && visible) loop(performance.now());
    };
    document.addEventListener("visibilitychange", onVis);

    let raf = 0;
    let last = 0;
    let frames = 0;
    let slow = 0;
    let dead = false;
    const t0 = performance.now();
    function loop(now: number) {
      cancelAnimationFrame(raf);
      if (dead || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      const dt = now - last;
      if (dt < 32) return; // máx. ~30 fps
      // Autoajuste: si va lento, baja calidad; si sigue lento, se apaga.
      if (last && frames < 90) {
        frames++;
        if (dt > 55) slow++;
        if (frames === 45 && slow > 15) {
          if (scale > 0.36) {
            scale = 0.35;
            resize();
            frames = 0;
            slow = 0;
          } else {
            dead = true;
            setState("gone");
            return;
          }
        }
      }
      last = now;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      gl!.uniform1f(uT, (now - t0) / 1000);
      gl!.uniform2f(uM, mx, my);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }
    setState("on");
    loop(performance.now());

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "gone") return null;
  return <canvas ref={ref} className={`${className}${state === "on" ? " on" : ""}`} aria-hidden="true" />;
}
