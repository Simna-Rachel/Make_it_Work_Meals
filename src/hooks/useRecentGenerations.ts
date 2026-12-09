"use client";

import { useState, useEffect, useCallback } from "react";
import { GenerationFilters, Recipe } from "@/types/recipe";

export interface RecentGeneration {
  id: string;
  filters: GenerationFilters;
  recipes: Recipe[];
  createdAt: number;
}

const RECENT_STORAGE_KEY = "miw-recent-generations";
const MAX_RECENT = 3;

export function useRecentGenerations() {
  const [recentGenerations, setRecentGenerations] = useState<RecentGeneration[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed
            .filter(
              (item) =>
                item &&
                item.filters &&
                Array.isArray(item.recipes) &&
                item.recipes.length > 0
            )
            .slice(0, MAX_RECENT);
          setRecentGenerations(valid);
        }
      }
    } catch {
      // Ignore malformed localStorage data
    }
  }, []);

  const addGeneration = useCallback((filters: GenerationFilters, recipes: Recipe[]) => {
    if (!recipes || recipes.length === 0) return;

    const entry: RecentGeneration = {
      id: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      filters,
      recipes,
      createdAt: Date.now(),
    };

    setRecentGenerations((prev) => {
      const next = [entry, ...prev].slice(0, MAX_RECENT);
      try {
        window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const clearRecentGenerations = useCallback(() => {
    setRecentGenerations([]);
    try {
      window.localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    recentGenerations,
    addGeneration,
    clearRecentGenerations,
  };
}
