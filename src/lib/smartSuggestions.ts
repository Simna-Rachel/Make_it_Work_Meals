import { DietaryPreference } from "@/types/recipe";
import { WorldRegion } from "@/lib/worldCuisines";

export interface SmartSuggestion {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  ingredients: string[];
  reason: string;
  matchedCount: number;
}

interface DishTemplate {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  keyIngredients: string[];
  containsMeat?: boolean;
  containsDairy?: boolean;
  containsEggs?: boolean;
  containsGluten?: boolean;
  highCarb?: boolean;
}

const DISH_TEMPLATES: DishTemplate[] = [
  {
    id: "garlic-herb-pasta",
    title: "Garlic Herb & Tomato Pasta",
    description: "Silky pan-tossed pasta with blistered tomatoes, sweet garlic, and fresh herbs.",
    cuisine: "Italian",
    keyIngredients: ["pasta", "tomato", "garlic", "olive oil", "basil", "parmesan", "cheese"],
    containsGluten: true,
    highCarb: true,
  },
  {
    id: "creamy-mushroom-risotto",
    title: "Savory Mushroom & Herb Risotto",
    description: "Velvety arborio rice simmered with earthy mushrooms, garlic, and warm aromatics.",
    cuisine: "Italian",
    keyIngredients: ["rice", "mushroom", "garlic", "onion", "butter", "parmesan", "broth"],
    highCarb: true,
  },
  {
    id: "mediterranean-chickpea-bowl",
    title: "Mediterranean Chickpea & Herb Bowl",
    description: "Warm spiced chickpeas tossed with crisp veggies, lemon, olive oil, and herbs.",
    cuisine: "Mediterranean",
    keyIngredients: ["chickpea", "tomato", "cucumber", "lemon", "olive oil", "garlic", "spinach", "feta"],
  },
  {
    id: "shakshuka-skillet",
    title: "Spiced Tomato & Egg Shakshuka",
    description: "Simmered cumin-spiced tomato and pepper sauce topped with tender poached eggs.",
    cuisine: "Middle Eastern",
    keyIngredients: ["egg", "tomato", "bell pepper", "onion", "garlic", "cumin", "olive oil"],
    containsEggs: true,
  },
  {
    id: "ginger-scallion-stirfry",
    title: "Ginger-Scallion Wok Stir-Fry",
    description: "High-heat seared veggies and protein glazed in savory soy, ginger, and sesame.",
    cuisine: "Chinese",
    keyIngredients: ["soy sauce", "ginger", "garlic", "scallion", "green onion", "broccoli", "tofu", "chicken", "rice"],
    containsGluten: true,
  },
  {
    id: "egg-fried-rice",
    title: "Wok-Seared Egg & Veggie Fried Rice",
    description: "Toasty, aromatic fried rice with fluffy eggs, crisp carrots, and scallions.",
    cuisine: "Chinese",
    keyIngredients: ["rice", "egg", "carrot", "scallion", "green onion", "soy sauce", "garlic", "peas"],
    containsEggs: true,
    containsGluten: true,
    highCarb: true,
  },
  {
    id: "mapo-style-tofu",
    title: "Chili-Garlic Braised Tofu",
    description: "Silky tofu simmered in a bold, savory chili-garlic and ginger sauce.",
    cuisine: "Chinese",
    keyIngredients: ["tofu", "garlic", "ginger", "chili", "soy sauce", "scallion", "sesame"],
    containsGluten: true,
  },
  {
    id: "coconut-curry-simmer",
    title: "Aromatic Coconut & Spice Curry",
    description: "Rich, fragrant coconut curry simmered with ginger, garlic, and warm spices.",
    cuisine: "Indian",
    keyIngredients: ["coconut milk", "curry", "tomato", "onion", "garlic", "ginger", "chickpea", "potato", "chicken", "spinach"],
  },
  {
    id: "spiced-lentil-dal",
    title: "Tempered Garlic & Cumin Dal",
    description: "Comforting golden lentils finished with sizzling cumin, garlic, and turmeric.",
    cuisine: "Indian",
    keyIngredients: ["lentil", "dal", "garlic", "cumin", "turmeric", "tomato", "onion", "ginger", "butter", "ghee"],
  },
  {
    id: "paneer-spinach-skillet",
    title: "Warm Spiced Spinach & Paneer",
    description: "Tender greens and golden cheese cubes folded into a fragrant tomato-ginger masala.",
    cuisine: "Indian",
    keyIngredients: ["spinach", "paneer", "cheese", "tomato", "garlic", "ginger", "onion", "cumin"],
    containsDairy: true,
  },
  {
    id: "crispy-potato-hash",
    title: "Cumin-Spiced Potato & Onion Skillet",
    description: "Golden pan-crisped potatoes tossed with caramelized onions and warm spices.",
    cuisine: "Indian",
    keyIngredients: ["potato", "onion", "cumin", "turmeric", "chili", "garlic", "cilantro", "peas"],
    highCarb: true,
  },
  {
    id: "black-bean-tacos",
    title: "Charred Pepper & Black Bean Tacos",
    description: "Smoky cumin-kissed black beans and sweet peppers tucked into warm corn tortillas.",
    cuisine: "Mexican",
    keyIngredients: ["black bean", "beans", "bell pepper", "onion", "corn", "tortilla", "lime", "avocado", "cilantro"],
    highCarb: true,
  },
  {
    id: "chicken-fajita-bowl",
    title: "Sizzling Lime & Cumin Fajita Bowl",
    description: "Seared peppers, onions, and spiced protein over lime-herb greens or rice.",
    cuisine: "Mexican",
    keyIngredients: ["chicken", "bell pepper", "onion", "lime", "cumin", "garlic", "avocado", "rice"],
    containsMeat: true,
  },
  {
    id: "teriyaki-salmon-greens",
    title: "Soy-Ginger Glazed Salmon & Greens",
    description: "Caramelized pan-seared salmon with crisp greens and a bright ginger-sesame finish.",
    cuisine: "Japanese",
    keyIngredients: ["salmon", "fish", "soy sauce", "ginger", "garlic", "sesame", "broccoli", "spinach"],
    containsMeat: true,
    containsGluten: true,
  },
  {
    id: "miso-veggie-bowl",
    title: "Savory Miso & Roasted Veggie Bowl",
    description: "Umami-rich miso glaze over roasted vegetables, tofu, and steamed rice.",
    cuisine: "Japanese",
    keyIngredients: ["miso", "tofu", "mushroom", "carrot", "broccoli", "sesame", "rice", "scallion"],
    highCarb: true,
  },
  {
    id: "thai-basil-skillet",
    title: "Zesty Basil & Chili Skillet",
    description: "Fragrant garlic-chili stir-fry brightened with fresh basil and a squeeze of lime.",
    cuisine: "Thai",
    keyIngredients: ["basil", "chili", "garlic", "bell pepper", "lime", "soy sauce", "chicken", "tofu", "mushroom"],
  },
  {
    id: "lemon-herb-chicken",
    title: "Pan-Seared Lemon Garlic Chicken",
    description: "Juicy golden chicken breast finished in a bright lemon, garlic, and herb pan sauce.",
    cuisine: "American",
    keyIngredients: ["chicken", "lemon", "garlic", "butter", "olive oil", "thyme", "rosemary", "spinach"],
    containsMeat: true,
  },
  {
    id: "cauliflower-herb-bake",
    title: "Garlic-Roasted Cauliflower & Greens",
    description: "Caramelized florets roasted with olive oil, garlic, and crisp herbs — light and satisfying.",
    cuisine: "Mediterranean",
    keyIngredients: ["cauliflower", "garlic", "olive oil", "lemon", "spinach", "parmesan", "cheese"],
  },
  {
    id: "avocado-egg-toast",
    title: "Herb-Crisp Avocado & Egg Plate",
    description: "Creamy smashed avocado, flaky sea salt, and warm eggs on toasted bread.",
    cuisine: "American",
    keyIngredients: ["avocado", "egg", "bread", "lemon", "tomato", "chili"],
    containsEggs: true,
    containsGluten: true,
  },
  {
    id: "french-herb-omelette",
    title: "Bistro Herb & Mushroom Omelette",
    description: "Tender folded eggs filled with sautéed mushrooms, shallots, and fresh herbs.",
    cuisine: "French",
    keyIngredients: ["egg", "mushroom", "butter", "cheese", "onion", "shallot", "spinach", "herb"],
    containsEggs: true,
  },
];

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function ingredientMatches(userIng: string, targetIng: string): boolean {
  const u = normalizeText(userIng);
  const t = normalizeText(targetIng);
  if (!u || !t) return false;
  return u.includes(t) || t.includes(u);
}

