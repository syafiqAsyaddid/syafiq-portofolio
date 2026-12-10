"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { removeOuterWhiteBackground } from "@/utils/removeOuterWhiteBg";

export interface MedalItem {
  id: number;
  title: string;
  event: string;
  tier: "GOLD" | "SILVER" | "BRONZE" | "SPECIAL";
  year: string;
  ribbonDesc: string;
  // Koordinat persentase presisi sesuai gambar medals-rack.png (rasio 4:3)
  pivotX: number;
  left: number;
  right: number;
}

export interface MedalHangerProps {
  /** Path gambar aset medali di folder public */
  imageSrc?: string;
  /** Hubungkan ke toggle SFX website jika ada */
  sfxEnabled?: boolean;
  /** Callback opsional saat medali diklik (mis. untuk trigger Secrets) */
  onMedalClick?: (medal: MedalItem) => void;
  /** Atur ukuran/posisi di layout dinding portofolio */
  className?: string;
}

const MEDALS: MedalItem[] = [
  {
    id: 1,
    title: "Liga Taekwondo DKI Jakarta",
    event: "Series 14",
    tier: "GOLD",
    year: "2023",
    ribbonDesc: "Pita Navy — Monas & Series 14",
    pivotX: 14.5,
    left: 7.0,
    right: 21.4,
  },
  {
    id: 2,
    title: "KADISJAS TNI AD",
    event: "Taekwondo Championship",
    tier: "GOLD",
    year: "2023",
    ribbonDesc: "Pita Putih-Abu Geometris",
    pivotX: 28.8,
    left: 21.5,
    right: 35.8,
  },
  {
    id: 3,
    title: "ITN OPEN V",
    event: "GOR Jalak Harupat",
    tier: "SILVER",
    year: "2023",
    ribbonDesc: "Pita Merah-Navy Siluet Taekwondo",
    pivotX: 42.9,
    left: 36.0,
    right: 49.9,
  },
  {
    id: 4,
    title: "Taekwondo Indonesia",
    event: "Kejuaraan Taekwondo",
    tier: "SILVER",
    year: "—",
    ribbonDesc: "Pita Garis Hijau-Putih (Silver)",
    pivotX: 57.1,
    left: 50.2,
    right: 64.1,
  },
  {
    id: 5,
    title: "Taekwondo Indonesia",
    event: "Kejuaraan Taekwondo",
    tier: "SPECIAL",
    year: "—",
    ribbonDesc: "Pita Garis Merah-Putih",
    pivotX: 71.3,
    left: 64.3,
    right: 78.3,
  },
  {
    id: 6,
    title: "Pancasila Cup 2",
    event: "GOR Ciracas Jakarta",
    tier: "BRONZE",
    year: "2026",
    ribbonDesc: "Pita Biru Pancasila Cup 2 (Perunggu)",
    pivotX: 85.5,
    left: 78.5,
    right: 93.2,
  },
];

// Batas garis potong antara rak statis (atas) dan pita yang berayun (bawah)
const RACK_STATIC_BOTTOM_PCT = 26.4;
const RIBBON_SLICE_TOP_PCT = 25.5;
const PIVOT_Y_PCT = 25.8;
const MAX_ANGLE_DEG = 18;

