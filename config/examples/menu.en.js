/*
 * English example menu for "New Year Table" — a New Year's Eve party table.
 * Use it with:  MENU_FILE=config/examples/menu.en.js npm start
 *         or:   docker run -e MENU_FILE=/app/config/examples/menu.en.js …
 * Copy it to config/menu.js (or your own CONFIG_DIR) to customise it. Format: docs/menu.md
 *
 * Rows:  image|Name|Description|Subgroup
 *        +Option|Description|image          ← lines starting with "+" are options of the dish above
 * Votes are tied to a dish's position in its category: once voting has started,
 * only add new dishes at the end of a category.
 */
window.NAKR = {
  lang: 'en',
  site: 'Party Table',
  title: 'New Year’s Eve Table',
  date: 'December 31',
  intro: 'The leaders of each category are on the table. It changes with every new vote.',
  footer: 'New Year’s Eve. Votes and voter names are visible to everyone with the link.',
  extraVote: true,
  badgeNew: [],
  categories: [
{id:'salads',name:'Salads',places:3,c:'#f6d38a',blurb:'Classics and something new. Pick up to 4, the top 3 make it to the table.',rows:`
0|Olivier salad|
+With bologna (classic)|Potatoes, carrots, peas, pickles, egg, bologna, mayonnaise
+With chicken|Chicken breast, potatoes, peas, carrots, pickles, egg, mayonnaise
+With salmon|Salmon, egg, cucumber, potatoes, peas, dill, yogurt
4|Herring under a fur coat|Herring layered with potatoes, beetroot, carrots, egg and mayonnaise
6|Caesar salad|
+With chicken|Romaine, chicken, parmesan, croutons, Caesar dressing|6
+With shrimp|Shrimp, romaine, croutons, parmesan, cherry tomatoes|g6-8
+With salmon|Lightly cured salmon, romaine, parmesan, croutons|g6-9
7|Mimosa salad|Canned fish, carrots, potatoes, egg, onion, mayonnaise
9|Crab stick salad|Crab sticks, sweet corn, egg, fresh cucumber, mayonnaise
8|Greek salad|Tomatoes, cucumber, bell pepper, olives, feta, red onion, olive oil
10|Vinaigrette|Beetroot, potatoes, carrots, sauerkraut, pickles, peas
49|Chicken and pineapple salad|Chicken, pineapple, cheese, walnuts, mayonnaise
48|Shrimp and avocado|Shrimp, avocado, cherry tomatoes, greens, lime, olive oil
g5-1|Mango and shrimp|Mango, shrimp, avocado, cilantro, lime
50|Roast beef salad|Beef, arugula, cherry tomatoes, parmesan, mustard dressing
g1-6|Caprese|Tomatoes, mozzarella, basil, olive oil, pesto
g1-3|Waldorf salad|Apple, celery, walnuts, grapes, yogurt
g1-12|Niçoise|Tuna, egg, potatoes, green beans, tomatoes, olives
g1-10|Beetroot and feta|Roasted beetroot, feta, greens, pine nuts, balsamic`},
{id:'wraps',name:'Lavash rolls',places:2,c:'#f1d9a6',kicker:'Lavash roll',blurb:'Thin flatbread rolls with different fillings. Pick up to 3, the top 2 make it.',rows:`
32|Salmon roll|
+Salmon, cream cheese, cucumber, dill||32
+Salmon, egg, cheese spread, spring onion||g10-3
33|Chicken roll|
+Smoked chicken, Korean carrots, cream cheese||33
+Chicken, mushrooms, cheese spread, onion||g10-5
34|Ham roll|Ham, cheese, garlic, herbs
g10-12|Cheese roll|Cheese, garlic, dill, mayonnaise`},
{id:'sandwiches',name:'Sandwiches and bruschetta',places:3,c:'#e9c58f',blurb:'Open sandwiches and bruschetta. Pick up to 4, the top 3 make it.',subs:['Sandwiches','Bruschetta'],rows:`
z3|Sprat sandwiches|Sprats, tomato, egg, dill|Sandwiches
40|Red caviar sandwiches|Red caviar, butter|Sandwiches
1|Salmon sandwiches|Salmon, cream cheese, dill|Sandwiches
42|Hot sandwiches|Ham, tomato, melted cheese|Sandwiches
g4-9|Avocado toast|
+With egg|Avocado, egg, lemon|g4-9
+With shrimp|Avocado, shrimp, lime|g8-15
36|Tomato bruschetta|Tomatoes, basil, garlic, olive oil|Bruschetta
38|Prosciutto bruschetta|Prosciutto, pear, arugula|Bruschetta
39|Shrimp bruschetta|Shrimp, avocado, lime|Bruschetta
37|Mushroom bruschetta|Mushrooms, cream cheese, thyme|Bruschetta`},
{id:'tartlets',name:'Tartlets',places:2,c:'#f2c98a',kicker:'Tartlets',blurb:'Pick up to 3 fillings, the top 2 make it.',rows:`
z4|Salmon tartlets|Lightly cured salmon, cream cheese, cucumber
5|Red caviar tartlets|Red caviar, cream cheese, dill
g3-16|Crab tartlets|Crab sticks, corn, egg
g4-2|Mushroom julienne tartlets|Mushrooms, cream, parmesan`},
{id:'mains',name:'Mains',places:2,c:'#d9a070',blurb:'Two hot meat dishes. Pick up to 3, the top 2 make it.',rows:`
g2-4|Pulled pork|
+In barbecue sauce|Pork shoulder slow-cooked for 6–8 hours, barbecue sauce|g2-4
+Braised in beer with onions|Pork shoulder, dark beer, onions, caraway|g6-10
g2-5|Honey-mustard glazed ham|Pork leg, honey, mustard, cloves, slow-roasted
g2-6|Bavarian pork knuckle|Pork knuckle, braised sauerkraut, mustard
g2-7|Braised beef|
+Beef cheeks in red wine|Beef cheeks, red wine, carrots, onion, thyme|g2-7
+Beef bourguignon|Beef, wine, mushrooms, bacon, shallots|g6-14
23|French-style baked meat|Pork, onion, tomato, cheese, mayonnaise
2|Roast chicken|Whole chicken, potatoes, garlic, paprika, rosemary
g2-9|Roast beef|Beef tenderloin, pink in the middle, horseradish sauce
56|Steaks|
+Beef|Beef, rosemary, butter, garlic
+Pork|Pork neck, rosemary, garlic
57|Barbecue wings|Chicken wings, barbecue sauce, paprika
g8-16|Turkey with cranberry sauce|Turkey breast, cranberry sauce, thyme
g2-15|Beef Wellington|Beef tenderloin, mushrooms, prosciutto, puff pastry
g3-3|Lasagna|
+Beef bolognese|Pasta, ground beef, tomatoes, béchamel, mozzarella|g3-3
+Chicken and mushroom|Pasta, chicken, mushrooms, béchamel, mozzarella|g7-2
g3-5|Shashlik (skewers)|
+Pork|Pork neck, onions, spices|g3-5
+Chicken|Chicken thigh, bell pepper, spicy marinade|g4-14
+Lamb|Lamb, onions, cumin, cilantro|g7-3`},
{id:'sides',name:'Side dish',places:1,c:'#e8cf8a',blurb:'One side for the mains. Pick up to 2, the winner makes it.',rows:`
20|Potato wedges|Roasted wedges, rosemary, paprika, garlic
g4-15|Mashed potatoes|Potatoes, milk, butter
g5-5|New potatoes with dill|New potatoes, dill, butter
21|Potato gratin|Potatoes, cream, nutmeg, cheese
19|Grilled vegetables|Peppers, zucchini, eggplant, mushrooms, onion
g4-16|Ratatouille|Zucchini, eggplant, tomato, pepper, basil
g5-7|Roasted pumpkin|Pumpkin, spices, honey, thyme
g5-8|Green beans with almonds|Green beans, garlic, almonds
g5-11|Mushroom risotto|Arborio rice, porcini, parmesan, butter`},
{id:'desserts',name:'Dessert',places:1,c:'#e9b9a0',blurb:'One easy dessert, no complicated baking. Pick up to 2, the winner makes it.',rows:`
d1|Tiramisu|Ladyfingers, mascarpone, coffee, cocoa. No baking
e12|No-bake cheesecake|Biscuits, cream cheese, cream, strawberries
e2|Panna cotta|
+With raspberry|Cream, vanilla, raspberry sauce|e2
+With strawberry jelly|Cream layer, strawberry jelly|e8
e15|Mango trifle|Sponge, cream, mango, in glasses
e5|Chocolate mousse|Chocolate, cream, in glasses
d5|Coconut balls|Coconut flakes, condensed milk, almonds
e13|Chocolate-dipped strawberries|Strawberries, dark chocolate
e4|Fruit skewers with chocolate|Strawberries, banana, kiwi, pineapple, chocolate
d9|Baked apples with nuts|Apples, walnuts, honey, cinnamon
d7|Profiteroles|Choux buns, cream, chocolate sauce
e7|Meringue with cream and blueberries|Meringue, whipped cream, berries
e11|Banana split|Banana, three scoops of ice cream, nuts, chocolate`},
{id:'starters',name:'Starters',places:2,c:'#f0a98f',blurb:'Finger food and starters that aren’t salads or sandwiches. Pick up to 3, the top 2 make it.',rows:`
12|Cheese board|Brie, cheddar, gouda, grapes, nuts, honey
g5-12|Baked camembert|Camembert, honey, thyme, baguette, nuts
13|Charcuterie board|Cold cuts, salami, prosciutto, greens
53|Pickles|Crunchy cucumbers, tomatoes, sauerkraut
54|Vegetable platter|Cucumbers, tomatoes, bell peppers, fresh herbs
g5-16|Hummus with vegetables|Chickpeas, tahini, lemon, garlic, crudités
52|Tempura shrimp|Tiger shrimp, batter, lemon, sweet chili
g6-1|Garlic butter shrimp|Shrimp, butter, lemon, parsley, garlic
g6-2|Calamari rings|Squid, crispy batter, tartar sauce
g3-11|Stuffed mushrooms|Mushrooms, chicken, cream cheese, garlic
g6-6|Fish platter|Salmon, butterfish, smoked mackerel, lemon
g3-14|Antipasti|Sun-dried tomatoes, olives, parmesan, prosciutto, artichokes
g3-15|Prunes wrapped in bacon|Prunes, bacon, almonds
47|Canapés|
+Salami, cheese, olive, cherry tomato||47
+Mozzarella, cherry tomato, basil||15
+Ham, cheese, cucumber||g7-9
+Salmon, cream cheese, cucumber||g7-10
+Shrimp, avocado, cucumber||g7-11
+Cheese, grape, walnut||g7-12
46|Deviled eggs|
+Classic|Yolk, mustard, mayonnaise, paprika|46
+With red caviar|Red caviar, cream cheese|g7-16
55|Sushi rolls|
+Philadelphia|Salmon, cream cheese, cucumber|g7-4
+California|Crab, avocado, tobiko|g7-5
+Baked crab|Baked crab, cheese, spicy sauce|g7-8`},
{id:'fruit',name:'Fruit',places:3,c:'#f5c26b',blurb:'Fruit platters. Pick up to 4, the top 3 make it.',rows:`
p1|Pomelo|Peeled pink pomelo segments
p2|Shine Muscat grapes|Large green grapes with a muscat flavour
f1|Mandarins|New Year’s Eve isn’t the same without them
f3|Pineapple|Sliced
f11|Pomegranate|Seeds and wedges
f8|Persimmon|Sweet, in wedges
f4|Kiwi|Sliced into rounds
f9|Strawberries|Fresh, whole
f12|Mango|Hedgehog cut
f16|Oranges|Sliced into rounds
f7|Black grapes|A big dark bunch
f10|Blueberries|Fresh berries
f15|Lychee|Peeled and in the shell`}
  ],
};
