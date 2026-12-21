import { NextRequest, NextResponse } from "next/server";
import { fetchDrinksFromGemini } from "@/lib/geminiDrinks";
import { DrinkGenerationFilters } from "@/types/drink";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { filters }: { filters?: DrinkGenerationFilters } = body;

    if (!filters || !Array.isArray(filters.ingredients) || filters.ingredients.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least 1 ingredient to generate drink recipes." },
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

    const result = await fetchDrinksFromGemini(filters, serverSecretKey);
    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("Server-side drink generation error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate drink recipes. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
