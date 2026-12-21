"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { CookingBar } from "@/components/ui/CookingBar";
import { LoadingDrinks } from "@/components/drinks/LoadingDrinks";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { DrinkForm } from "@/components/drinks/DrinkForm";
import { DrinkCard } from "@/components/drinks/DrinkCard";
import { DrinkDetailModal } from "@/components/drinks/DrinkDetailModal";
import { DrinkGenerationFilters, DrinkRecipe } from "@/types/drink";
import { useFavorites } from "@/hooks/useFavorites";
import { useDrinkFavorites } from "@/hooks/useDrinkFavorites";
import { ArrowLeft, RefreshCw, Sparkles, GlassWater } from "lucide-react";

export default function DrinksPage() {
  const { favorites } = useFavorites();
  const { isDrinkFavorite, toggleDrinkFavorite } = useDrinkFavorites();

  const [drinks, setDrinks] = useState<DrinkRecipe[]>([]);
  const [lastFilters, setLastFilters] = useState<DrinkGenerationFilters | null>(null);
  const [selectedDrink, setSelectedDrink] = useState<DrinkRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [view, setView] = useState<"form" | "results">("form");

  const handleGenerate = async (filters: DrinkGenerationFilters) => {
    setLastFilters(filters);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/generate-drinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Server responded with status ${res.status}.`);
      }
      if (Array.isArray(data?.drinks) && data.drinks.length > 0) {
        setDrinks(data.drinks);
        setView("results");
      } else {
        throw new Error("No drink recipes were returned. Please try again.");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to generate drink recipes. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar favoritesCount={favorites.length} />

      <main className="flex-1 pb-20">
        {isLoading && <LoadingDrinks />}

        {!isLoading && errorMessage && (
          <ErrorCard
            message={errorMessage}
            onRetry={() => lastFilters && handleGenerate(lastFilters)}
          />
        )}

        {!isLoading && !errorMessage && view === "form" && (
          <DrinkForm onGenerate={handleGenerate} isGenerating={isLoading} />
        )}

        {!isLoading && !errorMessage && view === "results" && (
          <div className="w-full max-w-6xl mx-auto px-4 py-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
              <div>
                <button
                  type="button"
                  onClick={() => setView("form")}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 mb-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Edit Drink Ingredients &amp; Preferences</span>
                </button>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
                    <GlassWater className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    <span>3 Handcrafted Drinks</span>
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-200 dark:border-teal-800/60">
                    <Sparkles className="w-3 h-3" />
                    <span>Freshly mixed</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => lastFilters && handleGenerate(lastFilters)}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-teal-400 text-stone-700 dark:text-stone-200 hover:text-teal-700 dark:hover:text-teal-300 font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Mix 3 New Drinks</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {drinks.map((drink) => (
                <DrinkCard
                  key={drink.id}
                  drink={drink}
                  isFavorite={isDrinkFavorite(drink)}
                  onToggleFavorite={toggleDrinkFavorite}
                  onSelect={setSelectedDrink}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <DrinkDetailModal
        drink={selectedDrink}
        isOpen={!!selectedDrink}
        onClose={() => setSelectedDrink(null)}
        isFavorite={selectedDrink ? isDrinkFavorite(selectedDrink) : false}
        onToggleFavorite={toggleDrinkFavorite}
      />

      <CookingBar />
    </div>
  );
}
