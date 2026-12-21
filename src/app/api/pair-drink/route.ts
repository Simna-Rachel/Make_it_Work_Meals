import { NextRequest, NextResponse } from "next/server";
import { fetchPairedDrinksFromGemini } from "@/lib/geminiDrinks";
import { Recipe } from "@/types/recipe";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recipe, preference }: { recipe?: Recipe; preference?: string } = body;

    if (!recipe || !recipe.title || !Array.isArray(recipe.ingredients)) {
      return NextResponse.json(
        { error: "Invalid request. Recipe details are required for drink pairing." },
        { status: 400 }
      );
    }

    const serverSecretKey = process.env.GEMINI_API_KEY || "";
    if (!serverSecretKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured on the server. Please set GEMINI_API_KEY in .env.local.",
        },
        { status: 500 }
      );
    }

    const result = await fetchPairedDrinksFromGemini(recipe, preference || "Any", serverSecretKey);
    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Drink pairing error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to suggest drink pairings. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
