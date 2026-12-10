const defs = require('./defs');

class Enemy {
    constructor(defId) {
        if (!defs.enemies[defId]) throw new Error('Unknown enemy ' + defId);
        this.defId = defId;
        this.hp = this.def.hp;
    }
    get def() { return defs.enemies[this.defId]; }
    get name() { return this.def.name; }
    get kind() { return this.def.kind; }
    get isBoss() { return !!this.def.boss; }
    get isDead() { return this.hp <= 0; }
    get damage() { return this.def.damage; }
    get weakTo() { return defs.WEAKNESS[this.kind]; }

    // power the player has to beat, depending on the weapon type used
    powerAgainst(weaponType) {
        return this.def.power - (weaponType === this.weakTo ? defs.TYPE_BONUS : 0);
    }

    // picks a random enemy definition (boss or normal)
    static random(boss = false, rng = Math.random) {
        const ids = Object.keys(defs.enemies).filter((id) => !!defs.enemies[id].boss === boss);
        return new Enemy(ids[Math.floor(rng() * ids.length)]);
    }

    // the client sees only what it needs to draw. No power - the player has to guess :)
    toClient() { return { name: this.name, icon: this.def.icon, kind: this.kind, hp: this.hp, boss: this.isBoss }; }
}
module.exports = Enemy;