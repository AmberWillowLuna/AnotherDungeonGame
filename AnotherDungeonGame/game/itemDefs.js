// Consumable items (not weapons, not trinkets). Pure data - change freely.
//   img: picture, relative to public/assets/
//   kind: 'food' | 'healing' | 'firewood'
//   heal: HP restored.  heal_dice: also add 1d<N>  (healing potion = 2 + 1d6)
const items = {
  firewood:       { img: 'items/firewood.png', name: 'Firewood',       kind: 'firewood', cost: 3 },   // price is a placeholder
  bread:          { img: 'items/bread.png', name: 'Bread',          kind: 'food',     heal: 1, cost: 2 },
  porkchop:       { img: 'items/porkchop.png', name: 'Porkchop',       kind: 'food',     heal: 3, cost: 5 },
  rabbit_stew:    { img: 'items/rabbit_stew.png', name: 'Rabbit stew',    kind: 'food',     heal: 5, cost: 7 },
  medkit:         { img: 'items/medkit.png', name: 'Medkit',         kind: 'healing',  heal: 6, cost: 8 },
  healing_potion: { img: 'items/healing_potion.png', name: 'Healing potion', kind: 'healing',  heal: 2, heal_dice: 6, cost: 6 },
};

// a merchant carries items from two of these three groups
const CATEGORIES = {
  firewood: ['firewood'],
  food:     ['bread', 'porkchop', 'rabbit_stew'],
  healing:  ['medkit', 'healing_potion'],
};

module.exports = { items, CATEGORIES };
