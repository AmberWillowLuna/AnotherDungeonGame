// Who is still here? When a player's browser disconnects, they leave their lobby (and the running game)
// - but not at once: changing page (manage.html -> game.html) or pressing refresh also disconnects for a moment,
// so we wait a little and only remove the player if they did NOT come back.
const lobbies = require('./lobbies');
const state = require('./state');

// how long to wait for a player to come back (milliseconds). Change freely.
const GRACE = {
    waiting: 10 * 1000,    // a lobby that has not started yet
    running: 60 * 1000,    // a running game (a player who closed the tab can come back within this time)
};

const timers = new Map();   // player key -> waiting timer

function cancel(key) {
    clearTimeout(timers.get(key));
    timers.delete(key);
}

// Leave NOW: the lobby and, if the game is running, the game too. Safe to call when the player is in no lobby.
function leave(io, key) {
    cancel(key);
    const lobby = lobbies.lobbyOf(key);
    if (!lobby) return;

    const game = lobby.started ? state.get(lobby.id) : undefined;
    if (game) {
        game.removePlayer(key);                                        // no ghost on the other players' maps
        for (const other of game.players.keys()) io.to('user:' + other).emit('state', game.viewFor(other));
    }
    lobbies.leave(key);
    if (lobby.players.length === 0) state.remove(lobby.id);           // an empty lobby has no game any more
    io.to('players').emit('lobbies', lobbies.list());                 // the lobby list changes for everybody
}

// The browser disconnected. Remove the player later - unless they are back by then.
function scheduleLeave(io, key) {
    cancel(key);
    const lobby = lobbies.lobbyOf(key);
    if (!lobby) return;
    const timer = setTimeout(() => {
        timers.delete(key);
        const tabs = io.sockets.adapter.rooms.get('user:' + key);        // did they come back (another page / tab)?
        if (!tabs || tabs.size === 0) leave(io, key);
    }, lobby.started ? GRACE.running : GRACE.waiting);
    if (timer.unref) timer.unref();                                    // never keeps the server alive on its own
    timers.set(key, timer);
}

module.exports = { GRACE, leave, scheduleLeave, cancel };