const defs = require('./defs');
const rules = require('./rules');

const randomFrom = (arr, rng) => arr[Math.floor(rng() * arr.length)];

class Enemy {
    constructor(defId) {
        if (!defs.enemies[defId]) throw new Error('Unknown enemy ' + defId);
        this.defId = defId;
        this.hp = this.def.hp;      // enemies keep their hp: run away and it is still wounded when you come back
    }
    get def() { return defs.enemies[this.defId]; }
    get name() { return this.def.name; }
    get kind() { return this.def.kind; }
    get cat() { return this.def.cat; }
    get isBoss() { return this.cat >= 5; }
    get isDead() { return this.hp <= 0; }
    get damage() { return this.def.damage; }
    get weakTo() { return defs.WEAKNESS[this.kind]; }
    get braveReward() { return this.def.brave_reward ?? rules.DEFAULT_BRAVE_REWARD[this.cat] ?? 0; }

    static idsOfCat(cat) {
        return Object.keys(defs.enemies).filter((id) => defs.enemies[id].cat === cat);
    }

    // A normal enemy for a player with this bravery.
    // 1) which categories are allowed  2) pick one (cat 4 is likelier when enraged)  3) pick an enemy of it
    static pick(bravery, enraged = false, rng = Math.random) {
        const options = [];                                   // [cat, weight]
        for (const [cat, [min, max]] of Object.entries(rules.CATEGORY_BRAVERY)) {
            const c = Number(cat);
            const allowed = (bravery >= min && bravery <= max) || (enraged && c === 4);
            if (!allowed || Enemy.idsOfCat(c).length === 0) continue;
            options.push([c, enraged && c === 4 ? rules.ENRAGED_CAT4_WEIGHT : 1]);
        }
        if (options.length === 0) options.push([0, 1]);       // safety net
        let r = rng() * options.reduce((sum, o) => sum + o[1], 0);
        let chosen = options[options.length - 1][0];
        for (const [c, w] of options) { if (r < w) { chosen = c; break; } r -= w; }
        return new Enemy(randomFrom(Enemy.idsOfCat(chosen), rng));
    }

    // cat 5. `exclude` = ids already used, so the two bosses on the map differ
    static pickBoss(rng = Math.random, exclude = []) {
        let ids = Enemy.idsOfCat(5).filter((id) => !exclude.includes(id));
        if (ids.length === 0) ids = Enemy.idsOfCat(5);
        return new Enemy(randomFrom(ids, rng));
    }

    // cat 6 (enraged boss). Until you add some to defs.js, the old boss simply comes back.
    static pickEnragedBoss(rng = Math.random, fallbackDefId) {
        const ids = Enemy.idsOfCat(6);
        return new Enemy(ids.length ? randomFrom(ids, rng) : fallbackDefId);
    }

    // The client sees no power, scare or bonuses.
    toClient() { return { name: this.name, icon: this.def.icon, kind: this.kind, hp: this.hp, boss: this.isBoss }; }
}
module.exports = Enemy;