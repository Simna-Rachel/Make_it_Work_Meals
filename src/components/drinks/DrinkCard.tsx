"use client";

import React from "react";
import { DrinkRecipe } from "@/types/drink";
import { Clock, Flame, Heart, ArrowUpRight, AlertTriangle, GlassWater } from "lucide-react";
import confetti from "canvas-confetti";

interface DrinkCardProps {
  drink: DrinkRecipe;
  isFavorite: boolean;
  onToggleFavorite: (drink: DrinkRecipe) => void;
  onSelect: (drink: DrinkRecipe) => void;
}

export function DrinkCard({
  drink,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: DrinkCardProps) {
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isFavorite) {
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#14B8A6", "#F59E0B", "#EA580C"],
      });
    }
    onToggleFavorite(drink);
  };

  return (
    <div
      onClick={() => onSelect(drink)}
      className="group relative flex flex-col justify-between rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-teal-300 dark:hover:border-teal-700/60 shadow-sm hover:shadow-xl hover:shadow-teal-500/10 dark:hover:shadow-teal-500/5 transition-all duration-300 p-5 sm:p-6 cursor-pointer overflow-hidden transform hover:-translate-y-1"
    >
      {/* Fresh beverage top accent gradient */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-emerald-400 to-amber-400" />

      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 inline-flex items-center gap-1">
              <GlassWater className="w-3 h-3" />
              <span>{drink.drinkType}</span>
            </span>
            {drink.flavorTags?.slice(0, 1).map((tag) => (
              <span
                key={tag}
                className="text-xs font-semibold px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700"
              >
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={isFavorite ? "Remove from favorites" : "Save drink to favorites"}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0 ${
              isFavorite
                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 shadow-xs border border-rose-200 dark:border-rose-800/60"
                : "bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
            }`}
            title={isFavorite ? "Remove from favorites" : "Save to favorites"}
          >
            <Heart
              className={`w-4 h-4 transition-transform duration-200 ${
                isFavorite ? "fill-rose-500 text-rose-500 scale-110" : ""
              }`}
            />
          </button>
        </div>

        <h3 className="text-lg sm:text-xl font-black text-stone-900 dark:text-stone-100 tracking-tight group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-2 leading-snug">
          {drink.title}
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 line-clamp-3 leading-relaxed">
          {drink.description}
        </p>

        {drink.originNote && (
          <p className="mt-2 text-[11px] sm:text-xs italic text-stone-500 dark:text-stone-400 line-clamp-2 leading-snug">
            {drink.originNote}
          </p>
        )}

        {drink.missingIngredients && drink.missingIngredients.length > 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-300 text-xs font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">
              Needs: {drink.missingIngredients.slice(0, 2).join(", ")}
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
        <div className="grid grid-cols-2 gap-2 text-stone-600 dark:text-stone-400 text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold">Prep Time</span>
            <span className="font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1 mt-0.5">
              <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {drink.prepTime}m
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold">Calories</span>
            <span className="font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1 mt-0.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              ~{drink.approximateCalories} kcal
            </span>
          </div>
        </div>

        <div className="w-full py-2.5 px-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 group-hover:bg-teal-600 text-teal-800 dark:text-teal-300 group-hover:text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all">
          <span>View Drink Recipe</span>
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </div>
  );
}
