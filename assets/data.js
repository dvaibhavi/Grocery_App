/* =============================================================================
   Kitchen Ledger — CONTENT
   =============================================================================
   The only file you need to touch to change what the planner knows about.
   No logic lives here. Everything hangs off one global, KL_DATA, so the file
   loads from disk with a plain <script> tag.

   TO ADD A RECIPE — copy an entry in RECIPES and change it:

     {
       id:    'd13',                  // unique across the whole list
       name:  'Lemon Rice',           // what the planner autocompletes on
       meal:  'dinner',               // must be one of MEALS (below)
       veg:   true,
       time:  '20 min',
       serves: 2,
       pic:   'bowlRice',             // illustration — see assets/art.js
       tags:  ['light','quick'],      // see TAGS — these drive Healthy Eating
       ing: [                         // n = name, q = quantity,
         { n:'rice', q:'2 cups' },    //   s:1 = staple, assumed in stock
         { n:'lemon', q:'1' },
         { n:'mustard seeds', q:'1 tsp', s:1 }
       ],
       steps: ['Do this.', 'Then this.']
     }

   Ingredient names are matched loosely against whatever the user typed into
   their kitchen list, so write them plainly — 'tomato', not '3 ripe tomatoes'.
============================================================================= */

window.KL_DATA = (function () {
  'use strict';

  /* ---------------------------------------------------------------------------
     THE WEEK
     Add or remove a meal here and the plan grid, the suggestion groups, the
     recipe filters and the Healthy Eating totals all follow.
  ----------------------------------------------------------------------------*/
  const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const MEALS = ['breakfast','lunch','snacks','dinner'];

  /* Each meal owns a colour, used for its column, its cards and its chips. */
  const MEAL_HUE = { breakfast:'yellow', lunch:'blue', snacks:'pink', dinner:'purple' };

  /* ---------------------------------------------------------------------------
     TAGS
     Only these affect the Healthy Eating readings. Anything else you add is
     searchable in the recipe book but otherwise decorative.
  ----------------------------------------------------------------------------*/
  const TAGS = {
    'veg-forward':  'Counts toward the vegetable-forward reading',
    'high-protein': 'Counts toward the protein reading',
    'whole-grain':  'Counts toward whole grains & fibre',
    'high-fibre':   'Counts toward whole grains & fibre',
    'rich':         'Counts toward rich or heavy meals',
    'comfort':      'Counts toward rich or heavy meals'
  };

  /* ---------------------------------------------------------------------------
     RECIPES
  ----------------------------------------------------------------------------*/
  const RECIPES = [

    /* ------------------------------ BREAKFAST ------------------------------ */
    { id:'b1', name:'Masala Poha', meal:'breakfast', veg:true, time:'20 min', serves:2, pic:'bowlRice', tags:['veg-forward','whole-grain','light'],
      ing:[{n:'poha',q:'2 cups'},{n:'onion',q:'1'},{n:'potato',q:'1'},{n:'peanuts',q:'3 tbsp'},{n:'curry leaves',q:'8'},{n:'lemon',q:'½'},{n:'turmeric',q:'½ tsp',s:1},{n:'mustard seeds',q:'1 tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Rinse the poha in a sieve until just soft, then leave it to drain.','Temper mustard seeds, peanuts and curry leaves in hot oil.','Add onion and diced potato; cook covered until the potato is tender.','Stir in turmeric and the drained poha, warm through, finish with lemon.'] },

    { id:'b2', name:'Vegetable Upma', meal:'breakfast', veg:true, time:'25 min', serves:2, pic:'bowlRice', tags:['veg-forward','light'],
      ing:[{n:'semolina',q:'1 cup'},{n:'onion',q:'1'},{n:'carrot',q:'1'},{n:'peas',q:'¼ cup'},{n:'green chilli',q:'1'},{n:'curry leaves',q:'8'},{n:'mustard seeds',q:'1 tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Dry-roast the semolina until it smells nutty; set aside.','Temper mustard seeds, chilli and curry leaves, then soften the onion.','Add carrot and peas with 2½ cups water and salt; bring to a boil.','Rain in the semolina while stirring, cover and rest 5 minutes.'] },

    { id:'b3', name:'Besan Chilla', meal:'breakfast', veg:true, time:'15 min', serves:2, pic:'pancake', tags:['high-protein','veg-forward','light'],
      ing:[{n:'gram flour',q:'1 cup'},{n:'onion',q:'1'},{n:'tomato',q:'1'},{n:'coriander',q:'handful'},{n:'green chilli',q:'1'},{n:'turmeric',q:'¼ tsp',s:1},{n:'oil',q:'2 tsp',s:1}],
      steps:['Whisk gram flour with water to a pouring batter; rest 10 minutes.','Fold in finely chopped onion, tomato, chilli and coriander.','Ladle onto a hot pan, spread thin, drizzle a little oil.','Cook until the edges lift, flip once and serve hot.'] },

    { id:'b4', name:'Masala Omelette', meal:'breakfast', veg:false, time:'10 min', serves:1, pic:'egg', tags:['high-protein','quick'],
      ing:[{n:'eggs',q:'3'},{n:'onion',q:'½'},{n:'tomato',q:'1'},{n:'green chilli',q:'1'},{n:'coriander',q:'handful'},{n:'oil',q:'1 tsp',s:1},{n:'black pepper',q:'pinch',s:1}],
      steps:['Beat the eggs with salt and pepper until just frothy.','Stir through onion, tomato, chilli and coriander.','Pour into a hot oiled pan and pull the set edges inward.','Fold when the top is barely wet and slide onto the plate.'] },

    { id:'b5', name:'Overnight Oats with Banana', meal:'breakfast', veg:true, time:'5 min + rest', serves:1, pic:'fruit', tags:['whole-grain','no-cook','high-fibre'],
      ing:[{n:'oats',q:'½ cup'},{n:'milk',q:'¾ cup'},{n:'banana',q:'1'},{n:'chia seeds',q:'1 tsp'},{n:'honey',q:'1 tsp'},{n:'cinnamon',q:'pinch',s:1}],
      steps:['Stir oats, chia and milk together in a jar.','Refrigerate overnight, or at least four hours.','Top with sliced banana, honey and a dusting of cinnamon.'] },

    { id:'b6', name:'Idli with Coconut Chutney', meal:'breakfast', veg:true, time:'20 min', serves:2, pic:'flatbread', tags:['fermented','light','steamed'],
      ing:[{n:'idli batter',q:'2 cups'},{n:'coconut',q:'½ cup'},{n:'green chilli',q:'2'},{n:'ginger',q:'1 inch'},{n:'curry leaves',q:'6'},{n:'mustard seeds',q:'½ tsp',s:1}],
      steps:['Grease the idli plates and pour in the batter.','Steam for 10–12 minutes until a skewer comes out clean.','Blend coconut, chilli and ginger with a splash of water.','Temper mustard seeds and curry leaves over the chutney.'] },

    { id:'b7', name:'Avocado Toast with Egg', meal:'breakfast', veg:false, time:'12 min', serves:1, pic:'toast', tags:['high-protein','good-fats','quick'],
      ing:[{n:'bread',q:'2 slices'},{n:'avocado',q:'1'},{n:'eggs',q:'2'},{n:'lemon',q:'½'},{n:'chilli flakes',q:'pinch',s:1},{n:'olive oil',q:'1 tsp',s:1}],
      steps:['Toast the bread until firm enough to hold a topping.','Mash the avocado with lemon, salt and chilli flakes.','Fry or poach the eggs to your liking.','Spread, top with the egg, finish with olive oil.'] },

    { id:'b8', name:'Paneer Bhurji', meal:'breakfast', veg:true, time:'15 min', serves:2, pic:'paneer', tags:['high-protein','veg-forward'],
      ing:[{n:'paneer',q:'200 g'},{n:'onion',q:'1'},{n:'tomato',q:'1'},{n:'capsicum',q:'½'},{n:'green chilli',q:'1'},{n:'turmeric',q:'¼ tsp',s:1},{n:'oil',q:'1 tbsp',s:1}],
      steps:['Soften onion, chilli and capsicum in hot oil.','Add tomato and turmeric; cook until the tomato collapses.','Crumble in the paneer and toss for two minutes only.','Finish with coriander so it stays soft, not rubbery.'] },

    { id:'b9', name:'Banana Peanut Butter Smoothie', meal:'breakfast', veg:true, time:'5 min', serves:1, pic:'smoothie', tags:['high-protein','no-cook','quick'],
      ing:[{n:'banana',q:'1'},{n:'milk',q:'1 cup'},{n:'peanut butter',q:'1 tbsp'},{n:'oats',q:'2 tbsp'},{n:'honey',q:'1 tsp'}],
      steps:['Put everything in a blender with a few ice cubes.','Blend until completely smooth.','Loosen with milk if it is thicker than you like.'] },

    { id:'b10', name:'Aloo Paratha', meal:'breakfast', veg:true, time:'35 min', serves:2, pic:'flatbread', tags:['rich','comfort'],
      ing:[{n:'wheat flour',q:'2 cups'},{n:'potato',q:'3'},{n:'onion',q:'1'},{n:'coriander',q:'handful'},{n:'green chilli',q:'1'},{n:'butter',q:'2 tbsp'},{n:'yogurt',q:'to serve'}],
      steps:['Knead a soft dough with flour, water and a little salt; rest 20 minutes.','Mash boiled potato with onion, chilli, coriander and salt.','Stuff each dough ball, seal and roll out gently.','Cook on a hot tawa with butter until golden on both sides.'] },

    { id:'b11', name:'Greek Yogurt Fruit Bowl', meal:'breakfast', veg:true, time:'5 min', serves:1, pic:'fruit', tags:['high-protein','no-cook','veg-forward'],
      ing:[{n:'yogurt',q:'1 cup'},{n:'banana',q:'1'},{n:'apple',q:'1'},{n:'almonds',q:'8'},{n:'honey',q:'1 tsp'}],
      steps:['Spoon the yogurt into a bowl and level it.','Layer over sliced banana and apple.','Scatter chopped almonds and trail honey across the top.'] },

    { id:'b12', name:'Scrambled Eggs on Toast', meal:'breakfast', veg:false, time:'10 min', serves:1, pic:'egg', tags:['high-protein','quick'],
      ing:[{n:'eggs',q:'3'},{n:'bread',q:'2 slices'},{n:'butter',q:'1 tbsp'},{n:'milk',q:'2 tbsp'},{n:'black pepper',q:'pinch',s:1}],
      steps:['Beat the eggs with milk, salt and pepper.','Melt butter in a cold pan over low heat.','Stir slowly and constantly; pull off the heat while still glossy.','Pile onto hot buttered toast.'] },

    /* -------------------------------- LUNCH -------------------------------- */
    { id:'l1', name:'Rajma Chawal', meal:'lunch', veg:true, time:'45 min', serves:3, pic:'curry', tags:['high-protein','high-fibre','comfort'],
      ing:[{n:'kidney beans',q:'1 cup'},{n:'rice',q:'1½ cups'},{n:'onion',q:'2'},{n:'tomato',q:'3'},{n:'ginger',q:'1 inch'},{n:'garlic',q:'4 cloves'},{n:'garam masala',q:'1 tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Soak the beans overnight, then pressure-cook until soft.','Brown onion, then ginger-garlic, then tomato to a thick masala.','Add the beans with their liquid and simmer 20 minutes.','Mash a few beans against the pan to thicken; serve over rice.'] },

    { id:'l2', name:'Chana Masala', meal:'lunch', veg:true, time:'35 min', serves:3, pic:'curry', tags:['high-protein','high-fibre','veg-forward'],
      ing:[{n:'chickpeas',q:'2 cups'},{n:'onion',q:'2'},{n:'tomato',q:'3'},{n:'ginger',q:'1 inch'},{n:'garlic',q:'4 cloves'},{n:'garam masala',q:'1 tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Fry the onion until deep golden — this is where the colour comes from.','Add ginger-garlic, then tomato; cook until the oil separates.','Fold in the chickpeas with a cup of water and simmer 15 minutes.','Crush a spoonful of chickpeas into the gravy to thicken it.'] },

    { id:'l3', name:'Dal Tadka with Rice', meal:'lunch', veg:true, time:'30 min', serves:3, pic:'dal', tags:['high-protein','comfort','light'],
      ing:[{n:'toor dal',q:'1 cup'},{n:'rice',q:'1 cup'},{n:'tomato',q:'1'},{n:'garlic',q:'4 cloves'},{n:'ghee',q:'1 tbsp'},{n:'cumin',q:'1 tsp',s:1},{n:'turmeric',q:'½ tsp',s:1}],
      steps:['Pressure-cook dal with turmeric and tomato until falling apart.','Whisk smooth and loosen with hot water to the consistency you like.','Sizzle cumin and sliced garlic in ghee until fragrant, not brown.','Pour the tempering over the dal and cover for a minute before serving.'] },

    { id:'l4', name:'Vegetable Pulao', meal:'lunch', veg:true, time:'30 min', serves:3, pic:'bowlRice', tags:['veg-forward','one-pot'],
      ing:[{n:'rice',q:'1½ cups'},{n:'carrot',q:'1'},{n:'peas',q:'½ cup'},{n:'beans',q:'8'},{n:'onion',q:'1'},{n:'ghee',q:'2 tbsp'},{n:'bay leaf',q:'1',s:1},{n:'cumin',q:'1 tsp',s:1}],
      steps:['Rinse and soak the rice for 20 minutes, then drain.','Fry whole spices and onion in ghee until the onion is golden.','Add the vegetables, then the rice, and toss gently for a minute.','Pour in 2¼ cups water, cover and cook until the water is gone; rest 10 minutes.'] },

    { id:'l5', name:'Grilled Chicken Salad', meal:'lunch', veg:false, time:'25 min', serves:2, pic:'salad', tags:['high-protein','veg-forward','light'],
      ing:[{n:'chicken',q:'300 g'},{n:'lettuce',q:'1 head'},{n:'cucumber',q:'1'},{n:'tomato',q:'2'},{n:'lemon',q:'1'},{n:'olive oil',q:'2 tbsp',s:1},{n:'black pepper',q:'to taste',s:1}],
      steps:['Marinate the chicken in lemon, oil, salt and pepper for 15 minutes.','Grill or pan-sear 5–6 minutes a side, then rest before slicing.','Toss the leaves, cucumber and tomato with oil and lemon.','Lay the sliced chicken over the top.'] },

    { id:'l6', name:'Paneer Kathi Roll', meal:'lunch', veg:true, time:'25 min', serves:2, pic:'wrap', tags:['high-protein','portable'],
      ing:[{n:'chapati',q:'4'},{n:'paneer',q:'250 g'},{n:'capsicum',q:'1'},{n:'onion',q:'1'},{n:'yogurt',q:'3 tbsp'},{n:'chilli powder',q:'1 tsp',s:1},{n:'oil',q:'1 tbsp',s:1}],
      steps:['Marinate paneer cubes in yogurt, chilli powder and salt for 15 minutes.','Sear the paneer hard and fast, then set aside.','In the same pan, char strips of onion and capsicum.','Pile onto warm chapatis, roll tight and wrap the base.'] },

    { id:'l7', name:'Tomato Basil Pasta', meal:'lunch', veg:true, time:'25 min', serves:2, pic:'noodles', tags:['comfort','quick'],
      ing:[{n:'pasta',q:'250 g'},{n:'tomato',q:'5'},{n:'garlic',q:'4 cloves'},{n:'basil',q:'handful'},{n:'cheese',q:'to finish'},{n:'olive oil',q:'2 tbsp',s:1}],
      steps:['Boil the pasta in well-salted water; save a mug of the water.','Soften sliced garlic in olive oil without colouring it.','Add chopped tomato and simmer 12 minutes to a loose sauce.','Toss the pasta through with a splash of its water, then basil and cheese.'] },

    { id:'l8', name:'Vegetable Khichdi', meal:'lunch', veg:true, time:'30 min', serves:2, pic:'dal', tags:['light','one-pot','high-fibre'],
      ing:[{n:'rice',q:'¾ cup'},{n:'moong dal',q:'½ cup'},{n:'carrot',q:'1'},{n:'peas',q:'½ cup'},{n:'ghee',q:'1 tbsp'},{n:'cumin',q:'1 tsp',s:1},{n:'turmeric',q:'½ tsp',s:1}],
      steps:['Rinse the rice and dal together until the water runs clear.','Sizzle cumin in ghee, then add the vegetables.','Add rice, dal, turmeric, salt and four cups of water.','Pressure-cook three whistles; stir in extra ghee before serving.'] },

    { id:'l9', name:'Egg Fried Rice', meal:'lunch', veg:false, time:'20 min', serves:2, pic:'bowlRice', tags:['high-protein','quick','uses-leftovers'],
      ing:[{n:'rice',q:'3 cups cooked'},{n:'eggs',q:'3'},{n:'spring onion',q:'3'},{n:'carrot',q:'1'},{n:'soy sauce',q:'2 tbsp'},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Use cold, day-old rice — fresh rice will turn to paste.','Scramble the eggs in a very hot wok and lift them out.','Stir-fry carrot and the white of the spring onion.','Add rice and soy sauce, return the egg, finish with the green tops.'] },

    { id:'l10', name:'Chickpea Buddha Bowl', meal:'lunch', veg:true, time:'25 min', serves:2, pic:'buddhaBowl', tags:['high-protein','veg-forward','whole-grain'],
      ing:[{n:'chickpeas',q:'1½ cups'},{n:'quinoa',q:'1 cup'},{n:'cucumber',q:'1'},{n:'tomato',q:'2'},{n:'yogurt',q:'½ cup'},{n:'lemon',q:'1'},{n:'olive oil',q:'1 tbsp',s:1}],
      steps:['Cook the quinoa in two parts water until the grains uncurl.','Roast the chickpeas with oil and spices for 15 minutes.','Whisk yogurt with lemon, salt and a splash of water into a dressing.','Build the bowl in sections and spoon the dressing over.'] },

    { id:'l11', name:'Palak Paneer with Roti', meal:'lunch', veg:true, time:'35 min', serves:3, pic:'greens', tags:['high-protein','veg-forward','iron-rich'],
      ing:[{n:'spinach',q:'500 g'},{n:'paneer',q:'250 g'},{n:'onion',q:'1'},{n:'garlic',q:'4 cloves'},{n:'cream',q:'2 tbsp'},{n:'chapati',q:'to serve'},{n:'cumin',q:'1 tsp',s:1}],
      steps:['Blanch the spinach two minutes, then shock it in cold water to hold the colour.','Blend to a coarse purée with green chilli.','Fry cumin, onion and garlic, then add the purée and simmer briefly.','Fold in the paneer and cream; do not boil it after this point.'] },

    { id:'l12', name:'Tuna Salad Sandwich', meal:'lunch', veg:false, time:'10 min', serves:2, pic:'sandwich', tags:['high-protein','quick','no-cook'],
      ing:[{n:'bread',q:'4 slices'},{n:'tuna',q:'1 tin'},{n:'mayonnaise',q:'2 tbsp'},{n:'onion',q:'½'},{n:'lettuce',q:'4 leaves'},{n:'lemon',q:'½'}],
      steps:['Drain the tuna thoroughly, then flake it.','Mix with mayonnaise, finely diced onion, lemon and pepper.','Layer onto bread with lettuce and press together.'] },

    /* -------------------------------- SNACKS ------------------------------- */
    { id:'s1', name:'Roasted Makhana', meal:'snacks', veg:true, time:'10 min', serves:2, pic:'snackBowl', tags:['light','quick','high-fibre'],
      ing:[{n:'makhana',q:'3 cups'},{n:'ghee',q:'1 tsp'},{n:'black pepper',q:'½ tsp',s:1},{n:'turmeric',q:'pinch',s:1}],
      steps:['Melt the ghee in a wide pan over low heat.','Roast the makhana 8–10 minutes, tossing constantly, until audibly crisp.','Season while hot and cool completely before storing.'] },

    { id:'s2', name:'Sprouts Chaat', meal:'snacks', veg:true, time:'10 min', serves:2, pic:'salad', tags:['high-protein','veg-forward','no-cook','high-fibre'],
      ing:[{n:'sprouts',q:'2 cups'},{n:'onion',q:'1'},{n:'tomato',q:'1'},{n:'lemon',q:'1'},{n:'coriander',q:'handful'},{n:'chaat masala',q:'1 tsp',s:1}],
      steps:['Steam the sprouts five minutes if you prefer them soft; skip for raw crunch.','Toss with finely diced onion and tomato.','Finish with lemon, chaat masala and coriander just before eating.'] },

    { id:'s3', name:'Fruit and Nut Bowl', meal:'snacks', veg:true, time:'5 min', serves:1, pic:'fruit', tags:['veg-forward','no-cook','quick'],
      ing:[{n:'apple',q:'1'},{n:'banana',q:'1'},{n:'almonds',q:'8'},{n:'walnuts',q:'4'},{n:'honey',q:'1 tsp'}],
      steps:['Chop the fruit into bite-sized pieces.','Scatter the nuts over and trail honey across the top.'] },

    { id:'s4', name:'Masala Corn', meal:'snacks', veg:true, time:'12 min', serves:2, pic:'snackBowl', tags:['veg-forward','quick'],
      ing:[{n:'sweet corn',q:'2 cups'},{n:'butter',q:'1 tbsp'},{n:'lemon',q:'½'},{n:'chilli powder',q:'½ tsp',s:1},{n:'black pepper',q:'to taste',s:1}],
      steps:['Boil or steam the corn until tender, then drain well.','Toss hot with butter so it melts through.','Season with lemon, chilli and pepper.'] },

    { id:'s5', name:'Hummus with Veg Sticks', meal:'snacks', veg:true, time:'15 min', serves:3, pic:'dip', tags:['high-protein','veg-forward','high-fibre'],
      ing:[{n:'chickpeas',q:'1½ cups'},{n:'sesame paste',q:'2 tbsp'},{n:'lemon',q:'1'},{n:'garlic',q:'2 cloves'},{n:'cucumber',q:'1'},{n:'carrot',q:'2'},{n:'olive oil',q:'2 tbsp',s:1}],
      steps:['Blend chickpeas, sesame paste, lemon, garlic and salt until very smooth.','Loosen with ice water — that is what makes it fluffy, not more oil.','Cut the vegetables into sticks and serve alongside.'] },

    { id:'s6', name:'Bhel Puri', meal:'snacks', veg:true, time:'10 min', serves:2, pic:'snackBowl', tags:['quick','no-cook'],
      ing:[{n:'puffed rice',q:'4 cups'},{n:'onion',q:'1'},{n:'tomato',q:'1'},{n:'potato',q:'1 boiled'},{n:'tamarind chutney',q:'3 tbsp'},{n:'sev',q:'½ cup'},{n:'coriander',q:'handful'}],
      steps:['Keep every component dry until the moment you serve.','Toss puffed rice with the chopped vegetables and chutney.','Top with sev and coriander and eat immediately, before it softens.'] },

    { id:'s7', name:'Paneer Tikka Bites', meal:'snacks', veg:true, time:'25 min', serves:2, pic:'paneer', tags:['high-protein'],
      ing:[{n:'paneer',q:'200 g'},{n:'capsicum',q:'1'},{n:'yogurt',q:'3 tbsp'},{n:'lemon',q:'½'},{n:'chilli powder',q:'1 tsp',s:1}],
      steps:['Marinate paneer and capsicum in spiced yogurt for 20 minutes.','Thread onto skewers, or just spread on a hot pan.','Char on all sides and finish with lemon.'] },

    { id:'s8', name:'Roasted Chana and Peanuts', meal:'snacks', veg:true, time:'10 min', serves:3, pic:'snackBowl', tags:['high-protein','high-fibre','budget'],
      ing:[{n:'chickpeas',q:'1 cup roasted'},{n:'peanuts',q:'½ cup'},{n:'curry leaves',q:'10'},{n:'turmeric',q:'pinch',s:1},{n:'oil',q:'1 tsp',s:1}],
      steps:['Toast the peanuts in a dry pan until the skins loosen.','Add curry leaves and roasted chana for a minute.','Season and cool before storing in a jar.'] },

    { id:'s9', name:'Cucumber Mint Sandwich', meal:'snacks', veg:true, time:'8 min', serves:2, pic:'sandwich', tags:['light','no-cook','quick'],
      ing:[{n:'bread',q:'4 slices'},{n:'cucumber',q:'1'},{n:'butter',q:'1 tbsp'},{n:'mint',q:'handful'},{n:'black pepper',q:'to taste',s:1}],
      steps:['Slice the cucumber thin and salt it lightly; pat dry after five minutes.','Butter the bread right to the edges and scatter torn mint.','Layer, press, and cut off the crusts.'] },

    { id:'s10', name:'Boiled Egg Chaat', meal:'snacks', veg:false, time:'15 min', serves:2, pic:'egg', tags:['high-protein','quick'],
      ing:[{n:'eggs',q:'4'},{n:'onion',q:'1'},{n:'lemon',q:'½'},{n:'coriander',q:'handful'},{n:'chaat masala',q:'1 tsp',s:1}],
      steps:['Boil the eggs nine minutes, then cool them in cold water.','Halve and arrange cut side up.','Scatter onion and coriander, then lemon and chaat masala.'] },

    /* -------------------------------- DINNER ------------------------------- */
    { id:'d1', name:'Jeera Aloo with Roti', meal:'dinner', veg:true, time:'25 min', serves:2, pic:'flatbread', tags:['comfort','quick'],
      ing:[{n:'potato',q:'4'},{n:'wheat flour',q:'2 cups'},{n:'coriander',q:'handful'},{n:'green chilli',q:'1'},{n:'cumin',q:'1 tbsp',s:1},{n:'turmeric',q:'½ tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Boil, cool and cube the potatoes so they hold their shape.','Sizzle cumin and chilli in hot oil until the seeds darken.','Toss in the potato with turmeric and salt; let a crust form.','Finish with coriander and serve with fresh roti.'] },

    { id:'d2', name:'Butter Chicken', meal:'dinner', veg:false, time:'45 min', serves:3, pic:'chicken', tags:['high-protein','rich','comfort'],
      ing:[{n:'chicken',q:'600 g'},{n:'tomato',q:'5'},{n:'butter',q:'3 tbsp'},{n:'cream',q:'¼ cup'},{n:'ginger',q:'1 inch'},{n:'garlic',q:'5 cloves'},{n:'garam masala',q:'1 tsp',s:1}],
      steps:['Marinate the chicken in yogurt, ginger-garlic and spices for an hour.','Sear it hard in butter, then lift out while still slightly under.','Simmer tomato with ginger-garlic, blend smooth and strain.','Return everything with cream and a knob of butter; simmer ten minutes.'] },

    { id:'d3', name:'Mixed Vegetable Stir Fry', meal:'dinner', veg:true, time:'18 min', serves:2, pic:'greens', tags:['veg-forward','quick','light'],
      ing:[{n:'capsicum',q:'1'},{n:'carrot',q:'2'},{n:'beans',q:'12'},{n:'cabbage',q:'2 cups'},{n:'garlic',q:'4 cloves'},{n:'soy sauce',q:'2 tbsp'},{n:'oil',q:'1 tbsp',s:1}],
      steps:['Cut everything to a similar size before the pan goes on.','Get the wok smoking hot, then add garlic for ten seconds only.','Add the hardest vegetables first, the softest last.','Splash in soy sauce off the heat so the vegetables stay crisp.'] },

    { id:'d4', name:'Baked Salmon with Greens', meal:'dinner', veg:false, time:'25 min', serves:2, pic:'fish', tags:['high-protein','good-fats','veg-forward'],
      ing:[{n:'salmon',q:'2 fillets'},{n:'broccoli',q:'1 head'},{n:'lemon',q:'1'},{n:'garlic',q:'3 cloves'},{n:'olive oil',q:'2 tbsp',s:1},{n:'black pepper',q:'to taste',s:1}],
      steps:['Heat the oven to 200°C.','Rub the fillets with oil, garlic, lemon, salt and pepper.','Bake 12–14 minutes until the flesh just flakes.','Roast or steam the broccoli alongside and squeeze lemon over both.'] },

    { id:'d5', name:'Home-Style Chicken Curry', meal:'dinner', veg:false, time:'45 min', serves:3, pic:'chicken', tags:['high-protein','comfort'],
      ing:[{n:'chicken',q:'700 g'},{n:'onion',q:'3'},{n:'tomato',q:'2'},{n:'yogurt',q:'½ cup'},{n:'ginger',q:'1 inch'},{n:'garlic',q:'5 cloves'},{n:'garam masala',q:'1 tsp',s:1},{n:'oil',q:'3 tbsp',s:1}],
      steps:['Brown the onion slowly and properly — it takes 12 minutes, not 4.','Add ginger-garlic, then tomato, and cook until the oil separates.','Lower the heat and whisk in the yogurt so it does not split.','Add the chicken, cover and simmer 25 minutes; rest before serving.'] },

    { id:'d6', name:'Bhindi Masala', meal:'dinner', veg:true, time:'25 min', serves:2, pic:'greens', tags:['veg-forward','high-fibre'],
      ing:[{n:'okra',q:'400 g'},{n:'onion',q:'2'},{n:'tomato',q:'1'},{n:'coriander',q:'handful'},{n:'turmeric',q:'½ tsp',s:1},{n:'chilli powder',q:'1 tsp',s:1},{n:'oil',q:'3 tbsp',s:1}],
      steps:['Wash and dry the okra completely — any water makes it slimy.','Fry it alone on high heat until the edges char, then lift out.','Soften onion and tomato with the dry spices.','Return the okra, toss once and serve straight away.'] },

    { id:'d7', name:'Soya Chunk Curry', meal:'dinner', veg:true, time:'30 min', serves:3, pic:'curry', tags:['high-protein','budget'],
      ing:[{n:'soya chunks',q:'1½ cups'},{n:'onion',q:'2'},{n:'tomato',q:'3'},{n:'ginger',q:'1 inch'},{n:'garlic',q:'4 cloves'},{n:'garam masala',q:'1 tsp',s:1},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Soak the chunks in hot salted water for 10 minutes, then squeeze dry.','Build the usual onion–ginger–garlic–tomato masala.','Add the chunks with a cup of water and simmer 15 minutes.','They should drink the gravy — add water if it tightens too much.'] },

    { id:'d8', name:'Red Lentil Soup', meal:'dinner', veg:true, time:'30 min', serves:3, pic:'soup', tags:['high-protein','light','one-pot'],
      ing:[{n:'red lentils',q:'1 cup'},{n:'carrot',q:'2'},{n:'onion',q:'1'},{n:'garlic',q:'3 cloves'},{n:'lemon',q:'1'},{n:'cumin',q:'1 tsp',s:1},{n:'olive oil',q:'1 tbsp',s:1}],
      steps:['Soften onion, carrot and garlic in oil with cumin.','Add the rinsed lentils and four cups of water.','Simmer 20 minutes until the lentils have completely broken down.','Blend if you want it smooth, and finish with plenty of lemon.'] },

    { id:'d9', name:'Paneer Tikka Masala', meal:'dinner', veg:true, time:'40 min', serves:3, pic:'paneer', tags:['high-protein','rich'],
      ing:[{n:'paneer',q:'300 g'},{n:'capsicum',q:'1'},{n:'onion',q:'2'},{n:'tomato',q:'4'},{n:'cream',q:'3 tbsp'},{n:'yogurt',q:'½ cup'},{n:'garam masala',q:'1 tsp',s:1}],
      steps:['Marinate paneer and capsicum in spiced yogurt for 30 minutes.','Char them on a hot grill pan until spotted, then set aside.','Cook onion and tomato down and blend to a smooth gravy.','Return the paneer with cream and warm gently — no hard boil.'] },

    { id:'d10', name:'Vegetable Hakka Noodles', meal:'dinner', veg:true, time:'20 min', serves:2, pic:'noodles', tags:['veg-forward','quick'],
      ing:[{n:'noodles',q:'250 g'},{n:'cabbage',q:'2 cups'},{n:'carrot',q:'2'},{n:'capsicum',q:'1'},{n:'spring onion',q:'3'},{n:'soy sauce',q:'2 tbsp'},{n:'garlic',q:'4 cloves'},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Boil the noodles a minute short of the packet time; rinse cold and oil them.','Shred all the vegetables into long, thin strips.','Stir-fry garlic and vegetables on the highest heat you have.','Add the noodles and sauces, tossing rather than stirring.'] },

    { id:'d11', name:'Baingan Bharta', meal:'dinner', veg:true, time:'40 min', serves:3, pic:'curry', tags:['veg-forward','high-fibre','smoky'],
      ing:[{n:'eggplant',q:'1 large'},{n:'onion',q:'2'},{n:'tomato',q:'2'},{n:'garlic',q:'5 cloves'},{n:'green chilli',q:'2'},{n:'coriander',q:'handful'},{n:'oil',q:'2 tbsp',s:1}],
      steps:['Rub the eggplant with oil and roast it directly over a flame until the skin blisters.','Rest it in a covered bowl, then peel and mash roughly.','Fry onion, garlic and chilli, then tomato until jammy.','Fold the eggplant in and cook 10 minutes so the smoke carries through.'] },

    { id:'d12', name:'Kadhi with Rice', meal:'dinner', veg:true, time:'35 min', serves:3, pic:'dal', tags:['comfort','high-protein'],
      ing:[{n:'yogurt',q:'1½ cups'},{n:'gram flour',q:'4 tbsp'},{n:'rice',q:'1 cup'},{n:'curry leaves',q:'10'},{n:'ginger',q:'1 inch'},{n:'cumin',q:'1 tsp',s:1},{n:'turmeric',q:'½ tsp',s:1}],
      steps:['Whisk yogurt, gram flour, turmeric and three cups of water until no lumps remain.','Bring it to a boil stirring constantly, then drop to the barest simmer.','Cook 25 minutes — the raw taste of the flour needs that time to go.','Pour over a tempering of cumin, curry leaves and chilli.'] }
  ];

  /* ---------------------------------------------------------------------------
     SHOP SECTIONS
     Both lists group under these headings, in this order. CAT_HINTS decides
     where an auto-added ingredient lands; an exact name match always beats a
     loose one, so "beans" stays in Produce even though "kidney beans" would
     also loosely match it.
  ----------------------------------------------------------------------------*/
  const CATEGORIES = ['Produce', 'Dairy & Eggs', 'Grains & Bakery', 'Protein', 'Pantry & Spices', 'Frozen', 'Other'];

  const CAT_HINTS = {
    Protein: ['chicken','mutton','salmon','tuna','fish','prawns','soya chunks','tofu','toor dal','moong dal','red lentils','chickpeas','kidney beans','peanut butter','almonds','peanuts','walnuts','cashews','sprouts','sesame paste'],
    'Dairy & Eggs': ['milk','yogurt','paneer','butter','cheese','cream','ghee','eggs'],
    'Grains & Bakery': ['rice','bread','pasta','oats','poha','semolina','wheat flour','gram flour','quinoa','noodles','chapati','idli batter','puffed rice','makhana','sev','flour'],
    Frozen: ['frozen','ice cream','sweet corn'],
    Produce: ['onion','tomato','potato','carrot','spinach','green beans','french beans','peas','capsicum','okra','eggplant','cabbage','lemon','banana','apple','avocado','cucumber','lettuce','coriander','mint','basil','ginger','garlic','green chilli','curry leaves','spring onion','broccoli','coconut','mushroom','beans'],
    'Pantry & Spices': ['oil','salt','turmeric','cumin','mustard seeds','garam masala','chilli powder','chilli flakes','chaat masala','black pepper','soy sauce','tamarind chutney','honey','chia seeds','mayonnaise','bay leaf','cinnamon','vinegar','sugar','tea','coffee']
  };

  /* Which of the two grocery lists a new item joins by default.
     'basics' = the things you buy every week; 'extras' = this week only,
     where ticking an item removes it from the list. */
  const GROCERY_LISTS = [
    { key:'basics', label:'Basics',  hue:'blue',  note:'The weekly regulars. Tick as you pick them up; they stay on the list.' },
    { key:'extras', label:'Extras',  hue:'pink',  note:'One-offs for this week. Tick an item and it comes straight off the list.' }
  ];

  /* ---------------------------------------------------------------------------
     SYNONYMS
     Left side is what someone might type; right side is the name the recipes
     use. Add a line whenever a dish claims you're missing something you have.
  ----------------------------------------------------------------------------*/
  const SYNONYMS = {
    curd:'yogurt', dahi:'yogurt', yoghurt:'yogurt',
    roti:'chapati', chapatti:'chapati', phulka:'chapati', atta:'wheat flour',
    'bell pepper':'capsicum', 'green pepper':'capsicum',
    brinjal:'eggplant', aubergine:'eggplant',
    bhindi:'okra', 'lady finger':'okra', 'ladies finger':'okra',
    cilantro:'coriander', dhania:'coriander', pudina:'mint',
    scallion:'spring onion', 'green onion':'spring onion',
    garbanzo:'chickpeas', chana:'chickpeas', 'kabuli chana':'chickpeas',
    rajma:'kidney beans',
    arhar:'toor dal', tuvar:'toor dal', 'tur dal':'toor dal', 'arhar dal':'toor dal',
    'masoor dal':'red lentils', masoor:'red lentils', lentil:'red lentils',
    moong:'moong dal', 'mung dal':'moong dal',
    aloo:'potato', pyaz:'onion', palak:'spinach', gajar:'carrot',
    besan:'gram flour', sooji:'semolina', rava:'semolina', suji:'semolina',
    'cottage cheese':'paneer', 'flattened rice':'poha',
    'fox nuts':'makhana', 'lotus seeds':'makhana', 'murmura':'puffed rice',
    tahini:'sesame paste', 'til paste':'sesame paste',
    'refined oil':'oil', 'sunflower oil':'oil', 'vegetable oil':'oil', 'mustard oil':'oil',
    jeera:'cumin', haldi:'turmeric', rai:'mustard seeds',
    'chicken breast':'chicken', 'chicken thigh':'chicken',
    'brown rice':'rice', 'basmati rice':'rice', 'white rice':'rice',
    'whole wheat bread':'bread', 'brown bread':'bread',
    peanut:'peanuts', groundnut:'peanuts', corn:'sweet corn'
  };

  /* Stripped before matching, so "fresh coriander" still finds "coriander". */
  const FILLER_WORDS = ['fresh','chopped','sliced','large','small','whole','dried','powder','raw','cooked','tin','tinned','boiled','roasted'];

  /* ---------------------------------------------------------------------------
     ONE-TAP SUGGESTIONS — the chips under each add bar.
  ----------------------------------------------------------------------------*/
  const QUICK_GROCERY = ['Milk','Eggs','Bread','Tomatoes','Onions','Potatoes','Bananas','Spinach','Yogurt','Paneer','Rice','Toor dal','Chicken','Olive oil','Coffee','Oats'];
  const QUICK_PANTRY  = ['Rice','Wheat flour','Toor dal','Chickpeas','Onion','Potato','Tomato','Eggs','Milk','Yogurt','Paneer','Oats','Poha','Pasta','Garlic','Ginger','Carrot','Spinach','Peas','Bread'];

  /* ---------------------------------------------------------------------------
     HABIT TRACKER — [key, label, hue]. Add or remove rows freely; the grid
     and the "habits kept" score resize themselves.
  ----------------------------------------------------------------------------*/
  const HABITS = [
    ['water', 'Eight glasses of water',            'blue'],
    ['veg',   'Vegetables or fruit at every meal', 'green'],
    ['move',  'Thirty minutes of movement',        'pink'],
    ['home',  'Cooked at home',                    'yellow'],
    ['late',  'No eating after 9 pm',              'purple']
  ];

  return {
    DAYS, MEALS, MEAL_HUE, TAGS, RECIPES, CATEGORIES, CAT_HINTS,
    GROCERY_LISTS, SYNONYMS, FILLER_WORDS, QUICK_GROCERY, QUICK_PANTRY, HABITS
  };
})();
