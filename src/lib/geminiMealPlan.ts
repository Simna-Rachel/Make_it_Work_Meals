import { MealPlanFilters, WeeklyMealPlan, MealPlanDay } from "@/types/mealPlan";
import { callGeminiWithFallback } from "@/lib/gemini";

export interface GenerateMealPlanResponse {
  mealPlan: WeeklyMealPlan;
  isMock?: boolean;
  error?: string;
}

export async function fetchMealPlanFromGemini(
  filters: MealPlanFilters,
  explicitApiKey?: string
): Promise<GenerateMealPlanResponse> {
  const apiKey = explicitApiKey?.trim() || process.env.GEMINI_API_KEY || "";

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY_MISSING: The server environment variable GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in .env.local."
    );
  }

  const prompt = buildMealPlanPrompt(filters);

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.75,
      topP: 0.9,
      maxOutputTokens: filters.mealScope === "full" ? 3600 : 2600,
      responseMimeType: "application/json",
    },
  };

  const rawText = await callGeminiWithFallback(apiKey, requestBody, {
    timeoutMs: 70000,
    retries: 1,
  });

  const mealPlan = parseGeminiMealPlanJson(rawText, filters);
  return { mealPlan };
}

function buildMealPlanPrompt(filters: MealPlanFilters): string {
  const {
    ingredients,
    dietary,
    cuisine,
    durationDays,
    mealScope,
    servings,
    strictMode,
    specialNotes,
  } = filters;

  const dietaryDirective =
    dietary && dietary.length > 0 && !dietary.includes("None")
      ? `STRICT DIETARY RESTRICTIONS: Must comply 100% with: ${dietary.join(", ")}.`
      : "Dietary restrictions: None.";

  const cuisineDirective =
    cuisine && cuisine !== "Any"
      ? `Theme cuisine: Focus predominantly on ${cuisine} inspired cooking with creative variety.`
      : "No single cuisine: provide a delightful mix of comfortable global culinary styles throughout the week.";

  const specialNotesDirective =
    specialNotes && specialNotes.trim()
      ? `- USER'S SPECIAL INSTRUCTIONS: "${specialNotes.trim()}". Follow these instructions carefully across the plan!`
      : "";

  return `Create a practical, low-waste ${durationDays}-day Weekly Meal Plan as raw JSON.

SETTINGS:
- Pantry: ${ingredients.length > 0 ? ingredients.join(", ") : "Standard pantry staples"}
- ${dietaryDirective}
- ${cuisineDirective}
- Servings: ${servings}
${specialNotesDirective ? `${specialNotesDirective}\n` : ""}- Strictness: ${strictMode ? "Use listed ingredients only" : "Use listed ingredients + common staples"}
- Meals: ${mealScope === "full" ? "Breakfast, Lunch, Dinner" : "Lunch and Dinner"}

CONCISENESS RULES (important for speed):
- Keep "summary" to 1-2 short sentences.
- Keep each meal "description" to 1 short sentence (8-14 words).
- Keep "keyIngredients" to 3-5 items and "quickInstructions" to 2 concise steps.
- Keep "chefTip" to 1 short sentence per day.

JSON SCHEMA:
{
  "title": "Creative ${durationDays}-Day Meal Plan",
  "summary": "1-2 short sentences.",
  "weeklyShoppingList": ["item with quantity"],
  "pantryItemsUsed": ["pantry item"],
  "days": [
    {
      "dayNumber": 1,
      "dayName": "Day 1 (Monday)",
      "focusTheme": "Short theme",
      "chefTip": "1 short prep tip.",
      "meals": {
        ${mealScope === "full" ? `"breakfast": { "mealType": "Breakfast", "title": "Dish Name", "prepTime": 5, "cookTime": 10, "totalTime": 15, "description": "Short 1-sentence description", "keyIngredients": ["item 1", "item 2"], "quickInstructions": ["Step 1", "Step 2"] },` : ""}
        "lunch": {
          "mealType": "Lunch",
          "title": "Dish Name",
          "prepTime": 10,
          "cookTime": 15,
          "totalTime": 25,
          "description": "Short 1-sentence description",
          "keyIngredients": ["item 1", "item 2"],
          "quickInstructions": ["Step 1", "Step 2"]
        },
        "dinner": {
          "mealType": "Dinner",
          "title": "Dish Name",
          "prepTime": 10,
          "cookTime": 20,
          "totalTime": 30,
          "description": "Short 1-sentence description",
          "keyIngredients": ["item 1", "item 2"],
          "quickInstructions": ["Step 1", "Step 2"]
        }
      }
    }
  ]
}

Include exactly ${durationDays} days. Return ONLY raw JSON.`;
}

