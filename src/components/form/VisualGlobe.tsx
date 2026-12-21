"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { WorldRegion } from "@/lib/worldCuisines";

interface VisualGlobeProps {
  isSpinning: boolean;
  spinCount: number;
  selectedRegion: WorldRegion | null;
  onSpin: () => void;
  disabled?: boolean;
}

const TILE_WIDTH = 320;

/**
 * Wrap any horizontal offset into [-TILE_WIDTH, 0) so seamless 320px continent
 * tiles stay aligned across unlimited spins without ever scrolling off-screen.
 */
function normalizeTileOffset(offset: number): number {
  const mod = ((offset % TILE_WIDTH) + TILE_WIDTH) % TILE_WIDTH;
  return mod === 0 ? -TILE_WIDTH : mod - TILE_WIDTH;
}

/**
 * Interactive 3D-styled animated globe.
 * Uses a seamless tiled world landmass SVG inside a spherical mask with
 * radial lighting, specular highlight, graticule lines, and a landing pin.
 */
export function VisualGlobe({
  isSpinning,
  spinCount,
  selectedRegion,
  onSpin,
  disabled = false,
}: VisualGlobeProps) {
  const x = useMotionValue(-140);
  const lastSpinCountRef = useRef(0);

  // Center the target longitude inside the ~144px sphere
  const targetBaseOffset = selectedRegion
    ? -((selectedRegion.lng + 180) / 360) * TILE_WIDTH + 72
    : -140;

  useEffect(() => {
    if (spinCount === 0 || spinCount === lastSpinCountRef.current) return;
    lastSpinCountRef.current = spinCount;

    // Snap to the equivalent position in [-320, 0) before spinning 2 full revolutions
    const startX = normalizeTileOffset(x.get());
    x.set(startX);

    const endX = normalizeTileOffset(targetBaseOffset) - TILE_WIDTH * 2;
    const controls = animate(x, endX, {
      duration: 1.35,
      ease: [0.12, 0.85, 0.25, 1],
    });

    return () => controls.stop();
  }, [spinCount, targetBaseOffset, x]);

  // Approximate vertical pin position from latitude (-60..70) inside the 144px sphere
  const pinTopPercent = selectedRegion
    ? Math.max(22, Math.min(76, 50 - (selectedRegion.lat / 90) * 38))
    : 50;

  return (
    <div className="relative flex items-center justify-center select-none p-1">
      {/* Soft ambient glow behind globe */}
      <div
        className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${
          isSpinning
            ? "bg-orange-400/45 dark:bg-orange-500/35 opacity-100 scale-110"
            : "bg-sky-400/25 dark:bg-sky-500/20 opacity-85"
        }`}
        aria-hidden="true"
      />

      {/* Tilted orbital ring */}
      <motion.div
        animate={{
          rotate: isSpinning ? [18, 378] : 18,
          scale: isSpinning ? [1, 1.04, 1] : 1,
        }}
        transition={{
          duration: isSpinning ? 1.35 : 0.4,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="pointer-events-none absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-dashed border-orange-400/50 dark:border-orange-400/35"
        style={{ transform: "rotateX(68deg)" }}
        aria-hidden="true"
      />

      {/* Clickable 3D Sphere */}
      <motion.button
        type="button"
        onClick={onSpin}
        disabled={disabled}
        whileHover={{ scale: disabled ? 1 : 1.04 }}
        whileTap={{ scale: disabled ? 1 : 0.96 }}
        animate={{
          rotate: isSpinning ? [0, -8, 6, 0] : 0,
        }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        title="Click to spin the globe!"
        aria-label="Spin the globe"
        className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden cursor-pointer disabled:cursor-not-allowed shadow-[0_16px_34px_-8px_rgba(14,116,144,0.55),inset_-14px_-14px_26px_rgba(12,74,110,0.65),inset_10px_10px_20px_rgba(186,230,253,0.45)] border-2 border-sky-200/75 dark:border-sky-500/45 bg-gradient-to-br from-sky-400 via-cyan-600 to-blue-900 ring-4 ring-white/40 dark:ring-stone-900/50 focus:outline-none focus:ring-4 focus:ring-orange-400/50"
      >
        {/* Latitude grid lines */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-x-0 top-[24%] h-px bg-sky-200/20" />
          <div className="absolute inset-x-0 top-[50%] h-px bg-sky-100/25" />
          <div className="absolute inset-x-0 top-[76%] h-px bg-sky-200/20" />
          {/* Curved meridian ellipses */}
          <div className="absolute inset-y-0 left-[22%] right-[22%] rounded-full border border-sky-200/20" />
          <div className="absolute inset-y-0 left-[38%] right-[38%] rounded-full border border-sky-200/20" />
        </div>

        {/* Seamless scrolling continents layer (4 tiles cover [-960, 0] + sphere width) */}
        <motion.div
          style={{ x }}
          className="absolute inset-y-0 left-0 flex w-[1280px] h-full pointer-events-none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((tile) => (
            <svg
              key={tile}
              viewBox="0 0 320 160"
              className="w-[320px] h-full shrink-0 opacity-95"
              preserveAspectRatio="none"
            >
              {/* Stylized world continents */}
              <g fill="#34d399" fillOpacity="0.9" stroke="#059669" strokeWidth="0.8">
                {/* North America */}
                <path d="M22,28 C38,20 62,22 76,34 C82,42 74,56 64,64 C56,70 54,80 48,84 C40,78 32,68 24,56 C18,46 16,34 22,28 Z" />
                {/* South America */}
                <path d="M62,88 C74,86 86,96 88,110 C86,126 74,142 66,148 C60,142 56,124 56,108 C56,96 58,90 62,88 Z" />
                {/* Europe */}
                <path d="M138,26 C154,22 172,26 178,36 C176,46 164,52 150,52 C140,50 132,40 138,26 Z" />
                {/* Africa */}
                <path d="M140,58 C158,54 180,62 186,78 C188,96 176,122 164,132 C152,126 144,104 138,84 C134,70 134,62 140,58 Z" />
                {/* Asia */}
                <path d="M180,22 C214,16 258,24 274,42 C280,54 268,70 250,76 C234,82 218,90 204,84 C192,76 184,60 178,44 C174,34 174,26 180,22 Z" />
                {/* India subcontinent accent */}
                <path d="M214,68 C224,68 232,76 226,90 C220,96 212,88 210,78 Z" />
                {/* Australia / Oceania */}
                <path d="M248,104 C266,100 284,108 286,122 C282,134 264,138 250,130 C242,122 242,110 248,104 Z" />
              </g>
            </svg>
          ))}
        </motion.div>

        {/* Spherical shading & specular highlight overlay */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 30% 28%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 35%, rgba(8,47,73,0.48) 85%, rgba(8,47,73,0.75) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Destination Beacon Pin when landed */}
        {selectedRegion && !isSpinning && (
          <motion.div
            initial={{ scale: 0, y: -12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 18 }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
            style={{ top: `${pinTopPercent}%` }}
            aria-hidden="true"
          >
            <span className="absolute w-7 h-7 rounded-full bg-orange-400/50 animate-ping" />
            <span className="relative w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow-md" />
          </motion.div>
        )}
      </motion.button>

      {/* Flag badge floating on the globe rim when landed */}
      {selectedRegion && !isSpinning && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.08 }}
          className="pointer-events-none absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-white dark:bg-stone-900 border-2 border-orange-300 dark:border-orange-600 shadow-lg flex items-center justify-center text-xl"
          aria-hidden="true"
        >
          {selectedRegion.flag}
        </motion.div>
      )}
    </div>
  );
}
