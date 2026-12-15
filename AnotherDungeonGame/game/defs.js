// Fixed game data. Pure data - change it freely. Instances (Weapon, Enemy...) point here by id.

// 3 weapon types, 4 enemy kinds. A weapon of the right type reduces the enemy's power.
const WEAPON_TYPES = ['piercing', 'blunt', 'slicing'];
const WEAKNESS = {            // enemy kind -> weapon type it is weak to
    humanoid: null,
    shelly: 'piercing',
    slimey: 'blunt',
    undead: 'slicing'
};

const weapons = {
    stick: { img: 'items/stick.png', name: 'Stick', power: 2, type: 'blunt', maxDurability: 10, cost: 1 },
    mace: { img: 'items/mace.png', name: 'Mace', power: 4, type: 'blunt', maxDurability: 14, cost: 8 },
    club: { img: 'items/club.png', name: 'Club', power: 8, type: 'blunt', maxDurability: 16, cost: 14 },
    shield: { img: 'items/shield.png', name: 'Shield', power: 12, type: 'blunt', maxDurability: 22, cost: 22 },

    knife: { img: 'items/knife.png', name: 'Knife', power: 3, type: 'slicing', maxDurability: 12, cost: 4 },
    machete: { img: 'items/machte.png', name: 'Machete', power: 5, type: 'slicing', maxDurability: 15, cost: 9 },
    axe: { img: 'items/axe.png', name: 'Axe', power: 7, type: 'slicing', maxDurability: 20, cost: 15 },
    sword: { img: 'items/sword.png', name: 'Sword', power: 13, type: 'slicing', maxDurability: 22, cost: 26 },

    pickaxe: { img: 'items/pickaxe.png', name: 'Pickaxe', power: 3, type: 'piercing', maxDurability: 24, cost: 6 },
    spike: { img: 'items/spike.png', name: 'Spike', power: 8, type: 'piercing', maxDurability: 6, cost: 11 },
    javelin: { img: 'items/javelin.png', name: 'Javelin', power: 9, type: 'piercing', maxDurability: 16, cost: 14 },
    spear: { img: 'items/spear.png', name: 'Spear', power: 14, type: 'piercing', maxDurability: 18, cost: 30 }

};

