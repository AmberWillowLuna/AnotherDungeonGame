const GameMap = require('./GameMap');
const Player = require('./Player');
const Enemy = require('./Enemy');
const Trinket = require('./Trinket');
const Merchant = require('./Merchant');
const Weapon = require('./Weapon');
const Item = require('./Item');
const itemDefs = require('./itemDefs');
const defs = require('./defs');
const rules = require('./rules');
const rooms = require('./rooms');
const combat = require('./combat');

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const tk = (x, y) => x + ',' + y;      // "tile key" for Maps and Sets

// One running game = one lobby.  Every action returns { error } or { ok }.
class Game {
    constructor(lobby, rng = Math.random) {
        this.lobbyId = lobby.id;
        this.rng = rng;
        this.map = new GameMap(rng);
        this.players = new Map();      // key -> Player
        this.visited = new Map();      // key -> Set of "x,y"
        this.encounters = new Map();   // key -> { enemy, k, shieldUsed }   (only while fighting)
        this.log = new Map();          // key -> last message for that player

        this.enraged = false;          // true after the heart of the dungeon is activated
        this.enemies = new Map();      // "x,y" -> Enemy waiting on that tile (keeps its hp!)
        this.spawned = new Set();      // tiles that have had an enemy at least once

        // every 'm' room is a merchant with their own stock
        this.merchants = new Map();    // "x,y" -> Merchant
        this.map.grid.forEach((row, y) => row.forEach((ch, x) => { if (ch === 'm') this.merchants.set(tk(x, y), new Merchant(rng)); }));

        // the 'b' rooms get a boss each (cat 5), two different ones
        const used = [];
        this.map.grid.forEach((row, y) => row.forEach((ch, x) => {
            if (ch !== 'b') return;
            const boss = Enemy.pickBoss(rng, used);
            used.push(boss.defId);
            this.enemies.set(tk(x, y), boss);
            this.spawned.add(tk(x, y));
        }));

        for (const { key, name } of lobby.players) {
            const p = new Player(key, name);
            p.x = p.y = this.map.center;
            this.players.set(key, p);
            this.visited.set(key, new Set([tk(p.x, p.y)]));
        }
    }

    // ---------------------------------------------------------------- helpers
    get ctx() { return { enraged: this.enraged }; }
    _fightCtx(enc) { return { enraged: this.enraged, camped: enc.boosted }; }   // + the camp bonus of THIS fight

    _player(key) {
        const p = this.players.get(key);
        if (!p) return { error: 'You are not in this game' };
        if (p.isDead) return { error: 'You are dead' };
        return { p };
    }

    // the enemy hurts the player (Crown can stop it, Death Door can save you)
    _hurt(p, enc, lines) {
        if (p.has('first_hit_no_dmg') && !enc.shieldUsed) {
            enc.shieldUsed = true;
            lines.push('Your crown deflects the blow!');
            return;
        }
        p.takeDamage(enc.enemy.damage);
        lines.push(`The ${enc.enemy.name} hurts you for ${enc.enemy.damage}.`);
        if (p.isDead && p.rollDeathDoor(this.rng)) lines.push('You cling to life at death\'s door!');
    }

    // what a failed or drawn round costs the player
    _lose(p, enc, r, lines) {
        if (r.outcome === 'draw' && p.has('draw_not_deal_dmg')) lines.push('A draw - your helmet protects you.');
        else this._hurt(p, enc, lines);
    }

    // every swing AND every run attempt wears the weapon down; at 0 durability it can break
    _wearWeapon(p, lines) {
        if (!p.weapon) return;
        const chance = p.has('reduce_weapon_break_chance') ? rules.WEAPON_BREAK_CHANCE_REDUCED : rules.WEAPON_BREAK_CHANCE;
        if (p.weapon.use(chance, this.rng)) { lines.push(`Your ${p.weapon.name} breaks!`); p.weapon = null; }
    }

    _rollText(r) { return `You roll ${r.roll}: ${r.attack} vs ${r.needed}.`; }

