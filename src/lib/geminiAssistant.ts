import { Recipe } from "@/types/recipe";
import { callGeminiWithFallback } from "@/lib/gemini";
import { scaleIngredient } from "@/lib/scaleIngredient";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export async function askRecipeAssistant(params: {
  recipe: Recipe;
  servings?: number;
  question: string;
  history?: AssistantMessage[];
  explicitApiKey?: string;
}): Promise<string> {
  const { recipe, servings, question, history = [], explicitApiKey } = params;
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY_MISSING: The server environment variable GEMINI_API_KEY is not configured. Please add GEMINI_API_KEY to .env.local."
    );
  }

  const baseServings = recipe.servings && recipe.servings > 0 ? recipe.servings : 2;
  const activeServings = servings && servings > 0 ? servings : baseServings;
  const scaledIngredients = recipe.ingredients.map((ing) =>
    scaleIngredient(ing, activeServings, baseServings)
  );

  const systemPrompt = [
    "You are a friendly, practical culinary AI assistant embedded in a recipe view.",
    "Answer the user's questions specifically based on the recipe below. Be concise, clear, and actionable (keep replies under 120 words unless asked for more detail).",
    "You can help with ingredient substitutions (respecting any dietary tags), adjusting spice/sweetness/flavor, clarifying cooking steps, timing or equipment alternatives, and storage/reheating tips.",
    "If the user asks something completely unrelated to cooking or this recipe, politely guide them back to questions about the recipe.",
    "",
    `RECIPE TITLE: ${recipe.title}`,
    `DESCRIPTION: ${recipe.description}`,
    recipe.cuisine ? `CUISINE: ${recipe.cuisine}` : null,
    recipe.dietaryTags?.length ? `DIETARY TAGS: ${recipe.dietaryTags.join(", ")}` : null,
    `DIFFICULTY: ${recipe.difficulty} | PREP: ${recipe.prepTime} min | COOK: ${recipe.cookTime} min | TOTAL: ${recipe.totalTime} min`,
    `SERVINGS CURRENTLY VIEWED: ${activeServings} (original recipe: ${baseServings})`,
    `NUTRITION (approx per serving): ${recipe.approximateCalories} kcal, ${recipe.approximateProtein} protein`,
    "",
    `INGREDIENTS (for ${activeServings} servings):`,
    ...scaledIngredients.map((ing) => `- ${ing}`),
    "",
    "INSTRUCTIONS:",
    ...recipe.instructions.map((step, idx) => `${idx + 1}. ${step}`),
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const recentHistory = history.slice(-10).map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const requestBody = {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      ...recentHistory,
      {
        role: "user",
        parts: [{ text: question.trim() }],
      },
    ],
    generationConfig: {
      temperature: 0.65,
      topP: 0.9,
      maxOutputTokens: 450,
    },
  };

  return callGeminiWithFallback(apiKey, requestBody, {
    preferLite: true,
    timeoutMs: 20000,
  });
}
