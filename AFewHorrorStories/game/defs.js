// Fixed game data. Pure data - change it freely. Instances (Weapon, Enemy...) point here by id.

// 3 weapon types, 4 enemy kinds. A weapon of the right type reduces the enemy's power.
const WEAPON_TYPES = ['piercing', 'blunt', 'slicing'];
const WEAKNESS = {            // enemy kind -> weapon type it is weak to
    humanoid: null,
    shelly: 'piercing',
    slimey: 'blunt',
    undead: 'slicing',
};
const TYPE_BONUS = 2;         // how much power the matching weapon type is worth

const weapons = {
    rustySword: { name: 'Rusty sword', power: 3, type: 'slicing', maxDurability: 10, cost: 15 },
    spear: { name: 'Spear', power: 3, type: 'piercing', maxDurability: 10, cost: 15 },
    club: { name: 'Club', power: 4, type: 'blunt', maxDurability: 8, cost: 15 },
    // ...add the rest of your 12
};

const enemies = {
    //cat 0
    blinded_lunatic: { name: 'Blinded Lunatic', icon: 'g', kind: 'humanoid', power: 1, hp: 3, damage: 1, scare: 8, scareBonus: 3, weakBonus: 0, cat: 0 },
    big_spider: { name: 'Big Spider', icon: 'g', kind: 'humanoid', power: 3, hp: 2, damage: 1, scare: 5, scareBonus: 2, weakBonus: 2, cat: 0 },
    snail: { name: 'Snail', icon: 'b', kind: 'shelly', power: 2, hp: 3, damage: 1, scare: 2, scareBonus: 1, weakBonus: 2, cat: 0 },
    bug: { name: 'Bug', icon: 's', kind: 'slimey', power: 2, hp: 4, damage: 1, scare: 3, scareBonus: 1, weakBonus: 2, cat: 0 },
    odd_spider: { name: 'Odd Spider', icon: 'u', kind: 'undead', power: 3, hp: 4, damage: 1, scare: 5, scareBonus: 2, weakBonus: 4, cat: 0 },

    //cat 1


    beetle: { name: 'Beetle', icon: 'b', kind: 'shelly', power: 6, hp: 2, damage: 1 },

    slime: { name: 'Slime', icon: 's', kind: 'slimey', power: 5, hp: 3, damage: 1 },
    ghoul: { name: 'Ghoul', icon: 'u', kind: 'undead', power: 7, hp: 3, damage: 2 },
    // bosses: boss: true  (not picked for normal 'e' rooms)
    warden: { name: 'The Warden', icon: 'W', kind: 'humanoid', power: 12, hp: 6, damage: 3},
};

// bonus = added to the player's stats while worn
const trinkets = {
    boneCharm: { name: 'Bone charm', type: 'charm', bonus: { maxHp: 2 } },
    luckyCoin: { name: 'Lucky coin', type: 'coin', bonus: { power: 1 } },
};

// How many of each room the 15x15 map gets. Must add up to SIZE*SIZE (225).
const MAP_SIZE = 15;
const ROOM_COUNTS = {
    ' ': 52,   // empty
    'm': 40,   // merchant
    'e': 100,  // enemy
    'h': 1,    // heart of the dungeon (placed in the middle)
    'l': 8,    // lost camps
    'p': 12,   // weird ponds
    'c': 10,   // chambers
    'b': 2,    // boss
};

module.exports = { WEAPON_TYPES, WEAKNESS, TYPE_BONUS, weapons, enemies, trinkets, MAP_SIZE, ROOM_COUNTS };