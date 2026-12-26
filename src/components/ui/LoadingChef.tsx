"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Check, Sparkles } from "lucide-react";
import { ProduceSvg, ProduceType } from "@/components/intro/ProduceSvg";

const FUN_MESSAGES = [
  "Chopping ideas...",
  "Caramelizing the concept...",
  "Negotiating with the onions...",
  "Asking Gemini for secret techniques...",
  "Tasting the virtual broth...",
  "Balancing sweet, salty & umami...",
  "Toasting the spices...",
  "Making sure nothing burns...",
  "Adding a pinch of inspiration...",
  "Plating the perfect recipes...",
  "Almost ready to serve...",
];

const PROGRESS_STEPS = [
  "Understanding your ingredients",
  "Creating 3 unique recipes",
  "Adding chef finishing touches",
];

const DROPPING_INGREDIENTS: Array<{
  type: ProduceType;
  startX: number;
  endX: number;
  delay: number;
  rotate: number;
  size: number;
}> = [
  { type: "tomato", startX: -36, endX: -16, delay: 0, rotate: -28, size: 24 },
  { type: "carrot", startX: 32, endX: 14, delay: 0.55, rotate: 32, size: 26 },
  { type: "broccoli", startX: -8, endX: 4, delay: 1.1, rotate: 22, size: 24 },
  { type: "lemon", startX: 22, endX: -10, delay: 1.65, rotate: -24, size: 22 },
  { type: "chili", startX: -24, endX: 18, delay: 2.2, rotate: 36, size: 22 },
  { type: "onion", startX: 10, endX: -4, delay: 2.75, rotate: -18, size: 22 },
];

