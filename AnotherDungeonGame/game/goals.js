// The dungeon goals (the "goal meter"). Complete them ALL to win the dungeon (100% clear).
//
// Each goal:  { id, text(game), hint?, check(player, game) -> { have, need }, blocked?(player, game) }
//   done when have >= need.  Once a goal is done it STAYS done (see evaluate), even if you later lose the weapon etc.
//   blocked = this goal can no longer be completed in this run (the page shows it in red).
// The order here is the order the page shows them: roughly the order players will finish them.
const defs = require('./defs');
const Weapon = require('./Weapon');
const Trinket = require('./Trinket');

// numbers you can change
const GOLD_GOAL = 200;           // "more than 200"  -> 201
const BRAVERY_GOAL = 240;
const TOP_WEAPON_POWER = 12;    // power 12 and up = top tier (shield, sword, spear)
const MORE_THAN_WEAPONS = 4;    // "more than 4"   -> 5
const MORE_THAN_TRINKETS = 5;
const MORE_THAN_MERCHANTS = 5;

// ---------------------------------------------------------------- helpers
// how many rooms of this kind (' ', 'm', 'l', 'p', 'c'...) THIS player has walked into
function visitedCount(game, p, ch) {
    let n = 0;
    for (const k of game.visited.get(p.key)) {
        const [x, y] = k.split(',').map(Number);
        if (game.map.at(x, y) === ch) n++;
    }
    return n;
}
const totalRooms = (game, ch) => game.map.grid.flat().filter((c) => c === ch).length;

const weaponsOwned = (p) => [p.weapon, ...p.inventory.filter((i) => i instanceof Weapon)].filter(Boolean);
const trinketsOwned = (p) => [...Object.values(p.worn).filter(Boolean), ...p.inventory.filter((i) => i instanceof Trinket), ...p.elementals];
const elementalIds = () => Object.keys(defs.trinkets).filter((id) => defs.trinkets[id].type === 'elemental');

// kills of enemies whose definition passes `test`  (p.kills = { enemyId: howManyTimes })
function kills(p, test) {
    let n = 0;
    for (const [id, count] of Object.entries(p.kills)) if (defs.enemies[id] && test(defs.enemies[id])) n += count;
    return n;
}
const flag = (yes) => ({ have: yes ? 1 : 0, need: 1 });

// ---------------------------------------------------------------- the goals
const GOALS = [
    { id: 'firstKill', text: () => 'Kill any enemy', check: (p) => ({ have: kills(p, () => true), need: 1 }) },
    { id: 'firstMerchant', text: () => 'Find your first merchant', check: (p, g) => ({ have: visitedCount(g, p, 'm'), need: 1 }) },
    { id: 'gold', text: () => `Earn more than ${GOLD_GOAL} gold`, check: (p) => ({ have: p.goldEarned, need: GOLD_GOAL + 1 }) },
    { id: 'special', text: () => 'Find a camp, a weird pond and a chamber', check: (p, g) => ({ have: ['l', 'p', 'c'].filter((ch) => visitedCount(g, p, ch) > 0).length, need: 3 }) },
    { id: 'weapons', text: () => `Have more than ${MORE_THAN_WEAPONS} weapons`, check: (p) => ({ have: weaponsOwned(p).length, need: MORE_THAN_WEAPONS + 1 }) },
    {
        id: 'trinkets', text: () => `Have more than ${MORE_THAN_TRINKETS} trinkets`, hint: 'worn, carried and elementals all count',
        check: (p) => ({ have: trinketsOwned(p).length, need: MORE_THAN_TRINKETS + 1 })
    },
    { id: 'wearAll', text: () => 'Wear a trinket of each type (head, neck, finger)', check: (p) => ({ have: Object.values(p.worn).filter(Boolean).length, need: 3 }) },
    { id: 'merchants', text: () => `Find more than ${MORE_THAN_MERCHANTS} merchants`, check: (p, g) => ({ have: visitedCount(g, p, 'm'), need: MORE_THAN_MERCHANTS + 1 }) },
    { id: 'camps', text: (g) => `Find all ${totalRooms(g, 'l')} lost camps`, check: (p, g) => ({ have: visitedCount(g, p, 'l'), need: totalRooms(g, 'l') }) },
    { id: 'topWeapon', text: () => `Get a top-tier weapon (power ${TOP_WEAPON_POWER}+)`, check: (p) => flag(weaponsOwned(p).some((w) => w.power >= TOP_WEAPON_POWER)) },

    {
        id: 'boss1', text: () => 'Kill a boss', hint: 'do this BEFORE you awaken the heart - it brings the bosses back enraged',
        check: (p) => ({ have: kills(p, (e) => e.cat === 5), need: 1 }), blocked: (p, g) => g.enraged
    },
    {
        id: 'boss2', text: () => 'Kill two bosses', hint: 'before you awaken the heart',
        check: (p) => ({ have: kills(p, (e) => e.cat === 5), need: 2 }), blocked: (p, g) => g.enraged
    },
    { id: 'heart', text: () => 'Awaken the heart of the dungeon', check: (p, g) => flag(g.enraged) },
    {
        id: 'elementals', text: () => 'Find all elemental trinkets',
        check: (p) => ({ have: elementalIds().filter((id) => p.elementals.some((t) => t.defId === id)).length, need: elementalIds().length })
    },
    {
        id: 'allMonsters', text: () => 'Kill half of every kind of monster (bosses do not count)', hint: 'weak monsters stop appearing as your bravery grows',
        check: (p) => {
            const all = Object.keys(defs.enemies).filter((id) => defs.enemies[id].cat < 5);
            return { have: all.filter((id) => (p.kills[id] || 0) > 0).length, need: all.length/2 };
        }
    },
    { id: 'bravery', text: () => `Reach ${BRAVERY_GOAL} bravery`, check: (p) => ({ have: p.bravery, need: BRAVERY_GOAL }) },
    { id: 'enraged1', text: () => 'Kill an enraged boss', check: (p) => ({ have: kills(p, (e) => e.cat === 6), need: 1 }) },
    { id: 'enraged2', text: () => 'Kill two enraged bosses', check: (p) => ({ have: kills(p, (e) => e.cat === 6), need: 2 }) },
];

// Checks every goal for this player, remembers the finished ones, and returns what the page shows.
// `justDone` = the goals that were completed by THIS check (for a "goal complete!" message).
function evaluate(p, game) {
    const justDone = [];
    const list = GOALS.map((goal) => {
        const r = goal.check(p, game);
        if (!p.goalsDone.has(goal.id) && r.have >= r.need) { p.goalsDone.add(goal.id); justDone.push(goal.text(game)); }
        const done = p.goalsDone.has(goal.id);
        return {
            id: goal.id, text: goal.text(game), hint: goal.hint || null, done,
            have: done ? r.need : Math.min(Math.floor(r.have), r.need), need: r.need,
            blocked: !done && !!goal.blocked && goal.blocked(p, game),
        };
    });
    return { list, justDone };
}

module.exports = { GOALS, evaluate, BRAVERY_GOAL, GOLD_GOAL, TOP_WEAPON_POWER };