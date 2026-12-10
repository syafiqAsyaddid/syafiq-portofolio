"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { removeOuterWhiteBackground } from "@/utils/removeOuterWhiteBg";

export interface LanyardIPBProps {
  /** Path gambar aset lanyard & KTM pixel-art di folder public */
  imageSrc?: string;
  /** Hubungkan ke toggle SFX website jika ada */
  sfxEnabled?: boolean;
  /** Callback opsional saat KTM diklik (mis. untuk trigger Secrets) */
  onCardClick?: () => void;
  /** Atur ukuran/posisi di layout dinding portofolio */
  className?: string;
}

// Koordinat pivot presisi sesuai gambar lanyard-ipb.png (rasio 3:4)
const HOOK_PIVOT_X_PCT = 50.0;
const HOOK_PIVOT_Y_PCT = 10.2;
const CLASP_PIVOT_X_PCT = 50.0;
const CLASP_PIVOT_Y_PCT = 79.3;

const MAX_STRAP_ANGLE_DEG = 13;
const MAX_CARD_ANGLE_DEG = 15;

// Titik seed di dalam ruang kosong tengah loop tali lanyard agar ikut transparan
const LANYARD_LOOP_SEEDS: Array<[number, number]> = [
  [0.5, 0.25],
  [0.5, 0.35],
  [0.5, 0.48],
];

