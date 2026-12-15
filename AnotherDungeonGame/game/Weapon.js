const defs = require('./defs');

class Weapon {
  constructor(defId) {
    if (!defs.weapons[defId]) throw new Error('Unknown weapon ' + defId);
    this.defId = defId;
    this.durability = this.def.maxDurability;
    this.maxDur = this.def.maxDurability;   // can go down (weird pond), so it lives on the weapon
    this.boost = 0;                         // extra power for the next battle (weird pond)
  }
  get def()   { return defs.weapons[this.defId]; }
  get name()  { return this.def.name; }
  get type()  { return this.def.type; }
  get power() { return this.def.power; }
  get img()   { return this.def.img || null; }             // picture, relative to public/assets/
  get maxDurability() { return this.maxDur; }              // the "starting" durability of THIS weapon
  get verb()  { return 'Wield'; }                          // button text in the inventory

  // gives durability back (never above the starting value). Returns how much it really gave.
  repair(amount) {
    const before = this.durability;
    this.durability = Math.min(this.maxDurability, this.durability + amount);
    return this.durability - before;
  }
  // weird pond: +power for one battle, costs 1 durability and 1 max durability. Returns an error STRING or nothing.
  boostUp(power) {
    if (this.durability < 1 || this.maxDur < 2) return 'Your weapon is too worn for that';
    this.durability -= 1; this.maxDur -= 1; this.boost += power;
  }
  label() { return `${this.name} (${this.type}, power ${this.power}${this.boost ? `+${this.boost}` : ''}, durability ${this.durability}/${this.maxDurability})`; }

  // Call once per swing. Returns true if the weapon BROKE.
  // While durability > 0 it just wears down. At 0 every swing risks breaking it.
  use(breakChance, rng = Math.random) {
    if (this.durability > 0) { this.durability -= 1; return false; }
    return rng() < breakChance;
  }

  toClient() { return { name: this.name, img: this.img, type: this.type, power: this.power, boost: this.boost, durability: this.durability }; }
}
module.exports = Weapon;
