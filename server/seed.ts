import type { ContainerType, StockLocation } from '../shared/types.ts';
import { db } from './db.ts';

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

type SeedIngredient = {
  /** Slug of a fridge/freezer/batch-cooked component (present even if not currently in stock!) */
  componentSlug?: string;
  /** Ingredients sharing an altGroup are interchangeable OR substitutes (e.g. 'greens' = fresh kale OR frozen kale+spinach block) */
  altGroup?: string;
  name: string;
  qty: number;
  unit: string;
  optional?: boolean;
  fresh?: boolean;
};

type SeedYield = {
  yieldSlug: string;
  yieldName: string;
  qty: number;
  unit: string;
  location?: StockLocation;
  containerType?: ContainerType;
  accentColor?: string;
};

type SeedRecipe = {
  slug: string;
  title: string;
  kind: 'weeknight' | 'batch_cook';
  isFavorite: boolean;
  cuisine: string;
  description: string;
  spriteKey: string;
  prepMinutes: number;
  defrostNote: string;
  servings: number;
  steps: string[];
  tags: string[];
  ingredients: SeedIngredient[];
  yields?: SeedYield[];
};

const RECIPE_SEEDS: SeedRecipe[] = [
  // =========================================================================
  // ORIGINAL 14 FAVOURITE RECIPES (isFavorite: true)
  // =========================================================================
  {
    slug: 'chicken-adobo-rice-bowl',
    title: 'Chicken Adobo with Melty Cheddar, Rice & Feta Salad',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Mexican',
    description:
      'Smoky shredded Mexican chicken adobo topped with little melting cubes of mature cheddar, fluffy basmati rice on the side, and a crisp cucumber-tomato-feta-Kalamata olive salad with lemon, olive oil & balsamic glaze.',
    spriteKey: 'adobo-bowl',
    prepMinutes: 10,
    defrostNote: 'Microwave straight from frozen or thaw overnight',
    servings: 1,
    steps: [
      'Warm 1 block of Mexican chicken adobo until piping hot, then cover with little diced cubes of mature cheddar so they melt right over the chicken.',
      'Steam 1 block of basmati rice covered with a damp paper towel for 2 minutes and spoon onto the side of the plate.',
      'Toss chopped cucumber, tomato, Kalamata olives, and crumbled feta with squeezed lemon, olive oil, and a glossy drizzle of balsamic glaze on top.',
    ],
    tags: ['10-min', 'high-protein', 'rice-bowl', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'mexican-chicken-adobo', name: 'Mexican chicken adobo', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { componentSlug: 'kalamata-olives', name: 'Kalamata olives', qty: 1, unit: 'jar' },
      { name: 'Cucumber, tomato & crumbled feta', qty: 1, unit: 'side salad', fresh: true },
      { name: 'Squeezed lemon, olive oil & balsamic glaze', qty: 1, unit: 'drizzle', fresh: true },
    ],
  },
  {
    slug: 'crispy-adobo-tacos',
    title: 'Quick Crispy Adobo Tacos',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Mexican',
    description:
      'Warm charred corn tortillas piled high with juicy adobo chicken, tangy pickled onions, and fresh lime.',
    spriteKey: 'adobo-tacos',
    prepMinutes: 12,
    defrostNote: 'Pan-thaw 6 mins on medium-low',
    servings: 2,
    steps: [
      'Melt 1 block of Mexican chicken adobo in a skillet until bubbling and slightly caramelized at the edges.',
      'Warm 4 corn tortillas in a dry pan until lightly blistered.',
      'Fill with chicken adobo and top with pickled red onion, cilantro, and a squeeze of lime.',
    ],
    tags: ['taco-night', 'crispy', 'quick'],
    ingredients: [
      { componentSlug: 'mexican-chicken-adobo', name: 'Mexican chicken adobo', qty: 1, unit: '1-cup block' },
      { name: 'Corn tortillas', qty: 4, unit: 'tortillas', fresh: true },
      { name: 'Pickled red onion & lime', qty: 1, unit: 'topping', fresh: true, optional: true },
    ],
  },
  {
    slug: 'smoky-adobo-beans-rice',
    title: 'Smoky Adobo Beans & Crispy Egg',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Mexican',
    description:
      'Turn your leftover adobo sauce cube into rich smoky braised black beans over basmati rice with a runny fried egg.',
    spriteKey: 'adobo-beans',
    prepMinutes: 15,
    defrostNote: 'Melt sauce block straight in the pan',
    servings: 1,
    steps: [
      'Drop 1 garlic block and 1 adobo sauce block into a saucepan with a drained can of black beans and a splash of water.',
      'Simmer 8 minutes until thick and glossy.',
      'Serve over hot steamed basmati rice and crown with a crispy-edged fried egg.',
    ],
    tags: ['pantry-friendly', 'vegetarian', 'rice-bowl', 'comfort'],
    ingredients: [
      { componentSlug: 'adobo-sauce-only', name: 'Adobo sauce', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { name: 'Black beans (canned)', qty: 1, unit: 'can', fresh: true },
      { name: 'Egg for frying', qty: 1, unit: 'egg', fresh: true, optional: true },
    ],
  },
  {
    slug: 'crispy-nori-sushi-bake',
    title: 'Crispy Nori Sushi Bake Cups',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Japanese',
    description:
      'Toasty bubbly sushi bake scooped onto crunchy roasted seaweed squares with cool cucumber slices.',
    spriteKey: 'sushi-bake',
    prepMinutes: 12,
    defrostNote: 'Air-fry or bake straight from frozen (or microwave + broil)',
    servings: 1,
    steps: [
      'Pop 1 sushi bake Souper Cube into an oven-safe ramekin; microwave 2 mins to thaw center, then air-fry or broil 4 mins until golden bubbly.',
      'Slice crisp cucumber and lay out roasted nori snack sheets.',
      'Drizzle with kewpie mayo & sriracha if desired, scoop into nori, and crunch!',
    ],
    tags: ['no-chop', 'cozy', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'sushi-bake', name: 'Sushi bake', qty: 1, unit: '1-cup block' },
      { name: 'Roasted nori sheets', qty: 1, unit: 'pack', fresh: true },
      { name: 'Cucumber slices & kewpie mayo', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },
  {
    slug: 'solo-hot-pot',
    title: '10-Min Solo Hot Pot',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'One-pot bubbling comfort with beef rolls, silky tofu sheet, enoki mushrooms, sweet napa cabbage, and fragrant broth.',
    spriteKey: 'hot-pot',
    prepMinutes: 10,
    defrostNote: 'Simmer straight from frozen!',
    servings: 1,
    steps: [
      'Place 1 frozen hot pot cube and 1 garlic & spring onion cube into a mini pot with 1 cup hot water.',
      'Cover and simmer 7–8 minutes until the beef rolls cook through and veggies are tender.',
      'Add frozen udon or serve alongside rice with a sesame dipping sauce.',
    ],
    tags: ['10-min', 'one-pot', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'frozen-hot-pot-cubes', name: 'Hot pot cubes', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { name: 'Udon noodles or dipping sauce', qty: 1, unit: 'serving', fresh: true, optional: true },
    ],
  },
  {
    slug: 'creamy-salmon-pasta',
    title: 'Creamy Garlic Salmon Pasta',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Italian',
    description:
      'Your favourite weeknight pasta — silky garlic-parmesan cream sauce folded with tender flakes of baked salmon, wilted spinach & bright lemon.',
    spriteKey: 'salmon-pasta',
    prepMinutes: 18,
    defrostNote: 'Ready from fridge — zero thawing!',
    servings: 2,
    steps: [
      'Boil your favourite pasta in salted water until al dente, reserving 1/2 cup pasta water.',
      'In a skillet, melt 2 garlic blocks in butter until fragrant, pour in cream and a splash of pasta water, and stir in parmesan.',
      'Fold in baby spinach until wilted, toss in pasta, then gently flake in the cooked baked salmon with lemon zest and cracked pepper.',
    ],
    tags: ['pasta', 'fridge-ready', 'comfort'],
    ingredients: [
      { componentSlug: 'cooked-baked-salmon', name: 'Cooked baked salmon', qty: 1, unit: 'portion' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 2, unit: 'garlic block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge', optional: true },
      { componentSlug: 'blanched-kale-spinach', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block', optional: true },
      { name: 'Pasta (tagliatelle or penne)', qty: 160, unit: 'g', fresh: true },
      { name: 'Heavy cream', qty: 1, unit: 'splash', fresh: true },
      { name: 'Baby spinach & lemon zest', qty: 1, unit: 'handful', fresh: true, optional: true },
    ],
  },
  {
    slug: 'baked-salmon-sushi-bowl',
    title: 'Baked Salmon Sushi Bowl',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Japanese',
    description:
      'Warm seasoned sushi rice topped with flaky baked salmon, kewpie drizzle, crispy nori strips, and sesame seeds.',
    spriteKey: 'salmon-sushi-bowl',
    prepMinutes: 8,
    defrostNote: 'Microwave sushi rice 2 mins — salmon ready from fridge',
    servings: 1,
    steps: [
      'Microwave 1 block of cooked sushi rice covered with a damp paper towel until steaming and soft.',
      'Flake 1 portion of baked salmon over the warm rice.',
      'Finish with kewpie mayo, soy sauce, furikake, nori strips, and crisp cucumber.',
    ],
    tags: ['10-min', 'rice-bowl', 'fridge-ready'],
    ingredients: [
      { componentSlug: 'cooked-baked-salmon', name: 'Cooked baked salmon', qty: 1, unit: 'portion' },
      { componentSlug: 'cooked-sushi-rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { name: 'Kewpie mayo, nori & furikake', qty: 1, unit: 'drizzle', fresh: true, optional: true },
    ],
  },
  {
    slug: 'velveted-beef-stirfry',
    title: 'Sizzling Velveted Beef Stir-Fry',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'Restaurant-tender thin-sliced beef seared hot with garlic-scallion cubes and crisp greens over steamed rice.',
    spriteKey: 'beef-stirfry',
    prepMinutes: 15,
    defrostNote: '10-min cold water bath for the flat beef pack',
    servings: 2,
    steps: [
      'Submerge the flat beef sirloin pack in cool water for 10 minutes until pliable.',
      'Sear beef in a smoking-hot wok for 90 seconds, toss in 2 garlic & spring onion cubes and leafy greens.',
      'Splash with oyster sauce & soy sauce, toss 1 minute, and serve over hot basmati rice.',
    ],
    tags: ['flat-pack', 'high-protein', 'rice-bowl'],
    ingredients: [
      { componentSlug: 'velveted-beef-sirloin', name: 'Velveted beef sirloin', qty: 1, unit: 'flat pack' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 2, unit: 'ice cube' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { name: 'Broccoli or choy sum & oyster sauce', qty: 1, unit: 'bunch', fresh: true },
    ],
  },
  {
    slug: 'pan-fried-pork-prawn-dumplings',
    title: 'Crispy Pork & Prawn Potstickers',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'Juicy pork, prawn & bok choy dumplings pan-seared to a lacy golden skirt with chili oil dipping sauce.',
    spriteKey: 'pan-fried-dumplings',
    prepMinutes: 20,
    defrostNote: 'Thaw flat dumpling mix pack in fridge overnight or 20 min cool water',
    servings: 2,
    steps: [
      'Thaw the flat dumpling meat mix pack until scoopable.',
      'Spoon filling into dumpling wrappers, pleat closed, and arrange in an oiled skillet.',
      'Fry 2 mins until golden bottoms form, add 1/3 cup water, cover and steam 5 mins, then crisp uncovered. Serve with chili oil & black vinegar!',
    ],
    tags: ['flat-pack', 'crispy', 'dumplings'],
    ingredients: [
      { componentSlug: 'dumpling-meat-mix', name: 'Dumpling meat mix', qty: 1, unit: 'flat pack' },
      { name: 'Dumpling wrappers', qty: 20, unit: 'wrappers', fresh: true },
      { name: 'Chili oil & black vinegar', qty: 1, unit: 'dipping bowl', fresh: true, optional: true },
    ],
  },
  {
    slug: 'cosy-wonton-greens-soup',
    title: 'Cosy Wonton & Bok Choy Soup',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'Silky pork-and-prawn wontons bobbing in fragrant garlic-scallion broth with tender baby bok choy.',
    spriteKey: 'wonton-soup',
    prepMinutes: 15,
    defrostNote: 'Thaw flat dumpling mix in cool water 15 mins',
    servings: 2,
    steps: [
      'Bring chicken broth (or 1 frozen golden chicken broth cube + water) to a gentle simmer with 2 garlic & spring onion cubes and a dash of sesame oil.',
      'Wrap quick purse-style wontons (or drop mini meatballs straight in!) using the thawed dumpling mix.',
      'Simmer 4–5 minutes with halved baby bok choy until floating and tender.',
    ],
    tags: ['soup', 'comfort', 'dumplings'],
    ingredients: [
      { componentSlug: 'dumpling-meat-mix', name: 'Dumpling meat mix', qty: 1, unit: 'flat pack' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 2, unit: 'ice cube' },
      { componentSlug: 'golden-chicken-broth', name: 'Home-made chicken broth', qty: 1, unit: '1-cup block', optional: true },
      { name: 'Water (or extra broth) & baby bok choy', qty: 2, unit: 'cups', fresh: true },
      { name: 'Wonton wrappers', qty: 14, unit: 'wrappers', fresh: true, optional: true },
    ],
  },
  {
    slug: 'garlic-butter-egg-rice',
    title: 'Garlic Butter Rice & Crispy Egg',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Japanese',
    description:
      'The ultimate 8-minute tired-weeknight savior: sizzling garlic-scallion butter tossed with sushi rice and a jammy fried egg.',
    spriteKey: 'garlic-egg-rice',
    prepMinutes: 8,
    defrostNote: 'Drop flavor cubes right into melted butter',
    servings: 1,
    steps: [
      'Microwave 1 block of cooked sushi rice until warm.',
      'Sizzle 1 garlic & spring onion cube and 1 garlic block in a knob of butter until fragrant.',
      'Toss in rice with a splash of soy sauce, top with a crispy fried egg, and devour immediately.',
    ],
    tags: ['10-min', 'rice-bowl', 'comfort'],
    ingredients: [
      { componentSlug: 'cooked-sushi-rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block', optional: true },
      { name: 'Butter, egg & soy sauce', qty: 1, unit: 'set', fresh: true },
    ],
  },
  {
    slug: 'batch-mexican-chicken-adobo',
    title: 'Weekend Mexican Chicken Adobo Batch',
    kind: 'batch_cook',
    isFavorite: true,
    cuisine: 'Mexican',
    description:
      'Braise a big Dutch oven of chicken thighs in rich guajillo-chipotle adobo, shred, and freeze in 1-cup Souper Cubes plus extra sauce.',
    spriteKey: 'batch-pot',
    prepMinutes: 65,
    defrostNote: 'Weekend batch cook — restocks 6 Souper Cubes!',
    servings: 6,
    steps: [
      'Toast dried chiles, blend with garlic, vinegar, cumin, oregano, and tomatoes into a velvety adobo sauce.',
      'Braise 1.2 kg chicken thighs in the sauce for 45 mins until shreddable.',
      'Portion chicken + sauce into four 1-cup Souper Cubes and extra sauce into two 1-cup cubes. Freeze overnight, then bag & label!',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'high-protein'],
    ingredients: [
      { name: 'Boneless skinless chicken thighs', qty: 1.2, unit: 'kg', fresh: true },
      { name: 'Chipotles in adobo & dried guajillo chiles', qty: 1, unit: 'batch', fresh: true },
      { name: 'Onion, garlic, apple cider vinegar & spices', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'mexican-chicken-adobo', yieldName: 'Mexican chicken adobo', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#C85A3B' },
      { yieldSlug: 'adobo-sauce-only', yieldName: 'Adobo sauce', qty: 2, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#9E3623' },
    ],
  },
  {
    slug: 'batch-hot-pot-souper-cubes',
    title: 'Solo Hot Pot Souper Cube Assembly',
    kind: 'batch_cook',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'Pack 1-cup Souper Cube wells with layered hot pot favourites so future-you gets solo hot pot in 10 minutes flat.',
    spriteKey: 'hot-pot',
    prepMinutes: 25,
    defrostNote: 'No cooking needed — pack, freeze & pop out!',
    servings: 4,
    steps: [
      'Trim enoki mushrooms, slice napa cabbage, and cut tofu sheets into ribbons.',
      'Pack each 1-cup Souper Cube well with cabbage, tofu sheet, enoki, thin beef rolls, and 1/5 of a hotpot soup base block.',
      'Top with a splash of broth to lock everything together, freeze solid, and transfer to a labelled freezer bag.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'no-cook-prep'],
    ingredients: [
      { name: 'Thinly sliced hot pot beef rolls', qty: 300, unit: 'g', fresh: true },
      { name: 'Tofu sheets, enoki mushrooms & napa cabbage', qty: 1, unit: 'set', fresh: true },
      { name: 'Hot pot soup base block', qty: 1, unit: 'pack', fresh: true },
    ],
    yields: [
      { yieldSlug: 'frozen-hot-pot-cubes', yieldName: 'Hot pot cubes', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#D65A47' },
    ],
  },
  {
    slug: 'batch-dumpling-meat-mix',
    title: 'Pork & Prawn Dumpling Filling Batch',
    kind: 'batch_cook',
    isFavorite: true,
    cuisine: 'Chinese',
    description:
      'Mix up a bouncy, fragrant pork, prawn & bok choy dumpling filling and freeze flat in zip bags for fast dumpling or wonton nights.',
    spriteKey: 'pan-fried-dumplings',
    prepMinutes: 30,
    defrostNote: 'Press flat in Ziploc bags for rapid weeknight thawing',
    servings: 4,
    steps: [
      'Finely chop raw prawns, blanched bok choy, spring onions, and garlic.',
      'Whip pork mince in one direction with soy sauce, Shaoxing wine, white pepper, sesame oil & ginger until glossy and bouncy.',
      'Fold in prawns and aromatics, divide into 2 freezer bags, press completely flat, and freeze.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'dumplings'],
    ingredients: [
      { name: 'Pork mince & raw prawns', qty: 700, unit: 'g', fresh: true },
      { name: 'Bok choy, spring onion & garlic', qty: 1, unit: 'bunch', fresh: true },
      { name: 'Soy sauce, sesame oil, Shaoxing wine & white pepper', qty: 1, unit: 'seasoning', fresh: true },
    ],
    yields: [
      { yieldSlug: 'dumpling-meat-mix', yieldName: 'Dumpling meat mix', qty: 2, unit: 'flat pack', containerType: 'flat_pack', accentColor: '#D9896C' },
    ],
  },

  // =========================================================================
  // SUGGESTED WEEKNIGHT MEAL PREP RECIPES (isFavorite: false)
  // Every prepped/frozen component is explicitly linked via componentSlug!
  // =========================================================================
  {
    slug: 'loaded-adobo-quesadilla',
    title: 'Loaded Chicken Adobo Quesadilla',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Mexican',
    description:
      'Crisp golden tortilla stuffed with smoky shredded adobo chicken and oozy melted Monterey Jack, served with cool guacamole.',
    spriteKey: 'quesadilla',
    prepMinutes: 10,
    defrostNote: 'Microwave chicken cube 2 mins before filling tortilla',
    servings: 1,
    steps: [
      'Warm 1 Mexican chicken adobo cube and let any excess liquid evaporate in a skillet for 1 minute.',
      'Spread shredded cheese and chicken over half a large flour tortilla, fold, and toast in butter until crispy and golden.',
      'Slice into triangles and dip into mashed avocado or salsa.',
    ],
    tags: ['10-min', 'crispy', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'mexican-chicken-adobo', name: 'Mexican chicken adobo', qty: 1, unit: '1-cup block' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { name: 'Large flour tortilla', qty: 1, unit: 'tortilla', fresh: true },
      { name: 'Guacamole or sour cream', qty: 2, unit: 'tbsp', fresh: true, optional: true },
    ],
  },
  {
    slug: 'smoky-adobo-chilaquiles',
    title: 'Smoky Adobo Chilaquiles',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Mexican',
    description:
      'Simmer your adobo sauce cube into a glossy red salsa, toss with crunchy tortilla chips, and top with a jammy fried egg.',
    spriteKey: 'adobo-tacos',
    prepMinutes: 12,
    defrostNote: 'Melt adobo sauce cube directly in skillet with splash of broth',
    servings: 1,
    steps: [
      'Simmer 1 adobo sauce cube with 1/4 cup broth or water until velvety.',
      'Toss in sturdy tortilla chips for 30 seconds so they coat while staying crisp.',
      'Slide onto a plate and crown with a fried egg, crumbled feta/queso fresco, and cilantro.',
    ],
    tags: ['10-min', 'vegetarian', 'comfort'],
    ingredients: [
      { componentSlug: 'adobo-sauce-only', name: 'Adobo sauce', qty: 1, unit: '1-cup block' },
      { name: 'Tortilla chips', qty: 2, unit: 'handfuls', fresh: true },
      { name: 'Fried egg & crumbled cheese', qty: 1, unit: 'topping', fresh: true },
    ],
  },
  {
    slug: 'crispy-salmon-onigiri',
    title: 'Kewpie Baked Salmon Onigiri',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Plump warm sushi rice triangles stuffed with creamy kewpie-flaked baked salmon and wrapped in snappy toasted nori.',
    spriteKey: 'salmon-onigiri',
    prepMinutes: 10,
    defrostNote: 'Microwave sushi rice 2 mins — salmon ready from fridge',
    servings: 2,
    steps: [
      'Microwave 1 block of cooked sushi rice until steamy and pliable.',
      'Flake baked salmon with kewpie mayo, a drop of soy sauce, and toasted sesame seeds.',
      'Press warm rice around a generous spoonful of salmon filling into triangles and wrap with crisp nori.',
    ],
    tags: ['10-min', 'fridge-ready', 'rice-bowl'],
    ingredients: [
      { componentSlug: 'cooked-baked-salmon', name: 'Cooked baked salmon', qty: 1, unit: 'portion' },
      { componentSlug: 'cooked-sushi-rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { name: 'Nori sheets & kewpie mayo', qty: 2, unit: 'sheets', fresh: true },
    ],
  },
  {
    slug: 'dan-dan-dumpling-noodles',
    title: 'Crispy Dan Dan Dumpling-Mix Noodles',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Genius shortcut: crisp your thawed pork-and-prawn dumpling mix directly in chili oil as a savoury crumble over glossy sesame noodles!',
    spriteKey: 'chili-noodles',
    prepMinutes: 14,
    defrostNote: '10-min cool water thaw for flat dumpling mix',
    servings: 2,
    steps: [
      'Stir-fry the thawed dumpling meat mix with 2 garlic & spring onion cubes in a hot skillet until browned and crispy.',
      'Whisk tahini/sesame paste, soy sauce, black vinegar, and chili oil in bowls with a ladle of hot noodle water.',
      'Toss in chewy wheat noodles, pile crispy pork-prawn crumbles on top, and shower with sesame seeds.',
    ],
    tags: ['noodles', 'flat-pack', 'spicy'],
    ingredients: [
      { componentSlug: 'dumpling-meat-mix', name: 'Dumpling meat mix', qty: 1, unit: 'flat pack' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 2, unit: 'ice cube' },
      { name: 'Wheat noodles, sesame paste & chili oil', qty: 2, unit: 'servings', fresh: true },
    ],
  },
  {
    slug: 'steamed-bamboo-dumplings',
    title: 'Steamed Ginger-Vinegar Dumplings',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Light, plump steamed pork-and-prawn dumplings served straight from the basket with julienned ginger and black vinegar.',
    spriteKey: 'steamed-dumplings',
    prepMinutes: 18,
    defrostNote: 'Thaw flat dumpling mix pack in fridge overnight',
    servings: 2,
    steps: [
      'Line a bamboo steamer with napa cabbage leaves or perforated parchment.',
      'Spoon thawed dumpling mix into round wrappers, fold in half into simple half-moon crescents and pinch shut (no fancy pleats needed!), and steam 8 minutes.',
      'Serve piping hot with Chinkiang black vinegar, ginger threads, and chili crisp.',
    ],
    tags: ['dumplings', 'flat-pack', 'light'],
    ingredients: [
      { componentSlug: 'dumpling-meat-mix', name: 'Dumpling meat mix', qty: 1, unit: 'flat pack' },
      { name: 'Dumpling wrappers', qty: 16, unit: 'wrappers', fresh: true },
      { name: 'Black vinegar & fresh ginger', qty: 1, unit: 'dip', fresh: true, optional: true },
    ],
  },
  {
    slug: 'spicy-garlic-beef-noodles',
    title: '15-Min Spicy Garlic Beef Udon',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Bouncy udon noodles wok-tossed with silky velveted beef sirloin, sizzling garlic-scallion cubes, dark soy, and chili crisp.',
    spriteKey: 'chili-noodles',
    prepMinutes: 15,
    defrostNote: '10-min cool water bath for flat beef pack',
    servings: 2,
    steps: [
      'Thaw the flat beef sirloin pack in cool water and loosen frozen udon noodles in boiling water for 1 minute.',
      'Flash-sear beef in a screaming hot wok for 60 seconds, then drop in 2 garlic & spring onion cubes and 1 garlic block.',
      'Toss in udon with soy sauce, dark soy, a pinch of sugar, and chili crisp until glossy.',
    ],
    tags: ['noodles', 'flat-pack', 'high-protein'],
    ingredients: [
      { componentSlug: 'velveted-beef-sirloin', name: 'Velveted beef sirloin', qty: 1, unit: 'flat pack' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 2, unit: 'ice cube' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block', optional: true },
      { name: 'Frozen udon noodles, soy & chili crisp', qty: 2, unit: 'packs', fresh: true },
    ],
  },
  {
    slug: 'japanese-golden-curry-rice',
    title: 'Japanese Golden Curry & Rice',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Velvety, gently sweet Japanese curry packed with tender potatoes and carrots spooned over steaming sushi rice.',
    spriteKey: 'japanese-curry',
    prepMinutes: 10,
    defrostNote: 'Reheat curry Souper Cube straight from frozen in saucepan',
    servings: 1,
    steps: [
      'Melt 1 Japanese golden curry Souper Cube in a small saucepan with a splash of water until bubbling and glossy.',
      'Steam 1 block of cooked sushi rice until fluffy.',
      'Spoon side-by-side on an oval plate and garnish with red fukujinzuke pickles or a soft egg.',
    ],
    tags: ['10-min', 'souper-cubes', 'comfort', 'rice-bowl'],
    ingredients: [
      { componentSlug: 'japanese-golden-curry', name: 'Japanese golden curry', qty: 1, unit: '1-cup block' },
      { componentSlug: 'cooked-sushi-rice', altGroup: 'rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', altGroup: 'rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { name: 'Fukujinzuke pickles or soft egg', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },
  {
    slug: 'silky-mapo-tofu-bowl',
    title: 'Silky Mapo Tofu Rice Bowl',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Tingly, warming Sichuan mapo tofu built in 12 minutes from a frozen spiced pork mince block, silken tofu, and steaming basmati rice.',
    spriteKey: 'mapo-tofu',
    prepMinutes: 14,
    defrostNote: 'Melt spiced pork mince block straight in wok with splash of broth',
    servings: 2,
    steps: [
      'Sizzle 1 block of spiced pork mince with 2 garlic & spring onion cubes and 1 tbsp doubanjiang chili bean paste.',
      'Add 1/2 cup water or broth, gently slide in cubed silken tofu, and simmer 4 minutes with a cornstarch slurry.',
      'Finish with toasted Sichuan peppercorn and ladle over hot basmati rice.',
    ],
    tags: ['spicy', 'rice-bowl', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'spiced-pork-mince', name: 'Spiced pork mince (niku miso)', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 2, unit: 'ice cube' },
      { name: 'Silken tofu, doubanjiang & Sichuan peppercorn', qty: 1, unit: 'block', fresh: true },
    ],
  },
  {
    slug: 'buttery-mash-garlic-plate',
    title: 'Buttery Mashed Potatoes & Herb Pan-Greens',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Cloud-soft garlic-chive mashed potatoes reheated with an extra knob of butter alongside quick garlic-seared greens or mushrooms.',
    spriteKey: 'mashed-potatoes',
    prepMinutes: 12,
    defrostNote: 'Microwave mashed potato Souper Cube 3 mins, whip with butter & milk',
    servings: 1,
    steps: [
      'Reheat 1 mashed potato Souper Cube with 1 tbsp milk and a knob of butter until piping hot, then whip smooth.',
      'Melt 1 garlic block in a pan to quickly sear green beans, mushrooms, or pan-seared chicken.',
      'Swirl mash into a warm bowl, top with chives, cracked black pepper, and pan juices.',
    ],
    tags: ['souper-cubes', 'comfort', 'quick'],
    ingredients: [
      { componentSlug: 'mashed-potatoes', name: 'Mashed potatoes', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { name: 'Butter, fresh chives & sautéed mushrooms or greens', qty: 1, unit: 'serving', fresh: true },
    ],
  },
  {
    slug: 'tomato-soup-grilled-cheese',
    title: 'Roasted Tomato Soup & Melty Grilled Cheese',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Velvety roasted tomato-basil soup thawed straight from a Souper Cube paired with a crunchy golden cheddar toastie.',
    spriteKey: 'tomato-soup',
    prepMinutes: 12,
    defrostNote: 'Simmer tomato soup cube straight from frozen',
    servings: 1,
    steps: [
      'Drop 1 roasted tomato soup Souper Cube and 1 garlic block into a small pot; cover and simmer 6 mins until smooth.',
      'Butter two slices of sourdough, stack with sharp cheddar, and griddle until golden and melty.',
      'Swirl cream & basil over the soup and dunk away!',
    ],
    tags: ['soup', 'souper-cubes', 'comfort', 'vegetarian'],
    ingredients: [
      { componentSlug: 'roasted-tomato-soup', name: 'Roasted tomato soup', qty: 1, unit: '1-cup block' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block', optional: true },
      { name: 'Sourdough bread & butter', qty: 2, unit: 'slices', fresh: true },
      { name: 'Splash of cream & fresh basil', qty: 1, unit: 'garnish', fresh: true, optional: true },
    ],
  },
  {
    slug: 'beef-ragu-pappardelle',
    title: 'Slow-Braised Beef Ragu Pappardelle',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Tastes like Sunday dinner on a Wednesday: rich slow-simmered beef ragu melted from a Souper Cube and tossed with wide pasta ribbons.',
    spriteKey: 'beef-ragu',
    prepMinutes: 15,
    defrostNote: 'Melt beef ragu cube in pan while pasta boils',
    servings: 1,
    steps: [
      'Boil pappardelle or tagliatelle until al dente, saving a splash of starchy pasta water.',
      'Melt 1 slow-braised beef ragu Souper Cube in a wide skillet with a splash of pasta water until glossy.',
      'Toss pasta directly into the ragu, shower with parmesan and fresh basil.',
    ],
    tags: ['pasta', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'slow-braised-beef-ragu', name: 'Slow-braised beef ragu', qty: 1, unit: '1-cup block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge', optional: true },
      { name: 'Pappardelle pasta', qty: 100, unit: 'g', fresh: true },
      { name: 'Fresh basil leaves', qty: 4, unit: 'leaves', fresh: true, optional: true },
    ],
  },
  {
    slug: 'tantanmen-sesame-ramen',
    title: 'Creamy Tantanmen Sesame Ramen',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Nutty, spicy sesame-broth ramen loaded with savory miso-spiced pork mince, golden bone broth, bok choy, and a jammy 6-minute egg.',
    spriteKey: 'sesame-ramen',
    prepMinutes: 15,
    defrostNote: 'Simmer frozen broth cube & warm spiced pork mince block straight from frozen',
    servings: 1,
    steps: [
      'Simmer 1 home-made chicken broth cube with 1 garlic & spring onion cube and 1 cup water until piping hot.',
      'Warm 1 block of savory spiced pork mince (niku miso) in a small skillet or microwave until sizzling and fragrant.',
      'Whisk 1.5 tbsp sesame paste, soy sauce, and chili oil in your bowl, ladle in hot broth, add cooked ramen noodles, and top with the spiced pork mince, blanched bok choy, and a jammy soft-boiled egg.',
    ],
    tags: ['noodles', 'soup', 'spicy', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'spiced-pork-mince', name: 'Spiced pork mince (niku miso)', qty: 1, unit: '1-cup block' },
      { componentSlug: 'golden-chicken-broth', name: 'Home-made chicken broth', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { name: 'Ramen noodles, sesame paste (tahini), soy & chili oil', qty: 1, unit: 'serving', fresh: true },
      { name: 'Soft-boiled egg & baby bok choy', qty: 1, unit: 'topping', fresh: true },
    ],
  },
  {
    slug: 'spicy-gochujang-pork-bowl',
    title: 'Spicy Korean Gochujang Pork Bowl',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Korean',
    description:
      'Caramelized sweet-spicy gochujang thin-sliced pork seared from a flat pack and piled over warm sushi rice with tangy kimchi.',
    spriteKey: 'gochujang-pork',
    prepMinutes: 14,
    defrostNote: '10-min cool water bath for flat marinated pork pack',
    servings: 2,
    steps: [
      'Thaw 1 flat pack of marinated gochujang pork in cool water for 10 mins.',
      'Sear over medium-high heat with 1 garlic & spring onion cube until edges char and glaze.',
      'Serve over steaming cooked sushi rice with kimchi, cucumber, and sesame seeds.',
    ],
    tags: ['flat-pack', 'spicy', 'rice-bowl', 'high-protein'],
    ingredients: [
      { componentSlug: 'gochujang-pork-packs', name: 'Gochujang pork packs', qty: 1, unit: 'flat pack' },
      { componentSlug: 'cooked-sushi-rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { name: 'Kimchi & toasted sesame seeds', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },

  // =========================================================================
  // SUGGESTED WEEKEND BATCH COOK RECIPES (isFavorite: false)
  // Every stocked item AND every suggested weeknight component has a batch cook!
  // =========================================================================
  {
    slug: 'batch-spiced-pork-mince',
    title: 'Savory Spiced Pork Mince (Niku Miso) Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Caramelized ginger-garlic pork mince glazed in savory miso, soy, and chili bean paste — the secret topper for 15-min Tantanmen Ramen & Mapo Tofu!',
    spriteKey: 'sesame-ramen',
    prepMinutes: 25,
    defrostNote: 'Freeze in 1/2-cup or 1-cup blocks so you can crumble straight into ramen or tofu!',
    servings: 6,
    steps: [
      'Brown 750g pork mince in a hot wok with grated ginger, minced garlic, and sliced spring onion whites until crisp at the edges.',
      'Stir in 2 tbsp red/white miso, 1 tbsp doubanjiang (or hoisin), 2 tbsp soy sauce, 1 tbsp mirin, and a splash of Shaoxing wine.',
      'Cook 3 mins until glossy and deeply savoury, cool, and portion into six freezer blocks.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'high-protein', 'noodles'],
    ingredients: [
      { name: 'Pork mince (ground pork)', qty: 750, unit: 'g', fresh: true },
      { name: 'Miso paste, doubanjiang, soy sauce & mirin', qty: 1, unit: 'glaze', fresh: true },
      { name: 'Fresh ginger, garlic & spring onions', qty: 1, unit: 'aromatics', fresh: true },
    ],
    yields: [
      { yieldSlug: 'spiced-pork-mince', yieldName: 'Spiced pork mince (niku miso)', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#9E472A' },
    ],
  },
  {
    slug: 'batch-velveted-beef-sirloin',
    title: 'Velveted Thin-Sliced Beef Sirloin Prep',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Slice and velvet beef sirloin with baking soda, soy, and cornstarch, then freeze flat in zip bags for 90-second takeout-tender stir-fries.',
    spriteKey: 'beef-stirfry',
    prepMinutes: 25,
    defrostNote: 'Freeze completely flat in single-meal zip packs!',
    servings: 6,
    steps: [
      'Partially freeze beef sirloin 25 mins so you can slice paper-thin strips against the grain.',
      'Massage with 1/2 tsp baking soda, soy sauce, Shaoxing wine, water, and cornstarch; rest 15 mins then coat with 1 tbsp neutral oil.',
      'Divide into 3 freezer bags, squeeze out air, press flat as a pancake, and freeze.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'high-protein'],
    ingredients: [
      { name: 'Beef sirloin or flank steak', qty: 900, unit: 'g', fresh: true },
      { name: 'Soy sauce, Shaoxing wine, baking soda & cornstarch', qty: 1, unit: 'marinade', fresh: true },
    ],
    yields: [
      { yieldSlug: 'velveted-beef-sirloin', yieldName: 'Velveted beef sirloin', qty: 3, unit: 'flat pack', containerType: 'flat_pack', accentColor: '#8C3B34' },
    ],
  },
  {
    slug: 'batch-garlic-spring-onion-cubes',
    title: 'Garlic & Spring Onion Flavor Ice Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Chinese',
    description:
      'Blitz garlic and spring onions with a touch of neutral oil and freeze into mini ice cubes — instant wok aroma with zero chopping!',
    spriteKey: 'garlic-egg-rice',
    prepMinutes: 15,
    defrostNote: 'Pop frozen cubes into a labelled Ziploc bag once solid',
    servings: 10,
    steps: [
      'Finely chop or pulse 2 heads of garlic and 2 bunches of spring onions with 3 tbsp neutral oil (so cubes never turn icy).',
      'Pack into a silicone mini ice cube tray and freeze solid overnight.',
      'Pop out into a freezer bag so you can drop 1–2 cubes straight into stir-fries, fried rice, or soups.',
    ],
    tags: ['weekend-batch', 'no-cook-prep', 'flavor-cubes'],
    ingredients: [
      { name: 'Garlic bulbs', qty: 2, unit: 'bulbs', fresh: true },
      { name: 'Spring onions (scallions)', qty: 2, unit: 'bunches', fresh: true },
      { name: 'Neutral cooking oil', qty: 3, unit: 'tbsp', fresh: true },
    ],
    yields: [
      { yieldSlug: 'garlic-spring-onion-cubes', yieldName: 'Garlic & spring onion cubes', qty: 10, unit: 'ice cube', containerType: 'ice_cube_bag', accentColor: '#7FB069' },
    ],
  },
  {
    slug: 'batch-garlic-blocks',
    title: 'Minced Garlic Flat-Frozen Snap Blocks',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'Pulse peeled garlic cloves with a drizzle of olive oil, press flat in a Ziploc bag, and score with a chopstick into 10 easy snap-off blocks.',
    spriteKey: 'salmon-pasta',
    prepMinutes: 12,
    defrostNote: 'Score into squares with the back of a knife before freezing flat!',
    servings: 10,
    steps: [
      'Finely mince 3 bulbs of peeled garlic in a food processor with 2 tbsp olive or neutral oil.',
      'Scoop into a zip-top freezer bag, press completely flat into an even thin sheet, and seal.',
      'Press a chopstick or butter knife across the outside of the bag to score a 5×2 grid, then freeze flat on a tray.',
    ],
    tags: ['weekend-batch', 'no-cook-prep', 'flavor-cubes'],
    ingredients: [
      { name: 'Peeled garlic cloves', qty: 3, unit: 'bulbs', fresh: true },
      { name: 'Olive oil or neutral oil', qty: 2, unit: 'tbsp', fresh: true },
    ],
    yields: [
      { yieldSlug: 'garlic-blocks', yieldName: 'Garlic blocks', qty: 10, unit: 'garlic block', containerType: 'ice_cube_bag', accentColor: '#E3C567' },
    ],
  },
  {
    slug: 'batch-baked-salmon',
    title: 'Sheet-Pan Lemon-Herb Baked Salmon Prep',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'Roast a tray of flaky, tender salmon fillets on Sunday to keep chilled in the fridge for 10-minute salmon pasta, sushi bowls, and onigiri.',
    spriteKey: 'salmon-sushi-bowl',
    prepMinutes: 20,
    defrostNote: 'Stores in fridge container for 3–4 days — zero thawing needed!',
    servings: 4,
    steps: [
      'Pat 4 salmon fillets dry, brush with olive oil, salt, cracked black pepper, and a touch of garlic & lemon zest.',
      'Bake at 200°C for 12–14 minutes until just flaky and rosy in the center (avoid overbaking so it stays juicy on reheating).',
      'Cool completely and tuck into a snap-lid fridge container.',
    ],
    tags: ['weekend-batch', 'fridge-ready', 'high-protein'],
    ingredients: [
      { name: 'Salmon fillets (skin-on or skinless)', qty: 4, unit: 'fillets', fresh: true },
      { name: 'Olive oil, lemon zest, salt & pepper', qty: 1, unit: 'seasoning', fresh: true },
    ],
    yields: [
      { yieldSlug: 'cooked-baked-salmon', yieldName: 'Cooked baked salmon', qty: 4, unit: 'portion', location: 'fridge', containerType: 'container', accentColor: '#F29B7E' },
    ],
  },
  {
    slug: 'batch-sushi-bake-cubes',
    title: 'Sushi Bake Souper Cube Tray',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Bake a full tray of creamy salmon & crab sushi bake, cool, and portion into 1-cup Souper Cubes for instant crispy nori nights.',
    spriteKey: 'sushi-bake',
    prepMinutes: 40,
    defrostNote: 'Re-crisp thawed cubes under broiler or in air fryer!',
    servings: 4,
    steps: [
      'Press seasoned cooked sushi rice into a baking dish and dust with furikake.',
      'Mix flaked cooked salmon, shredded surimi crab, cream cheese, kewpie mayo, and sriracha; spread on top and bake 18 mins.',
      'Cool slightly, portion neatly into four 1-cup Souper Cube wells, freeze solid, and bag.',
    ],
    tags: ['weekend-batch', 'souper-cubes'],
    ingredients: [
      { name: 'Salmon fillet & surimi crab sticks', qty: 450, unit: 'g', fresh: true },
      { name: 'Cooked sushi rice & furikake', qty: 3, unit: 'cups', fresh: true },
      { name: 'Cream cheese, kewpie mayo & sriracha', qty: 1, unit: 'mix', fresh: true },
    ],
    yields: [
      { yieldSlug: 'sushi-bake', yieldName: 'Sushi bake', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#EA8C72' },
    ],
  },
  {
    slug: 'batch-rice-souper-cubes',
    title: 'Basmati & Sushi Rice Cube Restock',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'Run the rice cooker once on Sunday and freeze steaming-hot rice in 1-cup blocks so it reheats like freshly steamed rice all week.',
    spriteKey: 'adobo-bowl',
    prepMinutes: 30,
    defrostNote: 'Freeze while still gently warm to lock in fluffy moisture!',
    servings: 8,
    steps: [
      'Wash and cook 2 cups basmati rice and 2 cups short-grain sushi rice (season sushi rice lightly with rice vinegar).',
      'Fluff and loosely pack into 1-cup Souper Cube wells while still steaming slightly.',
      'Freeze solid, pop out into freezer bags, and microwave 2 mins with a damp paper towel whenever needed.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'rice-bowl'],
    ingredients: [
      { name: 'Dry basmati rice', qty: 2, unit: 'cups', fresh: true },
      { name: 'Dry short-grain sushi rice & rice vinegar', qty: 2, unit: 'cups', fresh: true },
    ],
    yields: [
      { yieldSlug: 'basmati-rice', yieldName: 'Basmati rice', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#E8D9B5' },
      { yieldSlug: 'cooked-sushi-rice', yieldName: 'Cooked sushi rice', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#EFE6D2' },
    ],
  },
  {
    slug: 'batch-buttery-mashed-potatoes',
    title: 'Buttery Garlic Mashed Potato Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Extra-creamy Yukon Gold mash enriched with butter and cream cheese (the secret to silky zero-grainy freezing!) in 1-cup Souper Cubes.',
    spriteKey: 'mashed-potatoes',
    prepMinutes: 35,
    defrostNote: 'Cream cheese + butter keeps frozen mash cloud-soft!',
    servings: 6,
    steps: [
      'Boil 1.5 kg peeled Yukon Gold potatoes in well-salted water with 4 garlic cloves until fork-tender.',
      'Drain and steam dry 2 mins, then mash with 80g butter, 100g cream cheese, warm milk, and chives.',
      'Scoop into six 1-cup Souper Cubes, freeze solid, and store in a labelled freezer bag.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'comfort', 'vegetarian'],
    ingredients: [
      { name: 'Yukon Gold potatoes', qty: 1.5, unit: 'kg', fresh: true },
      { name: 'Unsalted butter, cream cheese & milk', qty: 1, unit: 'set', fresh: true },
      { name: 'Garlic cloves & fresh chives', qty: 1, unit: 'bunch', fresh: true },
    ],
    yields: [
      { yieldSlug: 'mashed-potatoes', yieldName: 'Mashed potatoes', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#EFE3C2' },
    ],
  },
  {
    slug: 'batch-japanese-golden-curry',
    title: 'Japanese Golden Curry Souper Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Japanese',
    description:
      'Rich caramelized-onion Japanese curry simmered with carrots, waxy potatoes, and grated apple — portions into 6 glorious Souper Cubes.',
    spriteKey: 'japanese-curry',
    prepMinutes: 50,
    defrostNote: 'Use waxy potatoes (Yukon/red) so they stay tender after freezing!',
    servings: 6,
    steps: [
      'Slowly caramelize 2 sliced onions in butter until deeply golden, then sauté carrots, waxy potatoes, and optional chicken or beef.',
      'Simmer with broth and grated apple for 20 mins, then melt in 1 box of Japanese curry roux blocks.',
      'Cool and ladle into six 1-cup Souper Cube wells for effortless weeknight curry rice.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'comfort'],
    ingredients: [
      { name: 'Yellow onions, carrots & waxy potatoes', qty: 1, unit: 'set', fresh: true },
      { name: 'Japanese curry roux box (Golden/Vermont)', qty: 1, unit: 'box', fresh: true },
      { name: 'Chicken thighs or beef chuck (optional)', qty: 500, unit: 'g', fresh: true, optional: true },
    ],
    yields: [
      { yieldSlug: 'japanese-golden-curry', yieldName: 'Japanese golden curry', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#C98A3C' },
    ],
  },
  {
    slug: 'batch-slow-beef-ragu',
    title: 'Slow-Simmered Beef Ragu Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Deep, savoury tomato-wine beef bolognese simmered low and slow on Sunday — freezes into 6 ready-for-pasta 1-cup blocks.',
    spriteKey: 'beef-ragu',
    prepMinutes: 90,
    defrostNote: 'Freezes amazingly — tastes even richer after thawing!',
    servings: 6,
    steps: [
      'Brown beef mince with finely diced soffritto (or drop in 2 blocks of frozen mirepoix!) and garlic.',
      'Deglaze with red wine, stir in crushed San Marzano tomatoes, tomato paste, herbs, and a splash of milk.',
      'Simmer gently 60 mins until thick and luscious, then freeze in six 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'pasta', 'high-protein'],
    ingredients: [
      { name: 'Beef mince (or half pork/beef)', qty: 800, unit: 'g', fresh: true },
      { name: 'Crushed tomatoes, tomato paste & red wine', qty: 1, unit: 'set', fresh: true },
      { name: 'Onion, carrot, celery & garlic', qty: 1, unit: 'soffritto', fresh: true },
    ],
    yields: [
      { yieldSlug: 'slow-braised-beef-ragu', yieldName: 'Slow-braised beef ragu', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#A63A2B' },
    ],
  },
  {
    slug: 'batch-roasted-tomato-soup',
    title: 'Roasted Tomato & Garlic Soup Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Sheet-pan roasted tomatoes, sweet onions, and a whole head of garlic blended velvety smooth into 6 bright Souper Cubes.',
    spriteKey: 'tomato-soup',
    prepMinutes: 45,
    defrostNote: 'Freeze without heavy cream — swirl in cream when reheating!',
    servings: 6,
    steps: [
      'Roast halved Roma tomatoes, quartered onion, and a whole garlic bulb with olive oil and thyme at 210°C for 35 mins.',
      'Squeeze roasted garlic cloves into a pot with the tomatoes, broth, and fresh basil; blend silky smooth.',
      'Cool and freeze in six 1-cup Souper Cubes for instant grilled-cheese soup nights.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'soup', 'vegetarian'],
    ingredients: [
      { name: 'Ripe Roma or vine tomatoes', qty: 1.5, unit: 'kg', fresh: true },
      { name: 'Yellow onion, garlic bulb & fresh basil', qty: 1, unit: 'set', fresh: true },
      { name: 'Vegetable or chicken broth', qty: 3, unit: 'cups', fresh: true },
    ],
    yields: [
      { yieldSlug: 'roasted-tomato-soup', yieldName: 'Roasted tomato soup', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#D95436' },
    ],
  },
  {
    slug: 'batch-gochujang-pork-packs',
    title: 'Spicy Gochujang Pork Flat Packs',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Korean',
    description:
      'Marinate thinly sliced pork belly or shoulder in sweet-spicy gochujang, pear, and garlic, then freeze flat for 10-minute Korean rice bowls.',
    spriteKey: 'gochujang-pork',
    prepMinutes: 20,
    defrostNote: 'Marinate right in the freezer bags — flavors deepen as it thaws!',
    servings: 6,
    steps: [
      'Whisk gochujang, gochugaru, soy sauce, honey, grated pear or apple, sesame oil, ginger, and garlic.',
      'Toss with 900g thinly sliced pork shoulder or belly until generously coated.',
      'Divide across 3 freezer bags, press completely flat, and freeze.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'spicy', 'no-cook-prep'],
    ingredients: [
      { name: 'Thinly sliced pork shoulder or belly', qty: 900, unit: 'g', fresh: true },
      { name: 'Gochujang, soy sauce, honey & sesame oil', qty: 1, unit: 'marinade', fresh: true },
      { name: 'Asian pear (or apple), ginger & garlic', qty: 1, unit: 'aromatics', fresh: true },
    ],
    yields: [
      { yieldSlug: 'gochujang-pork-packs', yieldName: 'Gochujang pork packs', qty: 3, unit: 'flat pack', containerType: 'flat_pack', accentColor: '#C43E2F' },
    ],
  },
  {
    slug: 'batch-golden-bone-broth',
    title: 'Home-Made Chicken Broth Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Simmer roast chicken bones with ginger, scallions, and carrots into collagen-rich liquid gold — freeze in 1-cup Souper Cubes for ramen, shchi & wonton soup.',
    spriteKey: 'golden-broth',
    prepMinutes: 120,
    defrostNote: '1 cube + 1 cup water makes an instant rich soup base!',
    servings: 8,
    steps: [
      'Place chicken carcasses/wings in a stockpot with smashed ginger, scallions, carrot (or 1 mirepoix block!), and peppercorns; cover with cold water.',
      'Simmer gently 2–3 hours (or 45 mins in a pressure cooker) until deeply golden and aromatic.',
      'Strain, chill to skim excess fat, and freeze in eight 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'soup'],
    ingredients: [
      { name: 'Chicken bones or wings', qty: 1.2, unit: 'kg', fresh: true },
      { name: 'Fresh ginger, scallions, carrot & celery', qty: 1, unit: 'aromatics', fresh: true },
    ],
    yields: [
      { yieldSlug: 'golden-chicken-broth', yieldName: 'Home-made chicken broth', qty: 8, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#E0B24C' },
    ],
  },

  // =========================================================================
  // RUSSIAN CHILDHOOD COMFORT & MIREPOIX RECIPES
  // =========================================================================
  {
    slug: 'warm-syrniki-smetana',
    title: 'Warm Syrniki with Smetana & Berry Jam',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Golden, pillowy tvorog cottage-cheese pancakes warmed crisp in butter and served with cool sour cream and sweet berry jam.',
    spriteKey: 'syrniki',
    prepMinutes: 8,
    defrostNote: 'Pan-warm straight from frozen on low heat with a lid, or air-fry 5 mins!',
    servings: 1,
    steps: [
      'Melt a small pat of butter in a covered non-stick skillet over medium-low heat and add 3 frozen syrniki.',
      'Cook 3–4 minutes per side until lightly crisp outside and warm & custardy inside.',
      'Serve immediately with a generous spoonful of smetana (sour cream), berry jam, or sweetened condensed milk.',
    ],
    tags: ['10-min', 'breakfast-for-dinner', 'vegetarian', 'comfort'],
    ingredients: [
      { componentSlug: 'syrniki-cakes', name: 'Syrniki (tvorog cakes)', qty: 3, unit: 'syrniki' },
      { name: 'Sour cream (smetana) & berry jam', qty: 2, unit: 'tbsp', fresh: true },
      { name: 'Pat of butter & powdered sugar', qty: 1, unit: 'garnish', fresh: true, optional: true },
    ],
  },
  {
    slug: 'shchi-broth-meatballs',
    title: '15-Min Shchi with Chicken Meatballs',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Tangy, soul-warming sour cabbage soup assembled in minutes from home-made chicken broth, tender mini chicken meatballs, and freezer mirepoix.',
    spriteKey: 'shchi',
    prepMinutes: 15,
    defrostNote: 'Simmer broth cube, mirepoix & frozen mini meatballs straight from frozen!',
    servings: 2,
    steps: [
      'Melt 1 home-made chicken broth cube and 1 freezer mirepoix block in a pot with 1.5 cups water and a small diced potato.',
      'Add a generous handful of rinsed sauerkraut (plus a splash of brine for tang) and drop in 1 portion of frozen mini chicken meatballs.',
      'Simmer covered 10–12 minutes until meatballs float and potatoes are tender. Serve with fresh dill and a big dollop of smetana!',
    ],
    tags: ['soup', 'souper-cubes', 'comfort', 'one-pot'],
    ingredients: [
      { componentSlug: 'golden-chicken-broth', name: 'Home-made chicken broth', qty: 1, unit: '1-cup block' },
      { componentSlug: 'chicken-meatballs', name: 'Mini chicken meatballs', qty: 1, unit: 'portion' },
      { componentSlug: 'mirepoix-blocks', name: 'Freezer mirepoix', qty: 1, unit: '1/2-cup block' },
      { componentSlug: 'dill-ice-cubes', name: 'Fresh dill cubes', qty: 1, unit: 'ice cube', optional: true },
      { name: 'Sauerkraut (sour cabbage) & 1 small potato', qty: 1, unit: 'cup', fresh: true },
      { name: 'Fresh dill (if no cube) & sour cream (smetana)', qty: 1, unit: 'topping', fresh: true, optional: true },
    ],
  },
  {
    slug: 'cosy-shchi-cube-bowl',
    title: 'Cosy Freezer Shchi with Smetana & Rye',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Deep, mellow next-day sour cabbage soup (always tastes even better after freezing!) reheated straight from a Souper Cube with dark rye bread.',
    spriteKey: 'shchi',
    prepMinutes: 8,
    defrostNote: 'Simmer shchi Souper Cube straight from frozen with a splash of water',
    servings: 1,
    steps: [
      'Drop 1 shchi Souper Cube into a small saucepan with 2–3 tbsp water, cover, and warm gently 7–8 minutes until bubbling.',
      'Ladle into a deep bowl, swirl in cold smetana (sour cream), and scatter fresh chopped dill.',
      'Serve alongside a crusty slice of dark rye bread rubbed lightly with garlic.',
    ],
    tags: ['10-min', 'soup', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'shchi-soup', name: 'Shchi (sour cabbage soup)', qty: 1, unit: '1-cup block' },
      { componentSlug: 'dill-ice-cubes', name: 'Fresh dill cubes', qty: 1, unit: 'ice cube', optional: true },
      { name: 'Sour cream (smetana) & dark rye bread', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },
  {
    slug: 'kotleti-mash-salad',
    title: 'Kotleti, Buttery Mash & Fresh Dill Salad',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'The ultimate childhood dinner plate: juicy pan-seared beef & pork kotleti beside cloud-soft mashed potatoes and crisp cucumber-tomato-dill salad.',
    spriteKey: 'kotleti-mash',
    prepMinutes: 18,
    defrostNote: 'Pan-fry frozen kotleti covered on medium-low; microwave mash 3 mins',
    servings: 1,
    steps: [
      'Sear 2 frozen beef & pork kotleti in a lightly oiled skillet 3 mins per side until golden, then add 2 tbsp water, cover, and steam-cook 8 mins until juicy inside.',
      'Microwave 1 mashed potato Souper Cube with a pat of butter and splash of milk, then whip fluffy.',
      'Toss sliced cucumber, cherry tomatoes, and fresh dill with smetana (or sunflower oil + flaky salt) and plate it all together!',
    ],
    tags: ['comfort', 'high-protein', 'flat-pack', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'beef-pork-kotleti', name: 'Beef & pork kotleti', qty: 2, unit: 'kotleta' },
      { componentSlug: 'mashed-potatoes', name: 'Mashed potatoes', qty: 1, unit: '1-cup block' },
      { componentSlug: 'dill-ice-cubes', name: 'Fresh dill cubes', qty: 1, unit: 'ice cube', optional: true },
      { name: 'Cucumber, tomato, fresh dill & sour cream salad', qty: 1, unit: 'side', fresh: true },
    ],
  },
  {
    slug: 'kotleti-buckwheat-plate',
    title: 'Kotleti & Buttered Toasted Buckwheat',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Savory beef & pork kotleti paired with nutty steamed buckwheat (grechka), melted butter, fresh dill, and crisp pickles.',
    spriteKey: 'kotleti-buckwheat',
    prepMinutes: 16,
    defrostNote: 'Steam-sear kotleti from frozen; microwave buckwheat blocks 90 secs',
    servings: 1,
    steps: [
      'Cook 2 beef & pork kotleti in a covered skillet until golden-crusted and piping hot inside.',
      'Microwave 2 half-cup blocks of cooked buckwheat with a pat of butter until steaming and fluffy.',
      'Plate together with fresh dill and crunchy dill pickles or fermented tomatoes on the side.',
    ],
    tags: ['comfort', 'high-protein', 'flat-pack'],
    ingredients: [
      { componentSlug: 'beef-pork-kotleti', name: 'Beef & pork kotleti', qty: 2, unit: 'kotleta' },
      { componentSlug: 'cooked-buckwheat', name: 'Cooked buckwheat', qty: 2, unit: '1/2-cup block' },
      { componentSlug: 'dill-ice-cubes', name: 'Fresh dill cubes', qty: 1, unit: 'ice cube', optional: true },
      { name: 'Butter & crisp dill pickles', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },
  {
    slug: 'buckwheat-with-milk',
    title: 'Buckwheat with Warm Milk (Grechka s Molokom)',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Pure cozy nostalgia in 5 minutes: a half-cup block of nutty cooked buckwheat warmed gently in creamy milk with a melting pat of butter.',
    spriteKey: 'buckwheat-milk',
    prepMinutes: 6,
    defrostNote: 'Drop 1/2-cup buckwheat block straight into simmering milk or microwave!',
    servings: 1,
    steps: [
      'Place 1 half-cup block of cooked buckwheat into a small saucepan (or microwave-safe bowl) with 1 cup milk.',
      'Heat gently for 3–4 minutes, breaking up the groats until warm and steamy.',
      'Finish with a melting pat of butter and a tiny pinch of sugar (or salt — however you grew up eating it!).',
    ],
    tags: ['10-min', 'vegetarian', 'comfort', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'cooked-buckwheat', name: 'Cooked buckwheat', qty: 1, unit: '1/2-cup block' },
      { name: 'Milk, pat of butter & pinch of sugar or salt', qty: 1, unit: 'cup', fresh: true },
    ],
  },
  {
    slug: 'chicken-meatball-mirepoix-soup',
    title: 'Golden Chicken Meatball & Mirepoix Soup',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Light, soothing clear chicken soup (sup s frikadelkami) built straight from home-made broth, mini chicken meatballs, and freezer mirepoix.',
    spriteKey: 'chicken-meatballs',
    prepMinutes: 14,
    defrostNote: 'All 3 freezer blocks go straight into the pot — zero chopping!',
    servings: 2,
    steps: [
      'Simmer 1 home-made chicken broth cube with 1.5 cups water and 1 freezer mirepoix block.',
      'Drop in 1 portion of frozen mini chicken meatballs plus optional diced potato or tiny soup pasta (vermicelli).',
      'Simmer 10 minutes until meatballs float and tenderize; shower with fresh dill and cracked black pepper.',
    ],
    tags: ['soup', 'one-pot', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'golden-chicken-broth', name: 'Home-made chicken broth', qty: 1, unit: '1-cup block' },
      { componentSlug: 'chicken-meatballs', name: 'Mini chicken meatballs', qty: 1, unit: 'portion' },
      { componentSlug: 'mirepoix-blocks', name: 'Freezer mirepoix', qty: 1, unit: '1/2-cup block' },
      { componentSlug: 'dill-ice-cubes', name: 'Fresh dill cubes', qty: 1, unit: 'ice cube', optional: true },
      { name: 'Small diced potato or vermicelli & black pepper', qty: 1, unit: 'handful', fresh: true, optional: true },
    ],
  },

  // --- New Russian & Mirepoix Weekend Batch Cooks ---
  {
    slug: 'batch-syrniki',
    title: 'Russian Syrniki (Tvorog Cakes) Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Whip dry farmer’s cheese (tvorog) with egg yolk, vanilla, and a touch of flour, shape plump round cakes, lightly pan-sear, and freeze flat.',
    spriteKey: 'syrniki',
    prepMinutes: 30,
    defrostNote: 'Freeze on a parchment tray first so cakes never stick together in the bag!',
    servings: 4,
    steps: [
      'Press 500g dry tvorog (farmer’s cheese) through a sieve or mash smooth with 1 egg yolk, 2 tbsp sugar, vanilla, pinch of salt, and 3 tbsp flour.',
      'Roll into a log, slice into 12 thick rounds, dust lightly with flour, and shape smooth edges with a glass or knife.',
      'Either freeze raw on parchment or lightly golden-sear 2 mins per side, cool completely, and pack into a freezer bag.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'vegetarian'],
    ingredients: [
      { name: 'Dry tvorog (farmer’s cheese / pressed cottage cheese)', qty: 500, unit: 'g', fresh: true },
      { name: 'Egg yolk, sugar, vanilla & flour', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'syrniki-cakes', yieldName: 'Syrniki (tvorog cakes)', qty: 12, unit: 'syrniki', containerType: 'flat_pack', accentColor: '#E6B86E' },
    ],
  },
  {
    slug: 'batch-chicken-meatballs',
    title: 'Tender Mini Chicken Meatballs (Frikadelki)',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Juicy bite-sized chicken meatballs seasoned with finely grated onion, garlic & dill — flash-frozen for instant Shchi and golden soup nights.',
    spriteKey: 'chicken-meatballs',
    prepMinutes: 25,
    defrostNote: 'Flash-freeze spaced apart on a tray for 1 hour, then transfer to a zip bag!',
    servings: 4,
    steps: [
      'Mix 500g chicken thigh mince with 1 finely grated small onion, 1 minced garlic clove, 1 tbsp chopped dill, 1 egg white, salt, and pepper.',
      'With damp hands, roll into cute marble-sized mini meatballs (about 28–32 total, 4 soup portions).',
      'Freeze spaced apart on a lined sheet tray until solid, then bag up so you can grab a handful anytime.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'soup', 'high-protein'],
    ingredients: [
      { name: 'Chicken thigh mince', qty: 500, unit: 'g', fresh: true },
      { name: 'Onion, garlic, fresh dill & 1 egg white', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'chicken-meatballs', yieldName: 'Mini chicken meatballs', qty: 4, unit: 'portion', containerType: 'flat_pack', accentColor: '#D9A773' },
    ],
  },
  {
    slug: 'batch-shchi-soup',
    title: 'Classic Shchi (Sour Cabbage & Meatball Soup)',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Simmer a big cozy pot of tangy sauerkraut shchi with mirepoix, chicken broth, bay leaf, and tender mini chicken meatballs, then freeze in 1-cup Souper Cubes.',
    spriteKey: 'shchi',
    prepMinutes: 55,
    defrostNote: 'Skip potatoes (or keep them tiny) for silky freezing — freezes like a dream!',
    servings: 6,
    steps: [
      'Sauté diced onion, carrot, and celery (or 2 frozen mirepoix blocks!) in butter with 1 tbsp tomato paste until sweet and fragrant.',
      'Add 400g sauerkraut, 1.5L home-made chicken broth, bay leaf, and black peppercorns; simmer gently 30 minutes until cabbage is meltingly tender.',
      'Drop in mini chicken meatballs for the last 10 minutes, finish with fresh dill, cool, and ladle into six 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'soup', 'comfort'],
    ingredients: [
      { name: 'Sauerkraut (sour cabbage)', qty: 400, unit: 'g', fresh: true },
      { name: 'Chicken broth & mini chicken meatballs (or chicken mince)', qty: 1, unit: 'pot', fresh: true },
      { name: 'Onion, carrot, celery, tomato paste, bay leaf & dill', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'shchi-soup', yieldName: 'Shchi (sour cabbage soup)', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#D48A45' },
    ],
  },
  {
    slug: 'batch-beef-pork-kotleti',
    title: 'Russian Beef & Pork Kotleti Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Ultra-juicy 50/50 beef and pork patties bound with milk-soaked white bread and grated onion — layered with parchment and frozen flat for mash nights.',
    spriteKey: 'kotleti-mash',
    prepMinutes: 35,
    defrostNote: 'Layer between parchment squares in a freezer bag — pan-cook straight from frozen!',
    servings: 4,
    steps: [
      'Soak 2 slices crustless white bread in 1/3 cup milk for 5 mins, then squeeze gently and mash into a paste.',
      'Combine 350g beef mince, 350g pork mince, soaked bread, 1 finely grated onion, 2 cloves garlic, 1 egg, salt, and pepper; slap/knead briefly until cohesive.',
      'Shape into 8 plump oval kotleti, dust lightly in breadcrumbs (optional), freeze on a tray, and store stacked with parchment.',
    ],
    tags: ['weekend-batch', 'flat-pack', 'high-protein', 'comfort'],
    ingredients: [
      { name: '50/50 Beef mince & pork mince', qty: 700, unit: 'g', fresh: true },
      { name: 'White bread slices, milk, onion, garlic & 1 egg', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'beef-pork-kotleti', yieldName: 'Beef & pork kotleti', qty: 8, unit: 'kotleta', containerType: 'flat_pack', accentColor: '#9E5338' },
    ],
  },
  {
    slug: 'batch-cooked-buckwheat',
    title: 'Fluffy Cooked Buckwheat (1/2-Cup Blocks)',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Dry-toast roasted buckwheat groats (grechka) until nutty, simmer fluffy, and freeze in neat 1/2-cup blocks for instant buckwheat with milk or kotleti.',
    spriteKey: 'buckwheat-milk',
    prepMinutes: 25,
    defrostNote: 'Portion into 1/2-cup Souper Cube wells (half-filled 1-cup wells work great too!)',
    servings: 8,
    steps: [
      'Rinse 2 cups roasted buckwheat groats (grechka), then dry-toast in a pot for 2 minutes until fragrant and nutty.',
      'Add 4 cups water and a pinch of salt; bring to a boil, then cover and simmer on low 15 mins until all water absorbs.',
      'Fluff with a fork, cool slightly, and portion into eight 1/2-cup freezer blocks.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'vegetarian'],
    ingredients: [
      { name: 'Roasted buckwheat groats (grechka)', qty: 2, unit: 'cups', fresh: true },
      { name: 'Water & pinch of salt', qty: 4, unit: 'cups', fresh: true },
    ],
    yields: [
      { yieldSlug: 'cooked-buckwheat', yieldName: 'Cooked buckwheat', qty: 8, unit: '1/2-cup block', containerType: 'souper_cube', accentColor: '#9B7456' },
    ],
  },
  {
    slug: 'batch-mirepoix',
    title: 'Classic Mirepoix / Soffritto Freezer Prep',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'Finely diced 2:1:1 onion, carrot & celery gently sweated in olive oil and frozen in 1/2-cup blocks — cuts 15 mins off shchi, chicken soup & beef bolognese!',
    spriteKey: 'mirepoix',
    prepMinutes: 25,
    defrostNote: 'Sweating 10 mins before freezing concentrates flavour and keeps veggies tender!',
    servings: 8,
    steps: [
      'Finely dice 2 large yellow onions, 3 medium carrots, and 3 celery ribs (a food processor pulse makes this a 3-minute job!).',
      'Sweat gently in 2 tbsp olive oil or butter with a pinch of salt for 10–12 minutes until glossy and softened (no browning needed).',
      'Cool and pack into eight 1/2-cup Souper Cube wells — ready to drop straight into shchi, meatball soup, or Sunday bolognese!',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'soup', 'vegetarian'],
    ingredients: [
      { name: 'Yellow onions (2 parts)', qty: 2, unit: 'large', fresh: true },
      { name: 'Carrots (1 part) & celery ribs (1 part)', qty: 6, unit: 'pieces', fresh: true },
      { name: 'Olive oil or butter', qty: 2, unit: 'tbsp', fresh: true },
    ],
    yields: [
      { yieldSlug: 'mirepoix-blocks', yieldName: 'Freezer mirepoix', qty: 8, unit: '1/2-cup block', containerType: 'souper_cube', accentColor: '#E88D48' },
    ],
  },

  // =========================================================================
  // KALE, SAUSAGE-KALE ORECCHIETTE, SARDINE PASTA & FRESH DILL CUBES
  // =========================================================================
  {
    slug: 'sausage-kale-orecchiette',
    title: 'Sausage & Kale Orecchiette',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Italian',
    description:
      'Little cupped orecchiette coated in your glossy white-wine Italian sausage, onion, garlic & kale butter sauce finished with freshly grated parmesan.',
    spriteKey: 'sausage-kale-orecchiette',
    prepMinutes: 14,
    defrostNote: 'Melt sausage & kale sauce cube gently in skillet while pasta boils',
    servings: 1,
    steps: [
      'Boil orecchiette pasta in well-salted water until al dente, reserving 1/2 cup starchy pasta water.',
      'Melt 1 block of sausage & kale pasta sauce in a skillet over medium-low heat with a splash of pasta water.',
      'Toss pasta into the glossy sauce with a tiny extra knob of cold butter and plenty of grated parmesan from the fridge!',
    ],
    tags: ['pasta', 'souper-cubes', 'comfort', 'kale'],
    ingredients: [
      { componentSlug: 'sausage-kale-sauce', name: 'Sausage & kale pasta sauce', qty: 1, unit: '1-cup block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { name: 'Orecchiette pasta & black pepper', qty: 120, unit: 'g', fresh: true },
    ],
  },
  {
    slug: 'sardine-caper-cheddar-kale-pasta',
    title: 'Tinned Sardine, Caper, Olive, Cheddar & Kale Pasta',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Comfort',
    description:
      'Salty, punchy, wildly comforting weeknight favourite: briny capers, Kalamata olives, savoury tinned sardines, tender kale & melted mature cheddar tangled with hot pasta.',
    spriteKey: 'sardine-kale-pasta',
    prepMinutes: 15,
    defrostNote: 'Use fresh kale from the fridge OR drop in 1/2 to 1 frozen blanched kale & spinach cube!',
    servings: 1,
    steps: [
      'Boil pasta in salted water; in the last 2 minutes drop in chopped fresh kale (or 1/2 to 1 frozen blanched kale & spinach block) right into the pasta pot, saving a mug of pasta water.',
      'In a skillet, gently sizzle 1 garlic block, 1 tbsp briny capers, and halved Kalamata olives in the oil from the sardine tin, then flake in the sardines.',
      'Toss drained pasta & kale into the pan off the heat with a splash of pasta water and a generous mound of grated mature cheddar until glossy and melty!',
    ],
    tags: ['pasta', 'kale', 'pantry-friendly', 'high-protein'],
    ingredients: [
      { componentSlug: 'jar-of-capers', name: 'Jar of capers', qty: 1, unit: 'jar' },
      { componentSlug: 'kalamata-olives', name: 'Kalamata olives', qty: 1, unit: 'jar' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { componentSlug: 'fresh-kale', altGroup: 'greens', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'blanched-kale-spinach', altGroup: 'greens', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block' },
      { name: 'Tinned sardines in olive oil', qty: 1, unit: 'tin', fresh: true },
      { name: 'Pasta (spaghetti or rigatoni)', qty: 120, unit: 'g', fresh: true },
      { name: 'Lemon wedge & chili flakes', qty: 1, unit: 'pinch', fresh: true, optional: true },
    ],
  },
  {
    slug: 'tuscan-white-bean-kale-soup',
    title: 'Cosy Tuscan White Bean, Broth & Kale Soup',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Velvety golden chicken broth simmered with creamy cannellini beans, sweet garlic, ribbons of fresh kale, and shaved parmesan.',
    spriteKey: 'tuscan-bean-kale-soup',
    prepMinutes: 14,
    defrostNote: 'Simmer broth & garlic blocks straight from frozen — zero chopping!',
    servings: 2,
    steps: [
      'Melt 1 home-made chicken broth cube, 1 garlic block (and an optional mirepoix block!) with 1 cup water in a pot.',
      'Stir in a drained can of white cannellini beans, lightly smashing a spoonful against the pot wall to make the broth creamy.',
      'Fold in chopped fresh kale (or a blanched kale & spinach cube) for 3 mins until emerald and tender; finish with parmesan, lemon & crusty toast.',
    ],
    tags: ['soup', 'kale', 'souper-cubes', 'comfort'],
    ingredients: [
      { componentSlug: 'golden-chicken-broth', name: 'Home-made chicken broth', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { componentSlug: 'fresh-kale', altGroup: 'greens', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'blanched-kale-spinach', altGroup: 'greens', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block' },
      { componentSlug: 'mirepoix-blocks', name: 'Freezer mirepoix', qty: 1, unit: '1/2-cup block', optional: true },
      { name: 'Cannellini white beans (canned) & crusty bread', qty: 1, unit: 'can', fresh: true },
    ],
  },
  {
    slug: 'crispy-parmesan-kale-gnocchi',
    title: 'Pan-Crisped Gnocchi with Garlic Kale & Parmesan',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Golden, blistered pillowy gnocchi pan-fried in garlic butter with sweet wilted kale (fresh or a frozen chopped kale & spinach block!), bright lemon zest, and a snowstorm of parmesan.',
    spriteKey: 'kale-gnocchi',
    prepMinutes: 12,
    defrostNote: 'No boiling needed — drop fresh kale OR 1 frozen kale & spinach block straight in the skillet!',
    servings: 2,
    steps: [
      'Pan-fry shelf-stable potato gnocchi in olive oil & butter for 5 mins undisturbed until golden and crisp underneath.',
      'Drop in 2 garlic blocks and chopped fresh kale (or 1 frozen blanched kale & spinach block!) with 2 tbsp water; cover 2–3 mins until vibrant and tender.',
      'Shower with grated parmesan, lemon zest, and chili flakes right in the pan.',
    ],
    tags: ['10-min', 'kale', 'vegetarian', 'crispy'],
    ingredients: [
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 2, unit: 'garlic block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { componentSlug: 'fresh-kale', altGroup: 'greens', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'blanched-kale-spinach', altGroup: 'greens', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block' },
      { name: 'Potato gnocchi, butter & lemon zest', qty: 300, unit: 'g', fresh: true },
    ],
  },
  {
    slug: 'crispy-garlic-kale-egg-rice',
    title: 'Crispy Garlic Kale & Jammy Egg Rice Bowl',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'High-heat blistered kale tossed with sizzling garlic-scallion cubes over steaming basmati rice, topped with a crispy fried egg and chili crisp.',
    spriteKey: 'garlic-egg-rice',
    prepMinutes: 10,
    defrostNote: 'Microwave basmati rice block 2 mins while kale blisters in pan',
    servings: 1,
    steps: [
      'Microwave 1 block of basmati rice covered until fluffy and hot.',
      'Sizzle 1 garlic & spring onion cube in a hot pan, toss in torn fresh kale leaves with a splash of soy sauce until edges crisp and turn nutty.',
      'Fry an egg in the same pan, pile over the rice and kale, and drizzle with chili crisp.',
    ],
    tags: ['10-min', 'kale', 'rice-bowl', 'vegetarian'],
    ingredients: [
      { componentSlug: 'fresh-kale', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { name: 'Egg, soy sauce & chili crisp', qty: 1, unit: 'set', fresh: true },
    ],
  },
  {
    slug: 'cheesy-kale-spinach-skillet-eggs',
    title: 'Creamy Garlic Kale & Spinach Skillet Eggs',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Wilt fresh kale or melt a frozen blanched kale & spinach cube into garlicky cream, crack in two eggs, melt parmesan on top, and scoop up with hot buttered toast.',
    spriteKey: 'kale-spinach-cubes',
    prepMinutes: 12,
    defrostNote: 'Works with either finely chopped fresh kale OR a frozen blanched kale & spinach block!',
    servings: 1,
    steps: [
      'Melt 1 garlic block in butter and either melt 1 frozen blanched kale & spinach cube OR sauté finely chopped fresh kale 2 mins until tender; pour in 3 tbsp heavy cream.',
      'Make two little wells in the bubbling greens, crack in 2 eggs, cover, and steam 4–5 minutes until whites set and yolks stay jammy.',
      'Grate parmesan generously over the top and serve with crusty buttered toast.',
    ],
    tags: ['kale', 'souper-cubes', 'vegetarian', 'breakfast-for-dinner'],
    ingredients: [
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { componentSlug: 'fresh-kale', altGroup: 'greens', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'blanched-kale-spinach', altGroup: 'greens', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block' },
      { name: '2 eggs, splash of cream & crusty toast', qty: 1, unit: 'set', fresh: true },
    ],
  },

  // --- New Kale, Sausage-Kale Sauce & Fresh Dill Batch Cooks ---
  {
    slug: 'batch-sausage-kale-sauce',
    title: 'Sausage, White Wine & Kale Pasta Sauce Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Your signature orecchiette sauce: browned Italian sausage, sweet onion & garlic, dry white wine, wilted kale, and a cold butter finish frozen in 1-cup cubes.',
    spriteKey: 'sausage-kale-orecchiette',
    prepMinutes: 35,
    defrostNote: 'Emulsify with a little extra cold butter & pasta water when reheating!',
    servings: 4,
    steps: [
      'Squeeze Italian sausages from casings and brown in olive oil until crispy; remove and soften finely diced onion & plenty of garlic in the same pan.',
      'Deglaze with a generous splash of dry white wine and a ladle of chicken broth, scraping up all the golden bits.',
      'Return sausage, fold in chopped kale until tender, swirl in a blob of cold butter off the heat, cool, and freeze in four 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'pasta', 'kale'],
    ingredients: [
      { name: 'Good Italian pork sausages', qty: 500, unit: 'g', fresh: true },
      { name: 'Fresh kale, 1 onion & 4 garlic cloves', qty: 1, unit: 'set', fresh: true },
      { name: 'Dry white wine & cold unsalted butter', qty: 1, unit: 'splash', fresh: true },
    ],
    yields: [
      { yieldSlug: 'sausage-kale-sauce', yieldName: 'Sausage & kale pasta sauce', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#5E7F47' },
    ],
  },
  {
    slug: 'batch-blanched-kale-spinach',
    title: 'Blanched Chopped Kale & Spinach Freezer Blocks',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Everyday',
    description:
      'Quick 90-second blanching keeps kale & spinach vibrant emerald and sweet in the freezer for months — pack finely chopped into 1/2-cup blocks for instant pasta & soup greens!',
    spriteKey: 'kale-spinach-cubes',
    prepMinutes: 20,
    defrostNote: 'Blanching + squeezing dry stops greens from turning bitter or icy!',
    servings: 8,
    steps: [
      'Strip tough kale stems; drop kale into boiling salted water for 90 seconds, add baby spinach for the final 20 seconds, then plunge straight into ice water to lock in bright green colour.',
      'Drain and squeeze REALLY dry in a clean kitchen towel (this is the secret to zero sogginess!), then finely chop the greens mix on a board.',
      'Pack firmly into eight 1/2-cup Souper Cube wells (or muffin/silicone cups), freeze solid, and bag — toss half or a full block straight into sardine pasta, salmon pasta, or soups!',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'kale', 'vegetarian'],
    ingredients: [
      { name: 'Fresh kale (cavolo nero or curly), stems removed', qty: 2, unit: 'bunches', fresh: true },
      { name: 'Fresh baby spinach', qty: 300, unit: 'g', fresh: true },
    ],
    yields: [
      { yieldSlug: 'blanched-kale-spinach', yieldName: 'Blanched kale & spinach cubes', qty: 8, unit: '1/2-cup block', containerType: 'souper_cube', accentColor: '#3F7D43' },
    ],
  },
  {
    slug: 'batch-dill-ice-cubes',
    title: 'Fresh Dill & Olive Oil Flavor Ice Cubes',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Russian',
    description:
      'Preserve bunches of fragrant fresh dill before it wilts: finely chop, pack into mini ice cube trays with a drizzle of olive oil, and drop straight into shchi, kotleti & mash!',
    spriteKey: 'dill-cubes',
    prepMinutes: 10,
    defrostNote: 'Olive oil seals in the bright fresh-dill aroma with zero freezer burn!',
    servings: 10,
    steps: [
      'Wash and pat dry 2 big bunches of fresh dill; finely chop the feathery fronds and tender upper stems.',
      'Pack tightly into 10 wells of a silicone ice cube tray (about 2/3 full).',
      'Top each well with mild olive oil (or a splash of cold broth for soups), freeze overnight, and pop into a labelled zip bag.',
    ],
    tags: ['weekend-batch', 'no-cook-prep', 'flavor-cubes', 'vegetarian'],
    ingredients: [
      { name: 'Fresh dill bunches', qty: 2, unit: 'bunches', fresh: true },
      { name: 'Mild olive oil (or cold broth)', qty: 4, unit: 'tbsp', fresh: true },
    ],
    yields: [
      { yieldSlug: 'dill-ice-cubes', yieldName: 'Fresh dill cubes', qty: 10, unit: 'ice cube', containerType: 'ice_cube_bag', accentColor: '#599E57' },
    ],
  },

  // =========================================================================
  // SHIN RAMYUN, CHICKEN & CHORIZO, KIMCHI PORK, BEEF CHILLI, PEAS & NUGGS
  // =========================================================================
  {
    slug: 'loaded-shin-ramyun',
    title: 'Loaded Sausage, Kimchi & Cheddar Shin Ramyun',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Korean',
    description:
      'Your ultimate cosy spicy ramen upgrade: fiery Shin Ramyun loaded with a handful of frozen sliced sausages, aromatic garlic-spring onion cube, tangy kimchi & little melting cubes of mature cheddar!',
    spriteKey: 'shin-ramyun',
    prepMinutes: 8,
    defrostNote: 'Drop frozen sausages & garlic-spring onion cube straight into the boiling ramen pot!',
    servings: 1,
    steps: [
      'Bring water to a boil with the Shin Ramyun soup base, 1 garlic & spring onion cube, and a generous handful of frozen sliced sausages.',
      'Add the noodles and a heap of kimchi (or a scoop of your frozen kimchi pork cube!) and simmer 4 minutes until chewy.',
      'Pour into a deep bowl and scatter little diced cubes of mature cheddar right over the hot noodles so they melt into creamy spicy pockets.',
    ],
    tags: ['10-min', 'noodles', 'spicy', 'comfort'],
    ingredients: [
      { componentSlug: 'frozen-sausages', name: 'Frozen sliced sausages', qty: 1, unit: 'handful' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { componentSlug: 'kimchi-pork', name: 'Kimchi pork', qty: 1, unit: '1-cup block', optional: true },
      { name: 'Shin Ramyun packet & kimchi', qty: 1, unit: 'pack', fresh: true },
      { name: 'Optional soft-boiled or poached egg', qty: 1, unit: 'egg', fresh: true, optional: true },
    ],
  },
  {
    slug: 'chicken-chorizo-rice-bowl',
    title: 'Smoky Chicken & Chorizo Rice with Sweet Peas',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Comfort',
    description:
      'Paprika-rich braised chicken & chorizo stew reheated with a pop of sweet green peas over fluffy steaming basmati rice.',
    spriteKey: 'chicken-chorizo',
    prepMinutes: 10,
    defrostNote: 'Simmer chicken & chorizo block straight from frozen; toss peas in for final 2 mins!',
    servings: 1,
    steps: [
      'Warm 1 block of chicken & chorizo in a small covered saucepan with a splash of water until bubbling.',
      'Stir in a handful of frozen peas for the last 2 minutes until bright green and tender.',
      'Serve alongside steaming microwaved basmati rice with a squeeze of lemon or crusty bread.',
    ],
    tags: ['10-min', 'souper-cubes', 'rice-bowl', 'high-protein'],
    ingredients: [
      { componentSlug: 'chicken-chorizo', name: 'Chicken & chorizo', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'frozen-peas', name: 'Frozen peas', qty: 1, unit: 'handful' },
      { name: 'Lemon wedge or parsley', qty: 1, unit: 'garnish', fresh: true, optional: true },
    ],
  },
  {
    slug: 'kimchi-pork-rice-bowl',
    title: 'Sizzling Kimchi Pork & Crispy Egg Rice Bowl',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Korean',
    description:
      'Rich, tangy, spicy braised kimchi pork spooned piping hot over sticky sushi rice and crowned with a crispy-edged fried egg.',
    spriteKey: 'kimchi-pork',
    prepMinutes: 10,
    defrostNote: 'Melt kimchi pork cube straight in a hot skillet until edges caramelize!',
    servings: 1,
    steps: [
      'Warm 1 block of kimchi pork in a skillet with 1 garlic & spring onion cube until bubbling and slightly sticky.',
      'Steam 1 block of cooked sushi rice covered for 2 minutes until soft and glossy.',
      'Pile kimchi pork over the rice, crown with a jammy crispy fried egg, sesame seeds, and nori strips.',
    ],
    tags: ['10-min', 'spicy', 'rice-bowl', 'souper-cubes'],
    ingredients: [
      { componentSlug: 'kimchi-pork', name: 'Kimchi pork', qty: 1, unit: '1-cup block' },
      { componentSlug: 'cooked-sushi-rice', name: 'Cooked sushi rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'garlic-spring-onion-cubes', name: 'Garlic & spring onion cubes', qty: 1, unit: 'ice cube' },
      { name: 'Egg, sesame seeds & nori', qty: 1, unit: 'topping', fresh: true, optional: true },
    ],
  },
  {
    slug: 'loaded-beef-chilli-cheddar',
    title: 'Loaded Beef Chilli, Rice & Melty Cheddar Bowl',
    kind: 'weeknight',
    isFavorite: true,
    cuisine: 'Mexican',
    description:
      'Hearty, deeply spiced beef chilli warmed from a Souper Cube over fluffy basmati rice with plenty of melty mature cheddar, sour cream & crunchy tortilla chips.',
    spriteKey: 'beef-chilli',
    prepMinutes: 10,
    defrostNote: 'Reheat beef chilli Souper Cube on the stove or microwave 3–4 mins',
    servings: 1,
    steps: [
      'Heat 1 block of beef chilli in a small saucepan (or microwave) until piping hot.',
      'Steam 1 block of basmati rice until fluffy and spoon side-by-side in a deep bowl.',
      'Top generously with diced or grated mature cheddar so it melts right in, plus sour cream and tortilla chips for scooping!',
    ],
    tags: ['10-min', 'souper-cubes', 'comfort', 'high-protein'],
    ingredients: [
      { componentSlug: 'beef-chilli', name: 'Beef chilli', qty: 1, unit: '1-cup block' },
      { componentSlug: 'basmati-rice', name: 'Basmati rice', qty: 1, unit: '1-cup block' },
      { componentSlug: 'mature-cheddar', name: 'Mature cheddar', qty: 1, unit: 'wedge' },
      { name: 'Sour cream, tortilla chips & lime', qty: 1, unit: 'topping', fresh: true, optional: true },
    ],
  },
  {
    slug: 'chicken-chorizo-kale-pasta',
    title: 'Smoky Chicken, Chorizo & Kale Rigatoni',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Turn your chicken & chorizo Souper Cube into an effortless paprika-rich pasta sauce tossed with fresh kale (or a frozen kale & spinach block!) and aged parmesan.',
    spriteKey: 'chorizo-kale-rigatoni',
    prepMinutes: 14,
    defrostNote: 'Melt chicken & chorizo cube with pasta water; toss fresh kale OR frozen greens cube in last 2 mins',
    servings: 1,
    steps: [
      'Boil short pasta (rigatoni or penne) in salted water, tossing chopped fresh kale (or 1 frozen blanched kale & spinach block) in for the final 2 mins.',
      'Warm 1 chicken & chorizo cube in a skillet with a splash of starchy pasta water.',
      'Toss pasta and greens through the smoky chorizo sauce and finish with freshly grated parmesan.',
    ],
    tags: ['pasta', 'kale', 'souper-cubes', 'high-protein'],
    ingredients: [
      { componentSlug: 'chicken-chorizo', name: 'Chicken & chorizo', qty: 1, unit: '1-cup block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { componentSlug: 'fresh-kale', altGroup: 'greens', name: 'Fresh kale', qty: 1, unit: 'handful' },
      { componentSlug: 'blanched-kale-spinach', altGroup: 'greens', name: 'Blanched kale & spinach cubes', qty: 1, unit: '1/2-cup block' },
      { name: 'Rigatoni or penne pasta', qty: 120, unit: 'g', fresh: true },
    ],
  },
  {
    slug: 'crispy-nuggs-buttered-peas',
    title: 'Zero-Effort Crispy Chicken Nuggs & Buttered Peas',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'The honest 10-minute tired-brain hero: golden air-fried chicken nuggs paired with sweet minty buttered peas and your favourite dipping sauce.',
    spriteKey: 'chicken-nuggs',
    prepMinutes: 10,
    defrostNote: 'Straight from freezer to air fryer — zero prep!',
    servings: 1,
    steps: [
      'Air-fry 1 serving of frozen chicken nuggs at 200°C for 9–10 minutes until shatteringly crisp.',
      'Microwave a handful of frozen peas with a splash of water for 2 mins, drain, and toss with butter, flaky salt & black pepper.',
      'Plate with ketchup, kewpie mayo, or sweet chili dipping sauce (and an optional mashed potato cube if extra hungry!).',
    ],
    tags: ['10-min', 'lazy-night', 'comfort'],
    ingredients: [
      { componentSlug: 'chicken-nuggs', name: 'Chicken nuggs', qty: 1, unit: 'serving' },
      { componentSlug: 'frozen-peas', name: 'Frozen peas', qty: 1, unit: 'handful' },
      { componentSlug: 'mashed-potatoes', name: 'Mashed potatoes', qty: 1, unit: '1-cup block', optional: true },
      { name: 'Butter & dipping sauce (ketchup / kewpie)', qty: 1, unit: 'side', fresh: true, optional: true },
    ],
  },
  {
    slug: 'creamy-pea-garlic-parmesan-pasta',
    title: '10-Min Creamy Pea, Garlic & Parmesan Pasta',
    kind: 'weeknight',
    isFavorite: false,
    cuisine: 'Italian',
    description:
      'Bright sweet green peas tossed with sizzling garlic butter, starchy pasta water, lemon zest, and clouds of parmesan.',
    spriteKey: 'pea-parmesan-pasta',
    prepMinutes: 12,
    defrostNote: 'Drop frozen peas straight into the boiling pasta pot for the last 2 mins!',
    servings: 1,
    steps: [
      'Boil pasta in salted water and tip 1 handful of frozen peas right into the pot for the last 2 minutes.',
      'Melt 1 garlic block in butter in a skillet with cracked black pepper.',
      'Toss drained pasta & peas into the garlic butter with a splash of pasta water, plenty of grated parmesan, and lemon zest until silky.',
    ],
    tags: ['10-min', 'pasta', 'vegetarian', 'comfort'],
    ingredients: [
      { componentSlug: 'frozen-peas', name: 'Frozen peas', qty: 1, unit: 'handful' },
      { componentSlug: 'garlic-blocks', name: 'Garlic blocks', qty: 1, unit: 'garlic block' },
      { componentSlug: 'parmesan-cheese', name: 'Parmesan', qty: 1, unit: 'wedge' },
      { name: 'Pasta, knob of butter & lemon zest', qty: 120, unit: 'g', fresh: true },
    ],
  },

  // --- New Batch Cooks for Chicken & Chorizo, Kimchi Pork & Beef Chilli ---
  {
    slug: 'batch-chicken-chorizo',
    title: 'Smoky Chicken & Chorizo Stew Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Comfort',
    description:
      'Sizzle smoky Spanish chorizo to release its paprika oil, then braise juicy chicken thighs with garlic, tomatoes & sweet peppers — freezes into 4 Souper Cubes.',
    spriteKey: 'chicken-chorizo',
    prepMinutes: 45,
    defrostNote: 'Rich chorizo-paprika oil keeps this stew ridiculously flavourful after freezing!',
    servings: 4,
    steps: [
      'Fry sliced chorizo until crisp and fragrant; brown chicken thigh pieces in the red paprika oil.',
      'Soften onion, garlic, and smoked paprika, then simmer with crushed tomatoes and chicken broth for 25 mins until rich and thick.',
      'Cool and portion into four 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'high-protein'],
    ingredients: [
      { name: 'Chicken thighs & cured Spanish chorizo', qty: 900, unit: 'g', fresh: true },
      { name: 'Onion, garlic, smoked paprika & crushed tomatoes', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'chicken-chorizo', yieldName: 'Chicken & chorizo', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#C84C2C' },
    ],
  },
  {
    slug: 'batch-kimchi-pork',
    title: 'Spicy Braised Kimchi Pork (Kimchi Jjim) Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Korean',
    description:
      'Braise pork shoulder or belly with well-fermented kimchi, gochujang, garlic & ginger until jammy and tender — freeze in 1-cup blocks for rice bowls or Shin Ramyun!',
    spriteKey: 'kimchi-pork',
    prepMinutes: 50,
    defrostNote: 'Use sour, well-fermented kimchi for maximum depth!',
    servings: 4,
    steps: [
      'Sear sliced pork shoulder/belly with garlic and ginger until browned.',
      'Stir in chopped sour kimchi (plus its juice!), 1 tbsp gochujang, 1 tbsp gochugaru, soy sauce, and a splash of water or broth.',
      'Cover and braise 35 mins until tender and glossy; cool and freeze in four 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'spicy', 'high-protein'],
    ingredients: [
      { name: 'Pork shoulder or pork belly', qty: 700, unit: 'g', fresh: true },
      { name: 'Well-fermented kimchi (with juice)', qty: 500, unit: 'g', fresh: true },
      { name: 'Gochujang, gochugaru, soy sauce, garlic & ginger', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'kimchi-pork', yieldName: 'Kimchi pork', qty: 4, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#D43D2A' },
    ],
  },
  {
    slug: 'batch-beef-chilli',
    title: 'Slow-Simmered Rich Beef Chilli Batch',
    kind: 'batch_cook',
    isFavorite: false,
    cuisine: 'Mexican',
    description:
      'Deep, smoky beef and kidney-bean chilli simmered with cumin, smoked paprika, oregano, and a square of dark chocolate — stocks 6 Souper Cubes.',
    spriteKey: 'beef-chilli',
    prepMinutes: 65,
    defrostNote: 'Freezes like a dream — tastes even deeper on reheat!',
    servings: 6,
    steps: [
      'Brown 800g beef mince deeply with diced onion, garlic, cumin, smoked paprika, chili powder, and oregano.',
      'Stir in tomato paste, crushed tomatoes, beef/chicken broth, and drained kidney beans; simmer gently 45 mins until rich.',
      'Cool and ladle into six 1-cup Souper Cubes.',
    ],
    tags: ['weekend-batch', 'souper-cubes', 'high-protein', 'comfort'],
    ingredients: [
      { name: 'Beef mince & 2 cans kidney/black beans', qty: 800, unit: 'g', fresh: true },
      { name: 'Onion, garlic, crushed tomatoes & chilli spices', qty: 1, unit: 'set', fresh: true },
    ],
    yields: [
      { yieldSlug: 'beef-chilli', yieldName: 'Beef chilli', qty: 6, unit: '1-cup block', containerType: 'souper_cube', accentColor: '#8F2D21' },
    ],
  },
];

export function seedInitialData(force = false): void {
  const existingStock = db.prepare('SELECT COUNT(*) as count FROM stock_items').get() as { count: number };

  if (force) {
    db.exec(
      'DELETE FROM cook_logs; DELETE FROM recipe_yields; DELETE FROM recipe_ingredients; DELETE FROM recipes; DELETE FROM stock_items;',
    );
  }

  const insertStock = db.prepare(`
    INSERT INTO stock_items (
      slug, name, kind, location, shelf, container_type,
      quantity, defrosting_qty, unit, pack_size_label, contents_note,
      accent_color, sprite_key, frozen_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (existingStock.count === 0 || force) {
    const stockSeeds = [
      // Freezer Top Shelf — Souper Cubes
      [
        'mexican-chicken-adobo',
        'Mexican chicken adobo',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Juicy shredded chicken braised in smoky chili-adobo sauce',
        '#C85A3B',
        'adobo-bowl',
        daysAgo(9),
      ],
      [
        'adobo-sauce-only',
        'Adobo sauce',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        1,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Rich smoky adobo sauce only — ready for beans, eggs, or braises',
        '#9E3623',
        'adobo-beans',
        daysAgo(9),
      ],
      [
        'basmati-rice',
        'Basmati rice',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Fluffy steamed basmati rice blocks, reheats in 2 mins',
        '#E8D9B5',
        'adobo-bowl',
        daysAgo(6),
      ],
      [
        'sushi-bake',
        'Sushi bake',
        'full_meal',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Creamy baked salmon & crab sushi rice bake — crisp under broiler',
        '#EA8C72',
        'sushi-bake',
        daysAgo(12),
      ],
      [
        'frozen-hot-pot-cubes',
        'Hot pot cubes',
        'full_meal',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Beef rolls, tofu sheet, enoki mushroom, napa cabbage & 1/5 hotpot base cube',
        '#D65A47',
        'hot-pot',
        daysAgo(5),
      ],
      [
        'cooked-sushi-rice',
        'Cooked sushi rice',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        3,
        0,
        '1-cup block',
        '1-cup block',
        'Seasoned short-grain sushi rice blocks for bowls & onigiri',
        '#EFE6D2',
        'salmon-sushi-bowl',
        daysAgo(4),
      ],
      [
        'golden-chicken-broth',
        'Home-made chicken broth',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        3,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Rich home-made golden chicken broth — ready for shchi, tantanmen ramen & wonton soup',
        '#E0B24C',
        'golden-broth',
        daysAgo(3),
      ],
      [
        'sausage-kale-sauce',
        'Sausage & kale pasta sauce',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        1,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Italian sausage, sweet cooked onion & garlic, splash of white wine, kale & cold butter finish',
        '#5E7F47',
        'sausage-kale-orecchiette',
        daysAgo(4),
      ],
      [
        'chicken-chorizo',
        'Chicken & chorizo',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Smoky braised chicken & Spanish chorizo stew — 1-cup Souper Cubes',
        '#C84C2C',
        'chicken-chorizo',
        daysAgo(6),
      ],
      [
        'kimchi-pork',
        'Kimchi pork',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        1,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Tangy spicy braised kimchi & pork — awesome over sushi rice or in Shin Ramyun',
        '#D43D2A',
        'kimchi-pork',
        daysAgo(5),
      ],
      [
        'beef-chilli',
        'Beef chilli',
        'full_meal',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Rich slow-simmered beef & bean chilli — serve with rice & melty mature cheddar',
        '#8F2D21',
        'beef-chilli',
        daysAgo(8),
      ],

      // Freezer Lower Drawer — Flat Packs & Flavor Cubes
      [
        'velveted-beef-sirloin',
        'Velveted beef sirloin',
        'component',
        'freezer',
        'freezer_packs',
        'flat_pack',
        1,
        0,
        'flat pack',
        'Flat freezer pack',
        'Velveted thin-sliced beef sirloin — thaws in 10 mins in cool water',
        '#8C3B34',
        'beef-stirfry',
        daysAgo(7),
      ],
      [
        'dumpling-meat-mix',
        'Dumpling meat mix',
        'component',
        'freezer',
        'freezer_packs',
        'flat_pack',
        1,
        0,
        'flat pack',
        'Flat freezer pack',
        'Pork mince + prawns + spring onion + garlic + bok choy + seasonings',
        '#D9896C',
        'pan-fried-dumplings',
        daysAgo(11),
      ],
      [
        'garlic-spring-onion-cubes',
        'Garlic & spring onion cubes',
        'component',
        'freezer',
        'freezer_packs',
        'ice_cube_bag',
        10,
        0,
        'ice cube',
        'Pack of 10 cubes',
        'Aromatic minced garlic & spring onion ice cubes — drop straight in wok or broth',
        '#7FB069',
        'garlic-egg-rice',
        daysAgo(14),
      ],
      [
        'garlic-blocks',
        'Garlic blocks',
        'component',
        'freezer',
        'freezer_packs',
        'ice_cube_bag',
        10,
        0,
        'garlic block',
        'Pack of 10 flat blocks',
        'Minced garlic frozen flat & scored into 10 easy snap-off blocks',
        '#E3C567',
        'salmon-pasta',
        daysAgo(14),
      ],
      [
        'frozen-sausages',
        'Frozen sliced sausages',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        5,
        0,
        'handful',
        'Flat freezer pack',
        'Flat pack of frozen processed sausages — throw a handful straight into Shin Ramyun!',
        '#C46555',
        'shin-ramyun',
        daysAgo(6),
      ],
      [
        'frozen-peas',
        'Frozen peas',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        6,
        0,
        'handful',
        'Freezer bag',
        'Sweet green frozen peas — toss into pasta, chicken & chorizo, or buttered alongside nuggs',
        '#64A852',
        'pea-parmesan-pasta',
        daysAgo(10),
      ],
      [
        'chicken-nuggs',
        'Chicken nuggs',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        3,
        0,
        'serving',
        'Freezer bag',
        'Crispy freezer chicken nuggs — 10 mins in the air fryer for effortless weeknights',
        '#D99B43',
        'chicken-nuggs',
        daysAgo(7),
      ],

      // Fridge Main Shelf
      [
        'cooked-baked-salmon',
        'Cooked baked salmon',
        'component',
        'fridge',
        'fridge_main',
        'container',
        2,
        0,
        'portion',
        'Fridge container',
        'Flaky cooked baked salmon — ready for creamy salmon pasta or sushi bowls',
        '#F29B7E',
        'salmon-pasta',
        daysAgo(1),
      ],
      [
        'fresh-kale',
        'Fresh kale',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        4,
        0,
        'handful',
        '1 fridge bunch',
        'Crisp leafy kale in the fridge — great for sardine pasta, gnocchi, bean soup or blanching to freeze',
        '#4C8244',
        'kale-spinach-cubes',
        daysAgo(1),
      ],
      [
        'parmesan-cheese',
        'Parmesan',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'wedge',
        'Fridge wedge',
        'Aged Parmigiano-Reggiano wedge for orecchiette, gnocchi, salmon pasta & Tuscan bean soup',
        '#E8D49B',
        'sausage-kale-orecchiette',
        daysAgo(5),
      ],
      [
        'jar-of-capers',
        'Jar of capers',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'jar',
        'Fridge jar',
        'Briny capers in the fridge — essential for tinned sardine, cheddar & kale pasta',
        '#6E8750',
        'sardine-kale-pasta',
        daysAgo(10),
      ],
      [
        'kalamata-olives',
        'Kalamata olives',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'jar',
        'Fridge jar',
        'Briny purple Kalamata olives — for tinned sardine pasta & Greek-style chicken adobo side salad',
        '#5E3A54',
        'adobo-bowl',
        daysAgo(7),
      ],
      [
        'mature-cheddar',
        'Mature cheddar',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'wedge',
        'Fridge block',
        'Sharp mature cheddar — diced melty over chicken adobo, cubed into Shin Ramyun & grated on sardine pasta',
        '#E6A832',
        'shin-ramyun',
        daysAgo(4),
      ],
    ] as const;

    for (const row of stockSeeds) {
      insertStock.run(...row);
    }
  } else {
    // Additive starter stock items for existing databases (only inserted if slug not yet present)
    const additiveStock = [
      [
        'golden-chicken-broth',
        'Home-made chicken broth',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        3,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Rich home-made golden chicken broth — ready for shchi, tantanmen ramen & wonton soup',
        '#E0B24C',
        'golden-broth',
        daysAgo(3),
      ],
      [
        'sausage-kale-sauce',
        'Sausage & kale pasta sauce',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        1,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Italian sausage, sweet cooked onion & garlic, splash of white wine, kale & cold butter finish',
        '#5E7F47',
        'sausage-kale-orecchiette',
        daysAgo(4),
      ],
      [
        'chicken-chorizo',
        'Chicken & chorizo',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Smoky braised chicken & Spanish chorizo stew — 1-cup Souper Cubes',
        '#C84C2C',
        'chicken-chorizo',
        daysAgo(6),
      ],
      [
        'kimchi-pork',
        'Kimchi pork',
        'component',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        1,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Tangy spicy braised kimchi & pork — awesome over sushi rice or in Shin Ramyun',
        '#D43D2A',
        'kimchi-pork',
        daysAgo(5),
      ],
      [
        'beef-chilli',
        'Beef chilli',
        'full_meal',
        'freezer',
        'freezer_cubes',
        'souper_cube',
        2,
        0,
        '1-cup block',
        '1-cup Souper Cube',
        'Rich slow-simmered beef & bean chilli — serve with rice & melty mature cheddar',
        '#8F2D21',
        'beef-chilli',
        daysAgo(8),
      ],
      [
        'frozen-sausages',
        'Frozen sliced sausages',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        5,
        0,
        'handful',
        'Flat freezer pack',
        'Flat pack of frozen processed sausages — throw a handful straight into Shin Ramyun!',
        '#C46555',
        'shin-ramyun',
        daysAgo(6),
      ],
      [
        'frozen-peas',
        'Frozen peas',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        6,
        0,
        'handful',
        'Freezer bag',
        'Sweet green frozen peas — toss into pasta, chicken & chorizo, or buttered alongside nuggs',
        '#64A852',
        'pea-parmesan-pasta',
        daysAgo(10),
      ],
      [
        'chicken-nuggs',
        'Chicken nuggs',
        'fresh',
        'freezer',
        'freezer_packs',
        'flat_pack',
        3,
        0,
        'serving',
        'Freezer bag',
        'Crispy freezer chicken nuggs — 10 mins in the air fryer for effortless weeknights',
        '#D99B43',
        'chicken-nuggs',
        daysAgo(7),
      ],
      [
        'fresh-kale',
        'Fresh kale',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        4,
        0,
        'handful',
        '1 fridge bunch',
        'Crisp leafy kale in the fridge — great for sardine pasta, gnocchi, bean soup or blanching to freeze',
        '#4C8244',
        'kale-spinach-cubes',
        daysAgo(1),
      ],
      [
        'parmesan-cheese',
        'Parmesan',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'wedge',
        'Fridge wedge',
        'Aged Parmigiano-Reggiano wedge for orecchiette, gnocchi, salmon pasta & Tuscan bean soup',
        '#E8D49B',
        'sausage-kale-orecchiette',
        daysAgo(5),
      ],
      [
        'jar-of-capers',
        'Jar of capers',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'jar',
        'Fridge jar',
        'Briny capers in the fridge — essential for tinned sardine, cheddar & kale pasta',
        '#6E8750',
        'sardine-kale-pasta',
        daysAgo(10),
      ],
      [
        'kalamata-olives',
        'Kalamata olives',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'jar',
        'Fridge jar',
        'Briny purple Kalamata olives — for tinned sardine pasta & Greek-style chicken adobo side salad',
        '#5E3A54',
        'adobo-bowl',
        daysAgo(7),
      ],
      [
        'mature-cheddar',
        'Mature cheddar',
        'fresh',
        'fridge',
        'fridge_main',
        'container',
        1,
        0,
        'wedge',
        'Fridge block',
        'Sharp mature cheddar — diced melty over chicken adobo, cubed into Shin Ramyun & grated on sardine pasta',
        '#E6A832',
        'shin-ramyun',
        daysAgo(4),
      ],
    ] as const;

    const findStockBySlug = db.prepare('SELECT id FROM stock_items WHERE slug = ?');
    for (const row of additiveStock) {
      if (!findStockBySlug.get(row[0])) {
        insertStock.run(...row);
      }
    }
  }

  // Map current stock slugs -> IDs
  const stockRows = db.prepare('SELECT id, slug FROM stock_items').all() as unknown as Array<{
    id: number;
    slug: string;
  }>;
  const idBySlug = new Map<string, number>();
  for (const s of stockRows) idBySlug.set(s.slug, s.id);

  // Upsert built-in recipes by slug: preserves user's is_favorite & custom recipes while keeping component/batch links complete!
  const findRecipeBySlug = db.prepare('SELECT id FROM recipes WHERE slug = ?');
  const updateBuiltInRecipe = db.prepare(`
    UPDATE recipes SET
      title = ?,
      cuisine = ?,
      description = ?,
      sprite_key = ?,
      prep_minutes = ?,
      defrost_note = ?,
      servings = ?,
      steps_json = ?,
      tags_json = ?
    WHERE id = ?
  `);
  const clearRecipeIngs = db.prepare('DELETE FROM recipe_ingredients WHERE recipe_id = ?');
  const clearRecipeYields = db.prepare('DELETE FROM recipe_yields WHERE recipe_id = ?');

  const insertRecipe = db.prepare(`
    INSERT INTO recipes (
      slug, title, kind, is_favorite, cuisine, description, sprite_key, prep_minutes, defrost_note, servings, steps_json, tags_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertIng = db.prepare(`
    INSERT INTO recipe_ingredients (
      recipe_id, stock_item_id, component_slug, alt_group, name, amount_qty, amount_unit, is_optional, is_fresh_addon
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertYield = db.prepare(`
    INSERT INTO recipe_yields (
      recipe_id, stock_item_id, yield_slug, yield_name, yield_qty, yield_unit, yield_location, yield_container_type, yield_accent_color
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const r of RECIPE_SEEDS) {
    const existing = findRecipeBySlug.get(r.slug) as unknown as { id: number } | undefined;
    let recipeId: number;

    if (existing) {
      recipeId = existing.id;
      updateBuiltInRecipe.run(
        r.title,
        r.cuisine,
        r.description,
        r.spriteKey,
        r.prepMinutes,
        r.defrostNote,
        r.servings,
        JSON.stringify(r.steps),
        JSON.stringify(r.tags),
        recipeId,
      );
      clearRecipeIngs.run(recipeId);
      clearRecipeYields.run(recipeId);
    } else {
      const res = insertRecipe.run(
        r.slug,
        r.title,
        r.kind,
        r.isFavorite ? 1 : 0,
        r.cuisine,
        r.description,
        r.spriteKey,
        r.prepMinutes,
        r.defrostNote,
        r.servings,
        JSON.stringify(r.steps),
        JSON.stringify(r.tags),
      );
      recipeId = Number(res.lastInsertRowid);
    }

    for (const ing of r.ingredients) {
      const stockId = ing.componentSlug ? (idBySlug.get(ing.componentSlug) ?? null) : null;
      insertIng.run(
        recipeId,
        stockId,
        ing.componentSlug ?? null,
        ing.altGroup ?? null,
        ing.name,
        ing.qty,
        ing.unit,
        ing.optional ? 1 : 0,
        ing.fresh ? 1 : 0,
      );
    }

    if (r.yields) {
      for (const y of r.yields) {
        const stockId = idBySlug.get(y.yieldSlug) ?? null;
        insertYield.run(
          recipeId,
          stockId,
          y.yieldSlug,
          y.yieldName,
          y.qty,
          y.unit,
          y.location ?? 'freezer',
          y.containerType ?? 'souper_cube',
          y.accentColor ?? '#C85A3B',
        );
      }
    }
  }
}
