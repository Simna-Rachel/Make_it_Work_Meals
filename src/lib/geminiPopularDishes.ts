import { callGeminiWithFallback } from "@/lib/gemini";

export interface PopularDish {
  name: string;
  description: string;
  cuisine: string;
  ingredients: string[];
  badge?: "Trending" | "Popular this week" | "Regional Gem";
}

export const FALLBACK_POPULAR_DISHES: PopularDish[] = [
  {
    name: "Creamy Tuscan Garlic Pasta",
    description: "Silky pasta tossed in roasted garlic, sun-dried tomatoes, and wilted spinach.",
    cuisine: "Italian",
    ingredients: ["Pasta", "Garlic", "Tomatoes", "Spinach", "Cheese"],
    badge: "Popular this week",
  },
  {
    name: "Crispy Sesame Ginger Tofu Bowl",
    description: "Golden seared tofu over steamed rice with caramelized ginger-soy glaze.",
    cuisine: "Asian",
    ingredients: ["Tofu", "Rice", "Soy Sauce", "Ginger", "Sesame Oil"],
    badge: "Trending",
  },
  {
    name: "Smoky Chickpea Shakshuka",
    description: "Warm spiced tomato sauce simmered with chickpeas, bell peppers, and herbs.",
    cuisine: "Middle Eastern",
    ingredients: ["Chickpeas", "Tomatoes", "Bell Pepper", "Garlic", "Onions"],
  },
  {
    name: "Chiang Mai Khao Soi",
    description: "Velvety turmeric-coconut curry noodles topped with crispy shallots and lime.",
    cuisine: "Thai",
    ingredients: ["Noodles", "Coconut Milk", "Garlic", "Onions", "Lime"],
    badge: "Regional Gem",
  },
  {
    name: "Street-Style Chicken Tacos",
    description: "Zesty lime-marinated chicken tucked into warm tortillas with crisp onions.",
    cuisine: "Mexican",
    ingredients: ["Chicken", "Onions", "Lime", "Bell Pepper", "Garlic"],
    badge: "Popular this week",
  },
  {
    name: "Kerala Coconut Vegetable Stew",
    description: "Fragrant coconut milk simmered with curry leaves, ginger, carrots, and potatoes.",
    cuisine: "Indian",
    ingredients: ["Potatoes", "Carrots", "Coconut Milk", "Ginger", "Onions"],
    badge: "Regional Gem",
  },
  {
    name: "Sicilian Pasta alla Norma",
    description: "Tender roasted eggplant folded into rich garlic-basil tomato sauce with pasta.",
    cuisine: "Italian",
    ingredients: ["Pasta", "Eggplant", "Tomatoes", "Garlic", "Basil"],
  },
  {
    name: "Crispy Savory Okonomiyaki",
    description: "Golden Japanese cabbage pancake drizzled with tangy-sweet glaze and scallions.",
    cuisine: "Japanese",
    ingredients: ["Cabbage", "Eggs", "Flour", "Green Onions", "Soy Sauce"],
    badge: "Regional Gem",
  },
  {
    name: "Peruvian Lomo Saltado",
    description: "High-heat wok-seared strips with blistered tomatoes, onions, and crisp potatoes.",
    cuisine: "Peruvian",
    ingredients: ["Potatoes", "Tomatoes", "Onions", "Soy Sauce", "Garlic"],
    badge: "Trending",
  },
  {
    name: "Spiced Ethiopian Misir Wot",
    description: "Deeply comforting red lentils slow-simmered with berbere, garlic, and warm spices.",
    cuisine: "Ethiopian",
    ingredients: ["Red Lentils", "Onions", "Garlic", "Tomatoes", "Ginger"],
  },
  {
    name: "Garlic-Butter Lemon Herb Shrimp",
    description: "Juicy pan-seared shrimp finished with bright lemon zest and fresh parsley.",
    cuisine: "Mediterranean",
    ingredients: ["Shrimp", "Garlic", "Lemon", "Butter", "Olive Oil"],
  },
  {
    name: "Seoul Kimchi Fried Rice",
    description: "Savory caramelized kimchi tossed with sizzling rice, sesame oil, and a runny egg.",
    cuisine: "Korean",
    ingredients: ["Rice", "Kimchi", "Eggs", "Sesame Oil", "Green Onions"],
    badge: "Trending",
  },
];

export function getShuffledFallbackDishes(count = 6): PopularDish[] {
  const copy = [...FALLBACK_POPULAR_DISHES];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

const INSPIRATION_ANGLES = [
  "street-food favorites & comforting weeknight bowls",
  "vibrant coastal plates & cozy regional classics",
  "crispy skillet dishes & aromatic spiced stews",
  "modern fusion hits & beloved traditional home-cooking",
];

export async function fetchPopularDishesFromGemini(
  dietary: string[] = [],
  explicitApiKey?: string
): Promise<PopularDish[]> {
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    return getShuffledFallbackDishes(6);
  }

  const activeDietary = dietary.filter((d) => d && d !== "None");
  const dietaryLine =
    activeDietary.length > 0
      ? `All 6 dishes MUST strictly fit these dietary preferences: ${activeDietary.join(", ")}.`
      : "Include a diverse mix of crowd-pleasing world cuisines.";

  const randomSeed = Math.random().toString(36).slice(2, 8);
  const angle =
    INSPIRATION_ANGLES[Math.floor(Math.random() * INSPIRATION_ANGLES.length)];

  const prompt = `Suggest 6 fresh, appetizing home-cooked dishes [session:${randomSeed}, focus:${angle}].
${dietaryLine}

VARIETY RULES:
- Include 3 classic popular crowd-pleasers and 3 interesting regional or lesser-known gems from around the world.
- Use 6 DIFFERENT cuisines (no repeated cuisines).
- Avoid repeating the same generic dishes; keep the selection fresh and exciting.
- Assign a "badge" to 3 or 4 of the dishes: use "Trending", "Popular this week", or "Regional Gem" (leave "badge" null for the rest).

Return ONLY a valid JSON array of 6 objects with this exact structure:
[
  {
    "name": "Short appetizing dish name",
    "description": "1 short, appetizing sentence (12-20 words) describing flavor and texture.",
    "cuisine": "Cuisine name",
    "ingredients": ["4 to 5 core ingredients"],
    "badge": "Trending"
  }
]`;

  try {
    const rawText = await callGeminiWithFallback(
      apiKey,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.95,
          topP: 0.95,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
        },
      },
      { timeoutMs: 45000, retries: 1 }
    );

    let cleaned = rawText.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
    }

    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getShuffledFallbackDishes(6);
    }

    const validBadges = new Set(["Trending", "Popular this week", "Regional Gem"]);

    return parsed.slice(0, 6).map((item, idx) => {
      const fallback = FALLBACK_POPULAR_DISHES[idx % FALLBACK_POPULAR_DISHES.length];
      const badgeVal =
        typeof item.badge === "string" && validBadges.has(item.badge)
          ? (item.badge as PopularDish["badge"])
          : undefined;

      return {
        name: String(item.name || fallback.name),
        description: String(item.description || fallback.description),
        cuisine: String(item.cuisine || fallback.cuisine),
        ingredients:
          Array.isArray(item.ingredients) && item.ingredients.length > 0
            ? item.ingredients.map(String)
            : fallback.ingredients,
        badge: badgeVal,
      };
    });
  } catch (err) {
    console.warn("Popular dishes Gemini call failed, using curated fallback:", err);
    return getShuffledFallbackDishes(6);
  }
}
