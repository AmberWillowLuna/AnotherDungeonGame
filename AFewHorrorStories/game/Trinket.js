const defs = require('./defs');

class Trinket {
    constructor(defId) {
        if (!defs.trinkets[defId]) throw new Error('Unknown trinket ' + defId);
        this.defId = defId;
    }
    get def() { return defs.trinkets[this.defId]; }
    get name() { return this.def.name; }
    get type() { return this.def.type; }
    get bonus() { return this.def.bonus; }

    // The player recalculates its stats from the worn trinkets (see Player.stat),
    // so these only need to do extra things, if you ever want any.
    wear(player) { }
    unwear(player) { }

    toClient() { return { name: this.name, type: this.type }; }
}
module.exports = Trinket;