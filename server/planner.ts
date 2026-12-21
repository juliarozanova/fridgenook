import type {
  AutoPlanMode,
  DefrostReminder,
  GroceryAisle,
  GroceryListItem,
  MealPlanEntry,
  PerishableUsage,
  Recipe,
  StockItem,
  WeekVarietySummary,
} from '../shared/types.ts';

interface CanonicalIngredientRule {
  key: string;
  label: string;
  aisle: GroceryAisle;
  perishable: boolean;
  /** Optional stock slug that already satisfies this grocery item if in stock */
  stockSlug?: string;
  patterns: RegExp[];
}

/**
 * Recognizes fresh/perishable & pantry grocery items across all recipes so we can:
 * 1) Group & deduplicate shopping lists cleanly by aisle
 * 2) Highlight perishable items used multiple times in a week (zero-waste synergy!)
 * 3) Suggest pairings when a perishable (like smetana, kimchi, bok choy, dill) is only used once!
 */
const CANONICAL_RULES: CanonicalIngredientRule[] = [
  // Dairy & Eggs (High-value perishables!)
  {
    key: 'sour-cream',
    label: 'Sour cream (smetana)',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\bsour cream\b/i, /\bsmetana\b/i],
  },
  {
    key: 'heavy-cream',
    label: 'Heavy cream',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\bheavy cream\b/i, /\bsplash of cream\b/i],
  },
  {
    key: 'cream-cheese',
    label: 'Cream cheese',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\bcream cheese\b/i],
  },
  {
    key: 'tvorog',
    label: 'Dry tvorog (farmer’s cheese)',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\btvorog\b/i, /\bfarmer.?s cheese\b/i],
  },
  {
    key: 'feta',
    label: 'Feta / queso fresco',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\bfeta\b/i, /\bqueso\b/i, /\bcrumbled cheese\b/i],
  },
  {
    key: 'milk',
    label: 'Milk',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\bmilk\b/i],
  },
  {
    key: 'butter',
    label: 'Butter',
    aisle: 'Dairy & Eggs',
    perishable: false,
    patterns: [/\bbutter\b/i],
  },
  {
    key: 'eggs',
    label: 'Eggs',
    aisle: 'Dairy & Eggs',
    perishable: true,
    patterns: [/\begg(s| yolk| white)?\b/i],
  },
  {
    key: 'parmesan',
    label: 'Parmesan',
    aisle: 'Dairy & Eggs',
    perishable: false,
    stockSlug: 'parmesan-cheese',
    patterns: [/\bparmesan\b/i],
  },
  {
    key: 'cheddar',
    label: 'Mature cheddar',
    aisle: 'Dairy & Eggs',
    perishable: false,
    stockSlug: 'mature-cheddar',
    patterns: [/\bcheddar\b/i],
  },

  // Produce & Fresh Herbs (High-value perishables!)
  {
    key: 'fresh-dill',
    label: 'Fresh dill',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bdill\b/i],
  },
  {
    key: 'fresh-cilantro',
    label: 'Fresh cilantro',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bcilantro\b/i],
  },
  {
    key: 'fresh-basil',
    label: 'Fresh basil',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bbasil\b/i],
  },
  {
    key: 'fresh-chives',
    label: 'Fresh chives',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bchives\b/i],
  },
  {
    key: 'fresh-kale',
    label: 'Fresh kale',
    aisle: 'Produce',
    perishable: true,
    stockSlug: 'fresh-kale',
    patterns: [/\bkale\b/i],
  },
  {
    key: 'baby-spinach',
    label: 'Baby spinach',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bspinach\b/i],
  },
  {
    key: 'bok-choy',
    label: 'Baby bok choy / greens',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bbok choy\b/i, /\bchoy sum\b/i, /\bbroccoli\b/i],
  },
  {
    key: 'napa-cabbage',
    label: 'Napa cabbage (or green cabbage)',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bnapa cabbage\b/i, /\bgreen.{0,12}cabbage\b/i, /\bshredded.{0,12}cabbage\b/i],
  },
  {
    key: 'enoki-mushrooms',
    label: 'Enoki mushrooms',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\benoki\b/i],
  },
  {
    key: 'aubergine',
    label: 'Aubergine (eggplant)',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\baubergine\b/i, /\beggplant\b/i],
  },
  {
    key: 'zucchini',
    label: 'Zucchini (courgette)',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bzucchini\b/i, /\bcourgette\b/i],
  },
  {
    key: 'green-beans',
    label: 'Green beans',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bgreen beans\b/i],
  },
  {
    key: 'sweet-corn',
    label: 'Sweet corn',
    aisle: 'Produce',
    perishable: false,
    patterns: [/\bsweet corn\b/i, /\bcorn kernels\b/i],
  },
  {
    key: 'cucumber',
    label: 'Cucumber',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bcucumber\b/i],
  },
  {
    key: 'tomatoes',
    label: 'Tomatoes',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\btomato(es)?\b/i],
  },
  {
    key: 'avocado',
    label: 'Avocado',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bavocado\b/i, /\bguacamole\b/i],
  },
  {
    key: 'lemon',
    label: 'Lemons',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\blemon\b/i],
  },
  {
    key: 'lime',
    label: 'Limes',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\blime\b/i],
  },
  {
    key: 'spring-onions',
    label: 'Spring onions (scallions)',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bspring onion(s)?\b/i, /\bscallion(s)?\b/i],
  },
  {
    key: 'onions',
    label: 'Yellow onions',
    aisle: 'Produce',
    perishable: false,
    patterns: [/\bonion(s)?\b/i],
  },
  {
    key: 'garlic',
    label: 'Fresh garlic',
    aisle: 'Produce',
    perishable: false,
    patterns: [/\bgarlic\b/i],
  },
  {
    key: 'ginger',
    label: 'Fresh ginger',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bginger\b/i],
  },
  {
    key: 'carrots',
    label: 'Carrots',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bcarrot(s)?\b/i],
  },
  {
    key: 'celery',
    label: 'Celery',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bcelery\b/i],
  },
  {
    key: 'potatoes',
    label: 'Potatoes',
    aisle: 'Produce',
    perishable: false,
    patterns: [/\bpotato(es)?\b/i],
  },
  {
    key: 'mushrooms-greens',
    label: 'Mushrooms / sautéed greens',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bmushroom(s)?\b/i],
  },
  {
    key: 'asian-pear',
    label: 'Asian pear / apple',
    aisle: 'Produce',
    perishable: true,
    patterns: [/\bpear\b/i],
  },

  // Chilled / Fermented Perishables
  {
    key: 'kimchi',
    label: 'Kimchi',
    aisle: 'Chilled & Other',
    perishable: true,
    patterns: [/\bkimchi\b/i],
  },
  {
    key: 'sauerkraut',
    label: 'Sauerkraut (sour cabbage)',
    aisle: 'Chilled & Other',
    perishable: true,
    patterns: [/\bsauerkraut\b/i],
  },
  {
    key: 'silken-tofu',
    label: 'Silken tofu / tofu sheets',
    aisle: 'Chilled & Other',
    perishable: true,
    patterns: [/\btofu\b/i],
  },
  {
    key: 'dumpling-wrappers',
    label: 'Dumpling / wonton wrappers',
    aisle: 'Chilled & Other',
    perishable: true,
    patterns: [/\b(dumpling|wonton) wrappers\b/i],
  },

  // Meat & Fish (Perishables for batch cooks!)
  {
    key: 'chicken-thighs',
    label: 'Chicken thighs / bones',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bchicken thighs\b/i, /\bchicken bones\b/i],
  },
  {
    key: 'chicken-mince',
    label: 'Chicken thigh mince',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bchicken (thigh )?mince\b/i],
  },
  {
    key: 'pork-mince',
    label: 'Pork mince',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bpork mince\b/i],
  },
  {
    key: 'beef-mince',
    label: 'Beef mince',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bbeef mince\b/i],
  },
  {
    key: 'sliced-pork',
    label: 'Sliced pork shoulder / belly',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bpork shoulder\b/i, /\bpork belly\b/i],
  },
  {
    key: 'beef-sirloin',
    label: 'Beef sirloin / hot pot beef',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bbeef sirloin\b/i, /\bhot pot beef\b/i, /\bflank steak\b/i],
  },
  {
    key: 'italian-sausages',
    label: 'Italian pork sausages',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bitalian (pork )?sausages\b/i],
  },
  {
    key: 'chorizo',
    label: 'Spanish chorizo',
    aisle: 'Meat & Fish',
    perishable: false,
    patterns: [/\bchorizo\b/i],
  },
  {
    key: 'salmon-fillets',
    label: 'Salmon fillets',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bsalmon fillet/i],
  },
  {
    key: 'raw-prawns',
    label: 'Raw prawns',
    aisle: 'Meat & Fish',
    perishable: true,
    patterns: [/\bprawns\b/i],
  },

  // Bakery & Grains
  {
    key: 'tortillas',
    label: 'Corn / flour tortillas',
    aisle: 'Bakery & Grains',
    perishable: true,
    patterns: [/\btortilla(s)?\b(?!\s*chips)/i],
  },
  {
    key: 'bread',
    label: 'Sourdough / rye / crusty bread',
    aisle: 'Bakery & Grains',
    perishable: true,
    patterns: [/\bsourdough\b/i, /\brye bread\b/i, /\bcrusty bread\b/i, /\bwhite bread\b/i, /\btoast\b/i],
  },
  {
    key: 'pasta',
    label: 'Pasta (orecchiette / spaghetti / rigatoni / orzo)',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bpasta\b/i, /\borecchiette\b/i, /\brigatoni\b/i, /\bpappardelle\b/i, /\bvermicelli\b/i, /\borzo\b/i],
  },
  {
    key: 'polenta',
    label: 'Quick-cook polenta',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bpolenta\b/i],
  },
  {
    key: 'panko',
    label: 'Panko breadcrumbs',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bpanko\b/i, /\bbreadcrumbs\b/i],
  },
  {
    key: 'gnocchi',
    label: 'Potato gnocchi',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bgnocchi\b/i],
  },
  {
    key: 'noodles',
    label: 'Ramen / udon / wheat noodles',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bnoodles\b/i, /\budon\b/i, /\bshin ramyun\b/i],
  },
  {
    key: 'dry-rice',
    label: 'Dry basmati / sushi rice',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bdry (basmati|short-grain sushi) rice\b/i],
  },
  {
    key: 'buckwheat',
    label: 'Roasted buckwheat groats',
    aisle: 'Bakery & Grains',
    perishable: false,
    patterns: [/\bbuckwheat groats\b/i],
  },

  // Pantry & Condiments
  {
    key: 'tinned-sardines',
    label: 'Tinned sardines in olive oil',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bsardines\b/i],
  },
  {
    key: 'canned-beans',
    label: 'Canned beans (black / cannellini / kidney)',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\b(black|cannellini|kidney).{0,15}beans\b/i],
  },
  {
    key: 'nori',
    label: 'Roasted nori sheets',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bnori\b/i],
  },
  {
    key: 'tortilla-chips',
    label: 'Tortilla chips',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\btortilla chips\b/i],
  },
  {
    key: 'curry-roux',
    label: 'Japanese curry roux box',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bcurry roux\b/i],
  },
  {
    key: 'kewpie-mayo',
    label: 'Kewpie mayo',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bkewpie\b/i],
  },
  {
    key: 'chili-oil',
    label: 'Chili oil / chili crisp',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bchili (oil|crisp)\b/i],
  },
  {
    key: 'sesame-paste',
    label: 'Sesame paste (tahini)',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bsesame paste\b/i, /\btahini\b/i],
  },
  {
    key: 'gochujang',
    label: 'Gochujang & Asian sauces',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bgochujang\b/i, /\bdoubanjiang\b/i, /\bmiso\b/i, /\boyster sauce\b/i],
  },
  {
    key: 'canned-tomatoes',
    label: 'Crushed tomatoes / tomato paste',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bcrushed tomatoes\b/i, /\btomato paste\b/i],
  },
  {
    key: 'wine',
    label: 'Cooking wine (white / red)',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\b(white|red) wine\b/i],
  },
  {
    key: 'pickles',
    label: 'Pickles / fukujinzuke / pickled onion',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bpickl/i, /\bfukujinzuke\b/i],
  },
  {
    key: 'jam',
    label: 'Berry jam',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bjam\b/i],
  },
  {
    key: 'balsamic-glaze',
    label: 'Balsamic glaze & olive oil',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bbalsamic\b/i],
  },
  {
    key: 'basil-pesto',
    label: 'Basil pesto',
    aisle: 'Pantry & Condiments',
    perishable: true,
    patterns: [/\bpesto\b/i],
  },
  {
    key: 'dried-shrimp',
    label: 'Dried shrimp (hae bi)',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bdried shrimp\b/i],
  },
  {
    key: 'salsa',
    label: 'Salsa / hot sauce',
    aisle: 'Pantry & Condiments',
    perishable: false,
    patterns: [/\bsalsa\b/i],
  },
];