export default function MedalHanger({
  imageSrc = "/assets/medals-rack.png",
  sfxEnabled = true,
  onMedalClick,
  className = "w-full max-w-[460px]",
}: MedalHangerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const medalLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastClinkRef = useRef<number[]>(new Array(MEDALS.length).fill(0));

  const [processedSrc, setProcessedSrc] = useState<string>(imageSrc);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const physicsRef = useRef({
    angles: new Array(MEDALS.length).fill(0) as number[],
    velocities: new Array(MEDALS.length).fill(0) as number[],
    draggingIdx: -1,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    lastPointerX: 0,
    lastPointerTime: 0,
    lastDragAngle: 0,
  });

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      try {
        setProcessedSrc(removeOuterWhiteBackground(img));
      } catch {
        setProcessedSrc(imageSrc);
      }
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc]);

  const playClinkSound = useCallback(
    (intensity: number, index: number) => {
      if (!sfxEnabled) return;
      const now = performance.now();
      if (now - lastClinkRef.current[index] < 90) return;
      lastClinkRef.current[index] = now;

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume();

        const vol = Math.min(0.18, Math.max(0.02, intensity * 0.0025));
        const baseFreq = 1900 + index * 145 + Math.random() * 90;

        [1, 1.52, 2.38].forEach((mult, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(baseFreq * mult, ctx.currentTime);

          gain.gain.setValueAtTime(vol / (idx + 1), ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.16 + idx * 0.04);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.24);
        });
      } catch {
        // Abaikan jika browser memblokir autoplay audio sebelum interaksi
      }
    },
    [sfxEnabled]
  );

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const phys = physicsRef.current;

      const stiffness = 24;
      const damping = 0.965;

      for (let i = 0; i < MEDALS.length; i++) {
        if (phys.draggingIdx === i) continue;

        const acc = -stiffness * phys.angles[i];
        phys.velocities[i] += acc * dt;
        phys.velocities[i] *= Math.pow(damping, dt * 60);
        phys.angles[i] += phys.velocities[i] * dt;

        if (phys.angles[i] > MAX_ANGLE_DEG) {
          phys.angles[i] = MAX_ANGLE_DEG;
          phys.velocities[i] *= -0.35;
        } else if (phys.angles[i] < -MAX_ANGLE_DEG) {
          phys.angles[i] = -MAX_ANGLE_DEG;
          phys.velocities[i] *= -0.35;
        }

        if (Math.abs(phys.angles[i]) < 0.02 && Math.abs(phys.velocities[i]) < 0.05) {
          phys.angles[i] = 0;
          phys.velocities[i] = 0;
        }
      }

      // Tabrakan antar medali yang bersebelahan (domino clink)
      const armPct = 62;
      const minCenterDistPct = 12.6;

      for (let i = 0; i < MEDALS.length - 1; i++) {
        const radA = (phys.angles[i] * Math.PI) / 180;
        const radB = (phys.angles[i + 1] * Math.PI) / 180;

        const posA = MEDALS[i].pivotX - Math.sin(radA) * armPct;
        const posB = MEDALS[i + 1].pivotX - Math.sin(radB) * armPct;

        const dist = posB - posA;
        if (dist < minCenterDistPct) {
          const overlapDeg = ((minCenterDistPct - dist) / armPct) * (180 / Math.PI);

          if (phys.draggingIdx !== i) phys.angles[i] += overlapDeg * 0.52;
          if (phys.draggingIdx !== i + 1) phys.angles[i + 1] -= overlapDeg * 0.52;

          const relVel = phys.velocities[i + 1] - phys.velocities[i];
          if (relVel > 0) {
            const restitution = 0.65;
            const impulse = relVel * (1 + restitution) * 0.5;
            if (phys.draggingIdx !== i) phys.velocities[i] += impulse;
            if (phys.draggingIdx !== i + 1) phys.velocities[i + 1] -= impulse;

            if (Math.abs(relVel) > 14) {
              playClinkSound(Math.abs(relVel), i);
            }
          }
        }
      }

      for (let i = 0; i < MEDALS.length; i++) {
        const el = medalLayerRefs.current[i];
        if (el) {
          el.style.transform = `rotate(${phys.angles[i].toFixed(3)}deg)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playClinkSound]);

  const handleContainerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const phys = physicsRef.current;
    const now = performance.now();
    const dt = Math.max(8, now - phys.lastPointerTime);
    const vx = (e.clientX - phys.lastPointerX) / dt;

    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;

    if (phys.draggingIdx !== -1) {
      const idx = phys.draggingIdx;
      if (Math.hypot(e.clientX - phys.dragStartX, e.clientY - phys.dragStartY) > 6) {
        phys.dragMoved = true;
      }

      const pivotPxX = (MEDALS[idx].pivotX / 100) * rect.width;
      const pivotPxY = (PIVOT_Y_PCT / 100) * rect.height;
      const dx = e.clientX - rect.left - pivotPxX;
      const dy = Math.max(20, e.clientY - rect.top - pivotPxY);

      const targetAngle = Math.max(
        -MAX_ANGLE_DEG,
        Math.min(MAX_ANGLE_DEG, (-Math.atan2(dx, dy) * 180) / Math.PI)
      );

      phys.velocities[idx] = ((targetAngle - phys.lastDragAngle) / dt) * 900;
      phys.angles[idx] = targetAngle;
      phys.lastDragAngle = targetAngle;
      phys.lastPointerX = e.clientX;
      phys.lastPointerTime = now;
      return;
    }

    if (relY > 27 && relY < 98 && Math.abs(vx) > 0.08) {
      for (let i = 0; i < MEDALS.length; i++) {
        if (relX >= MEDALS[i].left && relX <= MEDALS[i].right) {
          const leverage = Math.min(1.2, (relY - 25) / 65);
          const push = Math.max(-135, Math.min(135, -vx * 95 * leverage));
          phys.velocities[i] += push * 0.35;
          break;
        }
      }
    }

    phys.lastPointerX = e.clientX;
    phys.lastPointerTime = now;
  };

  const handleMedalPointerDown = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const phys = physicsRef.current;
    phys.draggingIdx = idx;
    phys.dragStartX = e.clientX;
    phys.dragStartY = e.clientY;
    phys.dragMoved = false;
    phys.lastDragAngle = phys.angles[idx];
    phys.lastPointerX = e.clientX;
    phys.lastPointerTime = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMedalPointerUp = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const phys = physicsRef.current;
    if (phys.draggingIdx !== idx) return;

    const wasClick = !phys.dragMoved;
    phys.draggingIdx = -1;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick) {
      phys.velocities[idx] += (Math.random() > 0.5 ? 1 : -1) * 38;
      playClinkSound(28, idx);
      onMedalClick?.(MEDALS[idx]);
    }
  };

  return (
      <div
        ref={containerRef}
        onPointerMove={handleContainerPointerMove}
        onPointerLeave={() => {
          setHoveredIdx(null);
          physicsRef.current.draggingIdx = -1;
        }}
        className={`relative select-none touch-none ${className}`}
        style={{ aspectRatio: "4 / 3" }}
        aria-label="Gantungan Medali Taekwondo Interaktif"
      >
        {/* LAYER 1: 6 Medali Independen (0% perubahan detail dari aset asli) */}
        {MEDALS.map((medal, idx) => (
          <div
            key={medal.id}
            ref={(el) => {
              medalLayerRefs.current[idx] = el;
            }}
            className="absolute inset-0 pointer-events-none will-change-transform"
            style={{
              zIndex: hoveredIdx === idx ? 15 : 10,
              transformOrigin: `${medal.pivotX}% ${PIVOT_Y_PCT}%`,
            }}
          >
            <img
              src={processedSrc}
              alt={`${medal.title} - ${medal.event}`}
              draggable={false}
              className="w-full h-full object-contain pointer-events-none"
              style={{
                clipPath: `inset(${RIBBON_SLICE_TOP_PCT}% ${100 - medal.right}% 0% ${medal.left}%)`,
                filter:
                  hoveredIdx === idx
                    ? "drop-shadow(0 0 6px rgba(250, 204, 21, 0.55))"
                    : "none",
                transition: "filter 150ms ease",
              }}
            />

            <button
              type="button"
              aria-label={`Ayunkan medali ${medal.title}`}
              onPointerEnter={() => setHoveredIdx(idx)}
              onPointerLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
              onPointerDown={(e) => handleMedalPointerDown(idx, e)}
              onPointerUp={(e) => handleMedalPointerUp(idx, e)}
              className="absolute pointer-events-auto cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none"
              style={{
                left: `${medal.left + 0.6}%`,
                width: `${medal.right - medal.left - 1.2}%`,
                top: `${RACK_STATIC_BOTTOM_PCT}%`,
                height: "71%",
              }}
            />
          </div>
        ))}

        {/* LAYER 2: Rak Gantungan & Simpul Pita Atas Statis */}
        <img
          src={processedSrc}
          alt="Rak Gantungan Medali"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{
            zIndex: 20,
            clipPath: `inset(0% 0% ${100 - RACK_STATIC_BOTTOM_PCT}% 0%)`,
          }}
        />

        {/* Tooltip Hover */}
        {hoveredIdx !== null && (
          <div
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FFD400] text-[#111] border-2 border-[#111]"
            style={{ boxShadow: "3px 3px 0 #111" }}
          >
            {MEDALS[hoveredIdx].title} — [SWING / DRAG]
          </div>
        )}
      </div>
  );
}
