import { connect, clearToken } from './connect.js';

const socket = connect();
const $ = (id) => document.getElementById(id);

let profile = null;  // { name, money, level, items, perks, activePerks }  - from the server
let catalog = null;  // what the shop sells                               - from the server
let lobbies = [];

// ask('buy', {...}) -> waits for the server's answer. Use:  const res = await ask(...)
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
function renderProfile() {
  $('who').textContent = profile.name;
  $('level').textContent = profile.level;
  $('money').textContent = profile.money;

  // items I own
  const items = $('items');
  items.replaceChildren();
  const owned = Object.entries(profile.items);
  if (owned.length === 0) items.append(el('div', 'nothing yet', 'muted'));
  for (const [id, qty] of owned) {
    items.append(el('div', `${catalog.items[id] ? catalog.items[id].name : id} x${qty}`));
  }

  // perks I own: click to switch on / off
  const perks = $('perks');
  perks.replaceChildren();
  if (profile.perks.length === 0) perks.append(el('div', 'nothing yet', 'muted'));
  for (const id of profile.perks) {
    const active = profile.activePerks.includes(id);
    const row = el('div', undefined, 'row');
    row.append(el('span', `${catalog.perks[id].name} - ${catalog.perks[id].description}`));
    row.append(button(active ? 'Active' : 'Off', () => act('togglePerk', { id }), active ? 'active' : 'secondary'));
    perks.append(row);
  }

  // shop
  const shopItems = $('shopItems');
  shopItems.replaceChildren();
  for (const [id, item] of Object.entries(catalog.items)) {
    const row = el('div', undefined, 'row');
    row.append(el('span', `${item.name} - ${item.price} gold`));
    row.append(button('Buy', () => act('buy', { type: 'item', id })));
    shopItems.append(row);
  }
  const shopPerks = $('shopPerks');
  shopPerks.replaceChildren();
  for (const [id, perk] of Object.entries(catalog.perks)) {
    const row = el('div', undefined, 'row');
    row.append(el('span', `${perk.name} (${perk.description}) - ${perk.price} gold`));
    if (profile.perks.includes(id)) row.append(el('span', 'owned', 'muted'));
    else row.append(button('Buy', () => act('buy', { type: 'perk', id })));
    shopPerks.append(row);
  }
}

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
// buy / togglePerk: the server answers with the new profile
async function act(event, data) {
  const res = await ask(event, data);
  if (!res.ok) return say(res.error);
  say('');
  profile = res.profile;
  renderProfile();
}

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
  catalog = res.catalog;
  lobbies = (await ask('getLobbies')).lobbies;
  renderProfile();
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
