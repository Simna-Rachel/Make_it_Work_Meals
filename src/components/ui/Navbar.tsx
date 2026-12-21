"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import {
  Heart,
  Utensils,
  GlassWater,
  ShoppingCart,
  Sun,
  Moon,
  History,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { RecentGeneration } from "@/hooks/useRecentGenerations";
import { useDrinkFavorites } from "@/hooks/useDrinkFavorites";
import { useShoppingList } from "@/hooks/useShoppingList";

interface NavbarProps {
  currentView?: "intro" | "form" | "recipes" | "favorites";
  onNavigate?: (view: "intro" | "form" | "recipes" | "favorites") => void;
  favoritesCount?: number;
  recentGenerations?: RecentGeneration[];
  onSelectRecent?: (entry: RecentGeneration) => void;
  hasActiveRecipes?: boolean;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function Navbar({
  currentView,
  onNavigate,
  favoritesCount = 0,
  recentGenerations = [],
  onSelectRecent,
}: NavbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { drinkFavorites } = useDrinkFavorites();
  const { uncheckedCount } = useShoppingList();
  const [recentOpen, setRecentOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRecentOpen(false);
      }
    };
    if (recentOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [recentOpen]);

  const isMealsActive = pathname === "/" && currentView !== "favorites";
  const isDrinksActive = pathname.startsWith("/drinks");
  const isFavoritesActive = pathname.startsWith("/favorites") || currentView === "favorites";
  const isShoppingActive = pathname.startsWith("/shopping-list");

  const totalFavorites = favoritesCount + drinkFavorites.length;

  return (
    <nav className="sticky top-0 z-40 w-full bg-[var(--navbar-bg)] backdrop-blur-md border-b border-[var(--navbar-border)] shadow-xs transition-colors duration-300 print-hide">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        {onNavigate ? (
          <button
            onClick={() => onNavigate("intro")}
            className="group cursor-pointer text-left focus:outline-none shrink-0"
            title="Return to Home"
          >
            <BrandLogo />
          </button>
        ) : (
          <Link href="/" className="group text-left focus:outline-none shrink-0" title="Return to Home">
            <BrandLogo />
          </Link>
        )}

        {/* Primary Section Navigation */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 overflow-x-auto no-scrollbar">
          {/* Meals */}
          {onNavigate && pathname === "/" ? (
            <button
              type="button"
              onClick={() => onNavigate("form")}
              className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isMealsActive
                  ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200 shadow-2xs"
                  : "bg-transparent border-transparent text-stone-700 dark:text-stone-300 hover:bg-orange-50 dark:hover:bg-orange-950/30"
              }`}
            >
              <Utensils className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>Meals</span>
            </button>
          ) : (
            <Link
              href="/?view=form"
              className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all flex items-center gap-1.5 shrink-0 ${
                isMealsActive
                  ? "bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200 shadow-2xs"
                  : "bg-transparent border-transparent text-stone-700 dark:text-stone-300 hover:bg-orange-50 dark:hover:bg-orange-950/30"
              }`}
            >
              <Utensils className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>Meals</span>
            </Link>
          )}

          {/* Drinks */}
          <Link
            href="/drinks"
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all flex items-center gap-1.5 shrink-0 ${
              isDrinksActive
                ? "bg-teal-100 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-200 shadow-2xs"
                : "bg-transparent border-transparent text-stone-700 dark:text-stone-300 hover:bg-teal-50 dark:hover:bg-teal-950/30"
            }`}
          >
            <GlassWater className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Drinks</span>
          </Link>

          {/* Favorites */}
          <Link
            href="/favorites"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all shrink-0 ${
              isFavoritesActive
                ? "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 shadow-2xs"
                : "bg-[var(--card-bg)] border-[var(--card-border)] hover:border-stone-300 dark:hover:border-stone-600 text-stone-700 dark:text-stone-300"
            }`}
            title="Favorite Recipes & Drinks"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform ${
                totalFavorites > 0 ? "fill-rose-500 text-rose-500" : "text-stone-400"
              }`}
            />
            <span className="hidden md:inline">Favorites</span>
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-full font-extrabold leading-none ${
                totalFavorites > 0
                  ? "bg-rose-500 text-white"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400"
              }`}
            >
              {totalFavorites}
            </span>
          </Link>

          {/* Shopping List */}
          <Link
            href="/shopping-list"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all shrink-0 ${
              isShoppingActive
                ? "bg-amber-100 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 shadow-2xs"
                : "bg-[var(--card-bg)] border-[var(--card-border)] hover:border-stone-300 dark:hover:border-stone-600 text-stone-700 dark:text-stone-300"
            }`}
            title="Shopping List"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="hidden md:inline">Shopping List</span>
            {uncheckedCount > 0 && (
              <span className="text-[11px] px-1.5 py-0.5 rounded-full font-extrabold leading-none bg-amber-500 text-white">
                {uncheckedCount}
              </span>
            )}
          </Link>

          {/* Recent Searches Dropdown (Last 3 Generations on Meals) */}
          {recentGenerations.length > 0 && onSelectRecent && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setRecentOpen((prev) => !prev)}
                className={`flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  recentOpen
                    ? "bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300"
                    : "bg-[var(--card-bg)] border-[var(--card-border)] hover:border-stone-300 dark:hover:border-stone-600 text-stone-700 dark:text-stone-300"
                }`}
                title="Restore one of your last 3 recipe generations"
              >
                <History className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                <span className="hidden lg:inline">Recent</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    recentOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {recentOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Last {recentGenerations.length} Generations
                  </div>
                  {recentGenerations.map((entry) => {
                    const ingredientsLabel =
                      entry.filters.ingredients.slice(0, 3).join(", ") +
                      (entry.filters.ingredients.length > 3
                        ? ` +${entry.filters.ingredients.length - 3}`
                        : "");
                    const dishTitles = entry.recipes.map((r) => r.title).join(" • ");

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          onSelectRecent(entry);
                          setRecentOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-orange-50/80 dark:hover:bg-orange-950/30 border border-transparent hover:border-orange-200/80 dark:hover:border-orange-800/50 transition-all cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                            {ingredientsLabel || "Custom Recipe Search"}
                          </span>
                          <span className="text-[10px] font-medium text-stone-400 dark:text-stone-500 shrink-0">
                            {formatRelativeTime(entry.createdAt)}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-1">
                          {dishTitles}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            suppressHydrationWarning
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-orange-300 dark:hover:border-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/40 text-stone-600 dark:text-stone-300 transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-stone-500" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
