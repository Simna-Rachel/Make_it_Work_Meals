"use client";

import React, { useState, useEffect } from "react";
import { Recipe } from "@/types/recipe";
import {
  X,
  Heart,
  CheckCircle2,
  Copy,
  Printer,
  Sparkles,
  Users,
  AlertCircle,
  ChefHat,
  RotateCcw,
  MessageCircleQuestion,
  GlassWater,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useCooking } from "@/context/CookingContext";
import { scaleIngredient } from "@/lib/scaleIngredient";
import { RecipeAssistant } from "@/components/recipe/RecipeAssistant";
import { DrinkRecipe } from "@/types/drink";
import { DrinkDetailModal } from "@/components/drinks/DrinkDetailModal";
import { useDrinkFavorites } from "@/hooks/useDrinkFavorites";

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (recipe: Recipe) => void;
}

export function RecipeDetailModal({
  recipe,
  isOpen,
  onClose,
  isFavorite,
  onToggleFavorite,
}: RecipeDetailModalProps) {
  const { session, startCooking, toggleStep: toggleSessionStep, toggleIngredient: toggleSessionIngredient } = useCooking();

  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [servings, setServings] = useState<number>(recipe?.servings || 2);
  const [startedCooking, setStartedCooking] = useState(false);

  // Drink pairing state
  const { isDrinkFavorite, toggleDrinkFavorite } = useDrinkFavorites();
  const [showPairingPanel, setShowPairingPanel] = useState(false);
  const [pairingPref, setPairingPref] = useState<"Any" | "Juice" | "Refreshing" | "Creamy">("Any");
  const [pairedDrinks, setPairedDrinks] = useState<DrinkRecipe[]>([]);
  const [isPairingLoading, setIsPairingLoading] = useState(false);
  const [pairingError, setPairingError] = useState<string | null>(null);
  const [selectedPairedDrink, setSelectedPairedDrink] = useState<DrinkRecipe | null>(null);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings || 2);
      setShowPairingPanel(false);
      setPairedDrinks([]);
      setPairingError(null);
      setSelectedPairedDrink(null);
      // If this recipe is already the active session, pull its progress
      if (session?.recipe.id === recipe.id) {
        setCheckedIngredients(session.checkedIngredients);
        setCompletedSteps(session.completedSteps);
        setStartedCooking(true);
      } else {
        setCheckedIngredients({});
        setCompletedSteps({});
        setStartedCooking(false);
      }
    }
  }, [recipe?.id]);

  // Handle escape key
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

  if (!isOpen || !recipe) return null;

  const isActiveSession = session?.recipe.id === recipe.id;

  const activeCheckedIngredients = isActiveSession
    ? session.checkedIngredients
    : checkedIngredients;
  const activeCompletedSteps = isActiveSession
    ? session.completedSteps
    : completedSteps;

  const toggleIngredient = (idx: number) => {
    if (isActiveSession) {
      toggleSessionIngredient(idx);
    } else {
      setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
    }
  };

  const toggleStep = (idx: number) => {
    if (isActiveSession) {
      toggleSessionStep(idx);
    } else {
      setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
    }
  };

  const handleFavorite = () => {
    if (!isFavorite) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#EA580C", "#F59E0B", "#10B981"],
      });
    }
    onToggleFavorite(recipe);
  };

  const baseServings = recipe.servings && recipe.servings > 0 ? recipe.servings : 2;
  const scaledIngredients = recipe.ingredients.map((ing) =>
    scaleIngredient(ing, servings, baseServings)
  );
  const isScaled = servings !== baseServings;
  const stepsCompleted = Object.values(activeCompletedSteps).filter(Boolean).length;
  const nextStepIdx = recipe.instructions.findIndex((_, i) => !activeCompletedSteps[i]);

  const handleCopy = () => {
    const text = `${recipe.title}\n\n${recipe.description}\n\nServings: ${servings} | Time: Prep ${recipe.prepTime}m, Cook ${recipe.cookTime}m | Difficulty: ${recipe.difficulty} | Calories: ${recipe.approximateCalories} kcal | Protein: ${recipe.approximateProtein}\n\nINGREDIENTS:\n${scaledIngredients
      .map((i) => `• ${i}`)
      .join("\n")}\n\nINSTRUCTIONS:\n${recipe.instructions
      .map((step, idx) => `${idx + 1}. ${step}`)
      .join("\n")}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleStartCooking = () => {
    startCooking(recipe);
    setStartedCooking(true);
  };

  const handleSuggestDrink = async (prefOverride?: "Any" | "Juice" | "Refreshing" | "Creamy") => {
    const activePref = prefOverride || pairingPref;
    setIsPairingLoading(true);
    setPairingError(null);
    try {
      const res = await fetch("/api/pair-drink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe, preference: activePref }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data?.drinks)) {
        throw new Error(data?.error || "Could not suggest a drink right now.");
      }
      setPairedDrinks(data.drinks);
    } catch (err: unknown) {
      setPairingError(
        err instanceof Error ? err.message : "Failed to suggest drink pairings."
      );
    } finally {
      setIsPairingLoading(false);
    }
  };

  return (
    <>
      {/* ======= PRINT-ONLY HIDDEN LAYOUT ======= */}
      <div className="print-only">
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", maxWidth: "720px", margin: "0 auto", padding: "8px 0" }}>
          <div style={{ borderBottom: "3px solid #EA580C", paddingBottom: "14px", marginBottom: "18px" }}>
            <h1 style={{ fontSize: "26pt", fontWeight: "800", color: "#1C1917", margin: "0 0 6px 0", lineHeight: 1.2 }}>
              {recipe.title}
            </h1>
            <p style={{ fontSize: "11pt", color: "#78716C", margin: "0", fontStyle: "italic" }}>
              {recipe.description}
            </p>
          </div>

          <div style={{ display: "flex", gap: "24px", marginBottom: "20px", flexWrap: "wrap" }}>
            {[
              { label: "Prep Time", value: `${recipe.prepTime} min` },
              { label: "Cook Time", value: `${recipe.cookTime} min` },
              { label: "Total Time", value: `${recipe.totalTime} min` },
              { label: "Difficulty", value: recipe.difficulty },
              { label: "Servings", value: String(servings) },
              { label: "Calories", value: `${recipe.approximateCalories} kcal` },
              { label: "Protein", value: recipe.approximateProtein },
            ].map((m) => (
              <div key={m.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "8pt", fontWeight: "700", color: "#A16207", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {m.label}
                </div>
                <div style={{ fontSize: "11pt", fontWeight: "700", color: "#1C1917" }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div style={{ marginBottom: "24px" }}>
            <h2 style={{ fontSize: "15pt", fontWeight: "700", color: "#EA580C", borderBottom: "1px solid #FED7AA", paddingBottom: "6px", marginBottom: "12px" }}>
              Ingredients
            </h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, columns: scaledIngredients.length > 8 ? 2 : 1 }}>
              {scaledIngredients.map((ing, idx) => (
                <li key={idx} style={{ fontSize: "10.5pt", color: "#292524", padding: "4px 0", display: "flex", alignItems: "flex-start", gap: "8px", breakInside: "avoid" }}>
                  <span style={{ color: "#EA580C", fontWeight: "700", flexShrink: 0 }}>•</span>
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
            <div style={{ marginBottom: "20px", background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: "8px", padding: "12px 16px" }}>
              <strong style={{ fontSize: "10pt", color: "#92400E" }}>Extra Ingredients Needed:</strong>
              <span style={{ fontSize: "10pt", color: "#B45309" }}> {recipe.missingIngredients.join(", ")}</span>
            </div>
          )}

          <div>
            <h2 style={{ fontSize: "15pt", fontWeight: "700", color: "#EA580C", borderBottom: "1px solid #FED7AA", paddingBottom: "6px", marginBottom: "12px" }}>
              Step-by-Step Instructions
            </h2>
            <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {recipe.instructions.map((step, idx) => (
                <li key={idx} style={{ fontSize: "10.5pt", color: "#292524", padding: "9px 0", display: "flex", alignItems: "flex-start", gap: "12px", borderBottom: idx < recipe.instructions.length - 1 ? "1px solid #F5F5F4" : "none", breakInside: "avoid" }}>
                  <span style={{ background: "#EA580C", color: "#fff", borderRadius: "50%", width: "22px", height: "22px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "9pt", fontWeight: "800", flexShrink: 0 }}>
                    {idx + 1}
                  </span>
                  <span style={{ lineHeight: "1.6" }}>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div style={{ marginTop: "32px", paddingTop: "12px", borderTop: "1px solid #E7E5E4", textAlign: "center" }}>
            <p style={{ fontSize: "9pt", color: "#78716C", margin: 0 }}>
              Printed from Make It Work - Meals
            </p>
          </div>
        </div>
      </div>

      {/* ======= INTERACTIVE MODAL ======= */}
      <div className="recipe-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto backdrop-blur-md bg-stone-900/60 dark:bg-black/75 animate-in fade-in duration-200 print-hide">
        <div
          className="recipe-modal-container relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-auto max-h-[92vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Header Bar */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm border-b border-stone-100 dark:border-stone-800 print-hide">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300">
                {recipe.difficulty}
              </span>
              {recipe.cuisine && (
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                  {recipe.cuisine}
                </span>
              )}
              {isActiveSession && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Cooking
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 print-hide">
              <button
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
                onClick={handleCopy}
                className="p-2 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
                title="Copy recipe text"
              >
                <Copy className="w-5 h-5" />
              </button>
              <button
                onClick={handlePrint}
                className="p-2 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
                title="Print recipe"
              >
                <Printer className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer ml-1"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="recipe-modal-scroll p-6 overflow-y-auto space-y-6">
            {/* Copied Banner */}
            {copied && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Recipe copied to clipboard!</span>
              </div>
            )}

            {/* Title & Description */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
                {recipe.title}
              </h2>
              <p className="mt-2 text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                {recipe.description}
              </p>
              {recipe.originNote && (
                <p className="mt-2 text-xs sm:text-sm italic text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
                  {recipe.originNote}
                </p>
              )}
            </div>

            {/* Metrics summary banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-200/60 dark:border-stone-700/60">
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
                <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Prep</span>
                <span className="font-bold text-stone-800 dark:text-stone-200 text-sm">{recipe.prepTime} mins</span>
              </div>
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
                <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Cook</span>
                <span className="font-bold text-stone-800 dark:text-stone-200 text-sm">{recipe.cookTime} mins</span>
              </div>
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
                <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Calories</span>
                <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">{recipe.approximateCalories} kcal</span>
              </div>
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 dark:bg-stone-900/80 shadow-2xs">
                <span className="text-[10px] text-stone-600 dark:text-stone-400 uppercase font-semibold">Protein</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">{recipe.approximateProtein}</span>
              </div>
            </div>

            {/* ── Start Cooking CTA ── */}
            {!isActiveSession ? (
              <button
                onClick={handleStartCooking}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-base flex items-center justify-center gap-3 shadow-lg shadow-orange-500/20 transition-all active:scale-[0.99] cursor-pointer"
              >
                <ChefHat className="w-5 h-5 text-orange-200" />
                Start Cooking — Timer Runs in Background
                <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  Cooking session active! Timer &amp; progress are saved in the bar below — even if you close this window.
                </p>
              </div>
            )}

            {/* Missing Ingredients Warning if any */}
            {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-900 dark:text-amber-200">Additional Staples Suggested:</p>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                      This recipe also uses: {recipe.missingIngredients.join(", ")}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Ingredients Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                  <span>Ingredients</span>
                  <span className="text-xs font-normal text-stone-600 dark:text-stone-400">
                    ({Object.values(activeCheckedIngredients).filter(Boolean).length}/{recipe.ingredients.length} ready)
                  </span>
                </h3>
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-400">
                  {isScaled && (
                    <button
                      onClick={() => setServings(baseServings)}
                      className="text-[11px] font-medium text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1 cursor-pointer mr-1"
                      title={`Reset to original ${baseServings} servings`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset ({baseServings})</span>
                    </button>
                  )}
                  <Users className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400" />
                  <button
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center justify-center font-bold cursor-pointer"
                    aria-label="Decrease servings"
                  >
                    -
                  </button>
                  <span>{servings} servings</span>
                  <button
                    onClick={() => setServings((s) => Math.min(12, s + 1))}
                    className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center justify-center font-bold cursor-pointer"
                    aria-label="Increase servings"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {scaledIngredients.map((ing, idx) => {
                  const isChecked = activeCheckedIngredients[idx];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleIngredient(idx)}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none ${
                        isChecked
                          ? "bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 text-stone-400 dark:text-stone-500 line-through"
                          : "bg-white dark:bg-stone-900 border-stone-200/90 dark:border-stone-800 text-stone-800 dark:text-stone-200 hover:border-orange-200 dark:hover:border-orange-800/60 hover:bg-orange-50/30 dark:hover:bg-orange-950/20"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!!isChecked}
                        onChange={() => toggleIngredient(idx)}
                        className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-stone-300 dark:border-stone-600"
                      />
                      <span className="text-xs sm:text-sm font-medium">{ing}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Instructions Section */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                Step-by-Step Instructions
                {stepsCompleted > 0 && (
                  <span className="text-xs font-normal text-stone-500 dark:text-stone-400">
                    ({stepsCompleted}/{recipe.instructions.length} done)
                  </span>
                )}
              </h3>

              <div className="space-y-3">
                {recipe.instructions.map((step, idx) => {
                  const isDone = !!activeCompletedSteps[idx];
                  const isNext = !isDone && idx === nextStepIdx;
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                        isDone
                          ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-stone-400 dark:text-stone-500"
                          : isNext
                          ? "bg-orange-50/40 dark:bg-orange-950/20 border-orange-300/80 dark:border-orange-700/60 hover:border-orange-400 dark:hover:border-orange-600"
                          : "bg-white dark:bg-stone-900 border-stone-200/90 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          isDone
                            ? "bg-emerald-600 text-white"
                            : isNext
                            ? "bg-orange-500 text-white"
                            : "bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300"
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        {isNext && (
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-0.5">
                            Up next
                          </span>
                        )}
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            isDone ? "line-through text-stone-400 dark:text-stone-500" : "text-stone-800 dark:text-stone-200 font-medium"
                          }`}
                        >
                          {step}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pair Drink with Meal Section */}
            <div className="pt-2 border-t border-stone-100 dark:border-stone-800 print-hide space-y-3">
              {!showPairingPanel ? (
                <button
                  type="button"
                  onClick={() => setShowPairingPanel(true)}
                  className="w-full py-3 px-4 rounded-2xl bg-teal-50 dark:bg-teal-950/30 hover:bg-teal-100/80 dark:hover:bg-teal-950/50 border border-teal-200 dark:border-teal-800/60 text-teal-800 dark:text-teal-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <GlassWater className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Suggest a drink that goes with this</span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GlassWater className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        Drink Pairing Suggestions
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPairingPanel(false)}
                      className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                    >
                      Hide
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["Any", "Juice", "Refreshing", "Creamy"] as const).map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => setPairingPref(pref)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          pairingPref === pref
                            ? "bg-teal-600 border-teal-600 text-white"
                            : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                        }`}
                      >
                        {pref}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={isPairingLoading}
                      onClick={() => handleSuggestDrink()}
                      className="ml-auto px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPairingLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Pairing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{pairedDrinks.length > 0 ? "Refresh" : "Suggest Drinks"}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {pairingError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                      {pairingError}
                    </p>
                  )}

                  {pairedDrinks.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {pairedDrinks.map((drink) => (
                        <div
                          key={drink.id}
                          onClick={() => setSelectedPairedDrink(drink)}
                          className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-teal-200/70 dark:border-teal-800/50 hover:border-teal-400 transition-all cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                              {drink.title}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 shrink-0">
                              {drink.drinkType}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                            {drink.description}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-600 dark:text-teal-400">
                            <span>View full drink recipe</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Recipe AI Assistant Section */}
            <div id="recipe-assistant-section">
              <RecipeAssistant key={recipe.id} recipe={recipe} servings={servings} />
            </div>
          </div>

          {/* Floating Need Help / Ask while cooking button */}
          <button
            type="button"
            onClick={() => {
              document
                .getElementById("recipe-assistant-section")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="absolute bottom-18 right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-500 text-white text-xs font-bold shadow-lg shadow-stone-900/20 transition-all active:scale-95 cursor-pointer print-hide"
            title="Jump to AI Recipe Assistant"
          >
            <MessageCircleQuestion className="w-4 h-4 text-orange-300 dark:text-white" />
            <span>Need help?</span>
          </button>

          {/* Modal Bottom Actions */}
          <div className="px-6 py-4 bg-stone-50 dark:bg-stone-900/90 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between print-hide">
            <button
              onClick={handleFavorite}
              className="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-500" : ""}`} />
              <span>{isFavorite ? "Saved in Favorites" : "Save to Favorites"}</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors shadow-xs"
            >
              {isActiveSession ? "Minimize — Keep Cooking" : "Close"}
            </button>
          </div>
        </div>
      </div>

      <DrinkDetailModal
        drink={selectedPairedDrink}
        isOpen={!!selectedPairedDrink}
        onClose={() => setSelectedPairedDrink(null)}
        isFavorite={selectedPairedDrink ? isDrinkFavorite(selectedPairedDrink) : false}
        onToggleFavorite={toggleDrinkFavorite}
      />
    </>
  );
}