function isDishCompatibleWithDietary(
  dish: DishTemplate,
  dietary: DietaryPreference[]
): boolean {
  const active = dietary.filter((d) => d !== "None");
  for (const pref of active) {
    if (pref === "Vegetarian" && dish.containsMeat) return false;
    if (pref === "Vegan" && (dish.containsMeat || dish.containsDairy || dish.containsEggs)) {
      return false;
    }
    if (pref === "Dairy-free" && dish.containsDairy) return false;
    if (pref === "Gluten-free" && dish.containsGluten) return false;
    if (pref === "Keto" && dish.highCarb) return false;
  }
  return true;
}

function filterRegionIngredientsForDietary(
  items: string[],
  dietary: DietaryPreference[]
): string[] {
  const active = dietary.filter((d) => d !== "None");
  return items.filter((item) => {
    const lower = item.toLowerCase();
    if (
      (active.includes("Vegan") || active.includes("Vegetarian")) &&
      /(fish|salmon|pork|beef|lamb|chicken|meat|seafood|shrimp|oyster|pancetta|guanciale|bonito)/.test(lower)
    ) {
      return false;
    }
    if (
      (active.includes("Vegan") || active.includes("Dairy-free")) &&
      /(cheese|butter|cream|milk|yogurt|curd|paneer|ghee|mozzarella|parmigiano|pecorino|feta|gruyère|camembert|buttermilk|crema)/.test(lower) &&
      !lower.includes("coconut milk")
    ) {
      return false;
    }
    if (active.includes("Vegan") && /(egg|honey)/.test(lower)) {
      return false;
    }
    if (
      active.includes("Gluten-free") &&
      /(wheat|flour|pasta|bread|noodle|ramen|udon|bagel|soy sauce|couscous|bulgur)/.test(lower)
    ) {
      return false;
    }
    if (
      active.includes("Keto") &&
      /(rice|pasta|potato|bread|sugar|tortilla|noodle|flour|corn|plantain|sweet potato)/.test(lower)
    ) {
      return false;
    }
    return true;
  });
}

