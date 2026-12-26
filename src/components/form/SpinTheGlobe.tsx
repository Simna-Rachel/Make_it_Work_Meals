"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DietaryPreference } from "@/types/recipe";
import {
  WORLD_REGIONS,
  WorldRegion,
  getAvailableCountries,
  pickFairGlobalRegion,
  pickRegionInCountry,
} from "@/lib/worldCuisines";
import { WorldDishSuggestion } from "@/app/api/world-cuisine/route";
import { VisualGlobe } from "./VisualGlobe";
import { SearchableSelect, SearchableOption } from "./SearchableSelect";
import {
  Globe2,
  RotateCw,
  Heart,
  ArrowRight,
  MapPin,
  Compass,
  Sparkles,
} from "lucide-react";

interface SpinTheGlobeProps {
  dietary: DietaryPreference[];
  isGenerating?: boolean;
  onSelectDish: (dish: WorldDishSuggestion, region: WorldRegion) => void;
  onRegionChange?: (region: WorldRegion) => void;
}

type SpinMode = "global" | "country";

const FAVORITE_REGIONS_KEY = "miw-favorite-regions";

export function SpinTheGlobe({
  dietary,
  isGenerating = false,
  onSelectDish,
  onRegionChange,
}: SpinTheGlobeProps) {
  const countries = useMemo(() => getAvailableCountries(), []);

  const [spinMode, setSpinMode] = useState<SpinMode>("global");
  const [selectedCountry, setSelectedCountry] = useState<string>("India");
  const [selectedRegion, setSelectedRegion] = useState<WorldRegion | null>(null);
  const [spinningPreview, setSpinningPreview] = useState<WorldRegion | null>(null);
  const [dishes, setDishes] = useState<WorldDishSuggestion[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isLoadingDishes, setIsLoadingDishes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [spinCount, setSpinCount] = useState(0);
  const [favoriteRegionIds, setFavoriteRegionIds] = useState<string[]>([]);

  const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITE_REGIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setFavoriteRegionIds(parsed.map(String));
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    };
  }, []);

  const toggleFavoriteRegion = (regionId: string) => {
    setFavoriteRegionIds((prev) => {
      const next = prev.includes(regionId)
        ? prev.filter((id) => id !== regionId)
        : [regionId, ...prev];
      try {
        window.localStorage.setItem(FAVORITE_REGIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const loadDishesForRegion = async (region: WorldRegion) => {
    setSelectedRegion(region);
    onRegionChange?.(region);
    setDishes([]);
    setError(null);
    setIsLoadingDishes(true);

    try {
      const res = await fetch("/api/world-cuisine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ region, dietary }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data?.dishes)) {
        throw new Error(data?.error || "Could not load dishes for this region.");
      }
      setDishes(data.dishes);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load regional dishes."
      );
    } finally {
      setIsLoadingDishes(false);
    }
  };

  const handleSpin = () => {
    if (isSpinning || isLoadingDishes) return;

    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);

    const targetRegion =
      spinMode === "country"
        ? pickRegionInCountry(selectedCountry, selectedRegion?.id)
        : pickFairGlobalRegion(selectedRegion?.id);

    setIsSpinning(true);
    setError(null);
    setSpinCount((c) => c + 1);
    setSelectedRegion(targetRegion);

    const previewPool =
      spinMode === "country"
        ? WORLD_REGIONS.filter((r) => r.country === selectedCountry)
        : WORLD_REGIONS;

    let tick = 0;
    previewIntervalRef.current = setInterval(() => {
      tick += 1;
      const nextPreview = previewPool[tick % previewPool.length];
      setSpinningPreview(nextPreview);
    }, 110);

    spinTimeoutRef.current = setTimeout(() => {
      if (previewIntervalRef.current) {
        clearInterval(previewIntervalRef.current);
        previewIntervalRef.current = null;
      }
      setSpinningPreview(null);
      setIsSpinning(false);
      loadDishesForRegion(targetRegion);
    }, 1350);
  };

  const savedRegions = WORLD_REGIONS.filter((r) =>
    favoriteRegionIds.includes(r.id)
  );

  const activeCountryOption = countries.find(
    (c) => c.country === selectedCountry
  );

  const countryOptions: SearchableOption[] = useMemo(
    () =>
      countries.map((c) => ({
        value: c.country,
        label: `${c.flag} ${c.country} (${c.regionCount} ${
          c.regionCount === 1 ? "region" : "regions"
        })`,
        searchText: `${c.country} ${c.continent}`,
      })),
    [countries]
  );

  const regionOptions: SearchableOption[] = useMemo(
    () =>
      WORLD_REGIONS.map((r) => ({
        value: r.id,
        label: `${r.flag} ${r.name}`,
        searchText: `${r.name} ${r.country} ${r.region || ""} ${r.continent}`,
      })),
    []
  );

  return (
    <div id="spin-the-globe" className="w-full max-w-3xl lg:max-w-[52rem] mx-auto px-4 pb-6 scroll-mt-20 print-hide">
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[var(--card-bg)] via-[var(--card-bg)] to-amber-50/50 dark:to-orange-950/20 border border-[var(--card-border)] shadow-md shadow-orange-950/5 space-y-5">
        {/* Title + Spin Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-orange-100 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/60 text-orange-600 dark:text-orange-400">
                <Compass className="w-4 h-4" />
              </span>
              <span>Spin the Globe — World Cuisines</span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 pl-9">
              Spin fairly across all continents or explore states &amp; regions inside a single country.
            </p>
          </div>

          {/* Mode Toggle */}
          <div
            className="inline-flex p-1 rounded-2xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 self-start sm:self-auto shrink-0"
            role="tablist"
            aria-label="Spin mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={spinMode === "global"}
              onClick={() => setSpinMode("global")}
              disabled={isSpinning}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
                spinMode === "global"
                  ? "bg-white dark:bg-stone-900 text-orange-700 dark:text-orange-300 shadow-xs"
                  : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>Spin Globally</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={spinMode === "country"}
              onClick={() => {
                setSpinMode("country");
                if (selectedRegion?.country) {
                  setSelectedCountry(selectedRegion.country);
                }
              }}
              disabled={isSpinning}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
                spinMode === "country"
                  ? "bg-white dark:bg-stone-900 text-orange-700 dark:text-orange-300 shadow-xs"
                  : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Spin in Country</span>
            </button>
          </div>
        </div>

        {/* Interactive Visual Globe Stage */}
        <div className="flex flex-col sm:flex-row items-center gap-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-50/80 via-white/80 to-orange-50/70 dark:from-stone-900/90 dark:via-stone-900/70 dark:to-orange-950/20 border border-sky-200/70 dark:border-stone-800 shadow-inner">
          <VisualGlobe
            isSpinning={isSpinning}
            spinCount={spinCount}
            selectedRegion={selectedRegion}
            onSpin={handleSpin}
            disabled={isSpinning || isLoadingDishes}
          />

          <div className="flex-1 w-full text-center sm:text-left space-y-3">
            {/* Country Picker when in Country Spin Mode */}
            {spinMode === "country" && (
              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="spin-country-select"
                  className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400"
                >
                  Choose a country to spin inside
                </label>
                <SearchableSelect
                  id="spin-country-select"
                  options={countryOptions}
                  value={selectedCountry}
                  disabled={isSpinning}
                  onChange={setSelectedCountry}
                  placeholder="Select a country..."
                  searchPlaceholder="Search country (e.g. India, Italy, Mexico)..."
                  ariaLabel="Choose a country to spin inside"
                />
              </div>
            )}

            {/* Live Spinning / Destination Status */}
            <div className="min-h-[44px] flex flex-col justify-center">
              {isSpinning ? (
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    <span>
                      {spinMode === "country"
                        ? `Exploring ${selectedCountry}...`
                        : "Spinning across continents..."}
                    </span>
                  </span>
                  <p className="text-sm sm:text-base font-black text-stone-800 dark:text-stone-100">
                    {spinningPreview
                      ? `${spinningPreview.flag} ${spinningPreview.name}`
                      : "Finding your next culinary stop..."}
                  </p>
                </div>
              ) : selectedRegion ? (
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Destination Locked · {selectedRegion.continent}
                  </span>
                  <p className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100">
                    {selectedRegion.flag} {selectedRegion.name}
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {spinMode === "country" && activeCountryOption
                      ? `${activeCountryOption.flag} ${activeCountryOption.country} · ${activeCountryOption.regionCount} ${
                          activeCountryOption.regionCount === 1 ? "region" : "regions"
                        }`
                      : `${countries.length} countries · ${WORLD_REGIONS.length} regional cuisines`}
                  </span>
                  <p className="text-sm font-bold text-stone-700 dark:text-stone-300">
                    Click the globe or press Spin to discover traditional dishes!
                  </p>
                </div>
              )}
            </div>

            {/* Primary Spin CTA + Manual Quick-Pick */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || isLoadingDishes}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all active:scale-95 cursor-pointer shrink-0"
              >
                <RotateCw
                  className={`w-4 h-4 ${isSpinning ? "animate-spin" : ""}`}
                />
                <span>
                  {isSpinning
                    ? "Spinning..."
                    : selectedRegion
                    ? "Spin again"
                    : spinMode === "country"
                    ? `Spin ${selectedCountry}`
                    : "Spin the Globe"}
                </span>
              </button>

              <SearchableSelect
                options={regionOptions}
                value={selectedRegion?.id || ""}
                disabled={isSpinning}
                onChange={(val) => {
                  const found = WORLD_REGIONS.find((r) => r.id === val);
                  if (found) {
                    setSpinCount((c) => c + 1);
                    loadDishesForRegion(found);
                  }
                }}
                placeholder="Or jump directly to a region..."
                searchPlaceholder="Type Kerala, Punjab, Canton, Sicily..."
                ariaLabel="Or jump directly to a region"
                className="flex-1 min-w-0"
              />
            </div>
          </div>
        </div>

        {/* Saved Favorite Regions Chips */}
        {savedRegions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 mr-1">
              Saved regions:
            </span>
            {savedRegions.map((reg) => (
              <button
                key={reg.id}
                type="button"
                disabled={isSpinning}
                onClick={() => {
                  setSpinCount((c) => c + 1);
                  loadDishesForRegion(reg);
                }}
                className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-all cursor-pointer flex items-center gap-1 disabled:opacity-60 ${
                  selectedRegion?.id === reg.id
                    ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-900 dark:text-orange-200"
                    : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-orange-300"
                }`}
              >
                <span>{reg.flag}</span>
                <span>{reg.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Selected Region Banner & Traditional Dishes */}
        <AnimatePresence mode="wait">
          {selectedRegion && !isSpinning && (
            <motion.div
              key={selectedRegion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="pt-3 border-t border-stone-200/80 dark:border-stone-800 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-orange-50/70 dark:bg-stone-800/60 border border-orange-200/70 dark:border-stone-700/70">
                <div className="flex items-center gap-3">
                  <span
                    className="text-3xl sm:text-4xl leading-none"
                    aria-hidden="true"
                  >
                    {selectedRegion.flag}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base sm:text-lg font-black text-stone-900 dark:text-stone-100">
                        {selectedRegion.name}
                      </h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 dark:bg-stone-900 border border-orange-200 dark:border-stone-700 text-orange-700 dark:text-orange-300">
                        {selectedRegion.continent}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      {selectedRegion.tagline}
                    </p>
                    {selectedRegion.localIngredients?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          Local staples:
                        </span>
                        {selectedRegion.localIngredients.slice(0, 5).map((ing) => (
                          <span
                            key={ing}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/85 dark:bg-stone-900/80 border border-orange-200/70 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavoriteRegion(selectedRegion.id)}
                  className={`p-2 rounded-full border transition-colors cursor-pointer shrink-0 ${
                    favoriteRegionIds.includes(selectedRegion.id)
                      ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600"
                      : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-400 hover:text-rose-500"
                  }`}
                  title={
                    favoriteRegionIds.includes(selectedRegion.id)
                      ? "Remove region from saved"
                      : "Save this cuisine region"
                  }
                >
                  <Heart
                    className={`w-4 h-4 ${
                      favoriteRegionIds.includes(selectedRegion.id)
                        ? "fill-rose-500 text-rose-500"
                        : ""
                    }`}
                  />
                </button>
              </div>

              {isLoadingDishes && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-stone-100/80 dark:bg-stone-800/50 border border-stone-200/70 dark:border-stone-700/60 animate-pulse space-y-2.5"
                    >
                      <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-stone-700" />
                      <div className="h-3 w-full rounded bg-stone-200/80 dark:bg-stone-700/80" />
                      <div className="h-3 w-4/5 rounded bg-stone-200/80 dark:bg-stone-700/80" />
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 flex items-center justify-between gap-3">
                  <p className="text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={() => loadDishesForRegion(selectedRegion)}
                    className="text-xs font-bold text-rose-700 dark:text-rose-300 underline cursor-pointer shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!isLoadingDishes && dishes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {dishes.map((dish) => (
                    <button
                      key={dish.name}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => onSelectDish(dish, selectedRegion)}
                      className="group text-left p-4 rounded-2xl bg-white dark:bg-stone-900 hover:bg-orange-50/70 dark:hover:bg-orange-950/30 border border-stone-200/90 dark:border-stone-800 hover:border-orange-300 dark:hover:border-orange-700/70 shadow-2xs hover:shadow-md hover:shadow-orange-950/5 transition-all cursor-pointer disabled:opacity-50 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <span className="text-sm font-extrabold text-stone-900 dark:text-stone-100 group-hover:text-orange-700 dark:group-hover:text-orange-300 transition-colors">
                          {dish.name}
                        </span>
                        <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                          {dish.description}
                        </p>
                      </div>
                      <div className="pt-1.5 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-stone-400 dark:text-stone-500">
                          {selectedRegion.region || selectedRegion.country}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 dark:text-orange-400">
                          <span>Cook this dish</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
