// ─── Open Food Facts API ──────────────────────────────────────────────────────
// Free, no API key required. Docs: https://world.openfoodfacts.org/data

const BASE_URL = 'https://world.openfoodfacts.org/api/v2/search';

/**
 * Search for foods by name.
 * Returns an array of normalized food objects.
 *
 * @param {string} query
 * @param {number} [limit=8]
 * @returns {Promise<Array<{name, brand, kcal100, p100, c100, f100}>>}
 */
export async function searchFoods(query, limit = 8) {
  const params = new URLSearchParams({
    search_terms: query,
    page_size: String(limit),
    fields: 'product_name,nutriments,brands',
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  let res;
  try {
    res = await fetch(`${BASE_URL}?${params}`, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`Food search failed: ${res.status}`);

  const data = await res.json();

  return (data.products ?? [])
    .filter(p => p.product_name && p.nutriments?.['energy-kcal_100g'] != null)
    .map(p => ({
      name:    p.product_name,
      brand:   p.brands ? p.brands.split(',')[0].trim() : null,
      kcal100: p.nutriments['energy-kcal_100g'] ?? 0,
      p100:    p.nutriments['proteins_100g']     ?? 0,
      c100:    p.nutriments['carbohydrates_100g'] ?? 0,
      f100:    p.nutriments['fat_100g']           ?? 0,
    }))
    .slice(0, limit);
}

/**
 * Convert a food search result + serving size into a diary entry.
 *
 * @param {{ name, kcal100, p100, c100, f100 }} food
 * @param {number} amountG  serving size in grams
 * @returns {{ name, amount, cal, protein, carbs, fat }}
 */
export function foodToEntry(food, amountG) {
  const ratio = amountG / 100;
  return {
    name:    food.name,
    amount:  amountG,
    cal:     Math.round(food.kcal100 * ratio),
    protein: Math.round(food.p100    * ratio),
    carbs:   Math.round(food.c100    * ratio),
    fat:     Math.round(food.f100    * ratio),
  };
}