export interface ExtractedGroceryAtom {
  key: string;
  label: string;
  aisle: GroceryAisle;
  isPerishable: boolean;
  stockSlug?: string;
  rawText: string;
}

/**
 * Extracts normalized grocery atoms from a recipe's fresh/shopping ingredients
 * AND also inspects any unstocked OR-missing components!
 */
export function extractRecipeGroceryAtoms(recipe: Recipe): ExtractedGroceryAtom[] {
  const found = new Map<string, ExtractedGroceryAtom>();

  for (const ing of recipe.ingredients) {
    // Skip stocked fridge/freezer components (handled by freezer stock!) UNLESS it's a fresh staple we're short on
    if (ing.isBatchComponent) {
      // If it's fresh-kale and out of stock, or if we want to notice fresh kale usage as a perishable:
      if (ing.componentSlug === 'fresh-kale') {
        found.set('fresh-kale', {
          key: 'fresh-kale',
          label: 'Fresh kale',
          aisle: 'Produce',
          isPerishable: true,
          stockSlug: 'fresh-kale',
          rawText: `${ing.amountQty} ${ing.amountUnit} fresh kale`,
        });
      }
      continue;
    }

    const text = ing.name;
    let matchedAny = false;
    for (const rule of CANONICAL_RULES) {
      if (rule.patterns.some((p) => p.test(text))) {
        matchedAny = true;
        if (!found.has(rule.key)) {
          found.set(rule.key, {
            key: rule.key,
            label: rule.label,
            aisle: rule.aisle,
            isPerishable: rule.perishable,
            stockSlug: rule.stockSlug,
            rawText: `${ing.amountQty} ${ing.amountUnit} ${ing.name}`.trim(),
          });
        }
      }
    }

    if (!matchedAny) {
      const fallbackKey =
        'raw:' +
        text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      if (!found.has(fallbackKey)) {
        found.set(fallbackKey, {
          key: fallbackKey,
          label: text,
          aisle: 'Pantry & Condiments',
          isPerishable: false,
          rawText: `${ing.amountQty} ${ing.amountUnit}`.trim(),
        });
      }
    }
  }

  return Array.from(found.values());
}

