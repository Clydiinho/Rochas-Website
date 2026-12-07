import type { Dish, DishCategory } from '../components/ui/dish-orbit-carousel';

export const RESTAURANT_MENU_BACKDROP = '/assets/menu/kitchen-backdrop.webp';

export interface MenuSectionMeta {
  id: DishCategory;
  title: string;
  code: string;
  subtitle: string;
}

export const ROCHAS_MENU_SECTIONS: MenuSectionMeta[] = [
  {
    id: 'breakfast',
    title: 'Breakfast',
    code: '01',
    subtitle: 'Morning Kitchen',
  },
  {
    id: 'lunch',
    title: 'Lunch',
    code: '02',
    subtitle: 'Daytime Plates',
  },
  {
    id: 'dinner',
    title: 'Dinner',
    code: '03',
    subtitle: 'Evening Grill',
  },
  {
    id: 'dessert',
    title: 'Dessert',
    code: '04',
    subtitle: 'Sweet Finishes',
  },
];

export const ROCHAS_MENU_DISHES: Dish[] = [
  // 01 · BREAKFAST
  {
    id: 'sunny-side-up',
    category: 'breakfast',
    title: 'Sunny',
    subtitle: 'Side Up',
    label: 'Sunny side up',
    image: '/assets/menu/egg.webp',
    alt: 'Fresh fried egg with golden yolk in brown butter on white stoneware plate',
    eyebrow: 'Breakfast · Morning Kitchen',
    rating: 4.7,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Fresh farm egg gently basted in brown butter with crisp lace edges, flaky sea salt, and freshly cracked black pepper.',
    likes: 120,
    ingredients: ['Farm egg', 'Brown butter', 'Sea salt', 'Black pepper'],
    accent: '#a9c7d9',
  },
  {
    id: 'herb-omelette',
    category: 'breakfast',
    title: 'Herb',
    subtitle: 'Omelette',
    label: 'Herb folded omelette',
    image: '/assets/menu/omelette.jpg',
    circularCrop: true,
    alt: 'Golden folded herb omelette with roasted cherry tomatoes, sautéed mushrooms, and toasted sourdough',
    eyebrow: 'Breakfast · Morning Kitchen',
    rating: 4.8,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Warm folded omelette finished with garden herbs, vine-roasted cherry tomatoes, sautéed mushrooms, and toasted sourdough.',
    likes: 94,
    ingredients: ['Free-range eggs', 'Fresh herbs', 'Vine tomatoes', 'Mushrooms', 'Sourdough'],
    accent: '#e3bf66',
  },

  // 02 · LUNCH
  {
    id: 'garden-salmon',
    category: 'lunch',
    title: 'Garden',
    subtitle: 'Salmon',
    label: 'Garden salmon salad',
    image: '/assets/menu/salad.webp',
    alt: 'Leafy salad with citrus-cured salmon, sliced avocado, and cucumber ribbons',
    eyebrow: 'Lunch · Daytime Plates',
    rating: 4.6,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Citrus-cured salmon served over crisp mixed leaves, sliced avocado, and cool cucumber ribbons with dill vinaigrette.',
    likes: 71,
    ingredients: ['Cured salmon', 'Avocado', 'Mixed leaves', 'Cucumber', 'Dill'],
    accent: '#dfa2b0',
  },
  {
    id: 'summer-melon-plate',
    category: 'lunch',
    title: 'Summer',
    subtitle: 'Melon',
    label: 'Summer melon plate',
    image: '/assets/menu/melon.webp',
    alt: 'Chilled melon and cured ham salad with rocket and cherry tomatoes',
    eyebrow: 'Lunch · Daytime Plates',
    rating: 4.5,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Chilled cantaloupe paired with cured ham, sweet cherry tomatoes, peppery rocket, and a squeeze of fresh lime.',
    likes: 64,
    ingredients: ['Cantaloupe', 'Cured ham', 'Cherry tomato', 'Rocket', 'Lime'],
    accent: '#e3bf66',
  },

  // 03 · DINNER
  {
    id: 'char-grill-ribeye',
    category: 'dinner',
    title: 'Char grill',
    subtitle: 'Ribeye',
    label: 'Ribeye frites',
    image: '/assets/menu/steak.webp',
    alt: 'Grilled ribeye with thin fries, seasonal greens, and house relish',
    eyebrow: 'Dinner · Evening Grill',
    rating: 4.9,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Char-seared ribeye rested in warm herb butter, served with thin crisp fries, seasonal greens, and smoked house relish.',
    likes: 96,
    ingredients: ['Ribeye', 'Thin fries', 'Broccoli', 'Green beans', 'House relish'],
    accent: '#e08b6f',
  },
  {
    id: 'black-lentil-sea-bass',
    category: 'dinner',
    title: 'Black lentil',
    subtitle: 'Sea bass',
    label: 'Lentil sea bass',
    image: '/assets/menu/fish.webp',
    alt: 'Pan-seared sea bass with sesame over warm black lentils, soft egg, and carrots',
    eyebrow: 'Dinner · Evening Grill',
    rating: 4.8,
    chef: 'Kitchen Team',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Pan-seared sea bass over warm black lentils with toasted sesame, soft-boiled egg, and roasted young carrots.',
    likes: 88,
    ingredients: ['Sea bass', 'Black lentils', 'Soft egg', 'Carrots', 'Sesame'],
    accent: '#b9cc8e',
  },

  // 04 · DESSERT
  {
    id: 'warm-malva-tart',
    category: 'dessert',
    title: 'Warm',
    subtitle: 'Malva Tart',
    label: 'Warm malva tart',
    image: '/assets/menu/malva.jpg',
    circularCrop: true,
    alt: 'Warm caramel-glazed Malva pudding tart served with vanilla bean cream and toasted almond flakes',
    eyebrow: 'Dessert · Sweet Finishes',
    rating: 4.9,
    chef: 'Pastry Kitchen',
    kitchen: 'Rochas Restaurant & Bar, Oshakati',
    description:
      'Warm glazed Malva sponge tart drizzled with amber caramel sauce, paired with chilled vanilla bean cream and toasted almonds.',
    likes: 112,
    ingredients: ['Malva sponge', 'Amber caramel', 'Vanilla bean cream', 'Toasted almonds'],
    accent: '#d89b6c',
  },
];
