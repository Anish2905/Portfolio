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

// S5: Iridescent Ferrofluid Silk — full-page scroll-coupled thin-film waves
const FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;
  uniform float u_light;

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
    vec2 p = uv * 1.85 + (u_mouse - 0.5) * 0.45;
    float t = u_time * 0.34;

    // Scroll-coupled harmonic domain folding across the whole page
    for (int i = 1; i <= 4; i++) {
      float fi = float(i);
      p.x += 0.34 / fi * sin(fi * 2.15 * p.y + t + 0.3 * fi + u_scroll * 2.2);
      p.y += 0.34 / fi * cos(fi * 1.95 * p.x + t * 0.8 + 0.5 * fi - u_scroll * 1.6);
    }

    float ridge = pow(0.5 + 0.5 * sin(p.x * 2.85 + p.y * 2.15), 5.2);

    // Chapter colorway shift across scroll + thin-film spectral iridescence
    vec3 teal = vec3(0.14, 0.84, 0.74);
    vec3 amber = vec3(0.96, 0.56, 0.16);
    vec3 cobalt = vec3(0.24, 0.58, 0.98);
    vec3 acc = mix(teal, amber, smoothstep(0.15, 0.55, u_scroll));
    acc = mix(acc, cobalt, smoothstep(0.55, 0.95, u_scroll));

    vec3 irid = 0.5 + 0.5 * cos(6.28318 * (ridge * 0.65 + u_scroll * 0.35 + vec3(0.0, 0.25, 0.52)));
    vec3 silkColor = mix(acc, irid, 0.38);

    // Sharp satin ribbons against pure deep obsidian / crisp alabaster (zero haze)
    float rightBias = 0.32 + 0.68 * smoothstep(-0.55, 0.65, uv.x);
    float scrollCalm = mix(0.95, 0.48, smoothstep(0.06, 0.32, u_scroll));

    vec3 bgDark = vec3(0.015, 0.018, 0.026);
    vec3 bgLight = vec3(0.972, 0.968, 0.952);

    vec3 col = u_light > 0.5
      ? mix(bgLight, silkColor * 0.82, ridge * (0.14 + 0.22 * rightBias) * scrollCalm)
      : mix(bgDark, silkColor * 0.85, ridge * (0.28 + 0.62 * rightBias) * scrollCalm);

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
      gl.uniform1f(uTime, reducedMotion ? 0 : now * 0.001);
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