/** Normalize any YYYY-MM-DD date to the Monday of that ISO week */
export function getMondayOfWeek(dateStr?: string): string {
  const base = dateStr ? new Date(dateStr + 'T12:00:00Z') : new Date();
  if (Number.isNaN(base.getTime())) {
    const now = new Date();
    const day = now.getUTCDay();
    const diff = day === 0 ? -6 : 1 - day;
    now.setUTCDate(now.getUTCDate() + diff);
    return now.toISOString().slice(0, 10);
  }
  const day = base.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  base.setUTCDate(base.getUTCDate() + diff);
  return base.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function buildWeekAnalytics(
  weekStart: string,
  entries: MealPlanEntry[],
  allRecipes: Recipe[],
  stock: StockItem[],
  savedGroceryRows: Array<{
    item_key: string;
    name: string;
    aisle: GroceryAisle;
    quantity_note: string;
    is_perishable: number;
    is_manual: number;
    is_checked: number;
  }>,
): {
  perishables: PerishableUsage[];
  defrostReminders: DefrostReminder[];
  variety: WeekVarietySummary;
  groceries: GroceryListItem[];
} {
  const recipeById = new Map(allRecipes.map((r) => [r.id, r]));
  const stockBySlug = new Map(stock.map((s) => [s.slug, s]));
  const stockById = new Map(stock.map((s) => [s.id, s]));
  const plannedRecipeIds = new Set(entries.map((e) => e.recipeId));

  // Pre-index all recipes by perishable key so we can recommend instant zero-waste pairings!
  const recipesByPerishable = new Map<string, Recipe[]>();
  for (const r of allRecipes) {
    const atoms = extractRecipeGroceryAtoms(r);
    for (const a of atoms) {
      if (!a.isPerishable) continue;
      const arr = recipesByPerishable.get(a.key) ?? [];
      arr.push(r);
      recipesByPerishable.set(a.key, arr);
    }
  }

  // Aggregate perishables & auto groceries across all planned entries in this week
  const perishableMap = new Map<string, PerishableUsage>();
  const autoGroceryMap = new Map<
    string,
    {
      key: string;
      name: string;
      aisle: GroceryAisle;
      isPerishable: boolean;
      stockSlug?: string;
      quantityNotes: Set<string>;
      usedBy: Array<{ recipeId: number; recipeTitle: string; recipeKind: Recipe['kind']; planDate?: string }>;
    }
  >();

  for (const entry of entries) {
    const recipe = entry.recipe ?? recipeById.get(entry.recipeId);
    if (!recipe) continue;
    const atoms = extractRecipeGroceryAtoms(recipe);

    for (const atom of atoms) {
      if (atom.isPerishable) {
        let p = perishableMap.get(atom.key);
        if (!p) {
          p = {
            key: atom.key,
            label: atom.label,
            aisle: atom.aisle,
            count: 0,
            usedBy: [],
            suggestedPairings: [],
          };
          perishableMap.set(atom.key, p);
        }
        p.count += 1;
        p.usedBy.push({
          entryId: entry.id,
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          recipeKind: recipe.kind,
          planDate: entry.planDate,
          slot: entry.slot,
        });
      }

      const autoKey = `auto:${atom.key}`;
      let g = autoGroceryMap.get(autoKey);
      if (!g) {
        g = {
          key: autoKey,
          name: atom.label,
          aisle: atom.aisle,
          isPerishable: atom.isPerishable,
          stockSlug: atom.stockSlug,
          quantityNotes: new Set(),
          usedBy: [],
        };
        autoGroceryMap.set(autoKey, g);
      }
      if (atom.rawText) g.quantityNotes.add(atom.rawText);
      if (!g.usedBy.some((u) => u.recipeId === recipe.id && u.planDate === entry.planDate)) {
        g.usedBy.push({
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          recipeKind: recipe.kind,
          planDate: entry.planDate,
        });
      }
    }
  }

  // Fill suggestedPairings for each perishable (preferring ready-now, favourite, or batch cook recipes!)
  const perishables = Array.from(perishableMap.values())
    .map((p) => {
      const candidates = (recipesByPerishable.get(p.key) ?? [])
        .filter((r) => !plannedRecipeIds.has(r.id))
        .sort((a, b) => {
          if (a.canMakeNow !== b.canMakeNow) return a.canMakeNow ? -1 : 1;
          if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
          if (a.kind !== b.kind) return a.kind === 'weeknight' ? -1 : 1;
          return a.prepMinutes - b.prepMinutes;
        })
        .slice(0, 4)
        .map((r) => ({
          recipeId: r.id,
          title: r.title,
          kind: r.kind,
          spriteKey: r.spriteKey,
          cuisine: r.cuisine,
          canMakeNow: r.canMakeNow,
          isFavorite: r.isFavorite,
        }));
      return { ...p, suggestedPairings: candidates };
    })
    .sort((a, b) => {
      // Put shared 2+ perishables first, or sort by count desc then alpha
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label);
    });

  // Build defrost reminders for planned weeknight meals that use frozen packs!
  const defrostReminders: DefrostReminder[] = [];
  for (const entry of entries) {
    if (entry.status === 'cooked') continue;
    const recipe = entry.recipe ?? recipeById.get(entry.recipeId);
    if (!recipe || recipe.kind !== 'weeknight') continue;

    // Look for frozen components that benefit from thawing (flat packs, souper cubes for overnight thaw, etc.)
    const needsThaw = /overnight|thaw|water bath|fridge/i.test(recipe.defrostNote);
    if (!needsThaw) continue;

    for (const ing of recipe.ingredients) {
      if (!ing.stockItemId || ing.isOptional) continue;
      const st = stockById.get(ing.stockItemId);
      if (!st || st.location !== 'freezer' || st.quantity <= 0) continue;
      if (st.containerType === 'ice_cube_bag') continue; // garlic/herb cubes go straight in pan!

      defrostReminders.push({
        remindDate: addDays(entry.planDate, -1),
        targetDate: entry.planDate,
        entryId: entry.id,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        stockItemId: st.id,
        stockItemName: st.name,
        amountQty: ing.amountQty,
        alreadyDefrosting: st.defrostingQty >= ing.amountQty,
      });
    }
  }

  // Variety summary
  const weeknightEntries = entries.filter((e) => {
    const r = e.recipe ?? recipeById.get(e.recipeId);
    return r?.kind === 'weeknight';
  });
  const uniqueRecipeIds = new Set(weeknightEntries.map((e) => e.recipeId));
  const cuisinesSet = new Set(
    weeknightEntries
      .map((e) => (e.recipe ?? recipeById.get(e.recipeId))?.cuisine)
      .filter((c): c is string => Boolean(c)),
  );
  const variety: WeekVarietySummary = {
    uniqueRecipes: uniqueRecipeIds.size,
    uniqueCuisines: cuisinesSet.size,
    cuisines: Array.from(cuisinesSet),
    sharedPerishablesCount: perishables.filter((p) => p.count >= 2).length,
    singleUsePerishablesCount: perishables.filter((p) => p.count === 1).length,
  };

  // Merge auto groceries with saved checked states & manual items
  const savedByKey = new Map(savedGroceryRows.map((row) => [row.item_key, row]));
  const groceries: GroceryListItem[] = [];

  for (const g of autoGroceryMap.values()) {
    const saved = savedByKey.get(g.key);
    const stockItem = g.stockSlug ? stockBySlug.get(g.stockSlug) : undefined;
    const alreadyInStock = Boolean(stockItem && stockItem.quantity > 0);
    const perishableCount = perishableMap.get(g.key.replace(/^auto:/, ''))?.count ?? 0;

    groceries.push({
      key: g.key,
      name: g.name,
      aisle: g.aisle,
      isPerishable: g.isPerishable,
      isManual: false,
      isChecked: Boolean(saved?.is_checked),
      alreadyInStock,
      stockNote: alreadyInStock && stockItem
        ? `${stockItem.quantity} ${stockItem.unit}${stockItem.quantity === 1 ? '' : 's'} in ${stockItem.location}`
        : undefined,
      quantityNotes: Array.from(g.quantityNotes),
      usedBy: g.usedBy,
      perishableUseCount: perishableCount,
    });
  }

  // Append custom manual grocery items
  for (const row of savedGroceryRows) {
    if (!row.is_manual) continue;
    groceries.push({
      key: row.item_key,
      name: row.name,
      aisle: (row.aisle as GroceryAisle) || 'Pantry & Condiments',
      isPerishable: Boolean(row.is_perishable),
      isManual: true,
      isChecked: Boolean(row.is_checked),
      alreadyInStock: false,
      quantityNotes: row.quantity_note ? [row.quantity_note] : [],
      usedBy: [],
      perishableUseCount: 0,
    });
  }

  const aisleOrder: GroceryAisle[] = [
    'Produce',
    'Dairy & Eggs',
    'Meat & Fish',
    'Chilled & Other',
    'Bakery & Grains',
    'Pantry & Condiments',
  ];

  groceries.sort((a, b) => {
    const ai = aisleOrder.indexOf(a.aisle);
    const bi = aisleOrder.indexOf(b.aisle);
    if (ai !== bi) return ai - bi;
    return a.name.localeCompare(b.name);
  });

  return { perishables, defrostReminders, variety, groceries };
}

