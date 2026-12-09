import { callGeminiWithFallback } from "@/lib/gemini";

export interface PopularDish {
  name: string;
  description: string;
  cuisine: string;
  ingredients: string[];
}

export const FALLBACK_POPULAR_DISHES: PopularDish[] = [
  {
    name: "Creamy Tuscan Garlic Pasta",
    description: "Silky pasta tossed in roasted garlic, sun-dried tomatoes, and wilted spinach.",
    cuisine: "Italian",
    ingredients: ["Pasta", "Garlic", "Tomatoes", "Spinach", "Cheese"],
  },
  {
    name: "Crispy Sesame Ginger Tofu Bowl",
    description: "Golden seared tofu over steamed rice with caramelized ginger-soy glaze.",
    cuisine: "Asian",
    ingredients: ["Tofu", "Rice", "Soy Sauce", "Ginger", "Sesame Oil"],
  },
  {
    name: "Smoky Chickpea Shakshuka",
    description: "Warm spiced tomato sauce simmered with chickpeas, bell peppers, and herbs.",
    cuisine: "Middle Eastern",
    ingredients: ["Chickpeas", "Tomatoes", "Bell Pepper", "Garlic", "Onions"],
  },
  {
    name: "Herb-Butter Garlic Shrimp Skillet",
    description: "Juicy pan-seared shrimp finished with bright lemon zest and fresh parsley.",
    cuisine: "Mediterranean",
    ingredients: ["Shrimp", "Garlic", "Lemon", "Butter", "Olive Oil"],
  },
  {
    name: "Street-Style Chicken Tacos",
    description: "Zesty lime-marinated chicken tucked into warm tortillas with crisp onions.",
    cuisine: "Mexican",
    ingredients: ["Chicken", "Onions", "Lime", "Bell Pepper", "Garlic"],
  },
  {
    name: "Golden Vegetable Curry",
    description: "Velvety coconut-spiced vegetables simmered until tender and deeply aromatic.",
    cuisine: "Indian",
    ingredients: ["Potatoes", "Carrots", "Onions", "Tomatoes", "Garlic"],
  },
];

export async function fetchPopularDishesFromGemini(
  dietary: string[] = [],
  explicitApiKey?: string
): Promise<PopularDish[]> {
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    return FALLBACK_POPULAR_DISHES;
  }

  const activeDietary = dietary.filter((d) => d && d !== "None");
  const dietaryLine =
    activeDietary.length > 0
      ? `All 6 dishes MUST strictly fit these dietary preferences: ${activeDietary.join(", ")}.`
      : "Include a diverse mix of crowd-pleasing world cuisines.";

  const prompt = `Suggest 6 popular, approachable home-cooked dishes from different cuisines.
${dietaryLine}

Return ONLY a valid JSON array of 6 objects with this exact structure:
[
  {
    "name": "Short appetizing dish name",
    "description": "1 short, appetizing sentence (12-20 words) describing flavor and texture.",
    "cuisine": "Cuisine name",
    "ingredients": ["4 to 5 core ingredients"]
  }
]`;

  const rawText = await callGeminiWithFallback(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      responseMimeType: "application/json",
    },
  });

  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
  }

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return FALLBACK_POPULAR_DISHES;
  }

  return parsed.slice(0, 6).map((item, idx) => ({
    name: String(item.name || FALLBACK_POPULAR_DISHES[idx % FALLBACK_POPULAR_DISHES.length].name),
    description: String(
      item.description || FALLBACK_POPULAR_DISHES[idx % FALLBACK_POPULAR_DISHES.length].description
    ),
    cuisine: String(item.cuisine || "World Kitchen"),
    ingredients: Array.isArray(item.ingredients) && item.ingredients.length > 0
      ? item.ingredients.map(String)
      : FALLBACK_POPULAR_DISHES[idx % FALLBACK_POPULAR_DISHES.length].ingredients,
  }));
}
