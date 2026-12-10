// Numbers that tune the game. Change them here, nowhere else.
module.exports = {
    START_HP: 10,
    START_WEAPON: 'stick',

    // run away: roll d6 (+ bonus_escape); above this number = you get away
    ESCAPE_ABOVE: 3,

    // stepping on an 'e' room that was already cleared
    EMPTY_ROOM_ENCOUNTER_CHANCE: 1 / 2,   // chance a NEW enemy shows up
    STEALTH_PASS_CHANCE: 5 / 6,           // chance to slip through with stealth_pass (Magiluminessence)

    // loot: cat + 1d4 gold, otherwise a trinket
    GOLD_DROP_CHANCE: 0.85,

    // chance to survive at 0 HP
    DEATH_DOOR_BASE: 0.3,
    DEATH_DOOR_RING: 0.7,

    // a weapon at 0 durability: chance that it breaks when swung
    WEAPON_BREAK_CHANCE: 2 / 3,
    WEAPON_BREAK_CHANCE_REDUCED: 1 / 3,   // with Shadowy Orbs

    // bravery gained per kill when the enemy has no brave_reward in defs.js (placeholder numbers - tune them)
    DEFAULT_BRAVE_REWARD: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 10, 6: 15 },

    // after the heart of the dungeon is activated
    ENRAGED_POWER_BONUS: 1,
    ENRAGED_CAT4_WEIGHT: 2,               // cat 4 is picked twice as often

    // which enemy categories can appear at which bravery: [min, max]
    CATEGORY_BRAVERY: {
        0: [0, 20],
        1: [5, 40],
        2: [15, 60],
        3: [25, Infinity],
        4: [50, Infinity],
        // 5 = bosses (placed on 'b' rooms), 6 = enraged bosses (after the heart)
    },
};