import { connect, clearToken } from './connect.js';

const socket = connect(); // same token = the server knows who you are on this page too
const $ = (id) => document.getElementById(id);
const ask = (event, data = {}) => new Promise((resolve) => socket.emit(event, data, resolve));

const ASSETS = '/assets/';           // pictures live in public/assets/  (the server sends paths like "items/axe.png")
const SLOTS = ['head', 'neck', 'finger'];

// ------------------------------------------------------------ small helpers
function el(tag, text, className) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;   // textContent: safe, never runs HTML
    if (className) e.className = className;
    return e;
}
function button(label, onClick, className) {
    const b = el('button', label, className);
    b.addEventListener('click', onClick);
    return b;
}

// A picture. size = 'sm' | 'md' | 'lg' | 'monster'. If there is no picture (or the file is missing),
// a small grey box with the first letters is shown instead, so nothing breaks.
function icon(path, alt, size) {
    const text = alt && alt.trim() ? alt.trim().slice(0, 2) : '\u00b7';
    const fallback = () => el('span', text, `icon fallback ${size}`);
    if (!path) return fallback();
    const img = document.createElement('img');
    img.className = `icon ${size}`;
    img.src = ASSETS + path;
    img.alt = alt || '';
    img.title = alt || '';
    img.addEventListener('error', () => img.replaceWith(fallback()));
    return img;
}

// ------------------------------------------------------------ drawing
// `s` is what Game.viewFor() on the server returns:
//   { me, grid, tileImg, roomImg, others, enemy, shop, panel, tile, enraged, message }
function render(s) {
    renderMap(s);
    renderStats(s);
    renderRoom(s);
    renderInventory(s.me);
    renderEquipment(s.me);
    renderGoals(s.goals);
}

// MAP: every room you have seen is its picture, the rest is dark
function renderMap(s) {
    const map = $('mapgrid');
    map.style.setProperty('--cols', s.grid[0].length);
    const occupied = new Set(s.occupied);
    const tiles = [];
    s.grid.forEach((row, y) => [...row].forEach((ch, x) => {
        const tile = el('div', undefined, 'tile');
        if (ch === '?') tile.classList.add('fog');
        else tile.append(icon(s.tileImg[x + ',' + y], ch, 'sm'));

        // an enemy is still waiting in this room: red frame + "!"
        if (occupied.has(x + ',' + y)) {
            tile.classList.add('occupied');
            tile.append(el('span', '!', 'alert'));
            tile.title = 'An enemy is waiting here';
        }

        const here = s.others.filter((o) => o.x === x && o.y === y);
        if (here.length) { tile.append(el('span', '&', 'badge')); tile.title = here.map((o) => o.name).join(', '); }
        if (x === s.me.x && y === s.me.y) { tile.classList.add('me'); tile.title = 'You'; }
        tiles.push(tile);
    }));
    map.replaceChildren(...tiles);
}

// GOALS (bottom): the goal meter. When every goal is done the Win button appears.
function renderGoals(goals) {
    $('goalsCount').textContent = `${goals.done} / ${goals.total}`;
    $('goalsLine').textContent = `Goals ${goals.done} / ${goals.total}`;
    $('goalsFill').style.width = Math.round((goals.done / goals.total) * 100) + '%';
    $('goalsList').replaceChildren(...goals.list.map((g) => {
        const row = el('div', undefined, 'goal' + (g.done ? ' done' : '') + (g.blocked ? ' blocked' : ''));
        const what = el('span', g.text, 'what');
        if (g.blocked) what.append(el('small', 'no longer possible in this run'));
        else if (g.hint && !g.done) what.append(el('small', g.hint));
        row.append(el('span', g.done ? '\u2713' : '\u25cb', 'check'), what, el('span', g.done ? 'done' : `${g.have} / ${g.need}`, 'prog'));
        return row;
    }));
    $('winBox').hidden = !goals.complete;
}

// STATS (top right)
function renderStats(s) {
    const me = s.me;
    $('meName').textContent = me.name;
    $('hpText').textContent = `${me.hp} / ${me.maxHp}`;
    $('hpFill').style.width = Math.max(0, Math.min(100, (me.hp / me.maxHp) * 100)) + '%';
    $('meStats').textContent = `Gold ${me.gold} - Bravery ${me.bravery}`;
    $('enragedNote').hidden = !s.enraged;
}

