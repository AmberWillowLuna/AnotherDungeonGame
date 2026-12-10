const state = require('../state');
const { handle, fail } = require('./handle');

module.exports = function registerGame(io, socket) {
    const me = () => socket.data.username;

    // send every player of the game THEIR OWN view
    const push = (game) => {
        for (const key of game.players.keys()) io.to('user:' + key).emit('state', game.viewFor(key));
    };

    // run an action on my game, then tell everybody
    const act = (fn) => async (data) => {
        const game = state.gameOf(me());
        if (!game) return fail('No running game');
        const res = fn(game, data);
        if (res.error) return fail(res.error);
        push(game);
        return { ok: true };
    };

    handle(socket, 'getState', async () => {
        const game = state.gameOf(me());
        return game ? { ok: true, state: game.viewFor(me()) } : fail('No running game');
    }, { auth: true });

    handle(socket, 'move', act((game, { dir }) => game.move(me(), dir)), { auth: true });
    handle(socket, 'swing', act((game) => game.swing(me())), { auth: true });
};