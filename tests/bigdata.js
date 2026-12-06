// Two years of MADE-UP data for the speed checks (mobile.md §7: "stays fast with years of data").
// Used by tests/phone.config.json (speed → big_data). Deterministic, so runs compare.
// 260 recipes (meals and sauces, with notes like "Cooked 12 Nov"), 160 pantry items, 104 saved weekly plans,
// a long shopping list. Merged in one go, as a sync from the other phone would.
async () => {
  const state = await import('/js/state.js');
  const { pantry } = await import('/js/pantryState.js');
  const { savedPlans } = await import('/js/savedPlansState.js');
  const shopping = await import('/js/shoppingState.js');
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const base = ['aubergine', 'chickpea', 'lentil', 'chicken', 'salmon', 'tofu', 'mushroom', 'pumpkin', 'potato', 'rice', 'noodle', 'bean'];
  const style = ['curry', 'soup', 'bake', 'stew', 'salad', 'stir-fry', 'pie', 'risotto', 'tacos', 'bowl'];
  const items = ['onion', 'garlic', 'olive oil', 'butter', 'tomatoes', 'carrots', 'ginger', 'soy sauce', 'rice', 'lemons', 'parsley', 'cumin', 'paprika', 'cream', 'cheese', 'eggs', 'flour', 'milk', 'spinach', 'peppers'];
  const now = Date.now();

  const recipes = [];
  for (let i = 0; i < 260; i++) {
    const sauce = i % 6 === 0;
    const title = sauce ? `${pick(['Green', 'Red', 'Smoky', 'Herb', 'Chilli'])} sauce ${i} (made up)` : `${pick(base)} ${pick(style)} ${i} (made up)`;
    const ing = Array.from({ length: 6 + Math.floor(rnd() * 8) }, () => `- ${1 + Math.floor(rnd() * 400)} g ${pick(items)}`).join('\n');
    const steps = Array.from({ length: 5 + Math.floor(rnd() * 6) }, (_, k) => `${k + 1}. ${pick(['Chop', 'Fry', 'Simmer', 'Roast', 'Stir in', 'Season'])} the ${pick(items)} for ${5 + Math.floor(rnd() * 30)} minutes.`).join('\n');
    const notes = Array.from({ length: Math.floor(rnd() * 6) }, (_, k) => `Cooked ${1 + k * 3} ${pick(['Jan', 'Mar', 'May', 'Aug', 'Oct'])} 2026`).join('\n');
    recipes.push({
      id: `big-${i}`, title, kind: sauce ? 'sauce' : 'meal', text: `# ${title}\n\nServes ${2 + (i % 3)}\n\n## Ingredients\n${ing}\n\n## Method\n${steps}`,
      tags: [pick(['quick', 'weekend', 'veggie', 'freezer', 'guests'])], notes, servings: 2 + (i % 3), ratings: { Kadi: 1 + (i % 5) },
      owner: i % 2 ? 'Kadi' : 'Mart', copyOf: '', updatedAt: now - i * 3600000, deleted: false,
    });
  }
  state.mergeIn(recipes, true);

  const pantryItems = Array.from({ length: 160 }, (_, i) => ({ id: `big-p-${i}`, title: `${pick(items)} ${i}`, status: pick(['have', 'have', 'have', 'low', 'out']), updatedAt: now - i * 1000 }));
  pantry.mergeIn(pantryItems, true);

  const plans = Array.from({ length: 104 }, (_, w) => ({
    id: `big-week-${w}`, title: `Week ${w + 1} (made up)`, savedAt: now - w * 7 * 86400000, updatedAt: now - w * 7 * 86400000,
    meals: Array.from({ length: 5 }, (_, k) => ({ id: `big-${(w * 5 + k) % 260}`, factor: 1 + (k % 2) })),
  }));
  savedPlans.mergeIn(plans, true);

  shopping.addRecipes(recipes.slice(0, 6), 'new', 1);
}
