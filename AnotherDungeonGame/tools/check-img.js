// Finds out why a picture does not show.      run from the AFewHorrorStories folder:     node tools/check-img.js
//   1) does every weapon / enemy / trinket / item have an img in defs.js (itemDefs.js)?
//   2) does that file really exist in public/assets (exact spelling, also capital letters)?
//   3) does the SERVER really send the picture to the browser? (if not, one of the game files is an old version)
const fs = require('fs');
const path = require('path');

const ASSETS = path.join(__dirname, '..', 'public', 'assets');
const problems = [];
const hints = new Set();

// exact-case file check (Windows would say "yes" to Gestalt.png even if you wrote gestalt.png)
function fileExists(rel) {
    const dir = path.join(ASSETS, path.dirname(rel));
    return fs.existsSync(dir) && fs.readdirSync(dir).includes(path.basename(rel));
}

let defs, itemDefs;
try { defs = require('../game/defs'); itemDefs = require('../game/itemDefs'); }
catch (e) { console.log('Cannot load game/defs.js:\n  ' + e.message + '\n(fix that first)'); process.exit(1); }

// ---- 1 + 2
function checkGroup(label, group) {
    for (const [id, d] of Object.entries(group)) {
        if (!d.img) { problems.push(`${label}.${id}: has no img in the defs file`); hints.add('Run  node tools/add-img.js  (it adds the img lines to defs.js), then RESTART the server.'); }
        else if (!fileExists(d.img)) problems.push(`${label}.${id}: picture not found: public/assets/${d.img}`);
    }
}
checkGroup('weapons', defs.weapons);
checkGroup('enemies', defs.enemies);
checkGroup('trinkets', defs.trinkets);
checkGroup('items', itemDefs.items);

// ---- 3: what the server sends
try {
    const Game = require('../game/Game'), Trinket = require('../game/Trinket'), Item = require('../game/Item'), Weapon = require('../game/Weapon'), Enemy = require('../game/Enemy');
    const g = new Game({ id: 0, players: [{ key: 'x', name: 'X' }] });
    const p = g.players.get('x');
    const trinketId = Object.keys(defs.trinkets).find((id) => ['head', 'neck', 'finger'].includes(defs.trinkets[id].type));
    p.inventory.push(new Trinket(trinketId));
    p.wear(0);
    p.inventory.push(new Item('bread'), new Weapon(Object.keys(defs.weapons)[0]), new Trinket(trinketId === 'helmet' ? 'crown' : 'helmet'));
    g.encounters.set('x', { enemy: Enemy.pick(0, false), k: '0,0', shieldUsed: false });
    const v = g.viewFor('x');
    const slot = Object.values(v.me.worn).find(Boolean);
    const merchant = [...g.merchants.values()][0].toClient(p);

    const sends = (name, ok, files) => { if (!ok) { problems.push(`the server does NOT send a picture for ${name}`); hints.add(`An old file is still in use. Paste the newest: ${files}  - then RESTART the server.`); } };
    sends('your weapon', v.me.weapon && v.me.weapon.img, 'game/Weapon.js, game/Player.js');
    sends('the enemy', v.enemy && v.enemy.img, 'game/Enemy.js');
    sends('worn trinkets', slot && slot.img, 'game/Trinket.js, game/Player.js');
    sends('inventory items', v.me.inventory.length > 0 && v.me.inventory.every((i) => i.img), 'game/Player.js, game/Item.js, game/Weapon.js, game/Trinket.js');
    sends('shop items', merchant.weapons.every((w) => w.img) && merchant.goods.every((x) => x.img), 'game/Merchant.js');
    sends('room pictures', v.roomImg, 'game/Game.js, game/rooms.js');
} catch (e) { problems.push('could not test what the server sends: ' + e.message); }

// ---- report
if (!problems.length) {
    console.log('All good: every picture is in the defs, the files exist, and the server sends them.');
    console.log('If they still do not show: RESTART the server (Ctrl+C, node server.js), then reload the page with Ctrl+F5.');
    console.log('Still nothing? Press F12 in the browser, open the Network tab, reload, and look for red (404) lines under /assets/.');
} else {
    console.log(problems.length + ' problem(s):\n  ' + problems.join('\n  '));
    console.log('\nWhat to do:\n  - ' + [...hints].join('\n  - '));
    process.exitCode = 1;
}
