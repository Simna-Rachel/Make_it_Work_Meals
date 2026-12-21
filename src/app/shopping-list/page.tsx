"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { CookingBar } from "@/components/ui/CookingBar";
import { useFavorites } from "@/hooks/useFavorites";
import { useShoppingList } from "@/hooks/useShoppingList";
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckCheck,
  Copy,
  CheckCircle2,
} from "lucide-react";

export default function ShoppingListPage() {
  const { favorites } = useFavorites();
  const {
    items,
    uncheckedCount,
    addItems,
    toggleItem,
    removeItem,
    clearChecked,
    clearAll,
  } = useShoppingList();

  const [newItem, setNewItem] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    addItems([newItem], "Custom");
    setNewItem("");
  };

  const handleCopy = () => {
    const unchecked = items.filter((i) => !i.checked);
    const text = `Shopping List\n\n${unchecked
      .map((i) => `• ${i.text}`)
      .join("\n")}\n\n— Make It Work`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar favoritesCount={favorites.length} />

      <main className="flex-1 pb-24">
        <div className="w-full max-w-2xl mx-auto px-4 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-amber-700 dark:text-amber-400" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
                  Shopping List
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                  {uncheckedCount} item{uncheckedCount === 1 ? "" : "s"} remaining
                </p>
              </div>
            </div>

            {items.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {/* Add Item Form */}
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add groceries, fruits, or staples..."
              className="flex-1 px-4 py-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] focus:border-amber-500 text-sm text-stone-900 dark:text-stone-100 outline-none"
            />
            <button
              type="submit"
              disabled={!newItem.trim()}
              className="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {items.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center space-y-2">
              <ShoppingCart className="w-8 h-8 text-stone-300 dark:text-stone-600 mx-auto" />
              <h2 className="text-base font-bold text-stone-800 dark:text-stone-200">
                Your shopping list is empty
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                Add items manually above or click &quot;Add Missing to List&quot; inside any drink recipe.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                    item.checked
                      ? "bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 text-stone-400 line-through"
                      : "bg-[var(--card-bg)] border-[var(--card-border)] text-stone-800 dark:text-stone-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="flex items-center gap-3 flex-1 text-left cursor-pointer"
                  >
                    <div
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                        item.checked
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-stone-300 dark:border-stone-600"
                      }`}
                    >
                      {item.checked && <CheckCheck className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.text}</p>
                      {item.source && (
                        <p className="text-[11px] text-stone-400 dark:text-stone-500">
                          From: {item.source}
                        </p>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {items.some((i) => i.checked) && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={clearChecked}
                    className="text-xs font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                  >
                    Remove checked items
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <CookingBar />
    </div>
  );
}
