// All running games.  lobbyId -> Game   (memory only, like sessions.js)
const Game = require('./game/Game');
const lobbies = require('./lobbies');

const games = new Map();

// called when a lobby is started
function create(lobby) {
    const game = new Game(lobby);
    games.set(lobby.id, game);
    return game;
}

const get = (lobbyId) => games.get(lobbyId);
const remove = (lobbyId) => games.delete(lobbyId);

// the game a player is in (or undefined)
function gameOf(key) {
    const lobby = lobbies.lobbyOf(key);
    return lobby ? games.get(lobby.id) : undefined;
}

module.exports = { create, get, remove, gameOf };