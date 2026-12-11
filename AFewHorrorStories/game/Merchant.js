const defs = require('./defs');
const itemDefs = require('./itemDefs');
const rules = require('./rules');
const Weapon = require('./Weapon');
const Item = require('./Item');

const pickFrom = (arr, rng) => arr[Math.floor(rng() * arr.length)];
// takes `count` different things out of a list
function sample(list, count, rng) {
    const pool = [...list], out = [];
    while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
}

// One merchant room. Stock is shared by all players in the game.
//   weapons : 4 weapons, or 3 weapons + smithing (50/50)
//   goods   : 2 slots, from two different groups (firewood / food / healing)
// Whatever you buy is replaced by a random new item - until the restock runs out. Then the slot stays empty.
class Merchant {
    constructor(rng = Math.random) {
        this.rng = rng;
        this.smithing = rng() < rules.MERCHANT_SMITHING_CHANCE;
        this.weapons = sample(Object.keys(defs.weapons), this.smithing ? 3 : 4, rng);       // weapon ids (null = sold out)
        this.categories = sample(Object.keys(itemDefs.CATEGORIES), rules.MERCHANT_GOODS_SLOTS, rng);
        this.goods = this.categories.map((c) => pickFrom(itemDefs.CATEGORIES[c], rng));      // item ids (null = sold out)
        this.weaponRestock = rules.MERCHANT_WEAPON_RESTOCK;
        this.goodsRestock = rules.MERCHANT_GOODS_RESTOCK;     // smithing is never restocked or used up
    }

    smithCost(weapon) { return Math.ceil(weapon.def.cost / rules.SMITH_COST_DIVISOR); }

    _refillWeapon(i) {
        if (this.weaponRestock <= 0) { this.weapons[i] = null; return; }
        this.weaponRestock -= 1;
        const others = Object.keys(defs.weapons).filter((id) => !this.weapons.includes(id));
        this.weapons[i] = pickFrom(others.length ? others : Object.keys(defs.weapons), this.rng);
    }
    _refillGood(i) {
        if (this.goodsRestock <= 0) { this.goods[i] = null; return; }
        this.goodsRestock -= 1;
        this.goods[i] = pickFrom(itemDefs.CATEGORIES[pickFrom(this.categories, this.rng)], this.rng);
    }

    // kind: 'weapon' | 'good'.  Returns { error } or { text }.
    buy(kind, index, player) {
        const list = kind === 'weapon' ? this.weapons : kind === 'good' ? this.goods : null;
        if (!list || !Number.isInteger(index) || index < 0 || index >= list.length) return { error: 'No such item' };
        const id = list[index];
        if (!id) return { error: 'Sold out' };

        const price = kind === 'weapon' ? defs.weapons[id].cost : itemDefs.items[id].cost;
        if (player.gold < price) return { error: 'Not enough gold' };

        player.gold -= price;
        const item = kind === 'weapon' ? new Weapon(id) : new Item(id);
        player.inventory.push(item);
        if (kind === 'weapon') this._refillWeapon(index); else this._refillGood(index);
        return { text: `You buy ${item.name} for ${price} gold.` };
    }

    // repair the weapon you are holding
    smith(player) {
        if (!this.smithing) return { error: 'This merchant has no smith' };
        const w = player.weapon;
        if (!w) return { error: 'You have no weapon to repair' };
        if (w.durability >= w.maxDurability) return { error: 'Your weapon is already in perfect shape' };
        const cost = this.smithCost(w);
        if (player.gold < cost) return { error: 'Not enough gold' };
        player.gold -= cost;
        const gained = w.repair(Math.ceil(w.maxDurability * rules.SMITH_RESTORE));
        return { text: `The smith repairs your ${w.name} (+${gained} durability) for ${cost} gold.` };
    }

    // what the browser sees. `player` is only used for the smith price.
    toClient(player) {
        return {
            weapons: this.weapons.map((id) => {
                if (!id) return null;
                const d = defs.weapons[id];
                return { name: d.name, type: d.type, power: d.power, durability: d.maxDurability, price: d.cost };
            }),
            goods: this.goods.map((id) => (id ? { label: new Item(id).label(), price: itemDefs.items[id].cost } : null)),
            smithing: this.smithing ? { cost: player.weapon ? this.smithCost(player.weapon) : null } : null,
            restock: { weapons: this.weaponRestock, goods: this.goodsRestock },
        };
    }
}
module.exports = Merchant;