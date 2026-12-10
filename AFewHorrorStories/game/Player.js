const Weapon = require('./Weapon');

const TRINKET_SLOTS = 3;

class Player {
    constructor(key, name) {
        this.key = key;          // login key (same as in lobbies.js)
        this.name = name;
        this.baseMaxHp = 8;
        this.hp = this.baseMaxHp;
        this.gold = 0;
        this.braveness = 0; //stat that will level up when u kill enemies
        //makes harder enemies spawn

        this.trinkets = new Array(TRINKET_SLOTS).fill(null);  // worn trinkets (3 slots)
        this.head = null;
        this.neck = null;
        this.finger = null;
        this.weapon = null;
        this.inventory = [];     // the "additional element in eq": anything not worn

        this.x = 0;
        this.y = 0;
    }

    // base value + everything worn. stat('maxHp'), stat('power')
    stat(name) {
        let total = name === 'maxHp' ? this.baseMaxHp : 0;
        for (const t of this.trinkets) if (t && t.bonus[name]) total += t.bonus[name];
        return total;
    }
    get maxHp() { return this.stat('maxHp'); }
    get isDead() { return this.hp <= 0; }

    // returns an error STRING or nothing (same style as lobbies.js)
    wearTrinket(slot, trinket) {
        if (!Number.isInteger(slot) || slot < 0 || slot >= TRINKET_SLOTS) return 'No such slot';
        if (this.trinkets[slot]) return 'Slot is taken';
        this.trinkets[slot] = trinket;
        trinket.wear(this);
    }
    removeTrinket(slot) {
        const t = this.trinkets[slot];
        if (!t) return 'Slot is empty';
        t.unwear(this);
        this.trinkets[slot] = null;
        this.hp = Math.min(this.hp, this.maxHp);
        this.inventory.push(t);
    }

    takeDamage(n) { this.hp = Math.max(0, this.hp - n); }
    heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }

    // what the browsers get to see: names and numbers only
    toClient() {
        return {
            name: this.name, hp: this.hp, maxHp: this.maxHp, gold: this.gold, x: this.x, y: this.y,
            weapon: this.weapon ? this.weapon.toClient() : null,
            trinkets: this.trinkets.map((t) => (t ? t.name : null)),
            inventory: this.inventory.map((i) => i.name),
        };
    }
}
module.exports = Player;