// The lobbies (state only, no sockets). The game part can use it too:
//   lobbies.lobbyOf(username)  -> { id, players: [{key, name}], started }
// Functions that can fail return an error STRING, or nothing when everything went fine.
const LOBBY_COUNT = 4;
const MAX_PLAYERS = 4;

const lobbies = Array.from({ length: LOBBY_COUNT }, (_, i) => ({
  id: i + 1,
  players: [],      // [{ key, name }]
  started: false,   // true = the game is running
}));

const get = (id) => lobbies.find((l) => l.id === id);
const lobbyOf = (key) => lobbies.find((l) => l.players.some((p) => p.key === key));

// returns the lobby the player left
function leave(key) {
  const lobby = lobbyOf(key);
  if (!lobby) return undefined;
  lobby.players = lobby.players.filter((p) => p.key !== key);
  if (lobby.players.length === 0) lobby.started = false; // an empty lobby opens again
  return lobby;
}

function join(key, name, id) {
  const lobby = get(id);
  if (!lobby) return 'No such lobby';
  const current = lobbyOf(key);
  if (current && current.id === id) return 'You are already in this lobby';
  if (current && current.started) return 'You are in a running game';
  if (lobby.started) return 'That game already started';
  if (lobby.players.length >= MAX_PLAYERS) return 'Lobby is full';
  leave(key);
  lobby.players.push({ key, name });
}

function start(key) {
  const lobby = lobbyOf(key);
  if (!lobby) return 'Join a lobby first';
  if (lobby.started) return 'Already started';
  lobby.started = true;
}

// what the browsers get to see
const list = () => lobbies.map((l) => ({
  id: l.id, players: l.players.map((p) => p.name), max: MAX_PLAYERS, started: l.started,
}));

module.exports = { get, lobbyOf, leave, join, start, list };