//ADD BRAVE PRIZE || MONEY PRIZES ARE ALWYAS cat +1d4 gold 85% chance, else trinket - so it is not here
// they are put into different categories
const enemies = {
    //cat 0
    blinded_lunatic: { img: 'monsters/blinded_lunatic.png', name: 'Blinded Lunatic', icon: 'g', kind: 'humanoid', power: 1, hp: 3, damage: 1, scare: 8, scareBonus: 4, weakBonus: 0, cat: 0, brave_reward: 2 },
    big_spider: { img: 'monsters/big_spider.png', name: 'Big Spider', icon: 'g', kind: 'humanoid', power: 3, hp: 2, damage: 1, scare: 5, scareBonus: 2, weakBonus: 2, cat: 0, brave_reward: 2 },
    snail: { img: 'monsters/snail.png', name: 'Snail', icon: 'b', kind: 'shelly', power: 2, hp: 3, damage: 1, scare: 2, scareBonus: 1, weakBonus: 2, cat: 0, brave_reward: 1 },
    bug: { img: 'monsters/bug.png', name: 'Bug', icon: 's', kind: 'slimey', power: 2, hp: 4, damage: 1, scare: 3, scareBonus: 1, weakBonus: 2, cat: 0, brave_reward: 1 },
    odd_spider: { img: 'monsters/odd_spider.png', name: 'Odd Spider', icon: 'u', kind: 'undead', power: 3, hp: 4, damage: 1, scare: 5, scareBonus: 2, weakBonus: 4, cat: 0, brave_reward: 3 },

    //cat 1
    goblin: { img: 'monsters/goblin.png', name: 'Goblin', icon: 'g', kind: 'humanoid', power: 3, hp: 3, damage: 1, scare: 8, scareBonus: 2, weakBonus: 0, cat: 1, brave_reward: 3 },
    bandit: { img: 'monsters/bandit.png', name: 'Bandit', icon: 'g', kind: 'humanoid', power: 3, hp: 4, damage: 1, scare: 6, scareBonus: 2, weakBonus: 0, cat: 1, brave_reward: 2 },
    beetle: { img: 'monsters/beetle.png', name: 'Beetle', icon: 'b', kind: 'shelly', power: 6, hp: 2, damage: 1, scare: 5, scareBonus: 1, weakBonus: 4, cat: 1, brave_reward: 1 },
    armed_goblin: { img: 'monsters/armed_goblin.png', name: 'Armed Goblin', icon: 'b', kind: 'shelly', power: 5, hp: 3, damage: 1, scare: 8, scareBonus: 3, weakBonus: 3, cat: 1, brave_reward: 3 },
    slime: { img: 'monsters/slime.png', name: 'Slime', icon: 's', kind: 'slimey', power: 4, hp: 4, damage: 1, scare: 6, scareBonus: 1, weakBonus: 3, cat: 1, brave_reward: 1 },
    living_flesh: { img: 'monsters/living_flesh.png', name: 'Living Flesh', icon: 'f', kind: 'slimey', power: 3, hp: 3, damage: 1, scare: 15, scareBonus: 5, weakBonus: 2, cat: 1, brave_reward: 4 },
    skeleton: { img: 'monsters/skeleton.png', name: 'Skeleton', icon: 'u', kind: 'undead', power: 4, hp: 4, damage: 1, scare: 12, scareBonus: 5, weakBonus: 4, cat: 1, brave_reward: 4 },
    zombie: { img: 'monsters/zombie.png', name: 'Zombie', icon: 'u', kind: 'undead', power: 3, hp: 5, damage: 1, scare: 12, scareBonus: 2, weakBonus: 3, cat: 1, brave_reward: 2 },

    //cat 2
    orc: { img: 'monsters/orc.png', name: 'Orc', icon: 'g', kind: 'humanoid', power: 5, hp: 5, damage: 1, scare: 20, scareBonus: 4, weakBonus: 0, cat: 2, brave_reward: 4 },
    headhunter: { img: 'monsters/headhunter.png', name: 'Headhunter', icon: 'g', kind: 'humanoid', power: 8, hp: 4, damage: 1, scare: 16, scareBonus: 1, weakBonus: 0, cat: 2, brave_reward: 4 },
    possesed_human: { img: 'monsters/possesed_human.png', name: 'Possesed Human', icon: 'g', kind: 'humanoid', power: 8, hp: 2, damage: 1, scare: 40, scareBonus: 3, weakBonus: 0, cat: 2, brave_reward: 5 },
    armored_orc: { img: 'monsters/armored_orc.png', name: 'Armored Orc', icon: 'b', kind: 'shelly', power: 10, hp: 5, damage: 1, scare: 25, scareBonus: 2, weakBonus: 4, cat: 2, brave_reward: 6 },
    siren: { img: 'monsters/siren.png', name: 'Siren', icon: 's', kind: 'slimey', power: 6, hp: 5, damage: 1, scare: 30, scareBonus: 10, weakBonus: 6, cat: 2, brave_reward: 3 },
    ghoul: { img: 'monsters/ghoul.png', name: 'Ghoul', icon: 'u', kind: 'undead', power: 10, hp: 5, damage: 1, scare: 35, scareBonus: 5, weakBonus: 4, cat: 2, brave_reward: 6 },

    //cat 3
    werewolf: { img: 'monsters/werewolf.png', name: 'Werewolf', icon: 'g', kind: 'humanoid', power: 9, hp: 6, damage: 1, scare: 45, scareBonus: 5, weakBonus: 0, cat: 3, brave_reward: 7 },
    goblin_magee: { img: 'monsters/goblin_mage.png', name: 'Goblin Mage', icon: 'g', kind: 'humanoid', power: 10, hp: 3, damage: 1, scare: 40, scareBonus: 2, weakBonus: 0, cat: 3, brave_reward: 7 },
    dark_knight: { img: 'monsters/dark_knight.png', name: 'Dark Knight', icon: 'b', kind: 'shelly', power: 12, hp: 5, damage: 1, scare: 50, scareBonus: 6, weakBonus: 8, cat: 3, brave_reward: 8 },
    golem: { img: 'monsters/golem.png', name: 'Golem', icon: 'b', kind: 'shelly', power: 10, hp: 8, damage: 1, scare: 35, scareBonus: 4, weakBonus: 6, cat: 3, brave_reward: 6 },
    gestalt: { img: 'monsters/Gestalt.png', name: 'Gestalt', icon: 's', kind: 'slimey', power: 14, hp: 4, damage: 1, scare: 50, scareBonus: 4, weakBonus: 7, cat: 3, brave_reward: 7 },
    living_darkness: { img: 'monsters/living_darkness.png', name: 'Living Darkness', icon: 'f', kind: 'slimey', power: 7, hp: 6, damage: 1, scare: 60, scareBonus: 9, weakBonus: 4, cat: 3, brave_reward: 1 },
    imp: { img: 'monsters/imp.png', name: 'Imp', icon: 'u', kind: 'undead', power: 11, hp: 6, damage: 1, scare: 66, scareBonus: 6, weakBonus: 6, cat: 3, brave_reward: 8 },
    yurei: { img: 'monsters/yurei.png', name: 'Yurei', icon: 'u', kind: 'undead', power: 16, hp: 1, damage: 1, scare: 50, scareBonus: 4, weakBonus: 10, cat: 3, brave_reward: 6 },

    //cat 4
    killer: { img: 'monsters/killer.png', name: 'Killer', icon: 'g', kind: 'humanoid', power: 15, hp: 4, damage: 1, scare: 70, scareBonus: 3, weakBonus: 0, cat: 4, brave_reward: 8 },
    dark_wizard: { img: 'monsters/dark_wizard.png', name: 'Dark Wizard', icon: 'g', kind: 'humanoid', power: 13, hp: 5, damage: 1, scare: 80, scareBonus: 8, weakBonus: 0, cat: 4, brave_reward: 8 },
    iron_warrior: { img: 'monsters/iron_warrior.png', name: 'Iron Warrior', icon: 'b', kind: 'shelly', power: 18, hp: 3, damage: 1, scare: 75, scareBonus: 6, weakBonus: 8, cat: 4, brave_reward: 8 },
    mimic: { img: 'monsters/mimic.png', name: 'Mimic', icon: 's', kind: 'slimey', power: 15, hp: 5, damage: 1, scare: 100, scareBonus: 10, weakBonus: 12, cat: 4, brave_reward: 10 },
    demon: { img: 'monsters/demon.png', name: 'Demon', icon: 'u', kind: 'undead', power: 20, hp: 4, damage: 1, scare: 90, scareBonus: 4, weakBonus: 9, cat: 4, brave_reward: 9 },

    // bosses: boss: true  (not picked for normal 'e' rooms) - big letters
    dungeon_master: { img: 'monsters/dungeon_master.png', name: 'Dungeon Master', icon: 'M', kind: 'humanoid', power: 16, hp: 16, damage: 1, scare: 100, scareBonus: 18, weakBonus: 0, cat: 5, brave_reward: 12 },// LIFE STEAL ! //do you even have enough weapons?
    ironskin_dragon: { img: 'monsters/ironskin_dragon.png', name: 'Ironskin Dragon', icon: 'D', kind: 'shelly', power: 24, hp: 10, damage: 2, scare: 50, scareBonus: 10, weakBonus: 5, cat: 5, brave_reward: 12 }, //has 2 dmg
    lich: { img: 'monsters/lich.png', name: 'Lich', icon: 'L', kind: 'slimey', power: 22, hp: 8, damage: 1, scare: 70, scareBonus: 10, weakBonus: 10, cat: 5, brave_reward: 12 }, // his scare grows with each time he gets hit up to 120
    lucifer: { img: 'monsters/lucifer.png', name: 'Lucifer', icon: 'u', kind: 'undead', power: 27, hp: 12, damage: 1, scare: 80, scareBonus: 5, weakBonus: 18, cat: 5, brave_reward: 12 }, //weakBonus is 8+(hp-2)/2

    //cat 6 enraged bosses
    enraged_dungeon_master: { img: 'monsters/enraged_dungeon_master.png', name: 'Enraged Dungeon Master', icon: 'M', kind: 'humanoid', power: 20, hp: 10, damage: 1, scare: 220, scareBonus: 30, weakBonus: 0, cat: 6, brave_reward: 16 },// LIFE STEAL ! //do you even have enough weapons?
    enraged_ironskin_dragon: { img: 'monsters/enraged_ironskin_dragon.png', name: 'Enraged Ironskin Dragon', icon: 'D', kind: 'shelly', power: 26, hp: 8, damage: 2, scare: 220, scareBonus: 20, weakBonus: 6, cat: 6, brave_reward: 16 }, //has 2 dmg
    enraged_lich: { img: 'monsters/enraged_lich.png', name: 'Enraged Lich', icon: 'L', kind: 'slimey', power: 28, hp: 8, damage: 1, scare: 240, scareBonus: 16, weakBonus: 6, cat: 6, brave_reward: 16 }, // his scare grows with each time he gets hit up to 120
    enraged_lucifer: { img: 'monsters/enraged_lucifer.png', name: 'Enraged Lucifer', icon: 'u', kind: 'undead', power: 30, hp: 9, damage: 1, scare: 240, scareBonus: 13, weakBonus: 10, cat: 6, brave_reward: 16 }, //weakBonus is 8+(hp-2)/2


};

