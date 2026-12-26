"use client";

import React, { useState, useEffect, useCallback } from "react";
import { DietaryPreference } from "@/types/recipe";
import {
  PopularDish,
  FALLBACK_POPULAR_DISHES,
  getShuffledFallbackDishes,
} from "@/lib/geminiPopularDishes";
import { Sparkles, ArrowRight, Flame, RefreshCw } from "lucide-react";

interface PopularDishesProps {
  dietary: DietaryPreference[];
  isGenerating?: boolean;
  onSelectDish: (dish: PopularDish) => void;
}

export function PopularDishes({
  dietary,
  isGenerating = false,
  onSelectDish,
}: PopularDishesProps) {
  // Use a deterministic initial slice for SSR + hydration, then randomize/fetch on mount.
  const [dishes, setDishes] = useState<PopularDish[]>(() =>
    FALLBACK_POPULAR_DISHES.slice(0, 6)
  );
  const [isLoading, setIsLoading] = useState(false);

  const dietaryKey = dietary.filter((d) => d !== "None").sort().join(",");

  const fetchFreshDishes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/popular-dishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dietary }),
      });
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data?.dishes) && data.dishes.length > 0) {
        setDishes(data.dishes);
      } else {
        setDishes(getShuffledFallbackDishes(6));
      }
    } catch {
      setDishes(getShuffledFallbackDishes(6));
    } finally {
      setIsLoading(false);
    }
  }, [dietaryKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchFreshDishes();
  }, [fetchFreshDishes]);

  const getBadgeStyle = (badge: PopularDish["badge"]) => {
    switch (badge) {
      case "Trending":
        return "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/60";
      case "Popular this week":
        return "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60";
      case "Regional Gem":
        return "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60";
      default:
        return "";
    }
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-[52rem] mx-auto px-4 pb-6 print-hide">
      <div className="p-5 sm:p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md shadow-orange-950/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-orange-100 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/60 text-orange-600 dark:text-orange-400">
                <Flame className="w-4 h-4" />
              </span>
              <span>Fresh Ideas &amp; Trending Dishes</span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 pl-9">
              A rotating mix of crowd favorites and regional gems — click any dish to cook.
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading || isGenerating}
            onClick={fetchFreshDishes}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-orange-50 dark:hover:bg-orange-950/40 border border-stone-200 dark:border-stone-700 hover:border-orange-300 text-stone-700 dark:text-stone-300 hover:text-orange-700 dark:hover:text-orange-300 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 self-start sm:self-auto shrink-0"
            title="Load a new set of dish ideas"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-orange-600" : ""}`} />
            <span>{isLoading ? "Refreshing..." : "Refresh Ideas"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {dishes.slice(0, 6).map((dish) => (
            <button
              key={dish.name}
              type="button"
              disabled={isGenerating}
              onClick={() => onSelectDish(dish)}
              className="group text-left p-3.5 rounded-2xl bg-stone-50/80 dark:bg-stone-800/40 hover:bg-orange-50/80 dark:hover:bg-orange-950/30 border border-stone-200/80 dark:border-stone-700/70 hover:border-orange-300 dark:hover:border-orange-700/70 transition-all cursor-pointer disabled:opacity-50 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-orange-700 dark:group-hover:text-orange-300 transition-colors line-clamp-1">
                    {dish.name}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 shrink-0">
                    {dish.cuisine}
                  </span>
                </div>
                {dish.badge && (
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${getBadgeStyle(
                      dish.badge
                    )}`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{dish.badge}</span>
                  </span>
                )}
                <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                  {dish.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 dark:text-orange-400 opacity-80 group-hover:opacity-100">
                <span>Cook this dish</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
