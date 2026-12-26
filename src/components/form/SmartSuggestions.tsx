"use client";

import React, { useMemo } from "react";
import { DietaryPreference } from "@/types/recipe";
import { WorldRegion } from "@/lib/worldCuisines";
import { getSmartSuggestions, SmartSuggestion } from "@/lib/smartSuggestions";
import { Lightbulb, ArrowRight, Sparkles } from "lucide-react";

interface SmartSuggestionsProps {
  ingredients: string[];
  dietary: DietaryPreference[];
  lastSpunRegion: WorldRegion | null;
  isGenerating?: boolean;
  onSelectSuggestion: (suggestion: SmartSuggestion) => void;
}

export function SmartSuggestions({
  ingredients,
  dietary,
  lastSpunRegion,
  isGenerating = false,
  onSelectSuggestion,
}: SmartSuggestionsProps) {
  const suggestions = useMemo(
    () =>
      getSmartSuggestions({
        ingredients,
        dietary,
        lastSpunRegion,
        limit: 3,
      }),
    [ingredients, dietary, lastSpunRegion]
  );

  const activeDietary = dietary.filter((d) => d !== "None");
  const hasIngredients = ingredients.length > 0;

  const subtitle = useMemo(() => {
    const parts: string[] = [];
    if (hasIngredients) {
      parts.push(
        `${ingredients.length} ${ingredients.length === 1 ? "ingredient" : "ingredients"}`
      );
    }
    if (activeDietary.length > 0) {
      parts.push(activeDietary.join(", "));
    }
    if (lastSpunRegion) {
      parts.push(`${lastSpunRegion.flag} ${lastSpunRegion.name}`);
    }

    if (parts.length === 0) {
      return "Add ingredients above or spin the globe to tailor these 3 quick ideas.";
    }
    return `Tailored to ${parts.join(" · ")}`;
  }, [hasIngredients, ingredients.length, activeDietary, lastSpunRegion]);

  return (
    <div className="w-full max-w-3xl lg:max-w-[52rem] mx-auto px-4 pb-6 print-hide">
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[var(--card-bg)] via-[var(--card-bg)] to-orange-50/40 dark:to-orange-950/15 border border-[var(--card-border)] shadow-md shadow-orange-950/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-600 dark:text-amber-400">
                <Lightbulb className="w-4 h-4" />
              </span>
              <span>Suggestions for you</span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 pl-9">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {suggestions.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={isGenerating}
              onClick={() => onSelectSuggestion(item)}
              className="group text-left p-4 rounded-2xl bg-stone-50/90 dark:bg-stone-900/70 hover:bg-orange-50/80 dark:hover:bg-orange-950/30 border border-stone-200/90 dark:border-stone-800 hover:border-orange-300 dark:hover:border-orange-700/70 shadow-2xs hover:shadow-md hover:shadow-orange-950/5 transition-all cursor-pointer disabled:opacity-50 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100/90 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-200/70 dark:border-orange-800/60 line-clamp-1">
                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{item.reason}</span>
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 group-hover:text-orange-700 dark:group-hover:text-orange-300 transition-colors leading-snug">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-stone-200/60 dark:border-stone-800/80">
                <span className="text-[10px] font-semibold text-stone-500 dark:text-stone-400">
                  {item.cuisine}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 dark:text-orange-400">
                  <span>Make this</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
