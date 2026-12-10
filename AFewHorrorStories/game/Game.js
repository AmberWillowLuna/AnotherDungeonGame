const GameMap = require('./GameMap');
const Player = require('./Player');
const Enemy = require('./Enemy');
const rooms = require('./rooms');
const { swing } = require('./combat');

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// One running game = one lobby.  Every method that can fail returns { error } or { ok, ... }.
class Game {
    constructor(lobby, rng = Math.random) {
        this.lobbyId = lobby.id;
        this.rng = rng;
        this.map = new GameMap(rng);
        this.players = new Map();      // key -> Player
        this.visited = new Map();      // key -> Set of "x,y"
        this.encounters = new Map();   // key -> Enemy   (only while fighting)
        this.log = new Map();          // key -> last message for that player

        for (const { key, name } of lobby.players) {
            const p = new Player(key, name);
            p.x = p.y = this.map.center;
            this.players.set(key, p);
            this.visited.set(key, new Set([p.x + ',' + p.y]));
        }
    }

    // ---------------------------------------------------------------- actions
    move(key, dir) {
        const p = this.players.get(key);
        if (!p) return { error: 'You are not in this game' };
        if (p.isDead) return { error: 'You are dead' };
        if (this.encounters.has(key)) return { error: 'You are in a fight' };
        if (!Object.hasOwn(DIRS, dir)) return { error: 'Bad direction' };

        const [dx, dy] = DIRS[dir];
        const x = p.x + dx, y = p.y + dy;
        if (!this.map.inBounds(x, y)) return { error: 'A wall' };

        p.x = x; p.y = y;
        this.visited.get(key).add(x + ',' + y);
        const room = rooms[this.map.at(x, y)];
        const result = room.onEnter(this, p);
        this.log.set(key, result.text);
        return { ok: true, result };
    }

    startEncounter(player, boss) {
        const enemy = Enemy.random(boss, this.rng);
        this.encounters.set(player.key, enemy);
        return { event: 'fight', text: `A ${enemy.name} attacks!` };
    }

    swing(key) {
        const p = this.players.get(key);
        const enemy = this.encounters.get(key);
        if (!p || !enemy) return { error: 'Nothing to fight' };

        const r = swing(p.weapon, enemy, this.rng);
        p.weapon.wearDown();
        let text;
        if (r.hit) {
            enemy.hp -= 1;
            text = `You roll ${r.roll}: ${r.attack} vs ${r.needed}. You hit the ${enemy.name}!`;
        } else {
            p.takeDamage(enemy.damage);
            text = `You roll ${r.roll}: ${r.attack} vs ${r.needed}. The ${enemy.name} hurts you for ${enemy.damage}.`;
        }

        if (enemy.isDead) {
            this.encounters.delete(key);
            this.map.set(p.x, p.y, ' ');          // the room is cleared
            text += ` The ${enemy.name} is dead.`;
        } else if (p.isDead) {
            this.encounters.delete(key);
            text += ' You died.';
        }
        this.log.set(key, text);
        return { ok: true, swing: r };
    }

    // ---------------------------------------------------------------- what a browser sees
    viewFor(key) {
        const p = this.players.get(key);
        if (!p) return null;
        const enemy = this.encounters.get(key);
        return {
            me: p.toClient(),
            grid: this.map.viewFor(this.visited.get(key)),
            others: [...this.players.values()].filter((o) => o.key !== key).map((o) => ({ name: o.name, x: o.x, y: o.y })),
            enemy: enemy ? enemy.toClient() : null,
            message: this.log.get(key) || '',
        };
    }
}
module.exports = Game;