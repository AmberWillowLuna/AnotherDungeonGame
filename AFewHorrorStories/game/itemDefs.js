// Consumable items (not weapons, not trinkets). Pure data - change freely.
//   kind: 'food' | 'healing' | 'firewood'
//   heal: HP restored.  heal_dice: also add 1d<N>  (healing potion = 2 + 1d6)
const items = {
    firewood: { name: 'Firewood', kind: 'firewood', cost: 3 },   // price is a placeholder
    bread: { name: 'Bread', kind: 'food', heal: 1, cost: 2 },
    porkchop: { name: 'Porkchop', kind: 'food', heal: 3, cost: 5 },
    rabbit_stew: { name: 'Rabbit stew', kind: 'food', heal: 5, cost: 7 },
    medkit: { name: 'Medkit', kind: 'healing', heal: 6, cost: 8 },
    healing_potion: { name: 'Healing potion', kind: 'healing', heal: 2, heal_dice: 6, cost: 6 },
};

// a merchant carries items from two of these three groups
const CATEGORIES = {
    firewood: ['firewood'],
    food: ['bread', 'porkchop', 'rabbit_stew'],
    healing: ['medkit', 'healing_potion'],
};

module.exports = { items, CATEGORIES };