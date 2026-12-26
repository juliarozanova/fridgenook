export interface SpriteOption {
  key: string;
  label: string;
  src: string;
}

const BASE = import.meta.env.BASE_URL;
const spritePath = (file: string) => `${BASE}sprites/${file}`;

export const SPRITE_OPTIONS: SpriteOption[] = [
  { key: 'adobo-bowl', label: 'Chicken Adobo Bowl', src: spritePath('adobo-bowl.png') },
  { key: 'adobo-tacos', label: 'Crispy Tacos', src: spritePath('adobo-tacos.png') },
  { key: 'adobo-beans', label: 'Beans & Egg Rice', src: spritePath('adobo-beans.png') },
  { key: 'sushi-bake', label: 'Sushi Bake & Nori', src: spritePath('sushi-bake.png') },
  { key: 'hot-pot', label: 'Solo Hot Pot', src: spritePath('hot-pot.png') },
  { key: 'salmon-pasta', label: 'Creamy Salmon Pasta', src: spritePath('salmon-pasta.png') },
  { key: 'salmon-sushi-bowl', label: 'Salmon Sushi Bowl', src: spritePath('salmon-sushi-bowl.png') },
  { key: 'beef-stirfry', label: 'Beef Stir-Fry', src: spritePath('beef-stirfry.png') },
  { key: 'pan-fried-dumplings', label: 'Pan-Fried Dumplings', src: spritePath('pan-fried-dumplings.png') },
  { key: 'wonton-soup', label: 'Wonton Soup', src: spritePath('wonton-soup.png') },
  { key: 'garlic-egg-rice', label: 'Garlic Egg Rice', src: spritePath('garlic-egg-rice.png') },
  { key: 'batch-pot', label: 'Batch Cook Pot', src: spritePath('batch-pot.png') },
  { key: 'quesadilla', label: 'Crispy Quesadilla', src: spritePath('quesadilla.png') },
  { key: 'japanese-curry', label: 'Japanese Curry Rice', src: spritePath('japanese-curry.png') },
  { key: 'mapo-tofu', label: 'Mapo Tofu Bowl', src: spritePath('mapo-tofu.png') },
  { key: 'mashed-potatoes', label: 'Buttery Mashed Potatoes', src: spritePath('mashed-potatoes.png') },
  { key: 'tomato-soup', label: 'Tomato Soup & Toastie', src: spritePath('tomato-soup.png') },
  { key: 'beef-ragu', label: 'Beef Ragu Pasta', src: spritePath('beef-ragu.png') },
  { key: 'sesame-ramen', label: 'Sesame Tantanmen Ramen', src: spritePath('sesame-ramen.png') },
  { key: 'salmon-onigiri', label: 'Salmon Onigiri', src: spritePath('salmon-onigiri.png') },
  { key: 'chili-noodles', label: 'Spicy Chili Oil Noodles', src: spritePath('chili-noodles.png') },
  { key: 'gochujang-pork', label: 'Gochujang Pork Bowl', src: spritePath('gochujang-pork.png') },
  { key: 'golden-broth', label: 'Golden Bone Broth Pot', src: spritePath('golden-broth.png') },
  { key: 'steamed-dumplings', label: 'Steamed Crescent Dumplings', src: spritePath('steamed-dumplings.png') },
  { key: 'syrniki', label: 'Russian Syrniki', src: spritePath('syrniki.png') },
  { key: 'shchi', label: 'Shchi (Sour Cabbage Soup)', src: spritePath('shchi.png') },
  { key: 'kotleti-mash', label: 'Kotleti, Mash & Salad', src: spritePath('kotleti-mash.png') },
  { key: 'buckwheat-milk', label: 'Buckwheat with Milk', src: spritePath('buckwheat-milk.png') },
  { key: 'chicken-meatballs', label: 'Chicken Meatball Soup', src: spritePath('chicken-meatballs.png') },
  { key: 'mirepoix', label: 'Mirepoix Prep Bowl', src: spritePath('mirepoix.png') },
  { key: 'kotleti-buckwheat', label: 'Kotleti & Buckwheat', src: spritePath('kotleti-buckwheat.png') },
  { key: 'sausage-kale-orecchiette', label: 'Sausage & Kale Orecchiette', src: spritePath('sausage-kale-orecchiette.png') },
  { key: 'sardine-kale-pasta', label: 'Sardine, Caper & Kale Pasta', src: spritePath('sardine-kale-pasta.png') },
  { key: 'tuscan-bean-kale-soup', label: 'Tuscan White Bean & Kale Soup', src: spritePath('tuscan-bean-kale-soup.png') },
  { key: 'kale-gnocchi', label: 'Crispy Garlic Kale Gnocchi', src: spritePath('kale-gnocchi.png') },
  { key: 'kale-spinach-cubes', label: 'Blanched Spinach & Kale', src: spritePath('kale-spinach-cubes.png') },
  { key: 'dill-cubes', label: 'Fresh Dill Ice Cubes', src: spritePath('dill-cubes.png') },
  { key: 'shin-ramyun', label: 'Loaded Shin Ramyun', src: spritePath('shin-ramyun.png') },
  { key: 'chicken-chorizo', label: 'Chicken & Chorizo Rice', src: spritePath('chicken-chorizo.png') },
  { key: 'kimchi-pork', label: 'Kimchi Pork Rice Bowl', src: spritePath('kimchi-pork.png') },
  { key: 'beef-chilli', label: 'Loaded Beef Chilli Bowl', src: spritePath('beef-chilli.png') },
  { key: 'chicken-nuggs', label: 'Crispy Chicken Nuggs & Peas', src: spritePath('chicken-nuggs.png') },
  { key: 'pea-parmesan-pasta', label: 'Creamy Pea & Parmesan Pasta', src: spritePath('pea-parmesan-pasta.png') },
  { key: 'chorizo-kale-rigatoni', label: 'Chicken, Chorizo & Kale Rigatoni', src: spritePath('chorizo-kale-rigatoni.png') },
  { key: 'sausage-aubergine-pasta', label: 'Sausage & Aubergine Pasta', src: spritePath('sausage-aubergine-pasta.png') },
  { key: 'breakfast-burrito', label: 'Bubble & Squeak Breakfast Burrito', src: spritePath('breakfast-burrito.png') },
  { key: 'crumbed-chicken-feast', label: 'Crumbed Chicken, Mash & Corn', src: spritePath('crumbed-chicken-feast.png') },
  { key: 'chicken-cacciatore-polenta', label: 'Chicken Cacciatore & Polenta', src: spritePath('chicken-cacciatore-polenta.png') },
  { key: 'garlic-green-beans', label: 'Garlicky Blistered Green Beans', src: spritePath('garlic-green-beans.png') },
  { key: 'roast-carrots', label: 'Honey-Garlic Roast Carrots', src: spritePath('roast-carrots.png') },
  { key: 'napa-pork-rolls', label: 'Napa Cabbage Pork Rolls', src: spritePath('napa-pork-rolls.png') },
  { key: 'mille-feuille-nabe', label: 'Napa Mille-Feuille Nabe', src: spritePath('mille-feuille-nabe.png') },
  { key: 'braised-napa-shrimp', label: 'Braised Napa Cabbage & Shrimp', src: spritePath('braised-napa-shrimp.png') },
  { key: 'bubble-and-squeak', label: 'Sausage Bubble & Squeak', src: spritePath('bubble-and-squeak.png') },
  { key: 'zucchini-pesto-orzo', label: 'Zucchini Chicken Pesto Orzo', src: spritePath('zucchini-pesto-orzo.png') },
  { key: 'gravy-corn-cubes', label: 'Rich Gravy & Buttered Corn', src: spritePath('gravy-corn-cubes.png') },
  { key: 'rice-pudding', label: 'Warm Cinnamon Rice Pudding', src: spritePath('rice-pudding.png') },
  { key: 'mash-and-peas', label: 'Breaded Chicken, Mash & Peas', src: spritePath('mash-and-peas.png') },
];

export function getSpriteSrc(key: string): string {
  const found = SPRITE_OPTIONS.find((s) => s.key === key);
  return found ? found.src : spritePath('batch-pot.png');
}

export const ACCENT_SWATCHES = [
  { label: 'Adobo Terracotta', hex: '#C85A3B' },
  { label: 'Deep Chili', hex: '#9E3623' },
  { label: 'Salmon Peach', hex: '#F29B7E' },
  { label: 'Sushi Coral', hex: '#EA8C72' },
  { label: 'Hot Pot Crimson', hex: '#D65A47' },
  { label: 'Steamed Rice Cream', hex: '#E8D9B5' },
  { label: 'Garlic Gold', hex: '#E3C567' },
  { label: 'Scallion Sage', hex: '#7FB069' },
  { label: 'Velveted Beef', hex: '#8C3B34' },
  { label: 'Dumpling Rose', hex: '#D9896C' },
  { label: 'Blueberry Frost', hex: '#7CA5C9' },
];

export const CUISINE_OPTIONS = [
  'Russian',
  'Chinese',
  'Japanese',
  'Mexican',
  'Korean',
  'Italian',
  'Comfort',
  'Everyday',
];
