"use client";

import React, { useState, KeyboardEvent } from "react";
import { DrinkGenerationFilters, DrinkPreference, DrinkType } from "@/types/drink";
import { Plus, X, Sparkles, GlassWater, AlertCircle, Users } from "lucide-react";

interface DrinkFormProps {
  onGenerate: (filters: DrinkGenerationFilters) => void;
  isGenerating?: boolean;
}

const DRINK_TYPES: DrinkType[] = [
  "Juice",
  "Smoothie",
  "Shake",
  "Lemonade / Cooler",
  "Mocktail",
  "Hot Drink",
  "Other",
];

const DRINK_PREFERENCES: DrinkPreference[] = [
  "Sweet",
  "Refreshing",
  "Creamy",
  "Low sugar",
  "Tangy",
  "Spiced",
  "Energizing",
];

const COMMON_DRINK_STAPLES = [
  "Lemon",
  "Mint",
  "Banana",
  "Strawberries",
  "Mango",
  "Ginger",
  "Honey",
  "Milk",
  "Yogurt",
  "Ice",
  "Sparkling Water",
  "Coffee",
  "Cocoa",
  "Cucumber",
  "Orange",
];

const DRINK_COMBOS = [
  {
    name: "🍋 Minty Citrus Cooler",
    items: ["Lemon", "Mint", "Honey", "Sparkling Water", "Ice"],
  },
  {
    name: "🥭 Tropical Mango Smoothie",
    items: ["Mango", "Banana", "Yogurt", "Honey", "Ice"],
  },
  {
    name: "🍫 Iced Mocha Shake",
    items: ["Coffee", "Milk", "Cocoa", "Banana", "Ice"],
  },
];