// bonus = added to the player's stats while worn
// there are 3 slots for trinkets so u can get one of eeach type
//  head, neck, finger
// there are also trinkets called elementals - they do not go into eq, they just apply to u and work and u cannot get rid of them 
const trinkets = {
    //head
    helmet: { img: 'trinkets/helmet.png', name: 'Helmet', type: 'head', bonus: { draw_not_deal_dmg: true } }, // if you draw on a roll u do not take dmg
    crown: { img: 'trinkets/crown.png', name: 'Crown', type: 'head', bonus: { first_hit_no_dmg: true } }, //u do not get hit first time u get hit
    diadem: { img: 'trinkets/diadem.png', name: 'Diadem', type: 'head', bonus: { bonus_against_undead: 5 } },

    //neck
    heart_necklace: { img: 'trinkets/heart_necklace.png', name: 'Heart Necklace', type: 'neck', bonus: { bonus_max_hp: 2 } }, //u get bonus_max_hp
    magiluminessence: { img: 'trinkets/magiluminessnce.png', name: 'Magiluminessence', type: 'neck', bonus: { battle_bravery: 5, bonus_escape: 1, stealth_pass: 3 } }, //+5 brave IN BATTLE, +1 to escape chance (so 2/3 instead of 1/2) stealth pass - 5/6 of passing by E room second time with no new enemies instead of 3/6
    moon_necklace: { img: 'trinkets/moon_necklace.png', name: 'Moon necklace', type: 'neck', bonus: { bonus_against_humanoid: 2, bonus_against_shelly: 4 } },

    //finger slot
    ring_of_death: { img: 'trinkets/death_ring.png', name: 'Ring of Death', type: 'finger', bonus: { death_door: true } }, // you have a 60% chance to avoid death - default 30%
    ring_of_thief: {
        img: 'trinkets/thief_ring.png',
        name: 'Ring of Thief', type: 'finger', bonus: { bonus_gold: 2 } // each enemy gives u additional 2 gold when killed
    },
    darkness_ring: {
        img: 'trinkets/darkness_ring.png',
        name: 'Darkness Ring', type: 'finger', bonus: { bonus_max_hp_negate: 3, bonus_power: 2 } //reduces max hp but gives power
    },

    //elementals are trinkets that are alwyas on and  you have no choice on them - they give more score at the end
    //Everliving heart - u get it when activating heart of the dungeon
    everliving_heart: { img: 'trinkets/pulsating_heart.png', name: 'Everliving Heart', type: 'elemental', bonus: { bonus_max_hp: 2, bonus_bravery: 5 } }, //increases bravery by 5 - to make game suddenly harder  
    //

    //Shadowy orbs - first time u rolled for loot from enemy u get it
    shadowy_orbs: {
        img: 'trinkets/shadowy_orb.png',
        name: 'Shadowy Orbs', type: 'elemental', bonus: { reduce_weapon_break_chance: true } // changes the chance from 2/3 to 1/3 that 0 durability weapon wont break
    },

    //Magical crystal - drops from the first boss
    magical_crystal: {
        img: 'trinkets/magic_crystal.png',
        name: 'Magical Crystal', type: 'elemental', bonus: { bonus_power: 2 }
    },

    // Book of spells - can be found in the second lost camp you find
    spellbook: {
        img: 'trinkets/spellbook.png',
        name: 'Spellbook', type: 'elemental', bonus: { bonus_against_slimey: 2, bonus_against_humanoid: 2 }
    }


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

module.exports = { WEAPON_TYPES, WEAKNESS, weapons, enemies, trinkets, MAP_SIZE, ROOM_COUNTS };