
/** Comprehensive emoji list for foods, drinks, utensils, and packaging */
export const FOOD_EMOJIS = [
    // 🍎 Fruits & Produce
    '🍇','🍈','🍉','🍊','🍋','🍌','🍍','🍎','🍏','🍐','🍑','🍒','🍓','🫐','🥝','🥭','🥥','🥑','🍅','🫒',

    // 🥦 Vegetables, legumes, roots
    '🍆','🥔','🍠','🥕','🌽','🌶️','🫑','🥒','🥬','🥦','🧄','🧅','🍄','🥜','🫘','🫛','🫚',

    // 🍞 Breads, grains, breakfast
    '🍞','🥐','🥖','🥯','🥨','🥞','🧇','🥚','🍳','🥣','🥫','🧈',

    // 🍔 Sandwiches, fast food, savory
    '🍔','🍟','🌭','🍕','🥪','🌮','🌯','🥙','🧆','🫔',

    // 🍚 Rice, noodles, Asian dishes
    '🍝','🍜','🍲','🍛','🍣','🍱','🍚','🍙','🍘','🍢','🍥','🥟','🥠','🥡',

    // 🥗 Meals, cooking, mixed
    '🥗','🥘','🫕','🍲','🍛',

    // 🥩 Proteins, meats, seafood
    '🥓','🥩','🍗','🍖','🦪','🦞','🦀','🦐','🦑','🐟',

    // 🍰 Desserts, sweets, treats
    '🍧','🍨','🍦','🍰','🎂','🧁','🍮','🍪','🍩','🍫','🍬','🍭','🥧','🍯',

    // 🧃 Drinks (non-alcoholic)
    '🧃','🥤','🧋','🥛','☕','🫖','🍵','🥂','🍷','🍺','🍻','🥃','🍸','🍹','🍶','🍾',

    // 🍽️ Utensils, tableware, condiments
    '🍽️','🍴','🥄','🥢','🧂','🫙','🍶','🥢','🧊',

    // 📦 Packaging, bags, containers, etc.
    '🛍️','🎒','🛒','📦','🧺','🧃','🥫','🧈','🧃','🥡','🧊','🧋','🍶',

    // ❄️ Cold / ice / temperature-related
    '❄️','🧊','🥶',

    // Misc small kitchen-related
    '🫕','🧂','🫙','🍽️','🧄','🧅','🥄','🍴','🍢',
] as const;

/** Type helper for use in pickers */
export type FoodEmoji = typeof FOOD_EMOJIS[number];
