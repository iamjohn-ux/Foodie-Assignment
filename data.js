export const CATEGORIES = ['Breakfast','Lunch','Dinner','Dessert','Vegetarian','Chicken','Seafood','Soup','Salad','Pasta','Snacks','Drinks'];

const r = (id, emoji, category, name, time, servings, calories, difficulty, ingredients, steps) =>
  ({ id, emoji, category, name, time, servings, calories, difficulty, ingredients: ingredients.split(';'), steps: steps.split(';') });

export const SEED = [
  r('s1','🥞','Breakfast','Fluffy Pancakes','20 min','4','320 kcal','Easy','200 g flour;1 tbsp sugar;2 tsp baking powder;1 egg;300 ml milk;1 tbsp butter','Mix the dry ingredients.;Whisk in egg and milk.;Melt butter in a pan.;Cook ladlefuls 2 minutes per side.'),
  r('s2','🥪','Lunch','Egg Sandwich','15 min','2','350 kcal','Easy','3 eggs;2 tbsp mayonnaise;4 bread slices;Salt and pepper','Boil eggs for 10 minutes.;Cool, peel and chop.;Mix with mayonnaise and seasoning.;Spread between bread slices.'),
  r('s3','🍛','Dinner','Beef Keema','45 min','4','420 kcal','Medium','500 g minced beef;2 onions;2 tomatoes;1 tbsp ginger-garlic paste;2 tsp spice mix;3 tbsp oil','Fry onions in oil until golden.;Add paste and beef and brown well.;Add tomatoes and spices.;Cover and simmer 25 minutes.'),
  r('s4','🍫','Dessert','Chocolate Mug Cake','5 min','1','390 kcal','Easy','4 tbsp flour;2 tbsp cocoa;3 tbsp sugar;3 tbsp milk;2 tbsp oil;1/4 tsp baking powder','Mix everything in a large mug.;Microwave for 70 to 90 seconds.;Rest for 1 minute before eating.'),
  r('s5','🥘','Vegetarian','Chickpea Curry','35 min','4','300 kcal','Easy','2 cans chickpeas;1 onion;2 tomatoes;2 tsp curry powder;2 tbsp oil','Soften the onion in oil.;Add curry powder and tomatoes.;Add chickpeas and a cup of water.;Simmer 20 minutes.'),
  r('s6','🍗','Chicken','Lemon Garlic Chicken','40 min','4','380 kcal','Medium','600 g chicken thighs;4 garlic cloves;1 lemon;2 tbsp olive oil;Salt and pepper','Coat chicken with garlic, lemon, oil and seasoning.;Heat oven to 200°C.;Roast 30 to 35 minutes until cooked through.'),
  r('s7','🐟','Seafood','Pan-Fried Fish','20 min','2','290 kcal','Medium','2 fish fillets;2 tbsp flour;1 tbsp oil;1 tbsp butter;Lemon wedges','Pat fish dry and dust with flour.;Heat oil and fry 3 minutes.;Flip, add butter and cook 3 minutes.;Serve with lemon.'),
  r('s8','🍲','Soup','Tomato Soup','30 min','4','150 kcal','Easy','800 g tomatoes;1 onion;2 garlic cloves;500 ml stock;1 tbsp oil','Fry onion and garlic in oil.;Add tomatoes and stock.;Simmer 20 minutes.;Blend until smooth.'),
  r('s9','🥗','Salad','Greek Salad','10 min','2','220 kcal','Easy','1 cucumber;3 tomatoes;1/2 red onion;100 g feta;Olives;2 tbsp olive oil','Chop the vegetables.;Add olives and feta.;Dress with olive oil and toss.'),
  r('s10','🍝','Pasta','Garlic Spaghetti','20 min','2','480 kcal','Easy','200 g spaghetti;4 garlic cloves;3 tbsp olive oil;Chili flakes;Parsley','Boil spaghetti in salted water.;Gently fry sliced garlic and chili in oil.;Toss pasta with the oil and a splash of pasta water.;Top with parsley.'),
  r('s11','🍿','Snacks','Stovetop Popcorn','10 min','3','140 kcal','Easy','100 g popcorn kernels;2 tbsp oil;Salt','Heat oil in a lidded pot.;Add kernels and cover.;Shake until popping slows.;Season with salt.'),
  r('s12','🥭','Drinks','Mango Lassi','5 min','2','210 kcal','Easy','1 cup mango pulp;1 cup yogurt;1/2 cup milk;1 tbsp sugar;Ice','Add everything to a blender.;Blend until smooth.;Serve chilled.'),
];