    // ---------------------------------------------------------------- walking
    move(key, dir) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key)) return { error: 'You are in a fight - swing or run' };
        if (!Object.hasOwn(DIRS, dir)) return { error: 'Bad direction' };

        const [dx, dy] = DIRS[dir];
        const x = p.x + dx, y = p.y + dy;
        if (!this.map.inBounds(x, y)) return { error: 'A wall' };

        p.prev = { x: p.x, y: p.y };
        p.x = x; p.y = y;
        this.visited.get(key).add(tk(x, y));
        const result = rooms[this.map.at(x, y)].onEnter(this, p);
        this.log.set(key, result.text);
        return { ok: true, result };
    }

    // 'e' and 'b' rooms
    roomEnemy(p, isBossRoom) {
        const k = tk(p.x, p.y);
        let enemy = this.enemies.get(k);
        let text;

        if (enemy) {   // somebody is waiting here - maybe the one you ran away from
            text = enemy.hp < enemy.def.hp ? `The wounded ${enemy.name} is still here!` : `A ${enemy.name} waits here!`;
        } else {
            if (isBossRoom) return { event: 'none', text: 'The boss room is quiet now.' };
            if (this.spawned.has(k)) {   // a cleared room: maybe nobody new shows up
                const pass = p.has('stealth_pass') ? rules.STEALTH_PASS_CHANCE : 1 - rules.EMPTY_ROOM_ENCOUNTER_CHANCE;
                if (this.rng() < pass) return { event: 'none', text: 'You slip through the empty room.' };
            }
            enemy = Enemy.pick(p.bravery, this.enraged, this.rng);
            this.enemies.set(k, enemy);
            this.spawned.add(k);
            text = `A ${enemy.name} attacks!`;
        }
        this.encounters.set(p.key, { enemy, k, shieldUsed: false, boosted: p.campBoost });
        p.campBoost = false;                        // the rest bonus lasts for ONE fight
        return { event: 'fight', text };
    }

    // ---------------------------------------------------------------- lost camps
    // Walking into a camp for the first time searches it:
    //   1) a worn weapon (nothing too strong) - or on your 2nd camp the elemental instead
    //   2) independently: 33% 4 gold, 33% a food, 25% nothing, 9% a trinket
    roomCamp(p) {
        const k = tk(p.x, p.y);
        if (p.lootedCamps.has(k)) return { event: 'camp', text: 'You already searched this camp. You can make camp here (Interact).' };
        const nth = p.lootedCamps.size + 1;
        p.lootedCamps.add(k);
        const lines = ['You find a lost camp.'];

        let gotElemental = false;
        if (nth === 2 && defs.trinkets[rules.SECOND_CAMP_ELEMENTAL]) {
            const t = new Trinket(rules.SECOND_CAMP_ELEMENTAL);
            if (!p.addElemental(t)) { lines.push(`You find the ${t.name} among the left-behind things!`); gotElemental = true; }
        }
        if (!gotElemental) {
            let ids = Object.keys(defs.weapons).filter((id) => defs.weapons[id].power <= rules.CAMP_MAX_WEAPON_POWER);
            if (ids.length === 0) ids = Object.keys(defs.weapons);
            const w = new Weapon(ids[Math.floor(this.rng() * ids.length)]);
            w.durability = Math.max(1, Math.ceil(w.maxDurability * rules.CAMP_DURABILITY_FACTOR));
            p.inventory.push(w);
            lines.push(`You find a worn ${w.name} (durability ${w.durability}/${w.maxDurability}).`);
        }

        lines.push(this._campExtra(p));
        return { event: 'camp', text: lines.filter(Boolean).join(' ') };
    }

    _campExtra(p) {
        let r = this.rng();
        let what = 'nothing';
        for (const [name, chance] of rules.CAMP_EXTRA) { if (r < chance) { what = name; break; } r -= chance; }

        if (what === 'gold') { p.gold += rules.CAMP_GOLD; return `+${rules.CAMP_GOLD} gold.`; }
        if (what === 'food') {
            const ids = itemDefs.CATEGORIES.food;
            const item = new Item(ids[Math.floor(this.rng() * ids.length)]);
            p.inventory.push(item);
            return `You also find ${item.name}.`;
        }
        if (what === 'trinket') {
            const ids = Object.keys(defs.trinkets).filter((id) => defs.trinkets[id].type !== 'elemental' && !p.owns(id));
            if (ids.length) {
                const id = ids[Math.floor(this.rng() * ids.length)];
                p.inventory.push(new Trinket(id));
                return `You also find a ${defs.trinkets[id].name}!`;
            }
        }
        return '';
    }

    // Interact on a camp: burn 1 firewood and eat 1 food (the weakest one) -> full HP, +2 power in your next fight
    makeCamp(p) {
        if (p.campBoost) return { error: 'You are already rested' };
        const firewood = p.inventory.findIndex((i) => i instanceof Item && i.kind === 'firewood');
        if (firewood < 0) return { error: 'You need firewood to make camp' };
        let food = -1;
        p.inventory.forEach((i, idx) => {
            if (i instanceof Item && i.kind === 'food' && (food < 0 || i.def.heal < p.inventory[food].def.heal)) food = idx;
        });
        if (food < 0) return { error: 'You need food to make camp' };

        const eaten = p.inventory[food];
        for (const idx of [firewood, food].sort((a, b) => b - a)) p.inventory.splice(idx, 1);   // remove the higher index first
        p.hp = p.maxHp;
        p.campBoost = true;
        return { event: 'camp', text: `You burn firewood, eat ${eaten.name} and rest. HP restored, +${rules.CAMP_POWER_BONUS} power in your next fight.` };
    }

    // ---------------------------------------------------------------- fighting
    swing(key) {
        const { p, error } = this._player(key);
        if (error) return { error };
        const enc = this.encounters.get(key);
        if (!enc) return { error: 'Nothing to fight' };
        const enemy = enc.enemy;

        const r = combat.resolve(p, enemy, this._fightCtx(enc), this.rng);
        const lines = [this._rollText(r)];
        if (r.outcome === 'hit') { enemy.hp -= 1; lines.push(`You hit the ${enemy.name}!`); }
        else this._lose(p, enc, r, lines);

        this._wearWeapon(p, lines);

        if (enemy.isDead) this._kill(p, enc, lines);
        else if (p.isDead) { this.encounters.delete(key); lines.push('You died.'); }
        this.log.set(key, lines.join(' '));
        return { ok: true };
    }

    // run back to the room you came from. The enemy stays there with its hp.
    run(key) {
        const { p, error } = this._player(key);
        if (error) return { error };
        const enc = this.encounters.get(key);
        if (!enc) return { error: 'Nothing to run from' };
        if (!p.prev) return { error: 'Nowhere to run' };

        const r = combat.run(p, enc.enemy, this._fightCtx(enc), this.rng);
        const lines = [this._rollText(r)];
        if (r.outcome !== 'hit') this._lose(p, enc, r, lines);   // you can still get hurt this round
        this._wearWeapon(p, lines);                                // running wears the weapon too

        if (p.isDead) { this.encounters.delete(key); lines.push('You died.'); }
        else if (r.escaped) {
            p.x = p.prev.x; p.y = p.prev.y;
            this.encounters.delete(key);
            lines.push('You run back where you came from.');
        } else lines.push('You could not get away!');
        this.log.set(key, lines.join(' '));
        return { ok: true };
    }

    _kill(p, enc, lines) {
        const enemy = enc.enemy;
        lines.push(`The ${enemy.name} dies.`);
        if (this.enemies.get(enc.k) === enemy) this.enemies.delete(enc.k);   // the tile stays an 'e' room, now cleared
        for (const [key, other] of this.encounters) {                        // anybody else fighting it is done too
            if (other.enemy !== enemy) continue;
            this.encounters.delete(key);
            if (key !== p.key) this.log.set(key, `${p.name} killed the ${enemy.name}.`);
        }
        this._loot(p, enemy, lines);
    }

    // cat + 1d4 gold (85%), otherwise a trinket. Plus bravery, plus first-time elementals.
    _loot(p, enemy, lines) {
        if (!p.flags.lootRolled) {                       // first loot roll ever: Shadowy Orbs
            p.flags.lootRolled = true;
            if (defs.trinkets.shadowy_orbs && !p.addElemental(new Trinket('shadowy_orbs'))) lines.push('Shadowy Orbs attach themselves to you.');
        }
        let gold = 0;
        if (this.rng() < rules.GOLD_DROP_CHANCE) {
            gold = enemy.cat + 1 + Math.floor(this.rng() * 4);
        } else {
            const ids = Object.keys(defs.trinkets).filter((id) => defs.trinkets[id].type !== 'elemental' && !p.owns(id));
            if (ids.length) {
                const id = ids[Math.floor(this.rng() * ids.length)];
                p.inventory.push(new Trinket(id));
                lines.push(`It dropped a ${defs.trinkets[id].name}!`);
            } else gold = enemy.cat + 1 + Math.floor(this.rng() * 4);   // nothing left to drop
        }
        gold += p.bonus('bonus_gold');                   // Ring of Thief
        if (gold > 0) { p.gold += gold; lines.push(`+${gold} gold.`); }

        if (enemy.braveReward) { p.baseBravery += enemy.braveReward; lines.push(`+${enemy.braveReward} bravery.`); }

        if (enemy.isBoss && !p.flags.bossKilled) {       // first boss: Magical Crystal
            p.flags.bossKilled = true;
            if (defs.trinkets.magical_crystal && !p.addElemental(new Trinket('magical_crystal'))) lines.push('A Magical Crystal fuses with you.');
        }
    }

    // ---------------------------------------------------------------- other actions
    interact(key) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key)) return { error: 'Not during a fight' };
        const room = rooms[this.map.at(p.x, p.y)];
        if (!room.onInteract) return { error: 'Nothing to interact with here' };
        const res = room.onInteract(this, p);
        if (res.error) return res;
        this.log.set(key, res.text);
        return { ok: true };
    }

    // the heart of the dungeon: harder dungeon, bosses come back, you get the Everliving Heart
    activateHeart(p) {
        if (this.enraged) return { error: 'The heart is already awake' };
        this.enraged = true;
        if (defs.trinkets.everliving_heart) p.addElemental(new Trinket('everliving_heart'));
        for (const [x, y] of this._bossTiles()) {
            const old = this.enemies.get(tk(x, y));
            const fallback = old ? old.defId : Enemy.pickBoss(this.rng).defId;
            this.enemies.set(tk(x, y), Enemy.pickEnragedBoss(this.rng, fallback));
            this.spawned.add(tk(x, y));
        }
        for (const key of this.players.keys()) if (key !== p.key) this.log.set(key, 'The dungeon trembles. Something has awakened...');
        return { event: 'heart', text: 'The heart awakens! The dungeon grows stronger and the bosses return...' };
    }

    _bossTiles() {
        const out = [];
        this.map.grid.forEach((row, y) => row.forEach((ch, x) => { if (ch === 'b') out.push([x, y]); }));
        return out;
    }

    // ---- shop (you must stand in the merchant's room)
    _merchantAt(key) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key)) return { error: 'Not during a fight' };
        const merchant = this.merchants.get(tk(p.x, p.y));
        return merchant ? { p, merchant } : { error: 'There is no merchant here' };
    }
    buy(key, kind, index) {
        const { p, merchant, error } = this._merchantAt(key);
        if (error) return { error };
        const res = merchant.buy(kind, index, p);
        if (res.error) return res;
        this.log.set(key, res.text);
        return { ok: true };
    }
    smith(key) {
        const { p, merchant, error } = this._merchantAt(key);
        if (error) return { error };
        const res = merchant.smith(p);
        if (res.error) return res;
        this.log.set(key, res.text);
        return { ok: true };
    }

    // eat / drink something from the inventory (not during a fight)
    use(key, index) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key)) return { error: 'Not during a fight' };
        const res = p.useItem(index, this.rng);
        if (res.error) return res;
        this.log.set(key, `You use ${res.item.name} and heal ${res.amount} HP.`);
        return { ok: true };
    }

    // wear a trinket or wield a weapon. In a fight ONLY weapons can be swapped (it is free - the enemy does not get a turn)
    wear(key, index) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key) && !(p.inventory[index] instanceof Weapon)) return { error: 'In a fight you can only swap weapons' };
        const err = p.wear(index);
        return err ? { error: err } : { ok: true };
    }
    unwear(key, slot) {
        const { p, error } = this._player(key);
        if (error) return { error };
        if (this.encounters.has(key)) return { error: 'Not during a fight' };
        const err = p.unwear(slot);
        return err ? { error: err } : { ok: true };
    }

    // ---------------------------------------------------------------- what a browser sees
    viewFor(key) {
        const p = this.players.get(key);
        if (!p) return null;
        const enc = this.encounters.get(key);
        const ch = this.map.at(p.x, p.y);
        return {
            me: p.toClient(),
            grid: this.map.viewFor(this.visited.get(key)),
            others: [...this.players.values()].filter((o) => o.key !== key).map((o) => ({ name: o.name, x: o.x, y: o.y })),
            enemy: enc ? enc.enemy.toClient() : null,
            shop: this.merchants.has(tk(p.x, p.y)) ? this.merchants.get(tk(p.x, p.y)).toClient(p) : null,
            tile: { char: ch, name: rooms[ch].name, canInteract: !enc && !!rooms[ch].onInteract, verb: rooms[ch].verb || 'Interact' },
            enraged: this.enraged,
            message: this.log.get(key) || '',
        };
    }
}
module.exports = Game;