const Weapon = require('./Weapon');
const Item = require('./Item');
const Trinket = require('./Trinket');
const rules = require('./rules');
const { describeBonuses } = require('./labels');

const SLOTS = ['head', 'neck', 'finger'];   // one trinket of each type

class Player {
    constructor(key, name) {
        this.key = key;                 // login key (same as in lobbies.js)
        this.name = name;
        this.baseMaxHp = rules.START_HP;
        this.hp = this.baseMaxHp;
        this._gold = rules.START_GOLD;   // use player.gold (below); the start gold is NOT counted as earned
        this.goldEarned = 0;             // every gold you ever GOT (for the goals)
        this.kills = {};                 // { enemyId: how many you killed }  (for the goals)
        this.goalsDone = new Set();      // finished goals stay finished
        this.baseBravery = 0;

        this.worn = { head: null, neck: null, finger: null };   // Trinket or null
        this.elementals = [];            // always on, can't be taken off
        this.weapon = new Weapon(rules.START_WEAPON);           // or null (bare hands)
        this.inventory = [];             // everything not worn

        this.x = 0; this.y = 0;
        this.prev = null;                // where you came from {x, y} - for running away
        this.lootedCamps = new Set();    // camps ("x,y") this player already searched
        this.nextFightPower = 0;         // +power in the next fight (chamber)
        this.campFires = new Set();      // camps ("x,y") where this player lit a fire (shows a different picture)
        this.campBoost = false;          // rested: +power in the next fight
        this.flags = { lootRolled: false, bossKilled: false };  // "first time" rewards
    }

    // gold: every time it goes UP, that is "earned" (goal: earn more than 50 gold). Spending never lowers goldEarned.
    get gold() { return this._gold; }
    set gold(value) {
        if (value > this._gold) this.goldEarned += value - this._gold;
        this._gold = value;
    }
    recordKill(enemy) { this.kills[enemy.defId] = (this.kills[enemy.defId] || 0) + 1; }

    // ---- stats: base + everything worn + elementals
    get allTrinkets() { return [...Object.values(this.worn).filter(Boolean), ...this.elementals]; }
    bonus(name) {                                   // numbers add up: bonus('bonus_power')
        let total = 0;
        for (const t of this.allTrinkets) if (typeof t.bonus[name] === 'number') total += t.bonus[name];
        return total;
    }
    has(name) { return this.allTrinkets.some((t) => t.bonus[name]); }   // flags: has('death_door')

    get maxHp() { return Math.max(1, this.baseMaxHp + this.bonus('bonus_max_hp') - this.bonus('bonus_max_hp_negate')); }
    get bravery() { return this.baseBravery + this.bonus('bonus_bravery'); }   // decides which enemies appear
    get battleBravery() { return this.bravery + this.bonus('battle_bravery'); }      // only used inside a fight
    get isDead() { return this.hp <= 0; }

    // every active bonus added together, as readable text: ['+2 power', 'Draws do not hurt', ...]
    bonusList() {
        const total = {};
        for (const t of this.allTrinkets) for (const [k, v] of Object.entries(t.bonus)) {
            total[k] = typeof v === 'number' ? (total[k] || 0) + v : v;
        }
        return describeBonuses(total);
    }

    owns(defId) { return [...this.allTrinkets, ...this.inventory].some((t) => t.defId === defId); }

    // ---- equipment (these return an error STRING or nothing)
    addElemental(trinket) {
        if (trinket.type !== 'elemental') return 'Not an elemental';
        if (this.owns(trinket.defId)) return 'Already have it';
        this.elementals.push(trinket);
    }
    wear(index) {                                   // index in the inventory: trinkets are worn, weapons are wielded
        const item = this.inventory[index];
        if (item instanceof Weapon) {
            this.inventory.splice(index, 1);
            if (this.weapon) this.inventory.push(this.weapon);   // the old weapon goes back to the inventory
            this.weapon = item;
            return;
        }
        if (!item || !SLOTS.includes(item.type)) return 'You cannot wear that';
        const old = this.worn[item.type];
        this.inventory.splice(index, 1);
        this.worn[item.type] = item;
        if (old) this.inventory.push(old);            // the old one goes back to the inventory
        this.hp = Math.min(this.hp, this.maxHp);
    }
    unwield() {                                     // take the weapon out of your hand (it goes to the inventory)
        if (!this.weapon) return 'You are not holding a weapon';
        this.inventory.push(this.weapon);
        this.weapon = null;
    }
    unwear(slot) {
        if (!SLOTS.includes(slot) || !this.worn[slot]) return 'Nothing there';
        this.inventory.push(this.worn[slot]);
        this.worn[slot] = null;
        this.hp = Math.min(this.hp, this.maxHp);
    }

    // a trinket you could hold in a pond / drop in a pit: source 'inventory' (ref = index) or 'worn' (ref = slot)
    getTrinket(source, ref) {
        if (source === 'inventory') { const t = this.inventory[ref]; return t instanceof Trinket ? t : null; }
        if (source === 'worn') return SLOTS.includes(ref) ? this.worn[ref] : null;
        return null;
    }
    removeTrinket(source, ref) {
        const t = this.getTrinket(source, ref);
        if (!t) return null;
        if (source === 'inventory') this.inventory.splice(ref, 1); else this.worn[ref] = null;
        this.hp = Math.min(this.hp, this.maxHp);
        return t;
    }

    // eat / drink an inventory item. Returns { error } or { item, amount }
    useItem(index, rng = Math.random) {
        const item = this.inventory[index];
        if (!(item instanceof Item)) return { error: 'You cannot use that' };
        if (item.kind === 'firewood') return { error: 'Firewood is used at a lost camp' };
        if (this.hp >= this.maxHp) return { error: 'You are at full health' };
        const before = this.hp;
        this.heal(item.healAmount(rng));
        this.inventory.splice(index, 1);
        return { item, amount: this.hp - before };
    }

    // ---- health
    takeDamage(n) { this.hp = Math.max(0, this.hp - n); }
    heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }
    // at 0 HP: a chance to survive with 1 HP. Returns true if you did.
    rollDeathDoor(rng = Math.random) {
        const chance = this.has('death_door') ? rules.DEATH_DOOR_RING : rules.DEATH_DOOR_BASE;
        if (this.hp <= 0 && rng() < chance) { this.hp = 1; return true; }
        return false;
    }

    // what the browsers get to see: names and numbers only
    toClient() {
        const bonuses = this.bonusList();
        if (this.campBoost) bonuses.push(`+${rules.CAMP_POWER_BONUS} power in your next fight (rested)`);
        if (this.nextFightPower) bonuses.push(`+${this.nextFightPower} power in your next fight`);
        const view = (t) => (t ? { label: t.label(), img: t.img } : null);   // a trinket as the browser sees it
        return {
            name: this.name, hp: this.hp, maxHp: this.maxHp, gold: this.gold, bravery: this.bravery,
            x: this.x, y: this.y,
            weapon: this.weapon ? { ...this.weapon.toClient(), totalPower: this.weapon.power + this.weapon.boost + this.bonus('bonus_power') } : null,
            bonuses,
            worn: Object.fromEntries(Object.entries(this.worn).map(([slot, t]) => [slot, view(t)])),
            elementals: this.elementals.map(view),
            // verb = the button text; action = which socket event the button sends (null = no button)
            inventory: this.inventory.map((t) => ({ label: t.label(), img: t.img, isTrinket: t instanceof Trinket, verb: t.verb, action: t.verb === 'Use' ? 'use' : t.verb ? 'wear' : null })),
        };
    }
}
module.exports = Player;