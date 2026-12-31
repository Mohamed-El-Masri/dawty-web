"use client";

import { useEffect, useRef } from "react";

interface Props {
  particles: boolean;
  aurora: boolean;
  stars: boolean;
  primaryColor: string;
}

export function EffectsBackground({ particles, aurora, stars, primaryColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!particles && !stars) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const count = stars ? 70 : 38;
    const items = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: stars ? Math.random() * 1.6 + 0.4 : Math.random() * 2.4 + 0.8,
      dy: stars ? 0 : -(Math.random() * 0.35 + 0.1),
      dx: stars ? 0 : (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      items.forEach((p) => {
        if (stars) {
          p.phase += 0.025;
          const a = 0.25 + Math.abs(Math.sin(p.phase)) * 0.65;
          ctx.globalAlpha = a;
        } else {
          p.x += p.dx;
          p.y += p.dy;
          if (p.y < -5) p.y = canvas.height + 5;
          if (p.x < -5) p.x = canvas.width + 5;
          if (p.x > canvas.width + 5) p.x = -5;
          ctx.globalAlpha = p.alpha;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = primaryColor;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [particles, stars, primaryColor]);

  return (
    <>
      {aurora && (
        <div
          className="pointer-events-none fixed inset-0 z-0 opacity-30 blur-3xl"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${primaryColor}55, transparent 45%), radial-gradient(circle at 80% 70%, ${primaryColor}44, transparent 50%)`,
          }}
        />
      )}
      {(particles || stars) && (
        <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
      )}
    </>
  );
}
