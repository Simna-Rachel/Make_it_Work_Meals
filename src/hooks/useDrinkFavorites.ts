"use client";

import { useState, useEffect, useCallback } from "react";
import { DrinkRecipe } from "@/types/drink";

const DRINK_FAVORITES_KEY = "make_it_work_drinks_favorites";
const SYNC_EVENT = "miw-drink-favorites-sync";

function readDrinkFavorites(): DrinkRecipe[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DRINK_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDrinkFavorites(items: DrinkRecipe[]) {
  try {
    window.localStorage.setItem(DRINK_FAVORITES_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useDrinkFavorites() {
  const [drinkFavorites, setDrinkFavorites] = useState<DrinkRecipe[]>([]);

  useEffect(() => {
    setDrinkFavorites(readDrinkFavorites());

    const handleSync = () => setDrinkFavorites(readDrinkFavorites());
    window.addEventListener("storage", handleSync);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, []);

  const isDrinkFavorite = useCallback(
    (target: string | DrinkRecipe) => {
      const id = typeof target === "string" ? target : target.id;
      const title = typeof target === "string" ? "" : target.title.trim().toLowerCase();
      return drinkFavorites.some(
        (d) =>
          (id && d.id === id) ||
          (title && d.title.trim().toLowerCase() === title)
      );
    },
    [drinkFavorites]
  );

  const toggleDrinkFavorite = useCallback((drink: DrinkRecipe) => {
    const current = readDrinkFavorites();
    const normTitle = drink.title.trim().toLowerCase();
    const exists = current.some(
      (d) => d.id === drink.id || d.title.trim().toLowerCase() === normTitle
    );

    const next = exists
      ? current.filter(
          (d) => d.id !== drink.id && d.title.trim().toLowerCase() !== normTitle
        )
      : [drink, ...current];

    setDrinkFavorites(next);
    writeDrinkFavorites(next);
  }, []);

  const removeDrinkFavorite = useCallback((id: string) => {
    const next = readDrinkFavorites().filter((d) => d.id !== id);
    setDrinkFavorites(next);
    writeDrinkFavorites(next);
  }, []);

  const clearAllDrinkFavorites = useCallback(() => {
    setDrinkFavorites([]);
    writeDrinkFavorites([]);
  }, []);

  return {
    drinkFavorites,
    isDrinkFavorite,
    toggleDrinkFavorite,
    removeDrinkFavorite,
    clearAllDrinkFavorites,
  };
}