export function getSmartSuggestions(params: {
  ingredients: string[];
  dietary: DietaryPreference[];
  lastSpunRegion?: WorldRegion | null;
  limit?: number;
}): SmartSuggestion[] {
  const { ingredients, dietary, lastSpunRegion = null, limit = 3 } = params;
  const activeDietary = dietary.filter((d) => d !== "None");
  const cleanUserIngredients = ingredients.map((i) => i.trim()).filter(Boolean);

  const compatibleDishes = DISH_TEMPLATES.filter((d) =>
    isDishCompatibleWithDietary(d, activeDietary)
  );

  const scored = compatibleDishes.map((dish) => {
    const matchedUser = cleanUserIngredients.filter((u) =>
      dish.keyIngredients.some((k) => ingredientMatches(u, k))
    );

    let score = matchedUser.length * 10;
    let regionBoost = false;

    if (lastSpunRegion) {
      const countryLower = lastSpunRegion.country.toLowerCase();
      if (dish.cuisine.toLowerCase() === countryLower) {
        score += 8;
        regionBoost = true;
      } else if (
        lastSpunRegion.country === "USA" &&
        dish.cuisine === "American"
      ) {
        score += 8;
        regionBoost = true;
      } else if (
        lastSpunRegion.continent === "Middle East" &&
        dish.cuisine === "Middle Eastern"
      ) {
        score += 6;
        regionBoost = true;
      }

      const localOverlap = lastSpunRegion.localIngredients.filter((local) =>
        dish.keyIngredients.some((k) => ingredientMatches(local, k))
      );
      score += localOverlap.length * 2;
    }

    // Build a concise human-friendly reason
    let reason = "";
    if (matchedUser.length > 0 && regionBoost && lastSpunRegion) {
      reason = `Uses ${matchedUser.length} of yours · ${lastSpunRegion.country} vibe`;
    } else if (matchedUser.length > 0) {
      reason =
        matchedUser.length === 1
          ? `Uses your ${matchedUser[0]}`
          : `Uses ${matchedUser.length} of your ingredients`;
    } else if (regionBoost && lastSpunRegion) {
      reason = `Matches ${lastSpunRegion.name}`;
    } else if (activeDietary.length > 0) {
      reason = `${activeDietary[0]} friendly`;
    } else {
      reason = `${dish.cuisine} favorite`;
    }

    return {
      dish,
      score,
      matchedCount: matchedUser.length,
      reason,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const results: SmartSuggestion[] = [];

  // If the user spun a region and has ingredients, craft 1 personalized regional fusion idea first
  if (lastSpunRegion) {
    const safeLocals = filterRegionIngredientsForDietary(
      lastSpunRegion.localIngredients,
      activeDietary
    );
    const topLocals = safeLocals.slice(0, 3);
    const regionLabel = lastSpunRegion.region || lastSpunRegion.country;

    if (cleanUserIngredients.length > 0) {
      const heroUser = cleanUserIngredients.slice(0, 2).join(" & ");
      const localHint =
        topLocals.length > 0 ? topLocals.slice(0, 2).join(" and ") : "regional spices";
      results.push({
        id: `region-custom-${lastSpunRegion.id}`,
        title: `${regionLabel}-Style ${heroUser}`,
        description: `Cook your ${heroUser.toLowerCase()} with authentic ${lastSpunRegion.name} flavors like ${localHint}.`,
        cuisine: lastSpunRegion.country,
        ingredients: Array.from(
          new Set([...cleanUserIngredients, ...topLocals])
        ).slice(0, 6),
        reason: `${lastSpunRegion.flag} Based on your spin + ingredients`,
        matchedCount: cleanUserIngredients.length,
      });
    } else if (topLocals.length >= 2) {
      results.push({
        id: `region-starter-${lastSpunRegion.id}`,
        title: `${regionLabel} Pantry Classic`,
        description: `A traditional ${lastSpunRegion.name} plate featuring ${topLocals.join(", ")}.`,
        cuisine: lastSpunRegion.country,
        ingredients: safeLocals.slice(0, 5),
        reason: `${lastSpunRegion.flag} From your last globe spin`,
        matchedCount: 0,
      });
    }
  }

  for (const item of scored) {
    if (results.length >= limit) break;
    const mergedIngredients =
      cleanUserIngredients.length > 0
        ? cleanUserIngredients
        : item.dish.keyIngredients.slice(0, 5);

    results.push({
      id: item.dish.id,
      title: item.dish.title,
      description: item.dish.description,
      cuisine: item.dish.cuisine,
      ingredients: mergedIngredients,
      reason: item.reason,
      matchedCount: item.matchedCount,
    });
  }

  return results.slice(0, limit);
}
