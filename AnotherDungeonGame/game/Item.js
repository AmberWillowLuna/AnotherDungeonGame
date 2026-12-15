const { items } = require('./itemDefs');

// Food, healing items and firewood. Lives in a player's inventory.
class Item {
  constructor(defId) {
    if (!items[defId]) throw new Error('Unknown item ' + defId);
    this.defId = defId;
  }
  get def()   { return items[this.defId]; }
  get name()  { return this.def.name; }
  get kind()  { return this.def.kind; }
  get cost()  { return this.def.cost; }
  get img()   { return this.def.img || null; }
  get verb()  { return this.kind === 'firewood' ? null : 'Use'; }   // button text in the inventory

  healAmount(rng = Math.random) {
    const d = this.def;
    return (d.heal || 0) + (d.heal_dice ? 1 + Math.floor(rng() * d.heal_dice) : 0);
  }

  label() {
    const d = this.def;
    if (this.kind === 'firewood') return `${this.name} (for camping)`;
    return `${this.name} (heals ${d.heal}${d.heal_dice ? `+1d${d.heal_dice}` : ''})`;
  }
}
module.exports = Item;
