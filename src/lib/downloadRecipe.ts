import { Recipe } from "@/types/recipe";

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "recipe"
  );
}

export function formatRecipeAsText(recipe: Recipe): string {
  const lines: string[] = [
    `============================================================`,
    `${recipe.title.toUpperCase()}`,
    `============================================================`,
    recipe.description,
    "",
    `Cuisine: ${recipe.cuisine || "Custom"} | Difficulty: ${recipe.difficulty} | Servings: ${recipe.servings}`,
    `Prep: ${recipe.prepTime} min | Cook: ${recipe.cookTime} min | Total: ${recipe.totalTime} min`,
    `Nutrition (approx/serving): ${recipe.approximateCalories} kcal | Protein: ${recipe.approximateProtein}`,
  ];

  if (recipe.dietaryTags && recipe.dietaryTags.length > 0) {
    lines.push(`Dietary: ${recipe.dietaryTags.join(", ")}`);
  }
  if (recipe.originNote) {
    lines.push(`Origin: ${recipe.originNote}`);
  }

  lines.push("", "INGREDIENTS:", ...recipe.ingredients.map((ing) => `  - ${ing}`));
  lines.push(
    "",
    "INSTRUCTIONS:",
    ...recipe.instructions.map((step, i) => `  ${i + 1}. ${step}`)
  );

  if (recipe.missingIngredients && recipe.missingIngredients.length > 0) {
    lines.push(
      "",
      "SHOPPING LIST / MISSING STAPLES:",
      ...recipe.missingIngredients.map((m) => `  - ${m}`)
    );
  }

  lines.push("");
  return lines.join("\n");
}

function triggerTextDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSingleRecipe(recipe: Recipe): void {
  const filename = `${slugifyTitle(recipe.title)}.txt`;
  triggerTextDownload(filename, formatRecipeAsText(recipe));
}

export function downloadAllRecipesTogether(recipes: Recipe[]): void {
  if (recipes.length === 0) return;
  const header = `MAKE IT WORK — MEALS (${recipes.length} RECIPES)\nGenerated on ${new Date().toLocaleDateString()}\n\n`;
  const body = recipes.map((r) => formatRecipeAsText(r)).join("\n");
  triggerTextDownload("make-it-work-recipes.txt", header + body);
}

export function downloadAllRecipesSeparately(recipes: Recipe[]): void {
  recipes.forEach((recipe, index) => {
    window.setTimeout(() => {
      downloadSingleRecipe(recipe);
    }, index * 180);
  });
}