// ROOM (right, middle): the picture, what is going on, and what you can do
function renderRoom(s) {
    const me = s.me;
    const dead = me.hp <= 0;
    const fighting = !!s.enemy;

    const img = $('roomImg');
    img.onerror = () => { img.removeAttribute('src'); };
    if (s.roomImg) img.src = ASSETS + s.roomImg; else img.removeAttribute('src');
    img.alt = s.tile.name;
    // an enemy room says whether somebody is waiting in it or it is cleared (a cleared one may still get a NEW enemy when you walk in)
    $('roomName').textContent = s.tile.name + (s.tile.status ? ` (${s.tile.status === 'occupied' ? 'enemy waiting' : 'cleared'})` : '');
    $('message').textContent = dead ? s.message + ' (You are dead.)' : s.message;

    // walking
    $('moveBox').hidden = fighting || dead;

    // fighting
    $('fightBox').hidden = !fighting || dead;
    if (fighting) {
        $('enemyPic').replaceChildren(icon(s.enemy.img, s.enemy.name, 'monster'));
        $('enemyName').textContent = s.enemy.name + (s.enemy.boss ? ' (BOSS)' : '');
        renderEnemyStats(s.enemy);
    }

    // interact (heart, camp)
    $('interactBtn').hidden = !s.tile.canInteract || dead;
    $('interactBtn').textContent = s.tile.verb;

    renderShop(s.shop, me);
    renderPanel(s.panel, me);
}

// the enemy's numbers, worked out by the server for YOUR weapon and bravery (see game/enemyInfo.js)
function renderEnemyStats(enemy) {
    const i = enemy.info;
    $('enemyStats').textContent = `${i.kind} - HP ${enemy.hp} - hits you for ${i.damage}`;
    $('enemyPower').textContent = i.power;

    // where the Power number comes from
    const parts = [`base ${i.basePower}`];
    if (i.enragedBonus) parts.push(`+${i.enragedBonus} enraged`);
    if (i.scared) parts.push(`+${i.scareBonus} scared`);
    if (i.weakApplies) parts.push(`-${i.weakBonus} weakness`);

    const lines = [`Power ${i.power} = ${parts.join(' ')}. You need to roll higher than this.`];
    lines.push(`Scare ${i.scare}: ` + (i.scared
        ? `your bravery is ${i.yourBravery}, so you are scared (+${i.scareBonus} power).`
        : `your bravery is ${i.yourBravery}, so you are not scared (it would add +${i.scareBonus}).`));
    lines.push(i.weakTo
        ? `Weak to ${i.weakTo} weapons (-${i.weakBonus} power) - ${i.weakApplies ? 'your weapon matches!' : 'your weapon does not match.'}`
        : 'No weakness.');
    $('enemyDetails').replaceChildren(...lines.map((t) => el('div', t)));
}

function renderShop(shop, me) {
    $('shopBox').hidden = !shop;
    if (!shop) return;
    const box = $('shopList');
    box.replaceChildren();

    const line = (img, text, price, onBuy) => {
        const row = el('div', undefined, 'shoprow');
        const b = button(`Buy (${price} gold)`, onBuy, 'secondary');
        b.disabled = me.gold < price;
        row.append(icon(img, text, 'sm'), el('span', text), b);
        box.append(row);
    };
    const soldOut = () => box.append(el('div', '(sold out)', 'muted'));

    shop.weapons.forEach((w, index) => {
        if (!w) return soldOut();
        line(w.img, `${w.name} (${w.type}, power ${w.power}, durability ${w.durability})`, w.price, () => send('buy', { kind: 'weapon', index }));
    });
    shop.goods.forEach((g, index) => {
        if (!g) return soldOut();
        line(g.img, g.label, g.price, () => send('buy', { kind: 'good', index }));
    });
    if (shop.smithing) {
        const row = el('div', undefined, 'shoprow');
        row.append(el('span', "Smith: repairs half of your weapon's durability."));
        if (shop.smithing.cost === null) row.append(el('span', '(you have no weapon)', 'muted'));
        else {
            const b = button(`Repair (${shop.smithing.cost} gold)`, () => send('smith'), 'secondary');
            b.disabled = me.gold < shop.smithing.cost;
            row.append(b);
        }
        box.append(row);
    }
    box.append(el('div', `Restocks left: weapons ${shop.restock.weapons}, goods ${shop.restock.goods}`, 'muted'));
}

// pond / chamber: the trinkets you could hold in the pond or drop in the pit (worn ones and inventory ones)
function trinketChoices(me) {
    const out = [];
    for (const slot of SLOTS) if (me.worn[slot]) out.push({ source: 'worn', ref: slot, label: me.worn[slot].label, img: me.worn[slot].img });
    me.inventory.forEach((item, index) => { if (item.isTrinket) out.push({ source: 'inventory', ref: index, label: item.label, img: item.img }); });
    return out;
}