function parseGeminiMealPlanJson(rawText: string, filters: MealPlanFilters): WeeklyMealPlan {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
  }

  const parsed = JSON.parse(cleaned);

  const days: MealPlanDay[] = (parsed.days || []).map((dayData: any, idx: number) => {
    const dayNumber = Number(dayData.dayNumber) || idx + 1;
    const defaultDayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const dayName = dayData.dayName || `Day ${dayNumber} (${defaultDayNames[(dayNumber - 1) % 7]})`;

    const cleanMeal = (meal: any, defaultType: "Breakfast" | "Lunch" | "Dinner") => {
      if (!meal) return undefined;
      const prep = Number(meal.prepTime) || 10;
      const cook = Number(meal.cookTime) || 15;
      return {
        mealType: defaultType,
        title: meal.title || `${defaultType} Idea`,
        prepTime: prep,
        cookTime: cook,
        totalTime: Number(meal.totalTime) || prep + cook,
        description: meal.description || "A delicious home-cooked meal.",
        keyIngredients: Array.isArray(meal.keyIngredients) ? meal.keyIngredients : [],
        quickInstructions: Array.isArray(meal.quickInstructions) ? meal.quickInstructions : [],
      };
    };

    return {
      dayNumber,
      dayName,
      focusTheme: dayData.focusTheme || "Balanced Kitchen Creations",
      chefTip: dayData.chefTip || "Keep prep simple by washing and chopping ingredients ahead.",
      meals: {
        breakfast: dayData.meals?.breakfast
          ? cleanMeal(dayData.meals.breakfast, "Breakfast")
          : undefined,
        lunch: cleanMeal(dayData.meals?.lunch, "Lunch") || {
          mealType: "Lunch",
          title: "Quick Garden Lunch",
          prepTime: 10,
          cookTime: 15,
          totalTime: 25,
          description: "A nourishing midday plate.",
          keyIngredients: filters.ingredients.slice(0, 3),
          quickInstructions: ["Combine ingredients in a skillet.", "Season to taste and serve."],
        },
        dinner: cleanMeal(dayData.meals?.dinner, "Dinner") || {
          mealType: "Dinner",
          title: "Comfort Evening Plate",
          prepTime: 10,
          cookTime: 20,
          totalTime: 30,
          description: "A hearty and satisfying dinner.",
          keyIngredients: filters.ingredients.slice(0, 4),
          quickInstructions: ["Sauté ingredients with seasoning.", "Simmer until tender and enjoy."],
        },
      },
    };
  });

  return {
    id: `plan-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    title: parsed.title || `${filters.durationDays}-Day Chef-Crafted Meal Plan`,
    summary:
      parsed.summary ||
      `A custom ${filters.durationDays}-day culinary roadmap designed around your kitchen staples for minimal waste and maximum flavor.`,
    durationDays: filters.durationDays,
    mealScope: filters.mealScope,
    servings: filters.servings || 1,
    days: days.length > 0 ? days : generateMockMealPlan(filters).days,
    weeklyShoppingList: Array.isArray(parsed.weeklyShoppingList)
      ? parsed.weeklyShoppingList
      : ["Olive oil (if needed)", "Salt & freshly cracked pepper", "Fresh garlic bulb"],
    pantryItemsUsed: Array.isArray(parsed.pantryItemsUsed)
      ? parsed.pantryItemsUsed
      : filters.ingredients,
    createdAt: new Date().toISOString(),
  };
}

export function generateMockMealPlan(filters: MealPlanFilters): WeeklyMealPlan {
  const count = filters.durationDays;
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const ings = filters.ingredients.length > 0 ? filters.ingredients : ["Eggs", "Rice", "Tomatoes", "Garlic"];

  const days: MealPlanDay[] = Array.from({ length: count }, (_, i) => {
    const dayNumber = i + 1;
    const baseIng1 = ings[i % ings.length];
    const baseIng2 = ings[(i + 1) % ings.length];

    return {
      dayNumber,
      dayName: `Day ${dayNumber} (${dayNames[i % 7]})`,
      focusTheme: i % 2 === 0 ? "Fast Pan Sizzle & Crunch" : "Comfort Simmer & Velvety Sauces",
      chefTip:
        i === 0
          ? "Prep your aromatics and grains in advance to breeze through the week."
          : `Re-use leftover ingredients from Day ${dayNumber - 1} to speed up today's cooking!`,
      meals: {
        breakfast:
          filters.mealScope === "full"
            ? {
                mealType: "Breakfast",
                title: `Sunshine Scramble with ${baseIng1}`,
                prepTime: 5,
                cookTime: 7,
                totalTime: 12,
                description: `A fluffy, satisfying breakfast featuring pan-seared ${baseIng1} with light seasoning.`,
                keyIngredients: [baseIng1, "Olive oil or butter", "Salt and pepper"],
                quickInstructions: [
                  `Whisk gently and heat a skillet with a drop of oil.`,
                  `Sauté ${baseIng1} lightly until tender.`,
                  `Pour in eggs or fold ingredients together until fluffy.`,
                ],
              }
            : undefined,
        lunch: {
          mealType: "Lunch",
          title: `Warm ${baseIng1} & ${baseIng2} Power Bowl`,
          prepTime: 10,
          cookTime: 15,
          totalTime: 25,
          description: `A vibrant midday fuel bowl highlighting tender ${baseIng1} tossed with ${baseIng2}.`,
          keyIngredients: [baseIng1, baseIng2, "Pantry seasonings"],
          quickInstructions: [
            `Chop ${baseIng1} and ${baseIng2} into bite-sized pieces.`,
            `Sizzle over medium heat for 8 minutes until aromatic.`,
            `Plate warm with your choice of dressing or grains.`,
          ],
        },
        dinner: {
          mealType: "Dinner",
          title: `Rustic Pan-Roasted ${baseIng1} Feast`,
          prepTime: 12,
          cookTime: 20,
          totalTime: 32,
          description: `A comforting dinner with caramelized ${baseIng1}, aromatic spices, and a golden finish.`,
          keyIngredients: [baseIng1, baseIng2, "Herbs & spices"],
          quickInstructions: [
            `Sear ${baseIng1} in a heavy-bottomed skillet until browned at edges.`,
            `Fold in ${baseIng2} and simmer gently for 10 minutes.`,
            `Garnish with fresh herbs and serve piping hot.`,
          ],
        },
      },
    };
  });

  return {
    id: `mock-plan-${Date.now()}`,
    title: `${count}-Day Balanced Kitchen Meal Plan`,
    summary: `A practical ${count}-day rotation built around your ingredients (${ings.join(", ")}), designed for quick cooking, zero food waste, and wholesome variety.`,
    durationDays: count,
    mealScope: filters.mealScope,
    servings: filters.servings || 1,
    days,
    weeklyShoppingList: [
      "Extra virgin olive oil",
      "Sea salt & black pepper",
      "Garlic bulb",
      "Lemon or lime (for freshness)",
      "Fresh herbs (parsley or cilantro)",
    ],
    pantryItemsUsed: ings,
    createdAt: new Date().toISOString(),
  };
}
