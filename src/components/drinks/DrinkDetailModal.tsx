"use client";

import React, { useState, useEffect } from "react";
import { DrinkRecipe } from "@/types/drink";
import {
  X,
  Heart,
  CheckCircle2,
  Copy,
  Users,
  ShoppingCart,
  GlassWater,
  RotateCcw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { scaleIngredient } from "@/lib/scaleIngredient";
import { useShoppingList } from "@/hooks/useShoppingList";

interface DrinkDetailModalProps {
  drink: DrinkRecipe | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (drink: DrinkRecipe) => void;
}

export function DrinkDetailModal({
  drink,
  isOpen,
  onClose,
  isFavorite,
  onToggleFavorite,
}: DrinkDetailModalProps) {
  const { addItems } = useShoppingList();
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [servings, setServings] = useState<number>(drink?.servings || 1);
  const [copied, setCopied] = useState(false);
  const [addedToListMsg, setAddedToListMsg] = useState<string | null>(null);

  useEffect(() => {
    if (drink) {
      setServings(drink.servings || 1);
      setCheckedIngredients({});
      setCompletedSteps({});
      setAddedToListMsg(null);
    }
  }, [drink?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !drink) return null;

  const baseServings = drink.servings && drink.servings > 0 ? drink.servings : 1;
  const scaledIngredients = drink.ingredients.map((ing) =>
    scaleIngredient(ing, servings, baseServings)
  );
  const isScaled = servings !== baseServings;

  const handleFavorite = () => {
    if (!isFavorite) {
      confetti({
        particleCount: 40,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#14B8A6", "#F59E0B", "#EA580C"],
      });
    }
    onToggleFavorite(drink);
  };

  const handleCopy = () => {
    const text = `${drink.title} (${drink.drinkType})\n\n${drink.description}\n\nServings: ${servings} | Prep: ${drink.prepTime}m | Calories: ${drink.approximateCalories} kcal\n\nINGREDIENTS:\n${scaledIngredients
      .map((i) => `• ${i}`)
      .join("\n")}\n\nINSTRUCTIONS:\n${drink.instructions
      .map((step, idx) => `${idx + 1}. ${step}`)
      .join("\n")}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleAddMissingToShoppingList = () => {
    const listToAdd =
      drink.missingIngredients && drink.missingIngredients.length > 0
        ? drink.missingIngredients
        : scaledIngredients;
    const count = addItems(listToAdd, drink.title);
    setAddedToListMsg(
      count > 0
        ? `Added ${count} item${count === 1 ? "" : "s"} to Shopping List!`
        : "These items are already on your Shopping List."
    );
    setTimeout(() => setAddedToListMsg(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto backdrop-blur-md bg-stone-900/60 dark:bg-black/75 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 inline-flex items-center gap-1">
              <GlassWater className="w-3.5 h-3.5" />
              <span>{drink.drinkType}</span>
            </span>
            {drink.pairedWithMeal && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300">
                Pairs with {drink.pairedWithMeal}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFavorite}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isFavorite
                  ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400"
                  : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
              }`}
              title={isFavorite ? "Remove favorite" : "Save to favorites"}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="p-2 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
              title="Copy drink recipe"
            >
              <Copy className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer ml-1"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {copied && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Drink recipe copied to clipboard!</span>
            </div>
          )}

          {addedToListMsg && (
            <div className="p-3 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 rounded-xl text-teal-800 dark:text-teal-300 text-xs font-semibold flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>{addedToListMsg}</span>
            </div>
          )}

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
              {drink.title}
            </h2>
            <p className="mt-2 text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
              {drink.description}
            </p>
            {drink.originNote && (
              <p className="mt-2 text-xs sm:text-sm italic text-teal-800/80 dark:text-teal-300/80 leading-relaxed">
                {drink.originNote}
              </p>
            )}
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-teal-50/60 dark:bg-stone-800/60 border border-teal-200/60 dark:border-stone-700/60">
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
              <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Prep</span>
              <span className="font-bold text-stone-800 dark:text-stone-200 text-sm">{drink.prepTime} mins</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
              <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Calories</span>
              <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">~{drink.approximateCalories} kcal</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
              <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Servings</span>
              <span className="font-bold text-teal-700 dark:text-teal-400 text-sm">{servings}</span>
            </div>
          </div>

          {/* Add Missing Ingredients to Shopping List */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50">
            <div className="text-xs text-amber-900 dark:text-amber-200">
              {drink.missingIngredients && drink.missingIngredients.length > 0 ? (
                <>
                  <span className="font-bold">Missing items: </span>
                  <span>{drink.missingIngredients.join(", ")}</span>
                </>
              ) : (
                <span className="font-medium">Need any of these ingredients for your next grocery run?</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddMissingToShoppingList}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>
                {drink.missingIngredients && drink.missingIngredients.length > 0
                  ? "Add Missing to List"
                  : "Add All to List"}
              </span>
            </button>
          </div>

          {/* Ingredients */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Ingredients
              </h3>
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-400">
                {isScaled && (
                  <button
                    type="button"
                    onClick={() => setServings(baseServings)}
                    className="text-[11px] font-medium text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer mr-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset ({baseServings})</span>
                  </button>
                )}
                <Users className="w-3.5 h-3.5" />
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center justify-center font-bold cursor-pointer"
                >
                  -
                </button>
                <span>{servings}</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(12, s + 1))}
                  className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center justify-center font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {scaledIngredients.map((ing, idx) => {
                const isChecked = !!checkedIngredients[idx];
                return (
                  <div
                    key={idx}
                    onClick={() =>
                      setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none ${
                      isChecked
                        ? "bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 text-stone-400 dark:text-stone-500 line-through"
                        : "bg-white dark:bg-stone-900 border-stone-200/90 dark:border-stone-800 text-stone-800 dark:text-stone-200 hover:border-teal-200 dark:hover:border-teal-800/60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-stone-300 dark:border-stone-600"
                    />
                    <span className="text-xs sm:text-sm font-medium">{ing}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              How to Make It
            </h3>
            <div className="space-y-3">
              {drink.instructions.map((step, idx) => {
                const isDone = !!completedSteps[idx];
                return (
                  <div
                    key={idx}
                    onClick={() =>
                      setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                      isDone
                        ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-stone-400 dark:text-stone-500"
                        : "bg-white dark:bg-stone-900 border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        isDone
                          ? "bg-emerald-600 text-white"
                          : "bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300"
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDone
                          ? "line-through text-stone-400 dark:text-stone-500"
                          : "text-stone-800 dark:text-stone-200 font-medium"
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="px-6 py-4 bg-stone-50 dark:bg-stone-900/90 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
          <button
            type="button"
            onClick={handleFavorite}
            className="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-500" : ""}`} />
            <span>{isFavorite ? "Saved in Favorites" : "Save Drink"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
