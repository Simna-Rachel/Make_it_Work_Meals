import { WeeklyMealPlan, MealPlanDay, MealPlanItem } from "@/types/mealPlan";

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "meal-plan"
  );
}

function triggerDownload(filename: string, content: string, mime = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatMealSlot(meal: MealPlanItem): string[] {
  const lines = [
    `  [${meal.mealType}] ${meal.title} (${meal.totalTime} min)`,
    `  ${meal.description}`,
  ];
  if (meal.keyIngredients?.length) {
    lines.push(`  Ingredients: ${meal.keyIngredients.join(", ")}`);
  }
  if (meal.quickInstructions?.length) {
    lines.push("  Steps:");
    meal.quickInstructions.forEach((step, idx) => {
      lines.push(`    ${idx + 1}. ${step}`);
    });
  }
  lines.push("");
  return lines;
}

export function formatDayAsText(day: MealPlanDay): string {
  const lines: string[] = [
    `------------------------------------------------------------`,
    `DAY ${day.dayNumber}: ${day.dayName.toUpperCase()}${day.focusTheme ? ` — ${day.focusTheme}` : ""}`,
    `------------------------------------------------------------`,
  ];

  if (day.chefTip) {
    lines.push(`Chef Tip: ${day.chefTip}`, "");
  }
  if (day.meals.breakfast) lines.push(...formatMealSlot(day.meals.breakfast));
  if (day.meals.lunch) lines.push(...formatMealSlot(day.meals.lunch));
  if (day.meals.dinner) lines.push(...formatMealSlot(day.meals.dinner));

  return lines.join("\n");
}

export function downloadDayPlanAsText(day: MealPlanDay, planTitle: string): void {
  const header = `${planTitle}\n\n`;
  const content = header + formatDayAsText(day);
  triggerDownload(`day-${day.dayNumber}-${slugify(day.dayName)}.txt`, content);
}

export function downloadFullMealPlanAsText(plan: WeeklyMealPlan): void {
  const lines: string[] = [
    `============================================================`,
    `${plan.title.toUpperCase()}`,
    `============================================================`,
    plan.summary,
    `Duration: ${plan.durationDays} days | Servings: ${plan.servings}`,
    "",
  ];

  if (plan.weeklyShoppingList?.length) {
    lines.push("WEEKLY SHOPPING LIST:");
    plan.weeklyShoppingList.forEach((item) => lines.push(`  - ${item}`));
    lines.push("");
  }

  plan.days.forEach((day) => {
    lines.push(formatDayAsText(day));
  });

  triggerDownload(`${slugify(plan.title)}.txt`, lines.join("\n"));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function printMealPlanAsPdf(plan: WeeklyMealPlan): void {
  const win = window.open("", "_blank", "width=960,height=800");
  if (!win) {
    downloadFullMealPlanAsText(plan);
    return;
  }

  const renderSlot = (meal?: MealPlanItem) => {
    if (!meal) return "";
    return `
      <div class="meal">
        <div class="meal-head">
          <span class="badge">${escapeHtml(meal.mealType)}</span>
          <span class="time">${meal.totalTime} min</span>
        </div>
        <h4>${escapeHtml(meal.title)}</h4>
        <p>${escapeHtml(meal.description)}</p>
        ${
          meal.keyIngredients?.length
            ? `<p class="ings"><strong>Ingredients:</strong> ${escapeHtml(meal.keyIngredients.join(", "))}</p>`
            : ""
        }
        ${
          meal.quickInstructions?.length
            ? `<ol>${meal.quickInstructions.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>`
            : ""
        }
      </div>
    `;
  };

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(plan.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #1c1917; max-width: 900px; margin: 24px auto; padding: 0 20px; line-height: 1.45; }
    h1 { margin: 0 0 6px; font-size: 24px; }
    .meta { color: #57534e; font-size: 13px; margin-bottom: 18px; }
    .shopping { background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; }
    .shopping h3 { margin: 0 0 8px; font-size: 15px; color: #92400e; }
    .shopping ul { margin: 0; padding-left: 18px; columns: 2; font-size: 12.5px; }
    .day { border: 1px solid #e7e5e4; border-radius: 12px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
    .day h2 { margin: 0 0 6px; font-size: 16px; color: #ea580c; }
    .tip { font-size: 12px; color: #7c2d12; background: #fff7ed; padding: 6px 10px; border-radius: 8px; margin-bottom: 10px; }
    .meals { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
    .meal { border: 1px solid #f5f5f4; background: #fafaf9; border-radius: 10px; padding: 10px 12px; }
    .meal-head { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px; }
    .badge { font-weight: 700; color: #c2410c; text-transform: uppercase; }
    .time { color: #78716c; }
    .meal h4 { margin: 0 0 4px; font-size: 14px; }
    .meal p { margin: 0 0 6px; font-size: 12px; color: #44403c; }
    .ings { font-size: 11.5px; }
    ol { margin: 4px 0 0; padding-left: 16px; font-size: 11.5px; color: #44403c; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(plan.title)}</h1>
  <div class="meta">${escapeHtml(plan.summary)} • ${plan.durationDays} days • ${plan.servings} serving(s)</div>
  ${
    plan.weeklyShoppingList?.length
      ? `<div class="shopping"><h3>Weekly Shopping List</h3><ul>${plan.weeklyShoppingList
          .map((i) => `<li>${escapeHtml(i)}</li>`)
          .join("")}</ul></div>`
      : ""
  }
  ${plan.days
    .map(
      (day) => `
    <div class="day">
      <h2>Day ${day.dayNumber}: ${escapeHtml(day.dayName)}${day.focusTheme ? ` — ${escapeHtml(day.focusTheme)}` : ""}</h2>
      ${day.chefTip ? `<div class="tip"><strong>Chef Tip:</strong> ${escapeHtml(day.chefTip)}</div>` : ""}
      <div class="meals">
        ${renderSlot(day.meals.breakfast)}
        ${renderSlot(day.meals.lunch)}
        ${renderSlot(day.meals.dinner)}
      </div>
    </div>`
    )
    .join("")}
  <script>window.onload = () => { setTimeout(() => window.print(), 200); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
