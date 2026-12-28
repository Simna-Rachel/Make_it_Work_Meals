"use client";

import React, { useState, useEffect, useRef } from "react";
import { Recipe } from "@/types/recipe";
import { Bot, Send, Sparkles, Loader2, AlertCircle, RotateCcw } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface RecipeAssistantProps {
  recipe: Recipe;
  servings: number;
}

const QUICK_PROMPTS = [
  "What can I substitute if I'm missing an ingredient?",
  "How can I make this spicier or milder?",
  "Can you clarify the trickiest step?",
  "How should I store and reheat leftovers?",
];

const THINKING_PHRASES = [
  "Checking your recipe...",
  "Cooking up a helpful answer...",
  "Almost ready...",
];

export function RecipeAssistant({ recipe, servings }: RecipeAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingIdx, setThinkingIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLoading) {
      setThinkingIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setThinkingIdx((prev) => (prev + 1) % THINKING_PHRASES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages, isLoading]);

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/recipe-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipe,
          servings,
          question: trimmed,
          history: historySnapshot,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.answer) {
        throw new Error(data?.error || "Could not get an answer right now.");
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.answer }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askQuestion(input);
  };

  return (
    <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-stone-800 print-hide">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center">
            <Bot className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <span>Recipe AI Assistant</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Ask about substitutions, spice level, or any step in this recipe
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="text-xs font-semibold text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 flex items-center gap-1 cursor-pointer"
            title="Clear conversation"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/30 p-3.5 space-y-3">
        {/* Quick Suggestion Chips */}
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => askQuestion(prompt)}
                className="text-left text-xs font-medium px-3 py-1.5 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-orange-300 dark:hover:border-orange-700 hover:text-orange-700 dark:hover:text-orange-300 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Chat History */}
        {(messages.length > 0 || isLoading) && (
          <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-orange-600 text-white rounded-2xl rounded-br-sm font-medium shadow-2xs"
                      : "bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 border border-stone-200/80 dark:border-stone-700/80 rounded-2xl rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start items-end gap-2">
                <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-950/70 border border-orange-200 dark:border-orange-800/60 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-700/80 text-stone-600 dark:text-stone-300 text-xs flex items-center gap-2.5 shadow-2xs">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 dot-bounce-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 dot-bounce-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 dot-bounce-3" />
                  </div>
                  <span className="font-medium">{THINKING_PHRASES[thinkingIdx]}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about this recipe..."
            disabled={isLoading}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-stone-300 dark:disabled:bg-stone-700 text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            aria-label="Send question"
            title="Send question"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
