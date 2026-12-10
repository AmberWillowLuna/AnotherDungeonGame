import { connect, clearToken } from './connect.js';

const socket = connect(); // same token = the server knows who you are on this page too
const $ = (id) => document.getElementById(id);
const ask = (event, data = {}) => new Promise((resolve) => socket.emit(event, data, resolve));

// ------------------------------------------------------------ drawing
// `s` is what Game.viewFor() on the server returns: { me, grid, others, enemy, message }
function render(s) {
    // map: the server sends rows of characters; we only add the players on top
    const rows = s.grid.map((row) => row.split(''));
    for (const o of s.others) rows[o.y][o.x] = '&';
    rows[s.me.y][s.me.x] = '@';
    $('map').textContent = rows.map((r) => r.join(' ')).join('\n');

    // me
    $('meName').textContent = s.me.name;
    $('meStats').textContent = `HP ${s.me.hp}/${s.me.maxHp} - gold ${s.me.gold}`;
    $('meWeapon').textContent = s.me.weapon
        ? `Weapon: ${s.me.weapon.name} (${s.me.weapon.type}, durability ${s.me.weapon.durability})`
        : 'No weapon';
    $('meTrinkets').textContent = 'Trinkets: ' + s.me.trinkets.map((t) => t || '-').join(' | ');

    // fight or walk
    const fighting = !!s.enemy;
    $('enemyBox').hidden = !fighting;
    $('moveBox').hidden = fighting || s.me.hp <= 0;
    if (fighting) {
        $('enemyName').textContent = `${s.enemy.icon} ${s.enemy.name}${s.enemy.boss ? ' (BOSS)' : ''}`;
        $('enemyStats').textContent = `${s.enemy.kind} - HP ${s.enemy.hp}`;
    }
    $('message').textContent = s.message;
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

// keyboard: arrows / WASD (space = swing)
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
document.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); send('swing'); }
    else if (KEYS[e.key]) { e.preventDefault(); send('move', { dir: KEYS[e.key] }); }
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