function CuteChefScene() {
  return (
    <div className="relative w-64 h-48 sm:w-72 sm:h-52 mx-auto flex items-end justify-center select-none">
      {/* Warm Stovetop Burner Glow */}
      <motion.div
        animate={{ opacity: [0.55, 1, 0.55], scaleX: [0.92, 1.08, 0.92] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1 w-44 h-4 rounded-full bg-gradient-to-r from-orange-500/0 via-orange-500/75 to-orange-500/0 blur-sm"
      />

      {/* Cute Floating Sparkles & Hearts */}
      {[
        { left: "16%", top: "24%", delay: 0, symbol: "✦", color: "text-amber-400" },
        { left: "80%", top: "20%", delay: 0.7, symbol: "♥", color: "text-rose-400" },
        { left: "24%", top: "52%", delay: 1.3, symbol: "✦", color: "text-orange-400" },
        { left: "78%", top: "48%", delay: 1.8, symbol: "✦", color: "text-emerald-400" },
      ].map((p, i) => (
        <motion.span
          key={i}
          style={{ left: p.left, top: p.top }}
          animate={{ y: [4, -10, 4], opacity: [0.3, 1, 0.3], scale: [0.85, 1.2, 0.85] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
          className={`absolute text-sm font-bold pointer-events-none z-30 ${p.color}`}
        >
          {p.symbol}
        </motion.span>
      ))}

      {/* Dropping Vegetables & Ingredients */}
      <div className="absolute inset-x-0 top-2 bottom-12 flex justify-center pointer-events-none z-20 overflow-hidden">
        {DROPPING_INGREDIENTS.map((item) => (
          <motion.div
            key={item.type}
            className="absolute top-0 drop-shadow-[0_4px_8px_rgba(0,0,0,0.25)]"
            initial={{ y: -12, x: item.startX, opacity: 0, scale: 0.8, rotate: 0 }}
            animate={{
              y: [-8, 72, 96],
              x: [item.startX, item.endX, item.endX * 0.45],
              opacity: [0, 1, 1, 0],
              scale: [0.8, 1.02, 0.55],
              rotate: [0, item.rotate, item.rotate * 1.7],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              repeatDelay: 0.9,
              delay: item.delay,
              ease: "easeIn",
            }}
          >
            <ProduceSvg type={item.type} size={item.size} />
          </motion.div>
        ))}
      </div>

      {/* Rising Steam Wisps */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 flex gap-5 pointer-events-none z-10">
        {[
          { delay: 0, dur: 2.1, height: "h-7" },
          { delay: 0.6, dur: 2.5, height: "h-9" },
          { delay: 1.2, dur: 2.0, height: "h-7" },
        ].map((steam, idx) => (
          <motion.div
            key={idx}
            animate={{
              y: [4, -20],
              opacity: [0, 0.65, 0],
              scale: [0.85, 1.3],
            }}
            transition={{
              duration: steam.dur,
              repeat: Infinity,
              ease: "easeOut",
              delay: steam.delay,
            }}
            className={`w-2.5 ${steam.height} rounded-full bg-gradient-to-t from-orange-300/60 via-amber-200/30 to-transparent blur-[2px]`}
          />
        ))}
      </div>

      {/* Cute Kawaii Chef Character standing behind the pot */}
      <motion.div
        animate={{ y: [0, -4, 0], rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-14 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
      >
        <svg width="92" height="96" viewBox="0 0 92 96" fill="none">
          {/* Puffy White Chef Hat */}
          <path
            d="M24 30 C16 28, 16 14, 27 14 C30 5, 42 3, 46 8 C50 3, 62 5, 65 14 C76 14, 76 28, 68 30 Z"
            fill="#FFFFFF"
            stroke="#E7E5E4"
            strokeWidth="2"
          />
          <rect x="26" y="28" width="40" height="9" rx="3" fill="#F5F5F4" stroke="#E7E5E4" strokeWidth="1.5" />
          {/* Chef Head */}
          <circle cx="46" cy="52" r="20" fill="#FDE6C4" stroke="#F5CBA7" strokeWidth="1.8" />
          {/* Rosy Cheeks */}
          <ellipse cx="34" cy="56" rx="4" ry="2.4" fill="#FDA4AF" fillOpacity="0.7" />
          <ellipse cx="58" cy="56" rx="4" ry="2.4" fill="#FDA4AF" fillOpacity="0.7" />
          {/* Happy Eyes */}
          <circle cx="39" cy="50" r="2.5" fill="#292524" />
          <circle cx="38.2" cy="49.2" r="0.8" fill="#FFFFFF" />
          <circle cx="53" cy="50" r="2.5" fill="#292524" />
          <circle cx="52.2" cy="49.2" r="0.8" fill="#FFFFFF" />
          {/* Cute Smile */}
          <path d="M41 56 Q46 61 51 56" stroke="#292524" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Little Chef Coat & Scarf */}
          <path d="M24 76 C24 68, 68 68, 68 76 L72 94 L20 94 Z" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.8" />
          <path d="M39 70 L46 77 L53 70" fill="#F97316" />
        </svg>
      </motion.div>

      {/* Stirring Wooden Spoon */}
      <motion.div
        className="absolute bottom-14 left-1/2 -translate-x-1/2 origin-bottom pointer-events-none z-20"
        animate={{ rotate: [-18, 18, -18], x: [-9, 9, -9] }}
        transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="24" height="52" viewBox="0 0 20 44" fill="none" className="drop-shadow-md">
          <rect x="8.5" y="10" width="3" height="32" rx="1.5" fill="#B45309" />
          <ellipse cx="10" cy="9" rx="6" ry="7" fill="#D97706" stroke="#92400E" strokeWidth="1" />
          <ellipse cx="10" cy="9" rx="3.8" ry="4.5" fill="#F59E0B" fillOpacity="0.8" />
        </svg>
      </motion.div>

      {/* Main Smiling Copper-Rimmed Pot */}
      <motion.div
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-20 mb-3 flex items-center justify-center"
      >
        {/* Left Handle */}
        <div className="w-4 h-5 rounded-l-full bg-stone-600 dark:bg-stone-700 -mr-0.5 border border-stone-500 dark:border-stone-600 shadow-sm" />

        {/* Pot Vessel */}
        <div className="relative w-36 h-18 sm:w-40 sm:h-20 rounded-b-3xl rounded-t-sm bg-gradient-to-b from-stone-700 via-stone-800 to-stone-900 dark:from-stone-800 dark:via-stone-900 dark:to-black border-2 border-stone-600/80 dark:border-stone-700/90 shadow-xl dark:shadow-2xl overflow-hidden">
          {/* Copper Rim */}
          <div className="h-2.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 dark:from-amber-600 dark:via-orange-500 dark:to-amber-600 border-b border-amber-300/40" />

          {/* Cute Face on the Pot */}
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-1 -mt-1">
              <div className="flex items-center gap-5">
                <span className="w-2 h-2 rounded-full bg-amber-200/90" />
                <span className="w-2 h-2 rounded-full bg-amber-200/90" />
              </div>
              <div className="w-4 h-2 border-b-2 border-amber-200/90 rounded-b-full" />
            </div>

            {/* Simmering Bubbles */}
            <motion.div
              animate={{ y: [4, -5, 4], opacity: [0.4, 0.95, 0.4], scale: [0.7, 1.2, 0.7] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-3 left-5 w-2.5 h-2.5 rounded-full bg-amber-200/80"
            />
            <motion.div
              animate={{ y: [3, -6, 3], opacity: [0.3, 0.9, 0.3], scale: [0.75, 1.25, 0.75] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute top-4 right-5 w-2 h-2 rounded-full bg-orange-100/85"
            />
          </div>
        </div>

        {/* Right Handle */}
        <div className="w-4 h-5 rounded-r-full bg-stone-600 dark:bg-stone-700 -ml-0.5 border border-stone-500 dark:border-stone-600 shadow-sm" />
      </motion.div>
    </div>
  );
}

function SkeletonCard({ delayMs }: { delayMs: number }) {
  return (
    <div className="relative flex flex-col justify-between rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm p-5 sm:p-6 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-300/70 via-amber-400/70 to-emerald-300/70 dark:from-orange-700/50 dark:via-amber-600/50 dark:to-emerald-700/50" />
      <div
        className="pointer-events-none absolute inset-0 shimmer-slide bg-gradient-to-r from-transparent via-orange-100/40 dark:via-white/5 to-transparent"
        style={{ animationDelay: `${delayMs}ms` }}
      />

      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-16 rounded-full bg-stone-200/80 dark:bg-stone-800 animate-pulse" />
            <div className="h-6 w-20 rounded-full bg-stone-100 dark:bg-stone-800/70 animate-pulse" />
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
          <div className="h-3.5 w-2/3 rounded-md bg-stone-100 dark:bg-stone-800/60 animate-pulse" />
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((col) => (
            <div key={col} className="space-y-1.5">
              <div className="h-2.5 w-10 rounded bg-stone-100 dark:bg-stone-800/60 animate-pulse" />
              <div className="h-4 w-14 rounded bg-stone-200/80 dark:bg-stone-800 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="h-10 w-full rounded-2xl bg-orange-100/70 dark:bg-orange-950/40 animate-pulse" />
      </div>
    </div>
  );
}

export function LoadingChef() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [progressPct, setProgressPct] = useState(8);

  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % FUN_MESSAGES.length);
    }, 2600);

    const stepTimer1 = setTimeout(() => setActiveStep(1), 2200);
    const stepTimer2 = setTimeout(() => setActiveStep(2), 5500);

    const progressInterval = setInterval(() => {
      setProgressPct((prev) => {
        if (prev >= 88) return prev;
        const increment = prev < 40 ? 4 : prev < 70 ? 2.5 : 1;
        return Math.min(88, prev + increment);
      });
    }, 400);

    return () => {
      clearInterval(msgInterval);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-8 sm:space-y-10 select-none">
      {/* Theme-Aware Pot Hero Card */}
      <div className="max-w-2xl mx-auto rounded-3xl bg-gradient-to-br from-amber-50/95 via-white to-orange-50/90 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900 border border-orange-200/80 dark:border-stone-800 shadow-xl shadow-orange-950/8 dark:shadow-2xl dark:shadow-orange-950/25 px-5 py-7 sm:p-9 text-center relative overflow-hidden">
        {/* Ambient kitchen glows */}
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-orange-300/25 dark:bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-amber-300/20 dark:bg-amber-500/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-40 bg-orange-400/10 dark:bg-orange-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <CuteChefScene />

          {/* Prominent Rotating Cooking Message */}
          <div className="min-h-11 mt-3 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={messageIndex}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-orange-100 dark:bg-orange-500/15 text-orange-950 dark:text-orange-200 text-sm sm:text-base font-extrabold border border-orange-200 dark:border-orange-500/30 shadow-xs"
              >
                <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400 animate-pulse shrink-0" />
                <span>{FUN_MESSAGES[messageIndex]}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <h3 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white tracking-tight mt-3 flex items-center justify-center gap-2">
            <span>Crafting 3 Custom Meals</span>
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 dark:text-amber-400 animate-pulse" />
          </h3>

          {/* 3-Step Progress Indicator */}
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-2.5 text-xs font-semibold w-full">
            {PROGRESS_STEPS.map((label, idx) => {
              const isDone = idx < activeStep;
              const isCurrent = idx === activeStep;
              return (
                <React.Fragment key={label}>
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                      isCurrent
                        ? "bg-orange-50 dark:bg-orange-500/20 border-orange-300 dark:border-orange-400/50 text-orange-900 dark:text-orange-200"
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
                          isCurrent ? "bg-orange-500 dark:bg-orange-400 animate-pulse" : "bg-stone-300 dark:bg-stone-600"
                        }`}
                      />
                    )}
                    <span>{label}</span>
                  </div>
                  {idx < PROGRESS_STEPS.length - 1 && (
                    <span className="hidden sm:inline text-stone-300 dark:text-stone-600">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Smooth Progress Bar + Percentage */}
          <div className="w-60 sm:w-72 h-2.5 bg-stone-200/80 dark:bg-stone-800 rounded-full overflow-hidden mt-5 border border-stone-300/60 dark:border-stone-700/70">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-500 dark:to-emerald-400 rounded-full relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-slide bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </motion.div>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5 font-medium tabular-nums">
            {Math.round(progressPct)}% — hang tight, almost ready to serve...
          </p>
        </div>
      </div>

      {/* 3 Skeleton Recipe Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SkeletonCard delayMs={0} />
        <SkeletonCard delayMs={250} />
        <SkeletonCard delayMs={500} />
      </div>
    </div>
  );
}