export default function LanyardIPB({
  imageSrc = "/assets/lanyard-ipb.png",
  sfxEnabled = true,
  onCardClick,
  className = "w-[170px] md:w-[210px]",
}: LanyardIPBProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const strapLayerRef = useRef<HTMLDivElement | null>(null);
  const cardLayerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSoundRef = useRef<number>(0);

  const [processedSrc, setProcessedSrc] = useState<string>(imageSrc);
  const [isHovered, setIsHovered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Fisika double-pendulum: tali lanyard (pivot di kait dinding) + kartu KTM (pivot di pengait besi)
  const physicsRef = useRef({
    strapAngle: 0,
    strapVel: 0,
    cardAngle: 0,
    cardVel: 0,
    dragging: false,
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
        setProcessedSrc(removeOuterWhiteBackground(img, LANYARD_LOOP_SEEDS));
      } catch {
        setProcessedSrc(imageSrc);
      }
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  // Suara plastik/pengait logam halus saat KTM disentuh atau diklik
  const playTapSound = useCallback(
    (intensity = 1) => {
      if (!sfxEnabled) return;
      const now = performance.now();
      if (now - lastSoundRef.current < 110) return;
      lastSoundRef.current = now;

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

        const vol = Math.min(0.14, Math.max(0.025, 0.06 * intensity));
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1180 + Math.random() * 120, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.075);

        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } catch {
        // Abaikan jika browser memblokir autoplay audio sebelum interaksi
      }
    },
    [sfxEnabled]
  );

  // Loop fisika double-pendulum 60/120fps
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const p = physicsRef.current;

      let strapAcc = 0;

      if (!p.dragging) {
        const strapStiffness = 18;
        const strapDamping = 0.962;

        strapAcc = -strapStiffness * p.strapAngle;
        p.strapVel += strapAcc * dt;
        p.strapVel *= Math.pow(strapDamping, dt * 60);
        p.strapAngle += p.strapVel * dt;

        if (p.strapAngle > MAX_STRAP_ANGLE_DEG) {
          p.strapAngle = MAX_STRAP_ANGLE_DEG;
          p.strapVel *= -0.35;
        } else if (p.strapAngle < -MAX_STRAP_ANGLE_DEG) {
          p.strapAngle = -MAX_STRAP_ANGLE_DEG;
          p.strapVel *= -0.35;
        }

        if (Math.abs(p.strapAngle) < 0.015 && Math.abs(p.strapVel) < 0.04) {
          p.strapAngle = 0;
          p.strapVel = 0;
        }
      }

      // Ayunan sekunder kartu KTM pada engsel pengait besi
      const cardStiffness = 38;
      const cardDamping = 0.935;
      const inertiaCoupling = 0.55;

      const cardAcc = -cardStiffness * p.cardAngle - inertiaCoupling * strapAcc;
      p.cardVel += cardAcc * dt;
      p.cardVel *= Math.pow(cardDamping, dt * 60);
      p.cardAngle += p.cardVel * dt;

      if (p.cardAngle > MAX_CARD_ANGLE_DEG) {
        p.cardAngle = MAX_CARD_ANGLE_DEG;
        p.cardVel *= -0.3;
      } else if (p.cardAngle < -MAX_CARD_ANGLE_DEG) {
        p.cardAngle = -MAX_CARD_ANGLE_DEG;
        p.cardVel *= -0.3;
      }

      if (Math.abs(p.cardAngle) < 0.015 && Math.abs(p.cardVel) < 0.04) {
        p.cardAngle = 0;
        p.cardVel = 0;
      }

      if (strapLayerRef.current) {
        strapLayerRef.current.style.transform = `rotate(${p.strapAngle.toFixed(3)}deg)`;
      }
      if (cardLayerRef.current) {
        cardLayerRef.current.style.transform = `rotate(${p.cardAngle.toFixed(3)}deg)`;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const p = physicsRef.current;
    const now = performance.now();
    const dt = Math.max(8, now - p.lastPointerTime);
    const vx = (e.clientX - p.lastPointerX) / dt;

    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;

    if (p.dragging) {
      if (Math.hypot(e.clientX - p.dragStartX, e.clientY - p.dragStartY) > 6) {
        p.dragMoved = true;
      }

      const pivotPxX = (HOOK_PIVOT_X_PCT / 100) * rect.width;
      const pivotPxY = (HOOK_PIVOT_Y_PCT / 100) * rect.height;
      const dx = e.clientX - rect.left - pivotPxX;
      const dy = Math.max(24, e.clientY - rect.top - pivotPxY);

      const targetAngle = Math.max(
        -MAX_STRAP_ANGLE_DEG,
        Math.min(MAX_STRAP_ANGLE_DEG, (-Math.atan2(dx, dy) * 180) / Math.PI)
      );

      const newVel = ((targetAngle - p.lastDragAngle) / dt) * 850;
      p.cardVel -= (newVel - p.strapVel) * 0.22;
      p.strapVel = newVel;
      p.strapAngle = targetAngle;
      p.lastDragAngle = targetAngle;
      p.lastPointerX = e.clientX;
      p.lastPointerTime = now;
      return;
    }

    // Mode Brush (senggol tali atau kartu KTM dengan kursor)
    const onStrap = relY > 14 && relY <= 79 && relX > 36 && relX < 64;
    const onCard = relY > 79 && relY < 97 && relX > 32 && relX < 68;

    if ((onStrap || onCard) && Math.abs(vx) > 0.08) {
      const push = Math.max(-110, Math.min(110, -vx * 78));
      if (onCard) {
        p.strapVel += push * 0.24;
        p.cardVel += push * 0.58;
        if (Math.abs(vx) > 0.65) playTapSound(Math.min(1.4, Math.abs(vx)));
      } else {
        const leverage = Math.min(1.1, (relY - 12) / 65);
        p.strapVel += push * 0.3 * leverage;
        p.cardVel -= push * 0.12;
      }
    }

    p.lastPointerX = e.clientX;
    p.lastPointerTime = now;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const p = physicsRef.current;
    p.dragging = true;
    p.dragStartX = e.clientX;
    p.dragStartY = e.clientY;
    p.dragMoved = false;
    p.lastDragAngle = p.strapAngle;
    p.lastPointerX = e.clientX;
    p.lastPointerTime = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;

    const wasClick = !p.dragMoved;
    p.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick) {
      const dir = Math.random() > 0.5 ? 1 : -1;
      p.strapVel += dir * 22;
      p.cardVel += dir * 48;
      playTapSound(1.2);
      setModalOpen(true);
      onCardClick?.();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          setIsHovered(false);
          physicsRef.current.dragging = false;
        }}
        className={`relative select-none touch-none ${className}`}
        style={{ aspectRatio: "3 / 4" }}
        aria-label="Lanyard & Kartu Tanda Mahasiswa IPB Interaktif"
      >
        {/* LAYER A: Plat Kait Dinding Statis (tetap menempel kokoh di dinding) */}
        <img
          src={processedSrc}
          alt="Kait Dinding Lanyard"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{
            zIndex: 5,
            clipPath: "inset(3.4% 44.8% 84.8% 45.0%)",
          }}
        />

        {/* LAYER B: Tali Lanyard + Buckle + Pengait Besi (berayun dari poros kait dinding) */}
        <div
          ref={strapLayerRef}
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{
            zIndex: 10,
            transformOrigin: `${HOOK_PIVOT_X_PCT}% ${HOOK_PIVOT_Y_PCT}%`,
          }}
        >
          {/* Potongan tali lanyard (lubang tengah plat dinding dipotong agar tidak ikut berputar) */}
          <img
            src={processedSrc}
            alt="Lanyard Software Engineering IPB University"
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            style={{
              zIndex: 12,
              clipPath:
                "polygon(evenodd, 0% 5.7%, 100% 5.7%, 100% 79.6%, 0% 79.6%, 0% 5.7%, 45.7% 10.6%, 54.7% 10.6%, 54.7% 14.9%, 45.7% 14.9%, 45.7% 10.6%)",
              filter: isHovered
                ? "drop-shadow(0 0 6px rgba(250, 204, 21, 0.5))"
                : "none",
              transition: "filter 150ms ease",
            }}
          />

          {/* LAYER D: Kartu KTM IPB Pixel-Art (ayunan sekunder pada engsel pengait besi) */}
          <div
            ref={cardLayerRef}
            className="absolute inset-0 pointer-events-none will-change-transform"
            style={{
              zIndex: 11,
              transformOrigin: `${CLASP_PIVOT_X_PCT}% ${CLASP_PIVOT_Y_PCT}%`,
            }}
          >
            <img
              src={processedSrc}
              alt="Kartu Mahasiswa IPB University - Syafiq Fathinas Syaddid"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none"
              style={{
                clipPath: "inset(79.1% 0% 0% 0%)",
                filter: isHovered
                  ? "drop-shadow(0 0 7px rgba(27, 86, 198, 0.45))"
                  : "none",
                transition: "filter 150ms ease",
              }}
            />

            {/* Area interaksi khusus kartu KTM */}
            <button
              type="button"
              aria-label="Buka detail Kartu Mahasiswa IPB"
              onPointerEnter={() => setIsHovered(true)}
              onPointerLeave={() => setIsHovered(false)}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="absolute pointer-events-auto cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none"
              style={{
                left: "33%",
                width: "34%",
                top: "79%",
                height: "18%",
              }}
            />
          </div>

          {/* Area interaksi sepanjang tali lanyard */}
          <button
            type="button"
            aria-label="Ayunkan atau klik Lanyard IPB"
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="absolute pointer-events-auto cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none"
            style={{
              left: "38%",
              width: "24%",
              top: "14%",
              height: "65%",
              zIndex: 14,
            }}
          />
        </div>

        {/* LAYER C: Pasak Kait Kuning Statis di Depan Tali (mengunci engsel secara visual) */}
        <img
          src={processedSrc}
          alt="Kait Kuning"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{
            zIndex: 20,
            clipPath: "inset(8.1% 48.2% 87.7% 48.2% round 999px)",
          }}
        />

        {/* Tooltip Hover */}
        {isHovered && (
          <div
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FFD400] text-[#111] border-2 border-[#111]"
            style={{ boxShadow: "3px 3px 0 #111" }}
          >
            IPB ID CARD — [CLICK / DRAG]
          </div>
        )}
      </div>

      {/* MODAL DETAIL: ID_CARD.EXE (Privasi NIM & Hash Tetap Tersensor) */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Detail Kartu Tanda Mahasiswa IPB"
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
            onClick={() => setModalOpen(false)}
          >
            <div
              className="w-full max-w-sm bg-[#F8FAFC] border-[3px] border-[#111] font-mono text-[#111] overflow-hidden"
              style={{ boxShadow: "6px 6px 0 #111" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Title Bar Retro OS */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#1B56C6] text-white border-b-[3px] border-[#111]">
                <span className="text-xs font-bold tracking-wider">
                  ID_CARD.EXE // IPB_SWE
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-6 h-6 flex items-center justify-center bg-[#F44336] text-white text-xs font-black border-2 border-[#111] hover:brightness-110 cursor-pointer"
                >
                  X
                </button>
              </div>

              {/* Zoom Preview KTM Pixel-Art Langsung dari Aset Asli */}
              <div className="p-4 space-y-3">
                <div
                  className="relative w-full bg-[#EEF2F6] border-2 border-[#111] overflow-hidden"
                  style={{ aspectRatio: "16 / 10", boxShadow: "3px 3px 0 #111" }}
                >
                  <img
                    src={processedSrc}
                    alt="Preview Kartu Mahasiswa IPB"
                    className="absolute left-1/2 -translate-x-1/2 max-w-none pointer-events-none"
                    style={{
                      width: "285%",
                      bottom: "-7%",
                    }}
                  />
                </div>

                {/* Informasi Non-Sensitif (NIM & Hash Tetap Redacted) */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-black bg-[#1B56C6] text-white border-2 border-[#111]">
                      IPB UNIVERSITY
                    </span>
                    <span className="inline-block px-2 py-0.5 text-[10px] font-black bg-[#FFD400] text-[#111] border-2 border-[#111]">
                      PRIVACY PROTECTED
                    </span>
                  </div>

                  <h3 className="text-sm font-black uppercase pt-1">
                    Syafiq Fathinas Syaddid
                  </h3>
                  <p className="text-xs font-semibold text-slate-700">
                    Study Program Software Engineering
                  </p>

                  <div className="pt-1.5 mt-1.5 border-t-2 border-dashed border-slate-300 space-y-1 text-[11px] text-slate-600">
                    <div className="flex justify-between">
                      <span>STATUS:</span>
                      <span className="font-bold text-[#111]">MAHASISWA AKTIF IPB</span>
                    </div>
                    <div className="flex justify-between">
                      <span>NIM:</span>
                      <span className="px-1.5 bg-[#111] text-[#FFD400] font-bold">
                        ••••••••••• [LOCKED]
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>CARD ID:</span>
                      <span className="font-bold text-[#111]">#EACB••••••••</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-2 bg-[#E2E8F0] border-t-2 border-[#111] flex justify-between items-center text-[10px] font-bold">
                <span>PHYSICS: DOUBLE-PENDULUM // SFX {sfxEnabled ? "ON" : "OFF"}</span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1 bg-[#FFD400] border-2 border-[#111] hover:translate-y-[1px] cursor-pointer"
                  style={{ boxShadow: "2px 2px 0 #111" }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
