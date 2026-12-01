import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface ParticleCanvasHandle {
  spawnTapBurst: (clientX: number, clientY: number, label: string, comboMultiplier: number, isTurbo: boolean) => void;
  spawnCelebration: (clientX: number, clientY: number, label?: string) => void;
}

interface Spark {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ShockRing {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  scale: number;
}

const SPARK_POOL_SIZE = 120;
const RING_POOL_SIZE = 24;
const TEXT_POOL_SIZE = 32;

export const ParticleCanvas = React.forwardRef<ParticleCanvasHandle>(function ParticleCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>(
    Array.from({ length: SPARK_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 0.5,
      color: '#FBBF24',
    })),
  );
  const ringsRef = useRef<ShockRing[]>(
    Array.from({ length: RING_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 10,
      maxRadius: 90,
      life: 0,
      maxLife: 0.35,
      color: '#FBBF24',
    })),
  );
  const textsRef = useRef<FloatingText[]>(
    Array.from({ length: TEXT_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -90,
      life: 0,
      maxLife: 0.75,
      text: '',
      color: '#FDE68A',
      scale: 1,
    })),
  );

  const sparkCursor = useRef(0);
  const ringCursor = useRef(0);
  const textCursor = useRef(0);
  const startLoopRef = useRef<(() => void) | null>(null);

  useImperativeHandle(ref, () => ({
    spawnTapBurst(clientX, clientY, label, comboMultiplier, isTurbo) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const sparkCount = isTurbo ? 14 : 6 + comboMultiplier * 2;
      const palette = isTurbo
        ? ['#FDE047', '#F59E0B', '#FFFFFF', '#34D399']
        : ['#FDE68A', '#FBBF24', '#F59E0B'];

      for (let i = 0; i < sparkCount; i++) {
        const s = sparksRef.current[sparkCursor.current];
        sparkCursor.current = (sparkCursor.current + 1) % SPARK_POOL_SIZE;
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.5;
        const speed = (isTurbo ? 170 : 110) + Math.random() * 140;
        s.active = true;
        s.x = x;
        s.y = y;
        s.vx = Math.cos(angle) * speed;
        s.vy = Math.sin(angle) * speed - 40;
        s.size = 2.5 + Math.random() * 3.5;
        s.life = 0;
        s.maxLife = 0.38 + Math.random() * 0.24;
        s.color = palette[i % palette.length];
      }

      const ring = ringsRef.current[ringCursor.current];
      ringCursor.current = (ringCursor.current + 1) % RING_POOL_SIZE;
      ring.active = true;
      ring.x = x;
      ring.y = y;
      ring.radius = 12;
      ring.maxRadius = isTurbo ? 110 : 72 + comboMultiplier * 10;
      ring.life = 0;
      ring.maxLife = 0.32;
      ring.color = isTurbo ? '#34D399' : '#FBBF24';

      const txt = textsRef.current[textCursor.current];
      textCursor.current = (textCursor.current + 1) % TEXT_POOL_SIZE;
      txt.active = true;
      txt.x = x + (Math.random() - 0.5) * 28;
      txt.y = y - 16;
      txt.vy = isTurbo ? -135 : -105;
      txt.life = 0;
      txt.maxLife = 0.78;
      txt.text = label;
      txt.color = isTurbo ? '#6EE7B7' : comboMultiplier >= 3 ? '#FDE047' : '#FEF3C7';
      txt.scale = isTurbo ? 1.25 : 1 + (comboMultiplier - 1) * 0.1;

      startLoopRef.current?.();
    },

    spawnCelebration(clientX, clientY, label) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      for (let i = 0; i < 28; i++) {
        const s = sparksRef.current[sparkCursor.current];
        sparkCursor.current = (sparkCursor.current + 1) % SPARK_POOL_SIZE;
        const angle = Math.random() * Math.PI * 2;
        const speed = 90 + Math.random() * 240;
        s.active = true;
        s.x = x;
        s.y = y;
        s.vx = Math.cos(angle) * speed;
        s.vy = Math.sin(angle) * speed - 70;
        s.size = 3 + Math.random() * 4;
        s.life = 0;
        s.maxLife = 0.55 + Math.random() * 0.35;
        s.color = i % 2 === 0 ? '#FDE047' : '#34D399';
      }

      if (label) {
        const txt = textsRef.current[textCursor.current];
        textCursor.current = (textCursor.current + 1) % TEXT_POOL_SIZE;
        txt.active = true;
        txt.x = x;
        txt.y = y - 20;
        txt.vy = -85;
        txt.life = 0;
        txt.maxLife = 1.05;
        txt.text = label;
        txt.color = '#6EE7B7';
        txt.scale = 1.3;
      }

      startLoopRef.current?.();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);

    let rafId = 0;
    let running = false;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let anyActive = false;

      // Update & draw shockwave rings
      for (let i = 0; i < RING_POOL_SIZE; i++) {
        const r = ringsRef.current[i];
        if (!r.active) continue;
        r.life += dt;
        if (r.life >= r.maxLife) {
          r.active = false;
          continue;
        }
        anyActive = true;
        const t = r.life / r.maxLife;
        const radius = r.radius + (r.maxRadius - r.radius) * (1 - (1 - t) * (1 - t));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.55;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw sparks
      for (let i = 0; i < SPARK_POOL_SIZE; i++) {
        const s = sparksRef.current[i];
        if (!s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        anyActive = true;
        s.vy += 420 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw floating numbers
      for (let i = 0; i < TEXT_POOL_SIZE; i++) {
        const txt = textsRef.current[i];
        if (!txt.active) continue;
        txt.life += dt;
        if (txt.life >= txt.maxLife) {
          txt.active = false;
          continue;
        }
        anyActive = true;
        const t = txt.life / txt.maxLife;
        txt.y += txt.vy * dt;
        txt.vy *= 0.96;
        const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        const fontSize = Math.round(24 * txt.scale);
        ctx.font = `800 ${fontSize}px Rubik, Manrope, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(22, 18, 16, 0.9)';
        ctx.strokeText(txt.text, txt.x, txt.y);
        ctx.fillStyle = txt.color;
        ctx.fillText(txt.text, txt.x, txt.y);
        ctx.restore();
      }

      if (anyActive) {
        rafId = requestAnimationFrame(frame);
      } else {
        running = false;
        rafId = 0;
      }
    };

    startLoopRef.current = () => {
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };

    return () => {
      startLoopRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="particle-canvas"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
});
