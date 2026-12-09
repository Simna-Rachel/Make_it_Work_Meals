import { NextRequest, NextResponse } from "next/server";
import { askRecipeAssistant, AssistantMessage } from "@/lib/geminiAssistant";
import { Recipe } from "@/types/recipe";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      recipe,
      servings,
      question,
      history,
    }: {
      recipe?: Recipe;
      servings?: number;
      question?: string;
      history?: AssistantMessage[];
    } = body;

    if (!recipe || !recipe.title || !Array.isArray(recipe.ingredients) || !Array.isArray(recipe.instructions)) {
      return NextResponse.json(
        { error: "Invalid request. Recipe details are required." },
        { status: 400 }
      );
    }

    if (!question || typeof question !== "string" || !question.trim()) {
      return NextResponse.json(
        { error: "Please enter a question about this recipe." },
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

    const answer = await askRecipeAssistant({
      recipe,
      servings,
      question,
      history: Array.isArray(history) ? history : [],
      explicitApiKey: serverSecretKey,
    });

    return NextResponse.json({ answer });
  } catch (error: unknown) {
    console.error("Recipe assistant error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to get a response from the AI assistant. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
