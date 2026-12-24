"use client";

import { useEffect, useRef } from "react";

export function WobbleLinesCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let visible = typeof IntersectionObserver === "undefined";
    let tabVisible =
      typeof document === "undefined" || document.visibilityState === "visible";
    let time = 0;
    let mouseX = -1000;
    let mouseY = -1000;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const resize = () => {
      const maxDpr = window.innerWidth <= 768 ? 1.5 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    };

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Hero is always dark carbon by default in Animus contrast mode, or light paper when explicitly forced
      const heroEl = canvas.closest("[data-hero-tone]");
      const tone = heroEl?.getAttribute("data-hero-tone");
      const isLight =
        tone === "light" ||
        (!tone && document.documentElement.getAttribute("data-theme") === "light");

      ctx.lineWidth = 1;
      scrollVelocity *= 0.9;

      const spacing = Math.max(28, Math.round(w / 42));
      const cols = Math.ceil(w / spacing) + 2;

      for (let i = -1; i <= cols; i++) {
        const baseX = i * spacing;
        const isAccent = i % 3 === 0;

        ctx.strokeStyle = isLight
          ? isAccent
            ? "rgba(17, 18, 22, 0.13)"
            : "rgba(17, 18, 22, 0.075)"
          : isAccent
            ? "rgba(255, 255, 255, 0.12)"
            : "rgba(255, 255, 255, 0.065)";

        // Authentic Animus segmented/dashed vertical kinetic filaments
        if (i % 2 === 0) {
          ctx.setLineDash([18, 12, 6, 12]);
          ctx.lineDashOffset = -(time * 22 + i * 11);
        } else {
          ctx.setLineDash([8, 14]);
          ctx.lineDashOffset = time * 15 + i * 7;
        }

        ctx.beginPath();
        for (let y = 0; y <= h; y += 12) {
          const scrollBend =
            Math.sin((y / Math.max(1, h)) * Math.PI) * scrollVelocity * 0.55;
          const wave =
            Math.sin(y * 0.0075 + i * 0.42 + time * 0.85) * 10 +
            Math.cos(y * 0.0038 - time * 0.5 + i * 0.22) * 5.5 +
            scrollBend;

          const dx = baseX - mouseX;
          const dy = y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const push =
            dist < 210
              ? Math.pow((210 - dist) / 210, 1.5) * (dx >= 0 ? 22 : -22)
              : 0;

          const x = baseX + wave + push;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    };

    const stopLoop = () => {
      if (animId !== 0) {
        window.cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const loop = () => {
      animId = 0;
      if (!visible || !tabVisible || prefersReduced) return;
      drawFrame();
      time += 0.016;
      animId = window.requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (visible && tabVisible && !prefersReduced) {
        if (animId === 0) {
          animId = window.requestAnimationFrame(loop);
        }
      } else {
        stopLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const onScroll = () => {
      if (!visible) {
        lastScrollY = window.scrollY;
        return;
      }
      const nextY = window.scrollY;
      const delta = nextY - lastScrollY;
      lastScrollY = nextY;
      scrollVelocity = Math.max(-45, Math.min(45, scrollVelocity + delta * 0.35));
    };

    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === "visible";
      syncLoop();
    };

    resize();
    syncLoop();

    const themeObserver = new MutationObserver(() => {
      drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      stopLoop();
      io?.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
