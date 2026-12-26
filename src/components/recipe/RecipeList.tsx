"use client";

import React, { useState, useRef, useEffect } from "react";
import { Recipe } from "@/types/recipe";
import { RecipeCard } from "./RecipeCard";
import { RecipeDetailModal } from "./RecipeDetailModal";
import { ShoppingListModal } from "./ShoppingListModal";
import { RecipeAssistant } from "./RecipeAssistant";
import {
  downloadSingleRecipe,
  downloadAllRecipesTogether,
  downloadAllRecipesSeparately,
} from "@/lib/downloadRecipe";
import {
  ArrowLeft,
  Sparkles,
  RefreshCw,
  ShoppingCart,
  AlertCircle,
  Download,
  ChevronDown,
  FileText,
  Files,
  Bot,
} from "lucide-react";

interface RecipeListProps {
  recipes: Recipe[];
  onBackToForm: () => void;
  onRegenerate: () => void;
  isFavorite: (target: string | Recipe) => boolean;
  onToggleFavorite: (recipe: Recipe) => void;
  isGenerating?: boolean;
}

export function RecipeList({
  recipes,
  onBackToForm,
  onRegenerate,
  isFavorite,
  onToggleFavorite,
  isGenerating = false,
}: RecipeListProps) {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [assistantRecipeIndex, setAssistantRecipeIndex] = useState(0);
  const downloadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (downloadRef.current && !downloadRef.current.contains(e.target as Node)) {
        setDownloadOpen(false);
      }
    };
    if (downloadOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [downloadOpen]);

  // Total missing ingredients count (deduplicated)
  const allMissingSet = new Set<string>();
  for (const recipe of recipes) {
    for (const ing of recipe.missingIngredients || []) {
      if (ing.trim()) allMissingSet.add(ing.trim().toLowerCase());
    }
  }
  const missingCount = allMissingSet.size;
  const activeAssistantRecipe = recipes[assistantRecipeIndex] || recipes[0] || null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
      <div className="print-hide space-y-4">
        {/* Top action header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
          <div>
            <button
              onClick={onBackToForm}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 mb-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Edit Ingredients &amp; Preferences</span>
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
                3 Chef-Created Meals
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 text-xs font-bold border border-orange-200 dark:border-orange-800/60">
                <Sparkles className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                <span>Tailored for you</span>
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              Pick a dish for step-by-step instructions, ask the AI Chef, or download your recipes.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Ask AI Chef Toggle */}
            <button
              type="button"
              onClick={() => setShowAssistant((prev) => !prev)}
              className={`px-3.5 py-2 rounded-2xl border font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer ${
                showAssistant
                  ? "bg-orange-600 border-orange-600 text-white"
                  : "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 hover:border-orange-400 text-orange-800 dark:text-orange-300"
              }`}
              title="Ask AI questions about your generated recipes"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI Chef</span>
            </button>

            {/* Download Dropdown (Together or Separately) */}
            <div ref={downloadRef} className="relative">
              <button
                type="button"
                onClick={() => setDownloadOpen((prev) => !prev)}
                className="px-3.5 py-2 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-orange-300 dark:hover:border-orange-600 text-stone-700 dark:text-stone-200 font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Download all recipes"
              >
                <Download className="w-4 h-4 text-orange-500" />
                <span>Download</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {downloadOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl z-30 py-1.5 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      downloadAllRecipesTogether(recipes);
                      setDownloadOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-stone-700 dark:text-stone-200 hover:bg-orange-50 dark:hover:bg-orange-950/40 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-orange-500 shrink-0" />
                    <div>
                      <div>Download Together</div>
                      <div className="text-[10px] font-normal text-stone-500 dark:text-stone-400">
                        All {recipes.length} recipes in 1 file
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadAllRecipesSeparately(recipes);
                      setDownloadOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-stone-700 dark:text-stone-200 hover:bg-orange-50 dark:hover:bg-orange-950/40 flex items-center gap-2.5 cursor-pointer border-t border-stone-100 dark:border-stone-800"
                  >
                    <Files className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div>Download Separately</div>
                      <div className="text-[10px] font-normal text-stone-500 dark:text-stone-400">
                        {recipes.length} individual recipe files
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Shopping List Button */}
            <button
              onClick={() => setShowShoppingList(true)}
              className="relative px-3.5 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 hover:border-amber-400 dark:hover:border-amber-600 text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-200 font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
              title="View shopping list of missing ingredients"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Shopping List</span>
              {missingCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center leading-none px-1">
                  {missingCount}
                </span>
              )}
            </button>

            <button
              onClick={onRegenerate}
              disabled={isGenerating}
              className="px-3.5 py-2 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-orange-300 dark:hover:border-orange-600 text-stone-700 dark:text-stone-200 hover:text-orange-600 dark:hover:text-orange-400 font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
              <span>New Ideas</span>
            </button>
          </div>
        </div>

        {/* Missing ingredients banner (if any) */}
        {missingCount > 0 && (
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <span className="font-bold">
                {missingCount} ingredient{missingCount !== 1 ? "s" : ""}
              </span>{" "}
              across your recipes need to be picked up.{" "}
              <button
                onClick={() => setShowShoppingList(true)}
                className="underline font-bold hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
              >
                View Shopping List →
              </button>
            </p>
          </div>
        )}

        {/* The 3 Modern Recipe Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={isFavorite(recipe)}
              onToggleFavorite={onToggleFavorite}
              onSelect={(rec) => setSelectedRecipe(rec)}
              onDownload={downloadSingleRecipe}
            />
          ))}
        </div>

        {/* Inline AI Chef Q&A Panel */}
        {showAssistant && activeAssistantRecipe && (
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-lg space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-stone-500 dark:text-stone-400">
                Asking about:
              </span>
              {recipes.map((rec, idx) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setAssistantRecipeIndex(idx)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    assistantRecipeIndex === idx
                      ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-900 dark:text-orange-200"
                      : "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-orange-300"
                  }`}
                >
                  {rec.title}
                </button>
              ))}
            </div>

            <RecipeAssistant
              key={activeAssistantRecipe.id}
              recipe={activeAssistantRecipe}
              servings={activeAssistantRecipe.servings || 2}
            />
          </div>
        )}
      </div>

      {/* Detailed Recipe Modal */}
      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        isFavorite={selectedRecipe ? isFavorite(selectedRecipe) : false}
        onToggleFavorite={onToggleFavorite}
      />

      {/* Shopping List Modal */}
      <ShoppingListModal
        recipes={recipes}
        isOpen={showShoppingList}
        onClose={() => setShowShoppingList(false)}
      />
    </div>
  );
}
