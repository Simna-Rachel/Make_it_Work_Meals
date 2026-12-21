import { DrinkGenerationFilters, DrinkRecipe } from "@/types/drink";
import { Recipe } from "@/types/recipe";
import { callGeminiWithFallback } from "@/lib/gemini";

function cleanJsonText(rawText: string): string {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
  }
  return cleaned;
}

function parseDrinkArray(
  rawText: string,
  servingsFallback: number,
  maxCount: number,
  pairedWithMeal?: string
): DrinkRecipe[] {
  const parsed = JSON.parse(cleanJsonText(rawText));
  const arrayData = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.drinks)
    ? parsed.drinks
    : [];

  if (arrayData.length === 0) {
    throw new Error("Invalid drink response format received from Gemini.");
  }

  return arrayData.slice(0, maxCount).map((item: Record<string, unknown>, index: number) => {
    const title = String(item.title || `Signature Drink #${index + 1}`);
    const titleSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 25);

    return {
      id: `drk_${titleSlug}_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 7)}`,
      title,
      description: String(
        item.description || "A refreshing, handcrafted beverage tailored to your ingredients."
      ),
      originNote:
        typeof item.originNote === "string" && item.originNote.trim()
          ? item.originNote.trim()
          : undefined,
      drinkType: String(item.drinkType || "Other"),
      ingredients: Array.isArray(item.ingredients) ? item.ingredients.map(String) : [],
      instructions: Array.isArray(item.instructions) ? item.instructions.map(String) : [],
      prepTime: Number(item.prepTime) || 5,
      servings: Number(item.servings) || servingsFallback,
      approximateCalories: Number(item.approximateCalories) || 140,
      flavorTags: Array.isArray(item.flavorTags) ? item.flavorTags.map(String) : [],
      missingIngredients: Array.isArray(item.missingIngredients)
        ? item.missingIngredients.map(String)
        : [],
      pairedWithMeal,
    };
  });
}

export async function fetchDrinksFromGemini(
  filters: DrinkGenerationFilters,
  explicitApiKey?: string
): Promise<{ drinks: DrinkRecipe[] }> {
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY_MISSING: The server environment variable GEMINI_API_KEY is not configured. Please add GEMINI_API_KEY to your .env.local file."
    );
  }

  const targetServings = filters.servings && filters.servings > 0 ? filters.servings : 1;
  const typesText =
    filters.drinkTypes.length > 0
      ? filters.drinkTypes.join(", ")
      : "Any refreshing or cozy beverage style (Juice, Smoothie, Shake, Lemonade / Cooler, Mocktail, or Hot Drink)";
  const prefsText =
    filters.preferences.length > 0 ? filters.preferences.join(", ") : "Balanced and flavorful";

  const prompt = `You are a creative master mixologist, barista, and beverage craftsman.
Create 3 DISTINCT, delicious non-alcoholic drink recipes using the user's available ingredients.

USER INVENTORY & PREFERENCES:
- Available Ingredients: ${filters.ingredients.join(", ")}
- Requested Drink Types: ${typesText}
- Flavor / Style Preferences: ${prefsText}
- Target Servings: ${targetServings}
${filters.specialNotes ? `- Special Notes: "${filters.specialNotes}"` : ""}

RULES:
1. Center each drink on the listed ingredients. You may include 1-2 basic staples (ice, water, honey, lemon juice, etc.) in "missingIngredients" if needed.
2. Make all 3 drinks noticeably different in texture, presentation, or flavor balance.
3. Return ONLY a valid JSON array of 3 objects with this structure:
[
  {
    "title": "Creative Drink Name",
    "description": "1-2 appetizing sentences describing flavor, texture, and aroma.",
    "originNote": "One brief cultural or inspiration note (optional).",
    "drinkType": "One of: Juice, Smoothie, Shake, Lemonade / Cooler, Mocktail, Hot Drink, Other",
    "ingredients": ["1 cup cold almond milk", "1 ripe banana, sliced"],
    "instructions": ["Step 1 with clear technique and timing.", "Step 2 with garnish/serving tip."],
    "prepTime": 5,
    "approximateCalories": 160,
    "flavorTags": ["Refreshing", "Creamy"],
    "missingIngredients": []
  }
]`;

  const rawText = await callGeminiWithFallback(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.9,
      topP: 0.95,
      responseMimeType: "application/json",
    },
  });

  const drinks = parseDrinkArray(rawText, targetServings, 3);
  return { drinks };
}

export async function fetchPairedDrinksFromGemini(
  recipe: Recipe,
  preference = "Any",
  explicitApiKey?: string
): Promise<{ drinks: DrinkRecipe[] }> {
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY_MISSING: The server environment variable GEMINI_API_KEY is not configured. Please add GEMINI_API_KEY to your .env.local file."
    );
  }

  const prompt = `You are a culinary sommelier and non-alcoholic beverage pairing expert.
Suggest 2 distinct, complementary non-alcoholic drinks that pair wonderfully with this specific meal.

MEAL DETAILS:
- Title: ${recipe.title}
- Description: ${recipe.description}
- Cuisine: ${recipe.cuisine || "General"}
- Dietary Tags: ${recipe.dietaryTags?.length ? recipe.dietaryTags.join(", ") : "None"}
- Key Ingredients: ${recipe.ingredients.slice(0, 8).join("; ")}

USER PAIRING PREFERENCE: ${preference || "Any"}

RULES:
1. Explain why each drink balances the dish (cutting richness, cooling spice, echoing aromatics, etc.) in the description.
2. Respect the meal's dietary tags if any (e.g. keep vegan/dairy-free if the meal is vegan/dairy-free).
3. Return ONLY a valid JSON array of 2 objects with this structure:
[
  {
    "title": "Drink Name",
    "description": "1-2 sentences explaining the flavor and why it pairs well with ${recipe.title}.",
    "originNote": "Brief cultural/pairing note.",
    "drinkType": "One of: Juice, Smoothie, Shake, Lemonade / Cooler, Mocktail, Hot Drink, Other",
    "ingredients": ["Exact quantity + ingredient"],
    "instructions": ["Clear step 1", "Clear step 2"],
    "prepTime": 5,
    "approximateCalories": 110,
    "flavorTags": ["Refreshing"],
    "missingIngredients": ["any extra item needed"]
  }
]`;

  const rawText = await callGeminiWithFallback(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      topP: 0.95,
      responseMimeType: "application/json",
    },
  });

  const drinks = parseDrinkArray(rawText, recipe.servings || 2, 2, recipe.title);
  return { drinks };
}
