export type DrinkType =
  | "Juice"
  | "Smoothie"
  | "Shake"
  | "Lemonade / Cooler"
  | "Mocktail"
  | "Hot Drink"
  | "Other";

export type DrinkPreference =
  | "Sweet"
  | "Refreshing"
  | "Creamy"
  | "Low sugar"
  | "Tangy"
  | "Spiced"
  | "Energizing";

export interface DrinkRecipe {
  id: string;
  title: string;
  description: string;
  originNote?: string;
  drinkType: DrinkType | string;
  ingredients: string[];
  instructions: string[];
  prepTime: number; // in minutes
  servings: number;
  approximateCalories: number; // per serving
  flavorTags?: string[];
  missingIngredients: string[];
  pairedWithMeal?: string;
}

export interface DrinkGenerationFilters {
  ingredients: string[];
  drinkTypes: DrinkType[];
  preferences: DrinkPreference[];
  servings?: number;
  specialNotes?: string;
}
