"use client";

import React, { useEffect } from "react";
import {
  X,
  UtensilsCrossed,
  Flame,
  Globe2,
  GlassWater,
  Heart,
  HelpCircle,
  Calendar,
} from "lucide-react";

interface HowToUseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GUIDE_ITEMS = [
  {
    icon: UtensilsCrossed,
    color: "bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 border-orange-200/80 dark:border-orange-800/60",
    title: "Add ingredients → Generate meals",
    text: "Type whatever is in your fridge or tap a Quick Combo, pick dietary or time filters, and generate 3 custom recipes.",
  },
  {
    icon: Flame,
    color: "bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/60",
    title: "Suggestions & Trending dishes",
    text: "Check “Suggestions for you” for ideas matched to your ingredients & diet, or click any Fresh & Trending dish to cook right away.",
  },
  {
    icon: Globe2,
    color: "bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border-sky-200/80 dark:border-sky-800/60",
    title: "Spin the Globe for world cuisines",
    text: "Spin globally or inside a specific country, or search for any region (like Kerala, Sicily, or Canton) to cook authentic regional dishes.",
  },
  {
    icon: Calendar,
    color: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60",
    title: "Generate a Weekly Meal Plan",
    text: "Generate a full week of meals directly from your ingredients and preferences — no need to create recipes first.",
  },
  {
    icon: GlassWater,
    color: "bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border-teal-200/80 dark:border-teal-800/60",
    title: "Drinks section",
    text: "Open Drinks in the top bar to craft mocktails, cocktails, smoothies, or pair a drink with any meal.",
  },
  {
    icon: Heart,
    color: "bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/60",
    title: "Favorites & Shopping List",
    text: "Heart recipes you love to save them for later, and add missing ingredients straight to your Shopping List.",
  },
];

export function HowToUseModal({ isOpen, onClose }: HowToUseModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-use-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/60 text-orange-600 dark:text-orange-400">
              <HelpCircle className="w-4 h-4" />
            </span>
            <div>
              <h3
                id="how-to-use-title"
                className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100"
              >
                How to use Make It Work
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Quick guide to getting great meals in seconds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          {GUIDE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50/80 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800"
              >
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border shrink-0 mt-0.5 ${item.color}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {item.title}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t border-stone-200/80 dark:border-stone-800 flex justify-end bg-stone-50/50 dark:bg-stone-950/30">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
