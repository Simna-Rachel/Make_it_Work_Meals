const UNICODE_FRACTIONS: Record<string, string> = {
  "½": "1/2",
  "⅓": "1/3",
  "⅔": "2/3",
  "¼": "1/4",
  "¾": "3/4",
  "⅕": "1/5",
  "⅖": "2/5",
  "⅗": "3/5",
  "⅘": "4/5",
  "⅙": "1/6",
  "⅚": "5/6",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
};

const CULINARY_FRACTIONS: Array<[number, string]> = [
  [1 / 8, "1/8"],
  [1 / 4, "1/4"],
  [1 / 3, "1/3"],
  [3 / 8, "3/8"],
  [1 / 2, "1/2"],
  [5 / 8, "5/8"],
  [2 / 3, "2/3"],
  [3 / 4, "3/4"],
  [7 / 8, "7/8"],
];

function normalizeUnicodeFractions(input: string): string {
  let result = input;
  for (const [glyph, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    // Handle attached mixed numbers like "1½" -> "1 1/2"
    result = result.replace(new RegExp(`(\\d)${glyph}`, "g"), `$1 ${ascii}`);
    result = result.replace(new RegExp(glyph, "g"), ascii);
  }
  return result;
}

function parseQuantityToken(token: string): number | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // Mixed fraction: "1 1/2"
  const mixedMatch = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (den === 0) return null;
    return whole + num / den;
  }

  // Simple fraction: "1/2"
  const fracMatch = trimmed.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0) return null;
    return num / den;
  }

  // Integer or decimal: "2" or "1.5"
  const numVal = Number(trimmed);
  return Number.isFinite(numVal) ? numVal : null;
}

function formatScaledNumber(value: number): string {
  if (value <= 0) return "0";

  // For larger quantities (e.g. grams, ml), keep clean integers or 1 decimal place
  if (value >= 10) {
    const rounded = Math.round(value * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }

  const whole = Math.floor(value);
  const remainder = value - whole;

  if (remainder < 0.04) {
    return String(Math.max(whole, 0) || Math.round(value * 100) / 100);
  }
  if (remainder > 0.96) {
    return String(whole + 1);
  }

  // Snap to common culinary fractions when close
  let closestFrac: string | null = null;
  let minDiff = 0.045;
  for (const [fracVal, fracStr] of CULINARY_FRACTIONS) {
    const diff = Math.abs(remainder - fracVal);
    if (diff < minDiff) {
      minDiff = diff;
      closestFrac = fracStr;
    }
  }

  if (closestFrac) {
    return whole > 0 ? `${whole} ${closestFrac}` : closestFrac;
  }

  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

const QTY_PATTERN = "\\d+(?:\\s+\\d+\\/\\d+|\\.\\d+|\\/\\d+)?";
const LEADING_RANGE_REGEX = new RegExp(
  `^(\\s*)(${QTY_PATTERN})(?:\\s*(-|–|to)\\s*(${QTY_PATTERN}))?(?=\\s|$|[a-zA-Z])`
);

/**
 * Scales the leading quantity (or quantity range) of an ingredient string
 * from `baseServings` to `targetServings`.
 */
export function scaleIngredient(
  ingredient: string,
  targetServings: number,
  baseServings: number
): string {
  if (!ingredient || baseServings <= 0 || targetServings <= 0) {
    return ingredient;
  }

  const factor = targetServings / baseServings;
  if (Math.abs(factor - 1) < 0.001) {
    return ingredient;
  }

  const normalized = normalizeUnicodeFractions(ingredient);
  const match = normalized.match(LEADING_RANGE_REGEX);
  if (!match) {
    return ingredient;
  }

  const [fullMatch, leadingSpace, firstToken, separator, secondToken] = match;
  const firstVal = parseQuantityToken(firstToken);
  if (firstVal === null) {
    return ingredient;
  }

  const scaledFirst = formatScaledNumber(firstVal * factor);
  let replacement = `${leadingSpace}${scaledFirst}`;

  if (separator && secondToken) {
    const secondVal = parseQuantityToken(secondToken);
    if (secondVal !== null) {
      const scaledSecond = formatScaledNumber(secondVal * factor);
      const formattedSep = separator === "to" ? " to " : separator;
      replacement += `${formattedSep}${scaledSecond}`;
    }
  }

  return replacement + normalized.slice(fullMatch.length);
}
