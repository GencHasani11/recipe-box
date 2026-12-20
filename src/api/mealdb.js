// All calls to TheMealDB (https://www.themealdb.com/api.php).
// The free test key "1" is allowed for development and student projects.
// The API is read-only: the app can load meals but cannot add, change or delete them.

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

// `signal` comes from an AbortController so a screen can cancel an old request.
async function getJson(path, signal) {
  const response = await fetch(`${BASE_URL}/${path}`, { signal });
  if (!response.ok) {
    throw new Error(`TheMealDB request failed (${response.status})`);
  }
  return response.json();
}

// List of meal categories, e.g. Beef, Chicken, Dessert.
export async function getCategories() {
  const data = await getJson('categories.php');
  return (data.categories ?? []).map((c) => ({
    id: c.idCategory,
    name: c.strCategory,
    thumb: c.strCategoryThumb,
  }));
}

// Short meal summaries (id, name, picture) for one category.
export async function getMealsByCategory(category, signal) {
  const data = await getJson(`filter.php?c=${encodeURIComponent(category)}`, signal);
  return (data.meals ?? []).map(toSummary);
}

// Search meals by name. TheMealDB returns null when nothing matches.
export async function searchMeals(query, signal) {
  const data = await getJson(`search.php?s=${encodeURIComponent(query)}`, signal);
  return (data.meals ?? []).map(toSummary);
}

// Full details for one meal.
export async function getMealById(id, signal) {
  const data = await getJson(`lookup.php?i=${encodeURIComponent(id)}`, signal);
  const meal = data.meals?.[0];
  return meal ? toDetails(meal) : null;
}

// filter.php only sends id, name and picture; search.php also sends category and area.
function toSummary(meal) {
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    thumb: meal.strMealThumb,
    category: meal.strCategory ?? '',
    area: meal.strArea ?? '',
  };
}

function toDetails(meal) {
  // TheMealDB stores up to 20 ingredients as strIngredient1..20 / strMeasure1..20.
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    // replace() collapses double spaces like "1  bunch".
    const name = meal[`strIngredient${i}`]?.trim().replace(/\s+/g, ' ');
    const measure = meal[`strMeasure${i}`]?.trim().replace(/\s+/g, ' ') ?? '';
    if (name) ingredients.push({ name, measure });
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    thumb: meal.strMealThumb,
    category: meal.strCategory ?? '',
    area: meal.strArea ?? '',
    instructions: (meal.strInstructions ?? '').trim(),
    youtube: meal.strYoutube || null,
    source: meal.strSource || null,
    ingredients,
  };
}
