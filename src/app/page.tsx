"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { IntroLanding } from "@/components/intro/IntroLanding";
import { Navbar } from "@/components/ui/Navbar";
import { RecipeForm } from "@/components/form/RecipeForm";
import { RecipeList } from "@/components/recipe/RecipeList";
import { FavoritesView } from "@/components/favorites/FavoritesView";
import { LoadingChef } from "@/components/ui/LoadingChef";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { MealPlanModal } from "@/components/mealplan/MealPlanModal";
import { CookingBar } from "@/components/ui/CookingBar";
import { useFavorites } from "@/hooks/useFavorites";
import { useRecentGenerations, RecentGeneration } from "@/hooks/useRecentGenerations";
import { Recipe, GenerationFilters } from "@/types/recipe";
import { generateMockRecipes } from "@/lib/mockRecipes";
import { Calendar } from "lucide-react";

type ViewMode = "intro" | "form" | "recipes" | "favorites";

function MainContent() {
  const searchParams = useSearchParams();
  const initialView = (searchParams.get("view") as ViewMode) || "intro";

  const [currentView, setCurrentView] = useState<ViewMode>(initialView);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [lastFilters, setLastFilters] = useState<GenerationFilters | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showMealPlan, setShowMealPlan] = useState(false);

  const {
    favorites,
    isFavorite,
    toggleFavorite,
    removeFavorite,
    clearAllFavorites,
  } = useFavorites();

  const { recentGenerations, addGeneration } = useRecentGenerations();

  const handleSelectRecent = (entry: RecentGeneration) => {
    setLastFilters(entry.filters);
    setRecipes(entry.recipes);
    setErrorMessage(null);
    setCurrentView("recipes");
  };

  const handleGenerate = async (filters: GenerationFilters) => {
    setLastFilters(filters);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || `Server responded with status ${response.status}.`);
      }

      if (data.recipes && Array.isArray(data.recipes) && data.recipes.length > 0) {
        setRecipes(data.recipes);
        addGeneration(filters, data.recipes);
        setCurrentView("recipes");
      } else {
        throw new Error("No recipes were returned from the server. Please try again.");
      }
    } catch (err: any) {
      console.warn("Recipe generation failed:", err);
      setErrorMessage(
        err?.message ||
          "Failed to connect to the recipe server. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseMockRecipes = () => {
    const fallbackFilters: GenerationFilters = lastFilters || {
      ingredients: ["Tomatoes", "Garlic", "Pasta", "Olive Oil"],
      dietary: [],
      cuisine: "",
      maxCookingTime: 30,
      servings: 2,
      strictMode: false,
    };
    setLastFilters(fallbackFilters);
    const mocks = generateMockRecipes(fallbackFilters);
    setRecipes(mocks);
    addGeneration(fallbackFilters, mocks);
    setErrorMessage(null);
    setCurrentView("recipes");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      {currentView === "intro" ? (
        <IntroLanding
          onGetStarted={() => setCurrentView("form")}
          savedFavoritesCount={favorites.length}
          onOpenFavorites={() => setCurrentView("favorites")}
        />
      ) : (
        <>
          <Navbar
            currentView={currentView}
            onNavigate={(view) => {
              setErrorMessage(null);
              if (view === "recipes" && recipes.length === 0 && recentGenerations.length > 0) {
                handleSelectRecent(recentGenerations[0]);
                return;
              }
              setCurrentView(view);
            }}
            favoritesCount={favorites.length}
            recentGenerations={recentGenerations}
            onSelectRecent={handleSelectRecent}
            hasActiveRecipes={recipes.length > 0}
          />

          {/* Extra bottom padding so CookingBar never covers content */}
          <main className="flex-1 pb-20">
            {isLoading && <LoadingChef />}

            {!isLoading && errorMessage && (
              <ErrorCard
                message={errorMessage}
                onRetry={() => lastFilters && handleGenerate(lastFilters)}
                onUseFallback={handleUseMockRecipes}
              />
            )}

            {!isLoading && !errorMessage && currentView === "form" && (
              <div className="relative">
                <RecipeForm
                  onGenerate={handleGenerate}
                  isGenerating={isLoading}
                  restoredFilters={lastFilters}
                />
                {(() => {
                  const canGenerateMealPlan =
                    recipes.length > 0 &&
                    Boolean(lastFilters && lastFilters.ingredients.length > 0);
                  return (
                    <div className="max-w-3xl mx-auto px-4 pb-6 -mt-2 print-hide">
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canGenerateMealPlan}
                          onClick={() => canGenerateMealPlan && setShowMealPlan(true)}
                          title={
                            canGenerateMealPlan
                              ? "Create a weekly meal plan from your recipes"
                              : "Generate some recipes first"
                          }
                          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${
                            canGenerateMealPlan
                              ? "bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:border dark:border-stone-700 text-white active:scale-95 shadow-lg shadow-stone-900/20 cursor-pointer"
                              : "bg-stone-200/90 dark:bg-stone-800/70 text-stone-500 dark:text-stone-400 border border-stone-300/70 dark:border-stone-700/60 cursor-not-allowed"
                          }`}
                        >
                          <Calendar
                            className={`w-4 h-4 ${
                              canGenerateMealPlan ? "text-orange-400" : "text-stone-400 dark:text-stone-500"
                            }`}
                          />
                          <span>📅 Generate Weekly Meal Plan</span>
                        </button>
                        {!canGenerateMealPlan && (
                          <p className="text-xs text-stone-500 dark:text-stone-400">
                            Generate some recipes first to unlock your weekly meal plan.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {!isLoading && !errorMessage && currentView === "recipes" && (
              <div className="relative">
                <RecipeList
                  recipes={recipes}
                  onBackToForm={() => setCurrentView("form")}
                  onRegenerate={() => lastFilters && handleGenerate(lastFilters)}
                  isFavorite={isFavorite}
                  onToggleFavorite={toggleFavorite}
                  isGenerating={isLoading}
                />
                <div className="max-w-6xl mx-auto px-4 pb-6 -mt-2 print-hide">
                  <div className="flex items-center justify-center">
                    <button
                      onClick={() => setShowMealPlan(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:border dark:border-stone-700 text-white font-bold text-sm transition-all active:scale-95 shadow-lg shadow-stone-900/20 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-orange-400" />
                      <span>📅 Generate Weekly Meal Plan</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!isLoading && currentView === "favorites" && (
              <FavoritesView
                favorites={favorites}
                onRemoveFavorite={removeFavorite}
                onToggleFavorite={toggleFavorite}
                onBackToApp={() => {
                  if (recipes.length > 0) {
                    setCurrentView("recipes");
                  } else if (recentGenerations.length > 0) {
                    handleSelectRecent(recentGenerations[0]);
                  } else {
                    setCurrentView("form");
                  }
                }}
                onClearAll={clearAllFavorites}
              />
            )}
          </main>

          <MealPlanModal
            isOpen={showMealPlan}
            onClose={() => setShowMealPlan(false)}
            lastFormFilters={lastFilters}
          />

          {/* Persistent cooking bar — lives outside <main> so it survives all view changes */}
          <CookingBar />
        </>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-stone-500 font-semibold text-sm">
          Loading Make It Work - Meals...
        </div>
      }
    >
      <MainContent />
    </Suspense>
  );
}
