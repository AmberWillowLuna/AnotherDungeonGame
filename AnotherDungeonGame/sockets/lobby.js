const lobbies = require('../lobbies');
const storage = require('../storage');
const state = require('../state');
const { handle, fail } = require('./handle');

module.exports = function registerLobby(io, socket) {
    const me = () => socket.data.username;
    const broadcast = () => io.to('players').emit('lobbies', lobbies.list()); // everybody sees changes live

    handle(socket, 'getLobbies', async () => ({ ok: true, lobbies: lobbies.list() }), { auth: true });

    handle(socket, 'joinLobby', async ({ id }) => {
        const profile = await storage.loadProfile(me());
        const error = lobbies.join(me(), profile.name, id);
        if (error) return fail(error);
        broadcast();
        return { ok: true };
    }, { auth: true });

    // leave a lobby that is still waiting
    handle(socket, 'leaveLobby', async () => {
        const lobby = lobbies.lobbyOf(me());
        if (lobby && lobby.started) return fail('The game is running');
        lobbies.leave(me());
        broadcast();
        return { ok: true };
    }, { auth: true });

    // anybody inside can press Start -> everybody in the lobby is sent to game.html
    handle(socket, 'startLobby', async () => {
        const error = lobbies.start(me());
        if (error) return fail(error);
        const lobby = lobbies.lobbyOf(me());
        state.create(lobby); // the Game for this lobby
        for (const p of lobby.players) io.to('user:' + p.key).emit('gameStart', { lobbyId: lobby.id });
        broadcast();
        return { ok: true };
    }, { auth: true });

    // used by game.html: which game am I in?
    handle(socket, 'getMyLobby', async () => {
        const lobby = lobbies.lobbyOf(me());
        return { ok: true, lobby: lobby ? { id: lobby.id, started: lobby.started, players: lobby.players.map((p) => p.name) } : null };
    }, { auth: true });

    // leave a running game (the game part should call this when the game is over)
    handle(socket, 'leaveGame', async () => {
        lobbies.leave(me());
        broadcast();
        return { ok: true };
    }, { auth: true });

    // Page closed / changed: leave a WAITING lobby. A started game is kept,
    // because moving manage.html -> game.html also disconnects the old page.
    socket.on('disconnect', () => {
        const key = socket.data.username;
        if (!key) return;
        const otherTabs = io.sockets.adapter.rooms.get('user:' + key);
        if (otherTabs && otherTabs.size > 0) return;
        const lobby = lobbies.lobbyOf(key);
        if (lobby && !lobby.started) {
            lobbies.leave(key);
            broadcast();
        }
    });
};