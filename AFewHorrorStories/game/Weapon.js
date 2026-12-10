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
    get power() { return this.isBroken ? 0 : this.def.power; }
    get isBroken() { return this.durability <= 0; }

    wearDown() { if (this.durability > 0) this.durability -= 1; }

    toClient() { return { name: this.name, type: this.type, durability: this.durability }; }
}
module.exports = Weapon;