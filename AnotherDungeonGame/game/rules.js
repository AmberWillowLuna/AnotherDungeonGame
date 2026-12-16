// Numbers that tune the game. Change them here, nowhere else.
module.exports = {
    START_HP: 10,
    START_GOLD: 10,
    START_WEAPON: 'stick',

    // run away: roll d6 (+ bonus_escape); above this number = you get away
    ESCAPE_ABOVE: 2,

    // stepping on an 'e' room that was already cleared: the chance a NEW enemy shows up
    EMPTY_ROOM_ENCOUNTER_CHANCE: 1 / 4,
    EMPTY_ROOM_ENCOUNTER_CHANCE_STEALTH: 1 / 6,   // with stealth_pass (Magiluminessence)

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

    // merchants
    MERCHANT_SMITHING_CHANCE: 1 / 3,      // 3 weapons + smithing, otherwise 4 weapons
    MERCHANT_WEAPON_RESTOCK: 1,           // how many times bought weapons get replaced
    MERCHANT_GOODS_SLOTS: 2,              // firewood / food / healing: 2 of the 3 groups
    MERCHANT_GOODS_RESTOCK: 3,            // how many times bought goods get replaced
    SMITH_COST_DIVISOR: 3,                // smithing costs weapon cost / 3, rounded up
    SMITH_RESTORE: 1 / 2,                 // gives back this part of the weapon's starting durability (rounded up)

    // lost camps
    CAMP_MAX_WEAPON_POWER: 11,            // camps never give weapons stronger than this (no shield / sword / spear)
    CAMP_DURABILITY_FACTOR: 1 / 2,        // camp weapons come worn: this part of the starting durability (rounded up)
    SECOND_CAMP_ELEMENTAL: 'spellbook',   // the 2nd camp a player finds gives this instead of a weapon
    CAMP_GOLD: 4,
    // the extra roll, independent of the weapon. WEIGHTS: gold 33, food 33, nothing 25, trinket 9 (= the rest)
    CAMP_EXTRA: [['gold', 33], ['food', 33], ['nothing', 25], ['trinket', 9]],
    // making camp (Interact on a camp, costs 1 firewood + 1 food): heals fully and gives this much power in your next fight
    CAMP_POWER_BONUS: 2,

    // weird ponds
    POND_REROLL_HP: 2,                    // rerolling a trinket costs this much HP (you need MORE than this)
    POND_BOOST_HP: 1,                     // boosting your weapon
    POND_BOOST_POWER: 1,                  // +power for ONE battle, the weapon loses 1 durability AND 1 max durability

    // chambers (pits)
    CHAMBER_GOLD_COST: 2,
    // dropping gold: the WEIGHT of each effect. The chance of an effect = its weight / all weights added up.
    // (these add up to 100, so they read as percents - but any numbers work)
    CHAMBER_GOLD_TABLE: [
        { effect: 'trinket', weight: 8 },
        { effect: 'heal', weight: 10, amount: 2 },
        { effect: 'heal', weight: 20, amount: 3 },
        { effect: 'heal', weight: 20, amount: 4 },
        { effect: 'damage', weight: 25, amount: 2 },
        { effect: 'bravery', weight: 10, amount: 4 },
        { effect: 'nothing', weight: 7 },
    ],
    CHAMBER_TRINKET_BRAVERY: 5,          // dropping a trinket: full heal / +10 bravery / +power next fight, equal chance
    CHAMBER_TRINKET_POWER: 2,
    CHAMBER_TRINKET_GOLD: 5,
    // after the heart of the dungeon is activated
    ENRAGED_POWER_BONUS: 5,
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