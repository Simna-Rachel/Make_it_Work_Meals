"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassWater, Check, Sparkles } from "lucide-react";
import { ProduceSvg } from "@/components/intro/ProduceSvg";

const DRINK_MESSAGES = [
  "Squeezing fresh citrus...",
  "Chilling the ice cubes...",
  "Muddling fresh mint leaves...",
  "Blending creamy textures...",
  "Balancing sweet & tangy...",
  "Adding a splash of sparkle...",
  "Garnishing your glasses...",
];

const DRINK_STEPS = [
  "Checking your drink ingredients",
  "Mixing 3 refreshing recipes",
  "Adding garnish & chill",
];

function DroppingFruitItem({
  kind,
  startX,
  endX,
  delay,
  rotate,
}: {
  kind: "lemon" | "berry" | "mint" | "ice";
  startX: number;
  endX: number;
  delay: number;
  rotate: number;
}) {
  return (
    <motion.div
      className="absolute top-0 drop-shadow-xs"
      initial={{ y: -12, x: startX, opacity: 0, scale: 0.75, rotate: 0 }}
      animate={{
        y: [-10, 62, 82],
        x: [startX, endX, endX * 0.5],
        opacity: [0, 1, 1, 0],
        scale: [0.8, 1.05, 0.55],
        rotate: [0, rotate, rotate * 1.5],
      }}
      transition={{
        duration: 2.2,
        repeat: Infinity,
        repeatDelay: 1.0,
        delay,
        ease: "easeIn",
      }}
    >
      {kind === "lemon" && <ProduceSvg type="lemon" size={24} />}
      {kind === "berry" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="13" r="8" fill="#E11D48" />
          <circle cx="9.5" cy="10.5" r="2" fill="#FDA4AF" fillOpacity="0.6" />
          <path d="M9 5.5C10.5 3.5 13.5 3.5 15 5.5L12 7.5L9 5.5Z" fill="#16A34A" />
        </svg>
      )}
      {kind === "mint" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 18C4 10 10 4 20 4C20 14 14 20 4 18Z"
            fill="#10B981"
            stroke="#047857"
            strokeWidth="1.2"
          />
          <path d="M5 17L16 7" stroke="#A7F3D0" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
      {kind === "ice" && (
        <div className="w-4.5 h-4.5 rounded-md bg-cyan-100/90 dark:bg-cyan-200/70 border border-white/80 shadow-xs rotate-12" />
      )}
    </motion.div>
  );
}

