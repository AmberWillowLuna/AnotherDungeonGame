const defs = require('./defs');
const { describeBonuses } = require('./labels');

class Trinket {
  constructor(defId) {
    if (!defs.trinkets[defId]) throw new Error('Unknown trinket ' + defId);
    this.defId = defId;
  }
  get def()   { return defs.trinkets[this.defId]; }
  get name()  { return this.def.name; }
  get type()  { return this.def.type; }
  get bonus() { return this.def.bonus; }
  get img()   { return this.def.img || null; }
  get verb()  { return 'Wear'; }

  // The player recalculates its stats from the worn trinkets (see Player.stat),
  // so these only need to do extra things, if you ever want any.
  wear(player)   {}
  unwear(player) {}

  describe() { return describeBonuses(this.bonus); }          // ['+2 power', ...]
  label()    { const d = this.describe(); return d.length ? `${this.name} (${d.join(', ')})` : this.name; }

  toClient() { return { name: this.name, type: this.type, img: this.img, label: this.label() }; }
}
module.exports = Trinket;
