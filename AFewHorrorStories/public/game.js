import { connect, clearToken } from './connect.js';

const socket = connect(); // same token = the server knows who you are on this page too
const $ = (id) => document.getElementById(id);
const ask = (event, data = {}) => new Promise((resolve) => socket.emit(event, data, resolve));

// ------------------------------------------------------------ drawing
function el(tag, text, className) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;   // textContent: safe, never runs HTML
    if (className) e.className = className;
    return e;
}

function renderShop(shop, me) {
    $('shopBox').hidden = !shop;
    if (!shop) return;
    const box = $('shopList');
    box.replaceChildren();

    const line = (text, price, onBuy) => {
        const row = el('div', text + ' ');
        const b = el('button', `Buy (${price} gold)`, 'secondary');
        b.disabled = me.gold < price;
        b.addEventListener('click', onBuy);
        row.append(b);
        box.append(row);
    };
    shop.weapons.forEach((w, index) => {
        if (!w) box.append(el('div', '(sold out)', 'muted'));
        else line(`${w.name} (${w.type}, power ${w.power}, durability ${w.durability})`, w.price, () => send('buy', { kind: 'weapon', index }));
    });
    shop.goods.forEach((g, index) => {
        if (!g) box.append(el('div', '(sold out)', 'muted'));
        else line(g.label, g.price, () => send('buy', { kind: 'good', index }));
    });
    if (shop.smithing) {
        const row = el('div', 'Smith: repairs half of your weapon\'s durability. ');
        if (shop.smithing.cost === null) row.append(el('span', '(you have no weapon)', 'muted'));
        else {
            const b = el('button', `Repair weapon (${shop.smithing.cost} gold)`, 'secondary');
            b.disabled = me.gold < shop.smithing.cost;
            b.addEventListener('click', () => send('smith'));
            row.append(b);
        }
        box.append(row);
    }
    box.append(el('div', `Restocks left: weapons ${shop.restock.weapons}, goods ${shop.restock.goods}`, 'muted'));
}

// `s` is what Game.viewFor() on the server returns: { me, grid, others, enemy, tile, enraged, message }
function render(s) {
    // map: the server sends rows of characters; we only add the players on top
    const rows = s.grid.map((row) => row.split(''));
    for (const o of s.others) rows[o.y][o.x] = '&';
    rows[s.me.y][s.me.x] = '@';
    $('map').textContent = rows.map((r) => r.join(' ')).join('\n');

    // me
    const me = s.me;
    $('meName').textContent = me.name + (s.enraged ? '  (the dungeon is enraged!)' : '');
    $('meStats').textContent = `HP ${me.hp}/${me.maxHp} - gold ${me.gold} - bravery ${me.bravery}`;
    $('meWeapon').textContent = me.weapon
        ? `Weapon: ${me.weapon.name} (${me.weapon.type}) - power ${me.weapon.power}` +
        (me.weapon.totalPower !== me.weapon.power ? ` (${me.weapon.totalPower} with bonuses)` : '') +
        ` - durability ${me.weapon.durability}`
        : 'Weapon: none (bare hands)';
    $('meBonuses').textContent = me.bonuses.length ? 'Bonuses: ' + me.bonuses.join(', ') : '';
    $('meWorn').textContent = ['head', 'neck', 'finger'].map((slot) => `${slot}: ${me.worn[slot] || '-'}`).join(' | ');
    $('meElementals').textContent = me.elementals.length ? 'Elementals: ' + me.elementals.join(', ') : '';

    // inventory: every item gets a Wear button; worn things get a Take off button
    const inv = $('meInventory');
    inv.replaceChildren(el('div', me.inventory.length ? 'Inventory:' : 'Inventory: empty'));
    me.inventory.forEach((item, index) => {
        const row = el('div', item.label + ' ');
        if (item.action) {    // Wear / Wield / Use
            const b = el('button', item.verb, 'secondary');
            b.addEventListener('click', () => send(item.action, { index }));
            row.append(b);
        }
        inv.append(row);
    });
    for (const slot of ['head', 'neck', 'finger']) {
        if (!me.worn[slot]) continue;
        const row = el('div', `${me.worn[slot]} `);
        const b = el('button', 'Take off', 'secondary');
        b.addEventListener('click', () => send('unwear', { slot }));
        row.append(b);
        inv.append(row);
    }

    // shop (only when you stand in a merchant's room)
    renderShop(s.shop, me);

    // fight or walk
    const fighting = !!s.enemy;
    const dead = me.hp <= 0;
    $('enemyBox').hidden = !fighting || dead;
    $('moveBox').hidden = fighting || dead;
    $('tileInfo').textContent = 'You are in: ' + s.tile.name;
    $('interactBtn').hidden = !s.tile.canInteract;
    $('interactBtn').textContent = s.tile.verb;
    if (fighting) {
        $('enemyName').textContent = `${s.enemy.icon} ${s.enemy.name}${s.enemy.boss ? ' (BOSS)' : ''}`;
        $('enemyStats').textContent = `${s.enemy.kind} - HP ${s.enemy.hp}`;
    }
    $('message').textContent = dead ? s.message + ' (You are dead.)' : s.message;
}

// ------------------------------------------------------------ actions
// The browser only SAYS what it wants. The server decides what happens
// and answers with a new "state" message (see socket.on('state') below).
async function send(event, data) {
    const res = await ask(event, data);
    $('error').textContent = res.ok ? '' : res.error;
}

document.querySelectorAll('[data-dir]').forEach((b) =>
    b.addEventListener('click', () => send('move', { dir: b.dataset.dir })));
$('swingBtn').addEventListener('click', () => send('swing'));
$('runBtn').addEventListener('click', () => send('run'));
$('interactBtn').addEventListener('click', () => send('interact'));

// keyboard: arrows / WASD (space = swing)
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
document.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); send('swing'); }
    else if (KEYS[e.key] || KEYS[e.key.toLowerCase()]) {
        e.preventDefault();
        send('move', { dir: KEYS[e.key] || KEYS[e.key.toLowerCase()] });
    }
});

$('leaveBtn').addEventListener('click', () => {
    socket.emit('leaveGame', {}, () => { location.href = '/manage.html'; });
});

// ------------------------------------------------------------ start
socket.on('state', render); // the server pushes a new view after every action (yours AND other players')

async function start() {
    const lobbyRes = await ask('getMyLobby');
    if (!lobbyRes.ok) { clearToken(); location.href = '/'; return; }                          // not logged in
    if (!lobbyRes.lobby || !lobbyRes.lobby.started) { location.href = '/manage.html'; return; } // no running game
    $('lobbyInfo').textContent = `Lobby ${lobbyRes.lobby.id} - players: ${lobbyRes.lobby.players.join(', ')}`;

    const res = await ask('getState');   // first picture of the game
    if (!res.ok) { $('error').textContent = res.error; return; }
    render(res.state);
}
start();