export function DrinkForm({ onGenerate, isGenerating = false }: DrinkFormProps) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [drinkTypes, setDrinkTypes] = useState<DrinkType[]>([]);
  const [preferences, setPreferences] = useState<DrinkPreference[]>([]);
  const [servings, setServings] = useState<number>(1);
  const [specialNotes, setSpecialNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (ingredients.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      setError(`"${clean}" is already added!`);
      setTimeout(() => setError(null), 2200);
      return;
    }
    setIngredients((prev) => [...prev, clean]);
    setInputValue("");
    setError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === ";") {
      e.preventDefault();
      handleAdd(inputValue);
    }
  };

  const toggleType = (t: DrinkType) => {
    setDrinkTypes((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const togglePref = (p: DrinkPreference) => {
    setPreferences((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const isComboActive = (items: string[]) =>
    ingredients.length === items.length &&
    items.every((item, idx) => ingredients[idx]?.toLowerCase() === item.toLowerCase());

  const handleCombo = (items: string[]) => {
    if (isComboActive(items)) {
      setIngredients([]);
    } else {
      setIngredients([...items]);
    }
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ingredients.length === 0) {
      setError("Please add at least 1 ingredient to mix your drinks!");
      return;
    }
    setError(null);
    onGenerate({
      ingredients,
      drinkTypes,
      preferences,
      servings,
      specialNotes: specialNotes.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-6"
    >
      <div className="text-center space-y-2 mb-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 text-xs font-bold border border-teal-200 dark:border-teal-800/60">
          <GlassWater className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>Fresh Beverages &amp; Sips</span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
          What would you like to drink?
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-xs sm:text-sm max-w-lg mx-auto">
          Add fruits, herbs, milk, coffee, or whatever is in your fridge — we&apos;ll craft 3 custom drink recipes.
        </p>
      </div>

      <div className="p-5 sm:p-8 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xl shadow-teal-950/5 space-y-7">
        {/* 1. Ingredients */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-stone-800 dark:text-stone-200">
              🍓 Drink Ingredients ({ingredients.length} added)
            </label>
            {ingredients.length > 0 && (
              <button
                type="button"
                onClick={() => setIngredients([])}
                className="text-xs text-rose-600 dark:text-rose-400 font-medium cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. mango, mint, lemon, yogurt, iced coffee..."
              className="w-full px-4 py-3 sm:py-3.5 pr-24 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700/80 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 dark:focus:ring-teal-950/40 text-stone-800 dark:text-stone-200 placeholder-stone-400 text-sm sm:text-base outline-none transition-all"
            />
            <button
              type="button"
              onClick={() => handleAdd(inputValue)}
              disabled={!inputValue.trim()}
              className="absolute right-2 px-3.5 py-1.5 sm:py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-stone-200 dark:disabled:bg-stone-800 disabled:text-stone-400 text-white font-semibold text-xs sm:text-sm flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          {ingredients.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {ingredients.map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 text-teal-900 dark:text-teal-200 text-xs sm:text-sm font-semibold"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setIngredients((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="w-4 h-4 rounded-full flex items-center justify-center text-teal-600 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Common Drink Staples */}
          <div className="pt-2 border-t border-stone-100 dark:border-stone-800">
            <p className="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-2">
              Quick add staples:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_DRINK_STAPLES.map((item) => {
                const isAdded = ingredients.some(
                  (i) => i.toLowerCase() === item.toLowerCase()
                );
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isAdded}
                    onClick={() => !isAdded && handleAdd(item)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                      isAdded
                        ? "bg-stone-100 dark:bg-stone-800/60 text-stone-400 border-stone-200 dark:border-stone-700/60 cursor-not-allowed line-through"
                        : "bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/60"
                    }`}
                  >
                    + {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Drink Combos */}
          <div className="pt-2">
            <p className="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-teal-500" />
              <span>Or try a quick drink combo:</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {DRINK_COMBOS.map((combo) => {
                const active = isComboActive(combo.items);
                return (
                  <button
                    key={combo.name}
                    type="button"
                    onClick={() => handleCombo(combo.items)}
                    className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-teal-100 dark:bg-teal-950/60 border-teal-400 dark:border-teal-600 text-teal-900 dark:text-teal-200 ring-2 ring-teal-500/20 font-semibold"
                        : "bg-stone-100/90 dark:bg-stone-800 hover:bg-stone-200/80 dark:hover:bg-stone-700 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                    }`}
                  >
                    {combo.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <hr className="border-stone-100 dark:border-stone-800" />

        {/* 2. Drink Type */}
        <div className="space-y-2.5">
          <label className="text-sm font-bold text-stone-800 dark:text-stone-200 block">
            🥤 Drink Type <span className="text-xs font-normal text-stone-500">(Optional, multi-select)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {DRINK_TYPES.map((type) => {
              const selected = drinkTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleType(type)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                    selected
                      ? "bg-teal-600 border-teal-600 text-white shadow-xs"
                      : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-teal-300"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <hr className="border-stone-100 dark:border-stone-800" />

        {/* 3. Flavor / Style Preferences & Servings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          <div className="md:col-span-2 space-y-2.5">
            <label className="text-sm font-bold text-stone-800 dark:text-stone-200 block">
              ✨ Style &amp; Flavor <span className="text-xs font-normal text-stone-500">(Optional)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {DRINK_PREFERENCES.map((pref) => {
                const selected = preferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => togglePref(pref)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? "bg-amber-500 border-amber-500 text-white"
                        : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-300"
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-bold text-stone-800 dark:text-stone-200 block">
              Servings
            </label>
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
              <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className="w-6 h-6 rounded-full bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 font-bold text-sm cursor-pointer"
              >
                -
              </button>
              <span className="font-bold text-sm min-w-4 text-center">{servings}</span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(10, s + 1))}
                className="w-6 h-6 rounded-full bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 font-bold text-sm cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Special Notes */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-stone-800 dark:text-stone-200 block">
            Additional Notes <span className="text-xs font-normal text-stone-500">(Optional)</span>
          </label>
          <input
            type="text"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            placeholder="e.g. dairy-free, extra frothy, no blender needed..."
            className="w-full px-4 py-2.5 rounded-2xl bg-[var(--input-bg)] border border-[var(--input-border)] focus:border-teal-500 text-sm outline-none"
          />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200 text-xs sm:text-sm font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 disabled:opacity-60 text-white font-extrabold text-base sm:text-lg flex items-center justify-center gap-3 shadow-lg shadow-teal-500/25 transition-all active:scale-[0.99] cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-amber-200 animate-pulse" />
          <span>{isGenerating ? "Mixing 3 Drink Ideas..." : "Generate 3 Drink Recipes"}</span>
          <GlassWater className="w-5 h-5 text-teal-100" />
        </button>
      </div>
    </form>
  );
}
