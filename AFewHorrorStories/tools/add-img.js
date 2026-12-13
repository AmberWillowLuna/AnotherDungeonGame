// Adds  img: '...'  to every weapon, enemy and trinket in game/defs.js.
//
//   run from the AFewHorrorStories folder:     node tools/add-img.js
//
// - it makes a backup first (game/defs.js.bak)
// - it is safe to run again: entries that already have an img are skipped
// - paths are relative to public/assets/
// If you rename a picture, change the file name here (or edit defs.js by hand) and run it again.
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'game', 'defs.js');

// id in defs.js  ->  picture.   (a few file names have typos / different names - they are listed as they ARE on disk)
const IMG = {
    // weapons
    stick: 'items/stick.png', mace: 'items/mace.png', club: 'items/club.png', shield: 'items/shield.png',
    knife: 'items/knife.png', machete: 'items/machte.png', axe: 'items/axe.png', sword: 'items/sword.png',
    pickaxe: 'items/pickaxe.png', spike: 'items/spike.png', javelin: 'items/javelin.png', spear: 'items/spear.png',

    // enemies
    blinded_lunatic: 'monsters/blinded_lunatic.png', big_spider: 'monsters/big_spider.png', snail: 'monsters/snail.png',
    bug: 'monsters/bug.png', odd_spider: 'monsters/odd_spider.png',
    goblin: 'monsters/goblin.png', bandit: 'monsters/bandit.png', beetle: 'monsters/beetle.png',
    armed_goblin: 'monsters/armed_goblin.png', slime: 'monsters/slime.png', living_flesh: 'monsters/living_flesh.png',
    skeleton: 'monsters/skeleton.png', zombie: 'monsters/zombie.png',
    orc: 'monsters/orc.png', headhunter: 'monsters/headhunter.png', possesed_human: 'monsters/possesed_human.png',
    armored_orc: 'monsters/armored_orc.png', siren: 'monsters/siren.png', ghoul: 'monsters/ghoul.png',
    werewolf: 'monsters/werewolf.png', goblin_magee: 'monsters/goblin_mage.png', goblin_mage: 'monsters/goblin_mage.png',
    dark_knight: 'monsters/dark_knight.png', golem: 'monsters/golem.png', gestalt: 'monsters/Gestalt.png',
    living_darkness: 'monsters/living_darkness.png', imp: 'monsters/imp.png', yurei: 'monsters/yurei.png',
    killer: 'monsters/killer.png', dark_wizard: 'monsters/dark_wizard.png', iron_warrior: 'monsters/iron_warrior.png',
    mimic: 'monsters/mimic.png', demon: 'monsters/demon.png',
    dungeon_master: 'monsters/dungeon_master.png', ironskin_dragon: 'monsters/ironskin_dragon.png',
    lich: 'monsters/lich.png', lucifer: 'monsters/lucifer.png',
    enraged_dungeon_master: 'monsters/enraged_dungeon_master.png', enraged_ironskin_dragon: 'monsters/enraged_ironskin_dragon.png',
    enraged_lich: 'monsters/enraged_lich.png', enraged_lucifer: 'monsters/enraged_lucifer.png',

    // trinkets
    helmet: 'trinkets/helmet.png', crown: 'trinkets/crown.png', diadem: 'trinkets/diadem.png',
    heart_necklace: 'trinkets/heart_necklace.png', magiluminessence: 'trinkets/magiluminessnce.png', moon_necklace: 'trinkets/moon_necklace.png',
    ring_of_death: 'trinkets/death_ring.png', ring_of_thief: 'trinkets/thief_ring.png', darkness_ring: 'trinkets/darkness_ring.png',
    everliving_heart: 'trinkets/pulsating_heart.png', shadowy_orbs: 'trinkets/shadowy_orb.png',
    magical_crystal: 'trinkets/magic_crystal.png', spellbook: 'trinkets/spellbook.png',
};

let text = fs.readFileSync(FILE, 'utf8');
fs.writeFileSync(FILE + '.bak', text);

let added = 0, skipped = 0;
const notFound = [];
for (const [id, img] of Object.entries(IMG)) {
    const entry = new RegExp(`([\\s,{])(${id})(\\s*:\\s*\\{)`);       // "  stick: {"  - the key must stand alone (not part of enraged_lich)
    const m = entry.exec(text);
    if (!m) { notFound.push(id); continue; }
    // the text of THIS entry only: from its "{" to the matching "}" (entries can be one line or many, and can contain { } inside)
    const open = m.index + m[0].length - 1;
    let depth = 0, end = open;
    for (; end < text.length; end++) {
        if (text[end] === '{') depth++;
        else if (text[end] === '}' && --depth === 0) break;
    }
    if (/\bimg\s*:/.test(text.slice(open, end))) { skipped++; continue; }
    text = text.replace(entry, `$1$2$3 img: '${img}',`);
    added++;
}
fs.writeFileSync(FILE, text);
console.log(`img added to ${added} entries, ${skipped} already had one.`);

// the ids in defs.js that did not get a picture (new things you added later)
delete require.cache[require.resolve(FILE)];
const defs = require(FILE);
const missing = [];
for (const group of ['weapons', 'enemies', 'trinkets']) for (const [id, def] of Object.entries(defs[group])) if (!def.img) missing.push(`${group}.${id}`);
if (missing.length) console.log('STILL WITHOUT A PICTURE (add them to IMG in this file, or write img: by hand):\n  ' + missing.join('\n  '));
else console.log('Every weapon, enemy and trinket has a picture.');
if (notFound.length) console.log('(listed here but not in defs.js, ignored: ' + notFound.join(', ') + ')');