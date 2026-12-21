import { NextRequest, NextResponse } from "next/server";
import {
  fetchPopularDishesFromGemini,
  getShuffledFallbackDishes,
} from "@/lib/geminiPopularDishes";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const dietary = Array.isArray(body?.dietary) ? body.dietary.map(String) : [];

    const serverSecretKey = process.env.GEMINI_API_KEY || "";
    if (!serverSecretKey) {
      return NextResponse.json({ dishes: getShuffledFallbackDishes(6), isFallback: true });
    }

    const dishes = await fetchPopularDishesFromGemini(dietary, serverSecretKey);
    return NextResponse.json({ dishes });
  } catch (error) {
    console.warn("Popular dishes generation fell back to defaults:", error);
    return NextResponse.json({ dishes: getShuffledFallbackDishes(6), isFallback: true });
  }
}
