import { connect, clearToken } from './connect.js';

const socket = connect();
const $ = (id) => document.getElementById(id);

let profile = null;  // { name }  - from the server
let lobbies = [];

// ask('joinLobby', {...}) -> waits for the server's answer. Use:  const res = await ask(...)
const ask = (event, data = {}) => new Promise((resolve) => socket.emit(event, data, resolve));

const say = (text) => { $('message').textContent = text || ''; };

function el(tag, text, className) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text; // textContent: safe, never runs HTML
    if (className) e.className = className;
    return e;
}

function button(label, onClick, className) {
    const b = el('button', label, className);
    b.addEventListener('click', onClick);
    return b;
}

// ------------------------------------------------------------ drawing
function renderLobbies() {
    const box = $('lobbies');
    box.replaceChildren();
    for (const lobby of lobbies) {
        const mine = lobby.players.includes(profile.name);
        const row = el('div', undefined, 'row');
        const names = lobby.players.length ? lobby.players.join(', ') : 'empty';
        row.append(el('span', `Lobby ${lobby.id} (${lobby.players.length}/${lobby.max}): ${names}${lobby.started ? ' - game running' : ''}`));

        if (!lobby.started && !mine && lobby.players.length < lobby.max) {
            row.append(button('Join', () => lobbyAction('joinLobby', { id: lobby.id })));
        }
        if (!lobby.started && mine) {
            row.append(button('Start game', () => lobbyAction('startLobby')));
            row.append(button('Leave', () => lobbyAction('leaveLobby'), 'secondary'));
        }
        if (lobby.started && mine) {
            row.append(button('Back to game', () => { location.href = '/game.html'; }));
        }
        box.append(row);
    }
}

// ------------------------------------------------------------ actions
// the lobby list comes back through the "lobbies" message, so we only show errors here
async function lobbyAction(event, data) {
    const res = await ask(event, data);
    say(res.ok ? '' : res.error);
}

// ------------------------------------------------------------ start
async function start() {
    const res = await ask('getProfile');
    if (!res.ok) {          // not logged in (or the server restarted) -> back to the login page
        clearToken();
        location.href = '/';
        return;
    }
    profile = res.profile;
    lobbies = (await ask('getLobbies')).lobbies;
    $('who').textContent = profile.name;
    $('clearBanner').hidden = !(profile.clears > 0);             // won the dungeon at least once
    $('clearCount').textContent = profile.clears > 1 ? `(${profile.clears} times)` : '';
    renderLobbies();
}

socket.on('lobbies', (list) => {     // somebody joined / left / started
    lobbies = list;
    if (profile) renderLobbies();
});
socket.on('gameStart', () => { location.href = '/game.html'; });

$('logoutBtn').addEventListener('click', async () => {
    await ask('logout');
    clearToken();
    location.href = '/';
});

start();