'use strict';
/* The shop's 7 main categories and a starter set of products for each one (v2.3).
   Added once by the content upgrade (server.js -> migrateRaw). Existing products / categories are never removed or changed;
   prices and names are only a starting point - edit or delete them in Admin -> Products. */

const MAIN_CATEGORIES = [
  { id: 'utensils',   name: 'Utensils',    ta: 'பாத்திரங்கள்',          icon: '🍲' },
  { id: 'plastic',    name: 'Plastic',     ta: 'பிளாஸ்டிக் பொருட்கள்',  icon: '🪣' },
  { id: 'kitchen',    name: 'Kitchenware', ta: 'சமையலறை பொருட்கள்',     icon: '🍳' },
  { id: 'gifts',      name: 'Gift',        ta: 'பரிசுப் பொருட்கள்',      icon: '🎁' },
  { id: 'toys',       name: 'Toys',        ta: 'பொம்மைகள்',             icon: '🧸' },
  { id: 'stationery', name: 'Stationery',  ta: 'எழுதுபொருட்கள்',        icon: '✏️' },
  { id: 'fancy',      name: 'Fancy',       ta: 'ஃபேன்சி பொருட்கள்',     icon: '💍' },
];

/* [name, Tamil name, price, mrp, short line, description] */
const P = {
  utensils: [
    ['Stainless steel idli cooker, 4 plates', 'ஸ்டெயின்லெஸ் இட்லி குக்கர் (4 தட்டு)', 899, 1099, '16 idlis · steel lid', 'Heavy-gauge steel idli cooker with 4 plates. Makes 16 soft idlis at a time.'],
    ['Steel tiffin box, 3 tier', 'ஸ்டீல் டிபன் பாக்ஸ் (3 அடுக்கு)', 349, 429, 'Leak-proof clip lock', 'Three-tier steel tiffin carrier with a carry handle. Easy to clean and long lasting.'],
    ['Steel dinner plates, set of 6', 'ஸ்டீல் தட்டு (6 எண்ணம்)', 399, 499, 'Thick rim · mirror finish', 'Strong steel plates with a thick rim. Set of 6 for daily use.'],
    ['Steel tumblers, set of 6', 'ஸ்டீல் டம்ளர் (6 எண்ணம்)', 249, 299, '250 ml each', 'Smooth-edge steel tumblers for water, tea and coffee.'],
    ['Brass pooja lamp (kuthuvilakku)', 'பித்தளை குத்துவிளக்கு', 399, 499, 'For pooja room', 'Traditional brass lamp with a heavy base. Polished finish.'],
    ['Aluminium pressure cooker, 5 L', 'அலுமினிய பிரஷர் குக்கர் 5 லிட்டர்', 1099, 1349, 'Outer lid · gas & induction', 'Strong 5 litre pressure cooker with safety valve and gasket.'],
    ['Steel cooking vessel set with lid, 3 pcs', 'ஸ்டீல் சமையல் பாத்திரம் மூடியுடன் (3)', 799, 999, 'Small · medium · large', 'Three steel vessels with lids for everyday cooking.'],
    ['Steel kadai with handles, 2 L', 'ஸ்டீல் கடாய் (2 லிட்டர்)', 549, 679, 'Thick base', 'Thick-bottom steel kadai for frying and curries.'],
    ['Steel water bottle, 1 L', 'ஸ்டீல் தண்ணீர் பாட்டில் 1 லிட்டர்', 299, 379, 'Rust-free', 'Single-wall steel bottle with a tight cap. Safe for the whole family.'],
    ['Steel storage containers, set of 5', 'ஸ்டீல் டப்பா செட் (5)', 599, 749, 'Airtight lids', 'Five steel containers with airtight lids for rice, dal and snacks.'],
  ],
  plastic: [
    ['Plastic mug, 1 L', 'பிளாஸ்டிக் மக் 1 லிட்டர்', 39, 49, 'Bathroom & kitchen', 'Sturdy plastic mug with a comfortable handle.'],
    ['Plastic water jug with lid, 2 L', 'பிளாஸ்டிக் ஜக் மூடியுடன் 2 லிட்டர்', 129, 159, 'Easy pour', 'Water jug with lid. Fits in the fridge door.'],
    ['Plastic stool', 'பிளாஸ்டிக் ஸ்டூல்', 199, 249, 'Strong · light weight', 'Light but strong stool for home and shop use.'],
    ['Laundry basket with lid', 'துணி கூடை மூடியுடன்', 299, 379, '40 L', 'Large laundry basket with a snug lid and handles.'],
    ['Dustbin with lid, 10 L', 'குப்பைத் தொட்டி மூடியுடன் 10 லிட்டர்', 179, 219, 'Push-open lid', 'Easy-clean dustbin with a push lid.'],
    ['Fridge bottles, set of 4', 'ஃபிரிட்ஜ் பாட்டில் (4 எண்ணம்)', 249, 299, '1 L each', 'Four plastic bottles for chilled water. Fits in the fridge door.'],
    ['Plastic tub with handles, 30 L', 'பிளாஸ்டிக் டப் 30 லிட்டர்', 249, 299, 'For bath & laundry', 'Wide tub with two handles. Strong and long lasting.'],
  ],
  kitchen: [
    ['Induction cooktop, 2000 W', 'இண்டக்சன் ஸ்டவ் 2000 W', 1999, 2799, 'Touch panel · auto-off', 'Energy-saving induction cooktop with preset menus and a safety cut-off.'],
    ['Non-stick dosa tawa, 28 cm', 'நான்-ஸ்டிக் தோசைக்கல் 28 செ.மீ', 985, 1299, 'Induction base', 'Non-stick dosa tawa with a flat induction base. Uses less oil.'],
    ['Non-stick frying pan, 24 cm', 'நான்-ஸ்டிக் வாணலி 24 செ.மீ', 499, 629, 'Cool-touch handle', 'Non-stick fry pan for eggs, omelettes and shallow frying.'],
    ['Kitchen knife set, 3 pcs', 'சமையலறை கத்தி செட் (3)', 199, 249, 'Stainless blades', 'Three sharp stainless knives for cutting vegetables, fruits and meat.'],
    ['Hot-pack casserole set, 3 pcs', 'ஹாட் பேக் கேசரோல் செட் (3)', 599, 749, 'Keeps food warm', 'Insulated casseroles that keep chapatis and rice warm for hours.'],
    ['Masala box, 7 in 1', 'மசாலா டப்பா (7 அறை)', 299, 379, 'With 7 spoons', 'Round masala box with seven small containers and spoons.'],
    ['Chapathi board and rolling pin set', 'சப்பாத்தி கட்டை மற்றும் உருட்டுக்கட்டை', 349, 429, 'Smooth finish', 'Wooden board with a rolling pin for soft, round chapathis.'],
    ['Lunch box with spoon', 'லஞ்ச் பாக்ஸ் ஸ்பூனுடன்', 179, 229, '2 containers', 'Leak-proof lunch box with two containers and a spoon.'],
  ],
  gifts: [
    ['Photo frame, 6 x 8 inch', 'போட்டோ பிரேம் 6 x 8', 249, 299, 'Table & wall', 'Neat photo frame that can stand on a table or hang on a wall.'],
    ['Decorative wall clock', 'அலங்கார சுவர் கடிகாரம்', 399, 499, 'Silent movement', 'Stylish wall clock with a silent sweep movement.'],
    ['Couple coffee mug gift set', 'ஜோடி காபி மக் பரிசு செட்', 299, 379, '2 mugs · gift box', 'Two printed ceramic mugs in a gift box.'],
    ['Ganesha idol, 6 inch', 'விநாயகர் சிலை 6 அங்குலம்', 349, 449, 'Gold finish', 'Beautiful Ganesha idol, a lovely gift for housewarming and festivals.'],
    ['Artificial flowers with vase', 'செயற்கை பூக்கள் குவளையுடன்', 249, 299, 'Home decor', 'Colourful flower bunch with a vase. Needs no watering.'],
    ['Teddy bear, 12 inch', 'டெடி பியர் 12 அங்குலம்', 299, 399, 'Soft & cuddly', 'Soft teddy bear, a favourite gift for children.'],
    ['Gift wrapping paper, 20 sheets', 'கிஃப்ட் ராப்பிங் பேப்பர் (20)', 99, 129, 'Assorted prints', 'Assorted wrapping sheets for birthdays and festivals.'],
  ],
  toys: [
    ['Building blocks, 100 pcs', 'பில்டிங் பிளாக்ஸ் (100)', 249, 329, 'Bright colours', 'Colourful blocks that help children build and learn.'],
    ['Kids cricket set', 'குழந்தைகள் கிரிக்கெட் செட்', 299, 399, 'Bat · ball · stumps', 'Light bat, ball and stumps for children.'],
    ['Doll with dress', 'உடையுடன் பொம்மை', 249, 329, '12 inch', 'Pretty doll with a colourful dress.'],
    ['Kitchen play set', 'கிச்சன் விளையாட்டு செட்', 349, 449, '24 pieces', 'Little pots, pans and spoons for role play.'],
    ['Jigsaw puzzle, 100 pcs', 'ஜிக்சா புதிர் (100)', 149, 199, 'Ages 5+', 'Fun picture puzzle to build with the family.'],
    ['Battery toy train', 'பேட்டரி ரயில் பொம்மை', 399, 499, 'Lights & sound', 'Toy train that runs on its track with lights and sound.'],
    ['Water gun (pichkari)', 'தண்ணீர் துப்பாக்கி', 99, 129, 'Holi & summer', 'Large water gun with a big tank.'],
    ['Rubber balls, set of 3', 'ரப்பர் பந்து (3)', 99, 129, 'Bouncy', 'Three bouncy balls in different sizes.'],
  ],
  stationery: [
    ['Ball pens, pack of 10', 'பால் பேனா (10)', 80, 100, 'Smooth writing', 'Ten smooth blue ball pens in a pack.'],
    ['Long notebook, 200 pages', 'நோட்டுப் புத்தகம் 200 பக்கம்', 55, 70, 'Ruled', 'Ruled long notebook with a hard cover.'],
    ['Geometry box', 'ஜியோமெட்ரி பாக்ஸ்', 120, 150, 'Full set', 'Compass, divider, scale and more in a strong box.'],
    ['Colour pencils, 24 shades', 'கலர் பென்சில் (24)', 149, 189, 'Bright shades', 'Twenty-four bright colour pencils for school and art.'],
    ['Sketch pens, pack of 12', 'ஸ்கெட்ச் பேனா (12)', 99, 129, 'Washable', 'Twelve colour sketch pens with fine tips.'],
    ['School bag, 25 L', 'ஸ்கூல் பேக் 25 லிட்டர்', 499, 649, 'Padded straps', 'Roomy school bag with padded straps and a water-bottle pocket.'],
    ['Calculator, 12 digit', 'கால்குலேட்டர் 12 இலக்கம்', 199, 249, 'Big display', 'Easy-to-read 12 digit calculator for shop and school.'],
    ['Glue stick and sticky notes combo', 'கோந்து குச்சி மற்றும் ஸ்டிக்கி நோட்ஸ்', 79, 99, 'Office & school', 'Glue stick with sticky note pads.'],
  ],
  fancy: [
    ['Hair clips set, 12 pcs', 'ஹேர் கிளிப் செட் (12)', 49, 79, 'Assorted colours', 'Pretty hair clips in assorted colours.'],
    ['Glass bangles box, 12 pcs', 'கண்ணாடி வளையல் பெட்டி (12)', 99, 149, 'Festival colours', 'Shiny glass bangles in a box for festivals and functions.'],
    ['Fancy earrings, 3 pairs', 'ஃபேன்சி கம்மல் (3 ஜோடி)', 89, 129, 'Light weight', 'Three pairs of light, fashionable earrings.'],
    ['Scrunchies, pack of 12', 'ஸ்க்ரஞ்சி ஹேர் பேண்ட் (12)', 99, 149, 'Soft fabric', 'Soft hair scrunchies in many colours.'],
    ['Necklace and earring set', 'நெக்லஸ் மற்றும் கம்மல் செட்', 249, 349, 'Party wear', 'Eye-catching necklace set with matching earrings.'],
    ['Bindi packet, 12 cards', 'ஸ்டிக்கர் பொட்டு (12 அட்டை)', 20, 30, 'Assorted', 'Stick-on bindis in assorted shapes and colours.'],
    ['Ladies handbag', 'பெண்கள் கைப்பை', 399, 549, 'Zip · 2 pockets', 'Stylish handbag with a zip and inner pockets.'],
    ['Silver anklets (kolusu), pair', 'வெள்ளி நிற கொலுசு (ஜோடி)', 149, 199, 'With bells', 'Light anklets with tiny bells.'],
    ['Comb and mirror set', 'சீப்பு மற்றும் கண்ணாடி செட்', 79, 109, 'Travel size', 'Handy comb and mirror set for the purse.'],
  ],
};