/**
 * Smart Week Auto-Planner:
 * Picks varied Mon–Fri weeknight dinners + 1–2 weekend batch cooks that:
 * 1) Prioritize ready-from-stock & favourite recipes
 * 2) Maximize cuisine & dish variety across the week
 * 3) Actively reuse fresh perishables (smetana, kimchi, bok choy, lemon, dill, cucumber, cream)
 *    across multiple dinners AND/OR the weekend batch cook so nothing goes off in the fridge!
 */
export function generateSmartWeekPlan(
  weekStart: string,
  allRecipes: Recipe[],
  existingEntries: MealPlanEntry[],
  mode: AutoPlanMode = 'balanced',
): Array<{ planDate: string; slot: 'dinner' | 'batch_cook'; recipeId: number }> {
  const usedRecipeIds = new Set(existingEntries.map((e) => e.recipeId));
  const usedCuisines = new Set<string>();
  const activePerishables = new Set<string>();

  const recipeById = new Map(allRecipes.map((r) => [r.id, r]));
  const recipePerishables = new Map<number, Set<string>>();
  for (const r of allRecipes) {
    const set = new Set(
      extractRecipeGroceryAtoms(r)
        .filter((a) => a.isPerishable)
        .map((a) => a.key),
    );
    recipePerishables.set(r.id, set);
  }

  for (const e of existingEntries) {
    const r = recipeById.get(e.recipeId);
    if (!r) continue;
    usedCuisines.add(r.cuisine);
    for (const p of recipePerishables.get(r.id) ?? []) activePerishables.add(p);
  }

  const existingDinnerDates = new Set(
    existingEntries.filter((e) => e.slot === 'dinner').map((e) => e.planDate),
  );
  const existingBatchDates = new Set(
    existingEntries.filter((e) => e.slot === 'batch_cook').map((e) => e.planDate),
  );

  const planned: Array<{ planDate: string; slot: 'dinner' | 'batch_cook'; recipeId: number }> = [];

  // Plan Mon–Fri dinners (days 0..4)
  const weeknightPool = allRecipes.filter((r) => r.kind === 'weeknight');
  for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
    const date = addDays(weekStart, dayOffset);
    if (existingDinnerDates.has(date)) continue;

    let best: Recipe | null = null;
    let bestScore = -Infinity;

    for (const r of weeknightPool) {
      if (usedRecipeIds.has(r.id)) continue;

      let score = 0;
      if (r.canMakeNow) score += mode === 'freezer_first' ? 50 : 32;
      if (r.isFavorite) score += 14;
      if (r.hasDefrostingItem && dayOffset <= 1) score += 20;

      // Variety bonus: strongly reward cuisines not yet used this week!
      if (!usedCuisines.has(r.cuisine)) {
        score += 18;
      } else {
        score -= 8;
      }

      if (mode === 'russian_cozy' && r.cuisine === 'Russian') {
        score += 24;
      }

      // Perishable synergy bonus: reward sharing fresh perishables with other planned meals!
      const rPerish = recipePerishables.get(r.id) ?? new Set<string>();
      let overlap = 0;
      let newPerish = 0;
      for (const p of rPerish) {
        if (activePerishables.has(p)) overlap++;
        else newPerish++;
      }
      if (activePerishables.size > 0) {
        score += overlap * 16;
        score -= newPerish * 2;
      }

      // Slight jitter so re-rolling feels fresh while staying smart
      score += Math.random() * 4;

      if (score > bestScore) {
        bestScore = score;
        best = r;
      }
    }

    if (best) {
      planned.push({ planDate: date, slot: 'dinner', recipeId: best.id });
      usedRecipeIds.add(best.id);
      usedCuisines.add(best.cuisine);
      for (const p of recipePerishables.get(best.id) ?? []) activePerishables.add(p);
    }
  }

  // Plan 1 Sunday (or Saturday) Weekend Batch Cook that shares perishables with the week's dinners
  // (or restocks an unstocked/low freezer favourite!)
  const sunday = addDays(weekStart, 6);
  if (!existingBatchDates.has(sunday)) {
    const batchPool = allRecipes.filter((r) => r.kind === 'batch_cook' && !usedRecipeIds.has(r.id));
    let bestBatch: Recipe | null = null;
    let bestBatchScore = -Infinity;

    for (const b of batchPool) {
      let score = 0;
      if (b.isFavorite) score += 10;
      if (mode === 'russian_cozy' && b.cuisine === 'Russian') score += 20;

      // Prefer batch cooks whose fresh ingredients overlap with this week's perishables!
      const bPerish = recipePerishables.get(b.id) ?? new Set<string>();
      for (const p of bPerish) {
        if (activePerishables.has(p)) score += 18;
      }

      // Also gently reward batch cooks for items currently not in stock (0 qty)
      const yieldsMissing = b.yields.some((y) => y.stockItemId === null);
      if (yieldsMissing) score += 10;

      score += Math.random() * 4;

      if (score > bestBatchScore) {
        bestBatchScore = score;
        bestBatch = b;
      }
    }

    if (bestBatch) {
      planned.push({ planDate: sunday, slot: 'batch_cook', recipeId: bestBatch.id });
    }
  }

  return planned;
}
