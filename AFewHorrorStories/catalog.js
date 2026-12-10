// What the shop sells. Pure data - change it freely.
// The browser only sends an id ("potion"), the SERVER looks up the price here.
module.exports = {
  items: {
    potion: { name: 'Healing potion', price: 10 },
    bomb:   { name: 'Bomb',           price: 25 },
    rope:   { name: 'Rope',           price: 5 },
  },
  perks: {
    lucky: { name: 'Lucky', price: 100, description: 'Better chests' },
    tough: { name: 'Tough', price: 150, description: '+1 max HP' },
    fast:  { name: 'Fast',  price: 120, description: 'Move faster' },
  },
  MAX_ACTIVE_PERKS: 2,
};