/* Adds the main categories (first, in this order) and the starter products. Safe to run on any content: nothing is removed. */
function addMainCatalog(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const cats = Array.isArray(raw.categories) ? raw.categories : [];
  const byId = new Map(cats.map(c => [c && c.id, c]));
  const main = MAIN_CATEGORIES.map(m => {
    const old = byId.get(m.id);
    return { ...(old || {}), id: m.id, name: m.name, ta: m.ta, icon: m.icon, visible: !(old && old.visible === false) };
  });
  const mainIds = new Set(MAIN_CATEGORIES.map(m => m.id));
  raw.categories = main.concat(cats.filter(c => c && !mainIds.has(c.id)));   /* the old extra categories (Cleaning, Home & Umbrellas) stay after the 7 main ones */
  const prods = Array.isArray(raw.products) ? raw.products : [];
  const have = new Set(prods.map(p => p && p.id));
  const now = Date.now();
  let n = 0;
  for (const m of MAIN_CATEGORIES) {
    (P[m.id] || []).forEach((r, i) => {
      const id = 'm-' + m.id + '-' + String(i + 1).padStart(2, '0');
      if (have.has(id)) return;
      prods.push({ id, name: r[0], nameTa: r[1], subtitle: r[4], category: m.id, price: r[2], mrp: r[3], unit: '', badge: '', description: r[5], descriptionTa: '', retail: true, wholesale: true, wholesaleNote: '', featured: i === 0, visible: true, images: [], createdAt: now - (n++) , inStock: true });
    });
  }
  raw.products = prods;
  return raw;
}
module.exports = { MAIN_CATEGORIES, addMainCatalog };
