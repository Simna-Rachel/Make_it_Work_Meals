"use client";

import { useState, useEffect, useCallback } from "react";

export interface StoredShoppingItem {
  id: string;
  text: string;
  checked: boolean;
  source?: string; // e.g. "Mango Cooler" or "Custom"
}

const SHOPPING_LIST_KEY = "make_it_work_shopping_list";
const SYNC_EVENT = "miw-shopping-list-sync";

function readShoppingList(): StoredShoppingItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SHOPPING_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeShoppingList(items: StoredShoppingItem[]) {
  try {
    window.localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function useShoppingList() {
  const [items, setItems] = useState<StoredShoppingItem[]>([]);

  useEffect(() => {
    setItems(readShoppingList());

    const handleSync = () => setItems(readShoppingList());
    window.addEventListener("storage", handleSync);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, []);

  const addItems = useCallback((texts: string[], source?: string): number => {
    const current = readShoppingList();
    const existingKeys = new Set(current.map((i) => i.text.trim().toLowerCase()));
    const additions: StoredShoppingItem[] = [];

    for (const rawText of texts) {
      const clean = rawText.trim();
      const key = clean.toLowerCase();
      if (clean && !existingKeys.has(key)) {
        existingKeys.add(key);
        additions.push({
          id: `shop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          text: clean,
          checked: false,
          source,
        });
      }
    }

    if (additions.length > 0) {
      const next = [...additions, ...current];
      setItems(next);
      writeShoppingList(next);
    }
    return additions.length;
  }, []);

  const toggleItem = useCallback((id: string) => {
    const next = readShoppingList().map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setItems(next);
    writeShoppingList(next);
  }, []);

  const removeItem = useCallback((id: string) => {
    const next = readShoppingList().filter((item) => item.id !== id);
    setItems(next);
    writeShoppingList(next);
  }, []);

  const clearChecked = useCallback(() => {
    const next = readShoppingList().filter((item) => !item.checked);
    setItems(next);
    writeShoppingList(next);
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    writeShoppingList([]);
  }, []);

  return {
    items,
    uncheckedCount: items.filter((i) => !i.checked).length,
    addItems,
    toggleItem,
    removeItem,
    clearChecked,
    clearAll,
  };
}
