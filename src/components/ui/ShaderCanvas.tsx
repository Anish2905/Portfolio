"use client";

import { useEffect, useRef } from "react";

interface ShaderCanvasProps {
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 p;
  void main() {
    gl_Position = vec4(p, 0.0, 1.0);
  }
`;

// S1: Singularity Lens & Caustic Rings — full-page scroll-coupled gravitational lensing
const FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;
  uniform float u_light;

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
    vec2 mouseUv = (u_mouse - 0.5) * vec2(u_res.x / min(u_res.x, u_res.y), u_res.y / min(u_res.x, u_res.y));
    float t = u_time;

    vec3 bgDark = vec3(0.016, 0.02, 0.029);
    vec3 bgLight = vec3(0.972, 0.967, 0.95);
    vec3 col = u_light > 0.5 ? bgLight : bgDark;

    vec3 teal = u_light > 0.5 ? vec3(0.05, 0.48, 0.43) : vec3(0.09, 0.83, 0.72);
    vec3 cobalt = u_light > 0.5 ? vec3(0.14, 0.39, 0.84) : vec3(0.22, 0.58, 0.98);
    vec3 amber = u_light > 0.5 ? vec3(0.82, 0.44, 0.08) : vec3(0.96, 0.58, 0.16);

    float rightBias = 0.35 + 0.65 * smoothstep(-0.6, 0.65, uv.x);
    float scrollCalm = mix(1.0, 0.52, smoothstep(0.08, 0.36, u_scroll));

    vec3 scrollAccent = mix(teal, cobalt, smoothstep(0.15, 0.6, u_scroll));
    scrollAccent = mix(scrollAccent, amber, smoothstep(0.65, 1.0, u_scroll));

    vec2 anchor = mix(vec2(0.32, 0.04), vec2(0.0, -0.05), smoothstep(0.0, 0.7, u_scroll)) + mouseUv * 0.22;
    vec2 d = uv - anchor;
    float r = length(d) + 0.0001;
    float angle = atan(d.y, d.x);

    // Relativistic deflection warp on coordinate lattice
    float schwarzschild = 0.16 / (r * r + 0.055);
    vec2 warped = uv + normalize(d) * (-schwarzschild * 0.11);
    vec2 grid = abs(fract(warped * 9.0) - 0.5);
    float line = smoothstep(0.032, 0.0, min(grid.x, grid.y));

    // Photon ring + spiral caustic filaments
    float ring = exp(-pow((r - 0.34) * 10.5, 2.0));
    float outerHalo = exp(-pow((r - 0.46) * 5.2, 2.0));
    float swirl = pow(0.5 + 0.5 * sin(angle * 3.0 - t * 0.9 + 5.2 / (r + 0.22) + u_scroll * 4.0), 4.0);
    float coreShadow = smoothstep(0.11, 0.24, r);

    vec3 photonCol = mix(scrollAccent, cobalt, 0.35 + 0.35 * sin(angle * 2.0 + t * 0.5));
    float energy =
      (ring * (0.65 + 0.75 * swirl) +
        outerHalo * 0.38 * swirl +
        line * (0.08 + 0.18 * ring + 0.08 * rightBias)) *
      coreShadow *
      scrollCalm;

    col = mix(col, photonCol, clamp(energy * (u_light > 0.5 ? 0.45 : 0.84), 0.0, 0.94));
    if (u_light <= 0.5) {
      col += photonCol * ring * 0.2 * scrollCalm;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function ShaderCanvas({ className = "" }: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext("webgl", { alpha: false, antialias: false }) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uScroll = gl.getUniformLocation(program, "u_scroll");
    const uLight = gl.getUniformLocation(program, "u_light");

    let targetX = 0.65;
    let targetY = 0.55;
    let curX = targetX;
    let curY = targetY;
    let isLight = document.documentElement.classList.contains("light");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let contextLost = false;
    const render = (now: number) => {
      rafId = 0;
      if (document.hidden || contextLost) {
        return;
      }

      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reducedMotion ? 2.4 : now * 0.001);
      gl.uniform2f(uMouse, curX, curY);
      gl.uniform1f(uScroll, scrollRatio);
      gl.uniform1f(uLight, isLight ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    const scheduleRedraw = () => {
      if (!document.hidden && !contextLost && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reducedMotion) scheduleRedraw();
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      targetX = Math.max(0, Math.min(1, e.clientX / window.innerWidth));
      targetY = Math.max(0, Math.min(1, 1 - e.clientY / window.innerHeight));
    };

    const observer = new MutationObserver(() => {
      isLight = document.documentElement.classList.contains("light");
      if (reducedMotion) scheduleRedraw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handlePointerMove, { passive: true });

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!reducedMotion && !contextLost && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleContextRestored = () => {
      contextLost = false;
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    document.addEventListener("visibilitychange", handleVisibility);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="backdrop-shader-canvas"
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
