"use client";

import { useEffect, useRef } from "react";

export type ReelVariant =
  | "hero-overlay"
  | "hit-ai"
  | "codex"
  | "galaxy"
  | "sands"
  | "campus"
  | "web-rigor"
  | "spatial-control"
  | "orb";

export function StudioLiveReel({
  variant,
  step = 0,
  className = "",
}: {
  variant: ReelVariant;
  step?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(step);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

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
    let t = 0;

    const resize = () => {
      const maxDpr = window.innerWidth <= 768 ? 1.5 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);

      if (variant === "hero-overlay") {
        // Subtle cinema light-leak sweep + floating studio dust motes
        const sweepX = ((Math.sin(t * 0.45) + 1) * 0.5) * w;
        const leak = ctx.createRadialGradient(
          sweepX,
          h * 0.35,
          10,
          sweepX,
          h * 0.45,
          Math.max(w, h) * 0.65
        );
        leak.addColorStop(0, "rgba(254, 220, 93, 0.14)");
        leak.addColorStop(0.45, "rgba(253, 106, 107, 0.11)");
        leak.addColorStop(1, "rgba(56, 81, 229, 0)");
        ctx.fillStyle = leak;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 16; i++) {
          const px = ((i * 73 + t * (12 + (i % 4) * 5)) % (w + 40)) - 20;
          const py =
            ((i * 59 + Math.sin(t * 0.7 + i) * 26) % Math.max(1, h - 20)) + 10;
          const r = 1 + (i % 3) * 0.65;
          ctx.fillStyle = `rgba(255, 255, 255, ${0.14 + (i % 4) * 0.06})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (variant === "hit-ai") {
        // Zero-network, 0ms instant Hit.AI Prioritizer Studio Loop (Apply / Maybe / Skip)
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#10162c");
        bg.addColorStop(0.6, "#0b0e1c");
        bg.addColorStop(1, "#070911");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const glow = ctx.createRadialGradient(w * 0.25, h * 0.25, 10, w * 0.3, h * 0.3, w * 0.7);
        glow.addColorStop(0, "rgba(93, 98, 251, 0.28)");
        glow.addColorStop(1, "rgba(93, 98, 251, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        const cardW = Math.min(w * 0.82, 310);
        const cardH = Math.min(h * 0.72, 260);
        const cx = (w - cardW) * 0.5;
        const cy = (h - cardH) * 0.5;

        ctx.fillStyle = "rgba(15, 19, 36, 0.92)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, 14);
        ctx.fill();
        ctx.stroke();

        // Top window dots + live AI streaming pill
        ["#fd6a6b", "#fedc5d", "#4ade80"].forEach((col, idx) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx + 18 + idx * 12, cy + 18, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = "rgba(93, 98, 251, 0.24)";
        ctx.beginPath();
        ctx.roundRect(cx + cardW - 92, cy + 10, 78, 16, 99);
        ctx.fill();
        ctx.fillStyle = "#fedc5d";
        ctx.font = "600 8.5px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("AI STREAM", cx + cardW - 53, cy + 18);

        const tiers = [
          { label: "APPLY", base: 0.84, col: "#4ade80" },
          { label: "MAYBE", base: 0.56, col: "#fedc5d" },
          { label: "SKIP", base: 0.28, col: "#fd6a6b" },
        ];

        tiers.forEach((tr, i) => {
          const ry = cy + 52 + i * 58;
          ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
          ctx.beginPath();
          ctx.roundRect(cx + 16, ry, cardW - 32, 44, 9);
          ctx.fill();

          ctx.fillStyle = tr.col;
          ctx.font = "700 9.5px monospace";
          ctx.textAlign = "left";
          ctx.fillText(tr.label, cx + 26, ry + 16);

          const trackX = cx + 26;
          const trackW = cardW - 52;
          ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
          ctx.fillRect(trackX, ry + 28, trackW, 5);

          const animRatio = Math.min(
            1,
            tr.base * (0.86 + 0.14 * Math.sin(t * 1.6 + i * 1.2))
          );
          ctx.fillStyle = tr.col;
          ctx.fillRect(trackX, ry + 28, trackW * animRatio, 5);
        });
        return;
      }

      if (variant === "sands") {
        // Master of the Sands: Golden Eclipse, Desert Dunes & ElevenLabs Voice Wave
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#1c1326");
        bg.addColorStop(0.55, "#43222b");
        bg.addColorStop(1, "#180f14");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Glowing desert sun
        const sunX = w * 0.5;
        const sunY = h * 0.36 + Math.sin(t * 0.6) * 6;
        const sunR = Math.min(w, h) * 0.18;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 2.1);
        sunGrad.addColorStop(0, "#fff3c4");
        sunGrad.addColorStop(0.38, "#fedc5d");
        sunGrad.addColorStop(0.7, "rgba(253, 106, 107, 0.35)");
        sunGrad.addColorStop(1, "rgba(253, 106, 107, 0)");
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // ElevenLabs live AI voice waveform across horizon
        const bars = 22;
        const spanW = w * 0.58;
        const startX = (w - spanW) * 0.5;
        for (let b = 0; b < bars; b++) {
          const bx = startX + (b / (bars - 1)) * spanW;
          const amp =
            6 +
            Math.abs(Math.sin(t * 3.1 + b * 0.55)) * 22 * Math.sin((b / (bars - 1)) * Math.PI);
          ctx.strokeStyle = "rgba(255, 245, 214, 0.85)";
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(bx, sunY - amp * 0.5);
          ctx.lineTo(bx, sunY + amp * 0.5);
          ctx.stroke();
        }

        // Layered desert dunes
        [
          { y: h * 0.66, amp: 16, speed: 0.45, col: "#7a3e2f" },
          { y: h * 0.76, amp: 20, speed: -0.35, col: "#4a2320" },
        ].forEach((dune) => {
          ctx.fillStyle = dune.col;
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 12) {
            const dy =
              dune.y + Math.sin((x / w) * Math.PI * 2.2 + t * dune.speed) * dune.amp;
            ctx.lineTo(x, dy);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();
        });
        return;
      }

      if (variant === "codex") {
        // Dark Studio Blueprint + Live Autonomous Verification Pipeline
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#12172a");
        bg.addColorStop(1, "#090b13");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle grid
        ctx.strokeStyle = "rgba(93, 98, 251, 0.11)";
        ctx.lineWidth = 1;
        for (let gx = 24; gx < w; gx += 32) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 24; gy < h; gy += 32) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        const nodes = [
          { x: w * 0.24, y: h * 0.24, c: "#5d62fb", label: "PLAN" },
          { x: w * 0.74, y: h * 0.36, c: "#fedc5d", label: "ARCH" },
          { x: w * 0.3, y: h * 0.56, c: "#fd6a6b", label: "EVAL" },
          { x: w * 0.7, y: h * 0.74, c: "#4ade80", label: "SHIP" },
        ];

        // Curved connectors + live signal pulses
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const cx = (a.x + b.x) * 0.5;
          ctx.strokeStyle = "rgba(255,255,255,0.18)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.bezierCurveTo(cx, a.y, cx, b.y, b.x, b.y);
          ctx.stroke();

          const prog = (t * 0.55 + i * 0.33) % 1;
          const inv = 1 - prog;
          const px =
            inv * inv * inv * a.x +
            3 * inv * inv * prog * cx +
            3 * inv * prog * prog * cx +
            prog * prog * prog * b.x;
          const py =
            inv * inv * inv * a.y +
            3 * inv * inv * prog * a.y +
            3 * inv * prog * prog * b.y +
            prog * prog * prog * b.y;

          ctx.fillStyle = b.c;
          ctx.shadowColor = b.c;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        nodes.forEach((n, idx) => {
          const pulse = 1 + Math.sin(t * 2.2 + idx * 1.4) * 0.08;
          ctx.fillStyle = "rgba(15, 19, 34, 0.92)";
          ctx.strokeStyle = n.c;
          ctx.lineWidth = 1.6;
          const bw = 74 * pulse;
          const bh = 34 * pulse;
          ctx.beginPath();
          ctx.roundRect(n.x - bw / 2, n.y - bh / 2, bw, bh, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "600 10px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(n.label, n.x, n.y);
        });
        return;
      }

      if (variant === "galaxy") {
        // Deep Space 3D Orbital Starfield & Glowing Planetoid
        const bg = ctx.createRadialGradient(
          w * 0.5,
          h * 0.45,
          12,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        bg.addColorStop(0, "#2b3270");
        bg.addColorStop(0.55, "#11152c");
        bg.addColorStop(1, "#070912");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.48;

        // Orbiting stars
        for (let i = 0; i < 42; i++) {
          const orbitR = 36 + (i * 17) % Math.min(w, h) * 0.44;
          const angle = t * (0.22 + (i % 5) * 0.07) + i * 1.3;
          const sx = cx + Math.cos(angle) * orbitR;
          const sy = cy + Math.sin(angle) * orbitR * 0.44;
          const alpha = 0.25 + ((Math.sin(angle) + 1) * 0.35);
          ctx.fillStyle = i % 5 === 0 ? `rgba(254,220,93,${alpha})` : `rgba(255,255,255,${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, i % 6 === 0 ? 2.1 : 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Elliptical orbital rings
        [1, 1.38].forEach((mult, idx) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.32 + Math.sin(t * 0.4 + idx) * 0.06);
          ctx.strokeStyle =
            idx === 0 ? "rgba(253, 106, 107, 0.48)" : "rgba(93, 98, 251, 0.42)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(0, 0, 74 * mult, 24 * mult, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });

        // Planetoid core
        const r = Math.min(w, h) * 0.19;
        const planet = ctx.createRadialGradient(
          cx - r * 0.32 + Math.cos(t) * 5,
          cy - r * 0.32 + Math.sin(t) * 5,
          r * 0.1,
          cx,
          cy,
          r
        );
        planet.addColorStop(0, "#fff4cc");
        planet.addColorStop(0.38, "#fd6a6b");
        planet.addColorStop(0.76, "#5d62fb");
        planet.addColorStop(1, "#161a3d");
        ctx.fillStyle = planet;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (variant === "campus") {
        // Kinetic Mobile Social Feed Cards in Royal Cobalt & Coral
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#3851e5");
        bg.addColorStop(0.65, "#23329c");
        bg.addColorStop(1, "#141b52");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const glow = ctx.createRadialGradient(w * 0.8, h * 0.2, 8, w * 0.8, h * 0.2, w * 0.6);
        glow.addColorStop(0, "rgba(253, 106, 107, 0.45)");
        glow.addColorStop(1, "rgba(253, 106, 107, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Phone silhouette + floating live cards
        const pw = Math.min(w * 0.58, 210);
        const ph = Math.min(h * 0.72, 295);
        const px = (w - pw) * 0.5;
        const py = (h - ph) * 0.5 + Math.sin(t * 1.1) * 5;

        ctx.fillStyle = "rgba(11, 14, 28, 0.88)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 22);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px + 10, py + 18, pw - 20, ph - 36, 14);
        ctx.clip();

        const colors = ["#fedc5d", "#fd6a6b", "#5d62fb", "#4ade80"];
        for (let i = 0; i < 5; i++) {
          const cardH = 54;
          const scrollY = ((i * 66 - t * 24) % 330 + 330) % 330 - 40;
          const cy = py + 24 + scrollY;
          ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
          ctx.beginPath();
          ctx.roundRect(px + 16, cy, pw - 32, cardH, 10);
          ctx.fill();

          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          ctx.arc(px + 32, cy + 20, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255,255,255,0.78)";
          ctx.fillRect(px + 46, cy + 14, pw * 0.44, 5);
          ctx.fillStyle = "rgba(255,255,255,0.36)";
          ctx.fillRect(px + 46, cy + 26, pw * 0.3, 4);
        }
        ctx.restore();
        return;
      }

      if (variant === "web-rigor") {
        // Monolith Row 02: Live Release Rigor & Typed Verification Matrix
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#1a1433");
        bg.addColorStop(1, "#0b0d18");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const rows = 4;
        const padX = 28;
        const padY = 28;
        const rowH = (h - padY * 2) / rows;

        for (let r = 0; r < rows; r++) {
          const y = padY + r * rowH + rowH * 0.5;
          const progress = ((t * 0.48 + r * 0.24) % 1);

          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padX, y);
          ctx.lineTo(w - padX, y);
          ctx.stroke();

          const barW = (w - padX * 2) * (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + r)));
          const grad = ctx.createLinearGradient(padX, y, padX + barW, y);
          grad.addColorStop(0, "#5d62fb");
          grad.addColorStop(1, r % 2 === 0 ? "#fedc5d" : "#fd6a6b");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(padX, y);
          ctx.lineTo(padX + barW, y);
          ctx.stroke();

          const dotX = padX + (w - padX * 2) * progress;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(dotX, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (variant === "spatial-control") {
        // Monolith Row 03: Live 3D Harmonic Wave + PLC Control Signal
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, "#101a3a");
        bg.addColorStop(1, "#090b14");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const lines = 9;
        for (let l = 0; l < lines; l++) {
          const baseY = h * 0.2 + (l / (lines - 1)) * (h * 0.62);
          ctx.strokeStyle =
            l === 4
              ? "rgba(254, 220, 93, 0.85)"
              : l % 2 === 0
                ? "rgba(93, 98, 251, 0.48)"
                : "rgba(253, 106, 107, 0.42)";
          ctx.lineWidth = l === 4 ? 2 : 1.15;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) {
            const nx = x / w;
            const env = Math.sin(nx * Math.PI);
            const y =
              baseY +
              Math.sin(nx * 9 + t * 1.8 + l * 0.45) * 22 * env +
              Math.cos(nx * 5 - t * 1.1 + l * 0.3) * 10 * env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        return;
      }

      if (variant === "orb") {
        // Swirling Iridescent Refractive Glass Sphere (Animus .flame__ball)
        const s = stepRef.current;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const rad = Math.min(w, h) * 0.48;

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.clip();

        // Deep smoky glass base
        const base = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
        base.addColorStop(0, "#3a3852");
        base.addColorStop(0.65, "#222334");
        base.addColorStop(1, "#3f4364");
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);

        // Swirling plasma ribbons inside sphere
        const palettes = [
          ["#fedc5d", "#fd6a6b", "#9b6bff"],
          ["#5d62fb", "#fd6a6b", "#fedc5d"],
          ["#fdae7a", "#c06cfb", "#3851e5"],
          ["#fedc5d", "#5d62fb", "#fd6a6b"],
        ];
        const pal = palettes[s % palettes.length];

        for (let rIdx = 0; rIdx < 3; rIdx++) {
          ctx.strokeStyle = pal[rIdx];
          ctx.lineWidth = rad * (0.22 - rIdx * 0.045);
          ctx.lineCap = "round";
          ctx.globalAlpha = 0.52;
          ctx.filter = "blur(6px)";
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2.4; a += 0.18) {
            const rr =
              rad *
              (0.18 + 0.58 * (a / (Math.PI * 2.4))) *
              (0.88 + 0.12 * Math.sin(t * 1.4 + rIdx));
            const ang = a + t * (0.85 + rIdx * 0.25) + rIdx * 2.1 + s * 0.9;
            const px = cx + Math.cos(ang) * rr;
            const py = cy + Math.sin(ang) * rr * 0.72;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.filter = "none";
        ctx.globalAlpha = 1;

        // Inner rim Fresnel glow
        const rim = ctx.createRadialGradient(cx, cy, rad * 0.72, cx, cy, rad);
        rim.addColorStop(0, "rgba(255,255,255,0)");
        rim.addColorStop(0.85, "rgba(182, 168, 255, 0.28)");
        rim.addColorStop(1, "rgba(255, 245, 222, 0.72)");
        ctx.fillStyle = rim;
        ctx.fillRect(0, 0, w, h);

        // Top-left crisp curved specular glass reflection
        ctx.save();
        ctx.translate(cx - rad * 0.34, cy - rad * 0.36);
        ctx.rotate(-0.62);
        ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 0.26, rad * 0.065, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Bottom-right secondary lens highlight dot
        ctx.fillStyle = "rgba(254, 220, 93, 0.82)";
        ctx.beginPath();
        ctx.arc(cx + rad * 0.32, cy + rad * 0.56, rad * 0.045, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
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
      draw();
      t += 0.02;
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

    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === "visible";
      syncLoop();
    };

    resize();
    syncLoop();

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);
    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
