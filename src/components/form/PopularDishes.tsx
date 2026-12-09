"use client";

import React, { useState, useEffect } from "react";
import { DietaryPreference } from "@/types/recipe";
import { PopularDish, FALLBACK_POPULAR_DISHES } from "@/lib/geminiPopularDishes";
import { Sparkles, ArrowRight, Utensils } from "lucide-react";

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
  const [dishes, setDishes] = useState<PopularDish[]>(FALLBACK_POPULAR_DISHES);
  const [isLoading, setIsLoading] = useState(false);

  const dietaryKey = dietary.filter((d) => d !== "None").sort().join(",");

  useEffect(() => {
    let cancelled = false;
    const cacheKey = `miw-popular-dishes:${dietaryKey || "all"}`;

    try {
      const cached = window.sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDishes(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    const loadDishes = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/popular-dishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dietary }),
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && Array.isArray(data?.dishes) && data.dishes.length > 0) {
          setDishes(data.dishes);
          try {
            window.sessionStorage.setItem(cacheKey, JSON.stringify(data.dishes));
          } catch {
            // Ignore storage errors
          }
        }
      } catch {
        // Keep fallback dishes silently
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadDishes();
    return () => {
      cancelled = true;
    };
  }, [dietaryKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-6 print-hide">
      <div className="p-5 sm:p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md shadow-orange-950/5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span>Need Inspiration? Try Popular Dishes</span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Click any dish to generate a full recipe tailored to your preferences.
            </p>
          </div>
          {isLoading && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>Updating...</span>
            </span>
          )}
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
                <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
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