function DrinkGlassAnimation() {
  return (
    <div className="relative w-52 h-40 sm:w-56 sm:h-44 mx-auto flex items-end justify-center select-none">
      {/* Soft chilled glow underneath */}
      <motion.div
        animate={{ opacity: [0.45, 0.85, 0.45], scaleX: [0.92, 1.08, 0.92] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1 w-32 h-3.5 rounded-full bg-gradient-to-r from-teal-400/0 via-teal-400/60 to-teal-400/0 blur-sm"
      />

      {/* Dropping Fruits, Berries, Mint & Ice */}
      <div className="absolute inset-x-0 top-0 bottom-10 flex justify-center pointer-events-none z-10 overflow-hidden">
        <DroppingFruitItem kind="lemon" startX={-30} endX={-12} delay={0} rotate={-25} />
        <DroppingFruitItem kind="berry" startX={28} endX={10} delay={0.55} rotate={25} />
        <DroppingFruitItem kind="ice" startX={-6} endX={2} delay={1.1} rotate={35} />
        <DroppingFruitItem kind="mint" startX={20} endX={-8} delay={1.65} rotate={-20} />
        <DroppingFruitItem kind="berry" startX={-20} endX={14} delay={2.2} rotate={30} />
      </div>

      {/* Fizz / Mist Sprinkles */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none z-10">
        {[0, 0.6, 1.2].map((d, idx) => (
          <motion.div
            key={idx}
            animate={{ y: [4, -16], opacity: [0, 0.8, 0], scale: [0.6, 1.1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut", delay: d }}
            className="w-1.5 h-1.5 rounded-full bg-teal-300/80 dark:bg-teal-400/60"
          />
        ))}
      </div>

      {/* Striped Straw */}
      <motion.div
        animate={{ rotate: [-3, 3, -3] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-14 left-1/2 translate-x-4 w-2 h-20 rounded-full bg-gradient-to-b from-amber-400 via-orange-400 to-rose-400 rotate-12 origin-bottom z-10 shadow-xs"
      />

      {/* Citrus Garnish on Rim */}
      <div className="absolute bottom-20 left-1/2 -translate-x-14 z-30">
        <ProduceSvg type="lemon" size={26} />
      </div>

      {/* Chilled Tumbler Glass */}
      <motion.div
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-20 mb-3 w-24 h-22 sm:w-28 sm:h-24 rounded-b-3xl rounded-t-lg border-2 border-teal-200/90 dark:border-teal-500/40 bg-white/40 dark:bg-stone-800/40 backdrop-blur-xs shadow-xl overflow-hidden"
      >
        {/* Glass Rim Highlight */}
        <div className="h-1.5 w-full bg-white/60 dark:bg-teal-200/20" />

        {/* Swirling Refreshing Drink Liquid */}
        <div className="relative w-full h-full bg-gradient-to-b from-teal-400/80 via-emerald-500/80 to-amber-400/85 dark:from-teal-500/75 dark:via-emerald-600/80 dark:to-amber-500/75">
          {/* Floating ice cubes inside */}
          <motion.div
            animate={{ y: [0, -3, 0], rotate: [10, 22, 10] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-2.5 left-4 w-4 h-4 rounded-md bg-white/50 border border-white/70"
          />
          <motion.div
            animate={{ y: [-2, 2, -2], rotate: [-12, -24, -12] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="absolute top-3 right-5 w-3.5 h-3.5 rounded-md bg-white/45 border border-white/70"
          />

          {/* Fizzing Bubbles */}
          <motion.div
            animate={{ y: [12, -8], opacity: [0.3, 0.95, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
            className="absolute bottom-3 left-6 w-2 h-2 rounded-full bg-white/80"
          />
          <motion.div
            animate={{ y: [14, -10], opacity: [0.2, 0.9, 0] }}
            transition={{ duration: 1.7, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
            className="absolute bottom-4 right-8 w-1.5 h-1.5 rounded-full bg-white/85"
          />
          <motion.div
            animate={{ y: [10, -10], opacity: [0.3, 0.85, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: 0.9 }}
            className="absolute bottom-2 left-1/2 w-2 h-2 rounded-full bg-amber-100/80"
          />
        </div>
      </motion.div>
    </div>
  );
}

function DrinkSkeletonCard({ delayMs }: { delayMs: number }) {
  return (
    <div className="relative flex flex-col justify-between rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm p-5 sm:p-6 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-300/70 via-emerald-400/70 to-amber-300/70 dark:from-teal-700/50 dark:via-emerald-600/50 dark:to-amber-700/50" />
      <div
        className="pointer-events-none absolute inset-0 shimmer-slide bg-gradient-to-r from-transparent via-teal-100/40 dark:via-white/5 to-transparent"
        style={{ animationDelay: `${delayMs}ms` }}
      />

      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-20 rounded-full bg-teal-100/80 dark:bg-teal-950/60 animate-pulse" />
            <div className="h-6 w-16 rounded-full bg-stone-100 dark:bg-stone-800/70 animate-pulse" />
          </div>
          <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 animate-pulse shrink-0" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-4/5 rounded-lg bg-stone-200/90 dark:bg-stone-800 animate-pulse" />
          <div className="h-5 w-3/5 rounded-lg bg-stone-200/70 dark:bg-stone-800/80 animate-pulse" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-3.5 w-full rounded-md bg-stone-100 dark:bg-stone-800/60 animate-pulse" />
          <div className="h-3.5 w-11/12 rounded-md bg-stone-100 dark:bg-stone-800/60 animate-pulse" />
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((col) => (
            <div key={col} className="space-y-1.5">
              <div className="h-2.5 w-12 rounded bg-stone-100 dark:bg-stone-800/60 animate-pulse" />
              <div className="h-4 w-16 rounded bg-stone-200/80 dark:bg-stone-800 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="h-10 w-full rounded-2xl bg-teal-100/70 dark:bg-teal-950/40 animate-pulse" />
      </div>
    </div>
  );
}

export function LoadingDrinks() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [progressPct, setProgressPct] = useState(10);

  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % DRINK_MESSAGES.length);
    }, 2500);

    const stepTimer1 = setTimeout(() => setActiveStep(1), 2000);
    const stepTimer2 = setTimeout(() => setActiveStep(2), 5000);

    const progressInterval = setInterval(() => {
      setProgressPct((prev) => {
        if (prev >= 88) return prev;
        const inc = prev < 45 ? 4 : prev < 75 ? 2.5 : 1;
        return Math.min(88, prev + inc);
      });
    }, 380);

    return () => {
      clearInterval(msgInterval);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-8 sm:space-y-10 select-none">
      {/* Theme-Aware Drink Hero Card */}
      <div className="max-w-2xl mx-auto rounded-3xl bg-gradient-to-br from-teal-50/90 via-white to-amber-50/80 dark:from-stone-900 dark:via-stone-950 dark:to-teal-950/30 border border-teal-200/80 dark:border-stone-800 shadow-xl shadow-teal-950/8 dark:shadow-2xl px-5 py-7 sm:p-9 text-center relative overflow-hidden">
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-teal-300/25 dark:bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-amber-300/20 dark:bg-amber-500/12 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <DrinkGlassAnimation />

          <div className="min-h-11 mt-3 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={messageIndex}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-teal-100 dark:bg-teal-500/15 text-teal-950 dark:text-teal-200 text-sm sm:text-base font-extrabold border border-teal-200 dark:border-teal-500/30 shadow-xs"
              >
                <GlassWater className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-pulse shrink-0" />
                <span>{DRINK_MESSAGES[messageIndex]}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <h3 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white tracking-tight mt-3 flex items-center justify-center gap-2">
            <span>Mixing 3 Refreshing Drinks</span>
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 dark:text-amber-400 animate-pulse" />
          </h3>

          {/* 3-Step Progress Indicator */}
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-2.5 text-xs font-semibold w-full">
            {DRINK_STEPS.map((label, idx) => {
              const isDone = idx < activeStep;
              const isCurrent = idx === activeStep;
              return (
                <React.Fragment key={label}>
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                      isCurrent
                        ? "bg-teal-50 dark:bg-teal-500/20 border-teal-300 dark:border-teal-400/50 text-teal-900 dark:text-teal-200"
                        : isDone
                        ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                        : "bg-stone-100/80 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700/70 text-stone-500 dark:text-stone-400"
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isCurrent ? "bg-teal-500 dark:bg-teal-400 animate-pulse" : "bg-stone-300 dark:bg-stone-600"
                        }`}
                      />
                    )}
                    <span>{label}</span>
                  </div>
                  {idx < DRINK_STEPS.length - 1 && (
                    <span className="hidden sm:inline text-stone-300 dark:text-stone-600">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Smooth Progress Bar */}
          <div className="w-60 sm:w-72 h-2.5 bg-stone-200/80 dark:bg-stone-800 rounded-full overflow-hidden mt-5 border border-stone-300/60 dark:border-stone-700/70">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-400 rounded-full relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-slide bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </motion.div>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5 font-medium tabular-nums">
            {Math.round(progressPct)}% — pouring shortly...
          </p>
        </div>
      </div>

      {/* 3 Skeleton Drink Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DrinkSkeletonCard delayMs={0} />
        <DrinkSkeletonCard delayMs={250} />
        <DrinkSkeletonCard delayMs={500} />
      </div>
    </div>
  );
}
