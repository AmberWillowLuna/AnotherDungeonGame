const defs = require('./defs');

class Weapon {
    constructor(defId) {
        if (!defs.weapons[defId]) throw new Error('Unknown weapon ' + defId);
        this.defId = defId;
        this.durability = this.def.maxDurability;
    }
    get def() { return defs.weapons[this.defId]; }
    get name() { return this.def.name; }
    get type() { return this.def.type; }
    get power() { return this.def.power; }
    get maxDurability() { return this.def.maxDurability; }   // the "starting" durability
    get verb() { return 'Wield'; }                          // button text in the inventory

    // gives durability back (never above the starting value). Returns how much it really gave.
    repair(amount) {
        const before = this.durability;
        this.durability = Math.min(this.maxDurability, this.durability + amount);
        return this.durability - before;
    }
    label() { return `${this.name} (${this.type}, power ${this.power}, durability ${this.durability}/${this.maxDurability})`; }

    // Call once per swing. Returns true if the weapon BROKE.
    // While durability > 0 it just wears down. At 0 every swing risks breaking it.
    use(breakChance, rng = Math.random) {
        if (this.durability > 0) { this.durability -= 1; return false; }
        return rng() < breakChance;
    }

    toClient() { return { name: this.name, type: this.type, power: this.power, durability: this.durability }; }
}
module.exports = Weapon;