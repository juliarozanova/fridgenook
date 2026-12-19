export interface SpriteOption {
  key: string;
  label: string;
  src: string;
}

export const SPRITE_OPTIONS: SpriteOption[] = [
  { key: 'adobo-bowl', label: 'Chicken Adobo Bowl', src: '/sprites/adobo-bowl.png' },
  { key: 'adobo-tacos', label: 'Crispy Tacos', src: '/sprites/adobo-tacos.png' },
  { key: 'adobo-beans', label: 'Beans & Egg Rice', src: '/sprites/adobo-beans.png' },
  { key: 'sushi-bake', label: 'Sushi Bake & Nori', src: '/sprites/sushi-bake.png' },
  { key: 'hot-pot', label: 'Solo Hot Pot', src: '/sprites/hot-pot.png' },
  { key: 'salmon-pasta', label: 'Creamy Salmon Pasta', src: '/sprites/salmon-pasta.png' },
  { key: 'salmon-sushi-bowl', label: 'Salmon Sushi Bowl', src: '/sprites/salmon-sushi-bowl.png' },
  { key: 'beef-stirfry', label: 'Beef Stir-Fry', src: '/sprites/beef-stirfry.png' },
  { key: 'pan-fried-dumplings', label: 'Pan-Fried Dumplings', src: '/sprites/pan-fried-dumplings.png' },
  { key: 'wonton-soup', label: 'Wonton Soup', src: '/sprites/wonton-soup.png' },
  { key: 'garlic-egg-rice', label: 'Garlic Egg Rice', src: '/sprites/garlic-egg-rice.png' },
  { key: 'batch-pot', label: 'Batch Cook Pot', src: '/sprites/batch-pot.png' },
  { key: 'quesadilla', label: 'Crispy Quesadilla', src: '/sprites/quesadilla.png' },
  { key: 'japanese-curry', label: 'Japanese Curry Rice', src: '/sprites/japanese-curry.png' },
  { key: 'mapo-tofu', label: 'Mapo Tofu Bowl', src: '/sprites/mapo-tofu.png' },
  { key: 'mashed-potatoes', label: 'Buttery Mashed Potatoes', src: '/sprites/mashed-potatoes.png' },
  { key: 'tomato-soup', label: 'Tomato Soup & Toastie', src: '/sprites/tomato-soup.png' },
  { key: 'beef-ragu', label: 'Beef Ragu Pasta', src: '/sprites/beef-ragu.png' },
  { key: 'sesame-ramen', label: 'Sesame Tantanmen Ramen', src: '/sprites/sesame-ramen.png' },
  { key: 'salmon-onigiri', label: 'Salmon Onigiri', src: '/sprites/salmon-onigiri.png' },
  { key: 'chili-noodles', label: 'Spicy Chili Oil Noodles', src: '/sprites/chili-noodles.png' },
  { key: 'gochujang-pork', label: 'Gochujang Pork Bowl', src: '/sprites/gochujang-pork.png' },
  { key: 'golden-broth', label: 'Golden Bone Broth Pot', src: '/sprites/golden-broth.png' },
  { key: 'steamed-dumplings', label: 'Steamed Crescent Dumplings', src: '/sprites/steamed-dumplings.png' },
  { key: 'syrniki', label: 'Russian Syrniki', src: '/sprites/syrniki.png' },
  { key: 'shchi', label: 'Shchi (Sour Cabbage Soup)', src: '/sprites/shchi.png' },
  { key: 'kotleti-mash', label: 'Kotleti, Mash & Salad', src: '/sprites/kotleti-mash.png' },
  { key: 'buckwheat-milk', label: 'Buckwheat with Milk', src: '/sprites/buckwheat-milk.png' },
  { key: 'chicken-meatballs', label: 'Chicken Meatball Soup', src: '/sprites/chicken-meatballs.png' },
  { key: 'mirepoix', label: 'Mirepoix Prep Bowl', src: '/sprites/mirepoix.png' },
  { key: 'kotleti-buckwheat', label: 'Kotleti & Buckwheat', src: '/sprites/kotleti-buckwheat.png' },
  { key: 'sausage-kale-orecchiette', label: 'Sausage & Kale Orecchiette', src: '/sprites/sausage-kale-orecchiette.png' },
  { key: 'sardine-kale-pasta', label: 'Sardine, Caper & Kale Pasta', src: '/sprites/sardine-kale-pasta.png' },
  { key: 'tuscan-bean-kale-soup', label: 'Tuscan White Bean & Kale Soup', src: '/sprites/tuscan-bean-kale-soup.png' },
  { key: 'kale-gnocchi', label: 'Crispy Garlic Kale Gnocchi', src: '/sprites/kale-gnocchi.png' },
  { key: 'kale-spinach-cubes', label: 'Blanched Kale & Spinach Cubes', src: '/sprites/kale-spinach-cubes.png' },
  { key: 'dill-cubes', label: 'Fresh Dill Ice Cubes', src: '/sprites/dill-cubes.png' },
  { key: 'shin-ramyun', label: 'Loaded Shin Ramyun', src: '/sprites/shin-ramyun.png' },
  { key: 'chicken-chorizo', label: 'Chicken & Chorizo Rice', src: '/sprites/chicken-chorizo.png' },
  { key: 'kimchi-pork', label: 'Kimchi Pork Rice Bowl', src: '/sprites/kimchi-pork.png' },
  { key: 'beef-chilli', label: 'Loaded Beef Chilli Bowl', src: '/sprites/beef-chilli.png' },
  { key: 'chicken-nuggs', label: 'Crispy Chicken Nuggs & Peas', src: '/sprites/chicken-nuggs.png' },
  { key: 'pea-parmesan-pasta', label: 'Creamy Pea & Parmesan Pasta', src: '/sprites/pea-parmesan-pasta.png' },
  { key: 'chorizo-kale-rigatoni', label: 'Chicken, Chorizo & Kale Rigatoni', src: '/sprites/chorizo-kale-rigatoni.png' },
];

export function getSpriteSrc(key: string): string {
  const found = SPRITE_OPTIONS.find((s) => s.key === key);
  return found ? found.src : '/sprites/batch-pot.png';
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
