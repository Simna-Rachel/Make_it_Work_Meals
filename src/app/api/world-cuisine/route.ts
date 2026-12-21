import { NextRequest, NextResponse } from "next/server";
import { callGeminiWithFallback } from "@/lib/gemini";
import { WorldRegion } from "@/lib/worldCuisines";

export interface WorldDishSuggestion {
  name: string;
  description: string;
  ingredients: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { region, dietary }: { region?: WorldRegion; dietary?: string[] } = body;

    if (!region || !region.name) {
      return NextResponse.json(
        { error: "Please select a country or region first." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured on the server. Please set GEMINI_API_KEY in .env.local.",
        },
        { status: 500 }
      );
    }

    const activeDietary = Array.isArray(dietary)
      ? dietary.filter((d) => d && d !== "None")
      : [];
    const dietaryRule =
      activeDietary.length > 0
        ? `Respect these dietary preferences (adapt traditional dishes authentically if needed): ${activeDietary.join(", ")}.`
        : "Include iconic, authentic traditional dishes.";

    const localIngredientsList = Array.isArray(region.localIngredients)
      ? region.localIngredients.filter(Boolean)
      : [];
    const localIngredientsRule =
      localIngredientsList.length > 0
        ? `Prefer using these authentic local ingredients from ${region.name} across the dishes: ${localIngredientsList.join(", ")}.`
        : "";

    const prompt = `You are a culinary historian and regional chef specializing in ${region.name}.
Suggest 4 iconic, traditional dishes specifically from ${region.name} (${region.tagline}).
${localIngredientsRule}
${dietaryRule}

Return ONLY a valid JSON array of 4 objects with this exact structure:
[
  {
    "name": "Traditional Dish Name",
    "description": "1-2 short appetizing sentences explaining what it is and its signature flavors.",
    "ingredients": ["4 to 6 key traditional ingredients"]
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
    const dishes: WorldDishSuggestion[] = (Array.isArray(parsed) ? parsed : [])
      .slice(0, 4)
      .map((item: Record<string, unknown>) => ({
        name: String(item.name || "Regional Specialty"),
        description: String(
          item.description || `A beloved traditional dish from ${region.name}.`
        ),
        ingredients: Array.isArray(item.ingredients)
          ? item.ingredients.map(String)
          : [],
      }));

    if (dishes.length === 0) {
      throw new Error("Could not load dishes for this region. Please try spinning again.");
    }

    return NextResponse.json({ dishes });
  } catch (error: unknown) {
    console.error("World cuisine error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load regional dishes. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
