"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { FavoritesView } from "@/components/favorites/FavoritesView";
import { CookingBar } from "@/components/ui/CookingBar";
import { DrinkCard } from "@/components/drinks/DrinkCard";
import { DrinkDetailModal } from "@/components/drinks/DrinkDetailModal";
import { useFavorites } from "@/hooks/useFavorites";
import { useDrinkFavorites } from "@/hooks/useDrinkFavorites";
import { DrinkRecipe } from "@/types/drink";
import { Utensils, GlassWater } from "lucide-react";

export default function FavoritesPage() {
  const router = useRouter();
  const { favorites, toggleFavorite, removeFavorite, clearAllFavorites } = useFavorites();
  const {
    drinkFavorites,
    isDrinkFavorite,
    toggleDrinkFavorite,
    clearAllDrinkFavorites,
  } = useDrinkFavorites();

  const [activeTab, setActiveTab] = useState<"meals" | "drinks">("meals");
  const [selectedDrink, setSelectedDrink] = useState<DrinkRecipe | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar currentView="favorites" favoritesCount={favorites.length} />

      <main className="flex-1 pb-20">
        {/* Meals vs Drinks Favorites Switcher */}
        <div className="max-w-6xl mx-auto px-4 pt-6 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("meals")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "meals"
                ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200"
                : "bg-[var(--card-bg)] border-[var(--card-border)] text-stone-600 dark:text-stone-400"
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Saved Meals ({favorites.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("drinks")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "drinks"
                ? "bg-teal-100 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-200"
                : "bg-[var(--card-bg)] border-[var(--card-border)] text-stone-600 dark:text-stone-400"
            }`}
          >
            <GlassWater className="w-4 h-4" />
            <span>Saved Drinks ({drinkFavorites.length})</span>
          </button>
        </div>

        {activeTab === "meals" ? (
          <FavoritesView
            favorites={favorites}
            onRemoveFavorite={removeFavorite}
            onToggleFavorite={toggleFavorite}
            onBackToApp={() => router.push("/?view=form")}
            onClearAll={clearAllFavorites}
          />
        ) : (
          <div className="w-full max-w-6xl mx-auto px-4 py-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
                  Your Favorite Drinks
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
                  {drinkFavorites.length} saved {drinkFavorites.length === 1 ? "drink" : "drinks"} stored locally on your device.
                </p>
              </div>

              {drinkFavorites.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Clear all saved favorite drinks?")) {
                      clearAllDrinkFavorites();
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {drinkFavorites.length === 0 ? (
              <div className="max-w-md mx-auto my-12 text-center space-y-4 p-8 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)]">
                <GlassWater className="w-10 h-10 text-teal-500 mx-auto" />
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  No Saved Drinks Yet
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  Explore the Drinks section or pair a drink with a meal and tap the heart icon to save it here.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/drinks")}
                  className="px-6 py-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
                >
                  Explore Drinks
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {drinkFavorites.map((drink) => (
                  <DrinkCard
                    key={drink.id}
                    drink={drink}
                    isFavorite={isDrinkFavorite(drink)}
                    onToggleFavorite={toggleDrinkFavorite}
                    onSelect={setSelectedDrink}
                  />
                ))}
              </div>
            )}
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