function renderPanel(panel, me) {
    $('roomBox').hidden = !panel;
    if (!panel) return;
    const list = $('roomList');
    list.replaceChildren();
    const choice = (c, verb, event, disabled) => {
        const row = el('div', undefined, 'choice');
        const b = button(verb, () => send(event, { source: c.source, ref: c.ref }), 'secondary');
        b.disabled = !!disabled;
        row.append(icon(c.img, c.label, 'sm'), el('span', c.label), b);
        list.append(row);
    };
    const choices = trinketChoices(me);

    if (panel.type === 'pond') {
        $('roomTitle').textContent = 'Weird pond';
        list.append(el('div', `Hold a trinket in the water to turn it into another one (costs ${panel.rerollHp} HP):`));
        if (!choices.length) list.append(el('div', '(you have no trinkets)', 'muted'));
        for (const c of choices) choice(c, 'Hold in pond', 'pondReroll', me.hp <= panel.rerollHp);
        list.append(el('div', `Or let the souls flow into your weapon: +${panel.boostPower} power in your next fight, but it loses 1 durability and 1 max durability (costs ${panel.boostHp} HP):`));
        const b = button('Boost weapon', () => send('pondBoost'), 'secondary');
        b.disabled = !me.weapon || me.hp <= panel.boostHp;
        list.append(b);
    } else if (panel.type === 'chamber') {
        $('roomTitle').textContent = 'Chamber';
        list.append(el('div', `Drop ${panel.goldCost} gold into the pit for a random effect (could be good, could be bad):`));
        const b = button(`Drop ${panel.goldCost} gold`, () => send('chamberGold'), 'secondary');
        b.disabled = me.gold < panel.goldCost;
        list.append(b);
        list.append(el('div', 'Or drop a trinket: full heal, +10 bravery or +2 power in your next fight:'));
        if (!choices.length) list.append(el('div', '(you have no trinkets)', 'muted'));
        for (const c of choices) choice(c, 'Drop in pit', 'chamberTrinket');
    }
}

// INVENTORY (bottom left): every item with a picture and its button (Wear / Wield / Use)
function renderInventory(me) {
    const box = $('inventory');
    if (!me.inventory.length) { box.replaceChildren(el('div', 'Empty', 'muted')); return; }
    box.replaceChildren(...me.inventory.map((item, index) => {
        const card = el('div', undefined, 'item');
        const text = el('div');
        text.append(el('div', item.label));
        if (item.action) text.append(button(item.verb, () => send(item.action, { index }), 'secondary'));
        card.append(icon(item.img, item.label, 'md'), text);
        return card;
    }));
}

// EQUIPMENT (bottom right): weapon, the 3 trinket slots, elementals, bonuses
function renderEquipment(me) {
    const w = me.weapon;
    const weapon = el('div', undefined, 'weapon');
    if (w) {
        const text = el('div');
        text.append(el('strong', w.name));
        text.append(el('div', `${w.type} - power ${w.power}` + (w.totalPower !== w.power ? ` (${w.totalPower} with bonuses)` : '')));
        text.append(el('div', `durability ${w.durability}` + (w.boost ? ` - boosted +${w.boost}` : '')));
        text.append(button('Take off', () => send('unwield'), 'secondary'));
        weapon.append(icon(w.img, w.name, 'lg'), text);
    } else {
        weapon.append(icon(null, '', 'lg'), el('div', 'No weapon (bare hands)', 'muted'));
    }
    $('meWeapon').replaceChildren(weapon);

    $('meWorn').replaceChildren(...SLOTS.map((slot) => {
        const t = me.worn[slot];
        const box = el('div', undefined, 'slot');
        box.append(el('div', slot, 'slotname'));
        if (t) {
            box.append(icon(t.img, t.label, 'md'), el('div', t.label), button('Take off', () => send('unwear', { slot }), 'secondary'));
        } else {
            box.append(icon(null, '', 'md'), el('div', 'empty', 'muted'));
        }
        return box;
    }));

    $('meElementals').replaceChildren(...me.elementals.map((t) => icon(t.img, t.label, 'md')));
    $('meBonuses').textContent = me.bonuses.length ? 'Bonuses: ' + me.bonuses.join(', ') : '';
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
$('winBtn').addEventListener('click', async () => {      // every goal done: leave the game as a winner
    const res = await ask('win');
    if (res.ok) location.href = '/manage.html'; else $('error').textContent = res.error;
});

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