const state = require('../state');
const lobbies = require('../lobbies');
const storage = require('../storage');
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
        const res = fn(game, data || {});
        if (res.error) return fail(res.error);
        push(game);
        return { ok: true };
    };

    handle(socket, 'getState', async () => {
        const game = state.gameOf(me());
        return game ? { ok: true, state: game.viewFor(me()) } : fail('No running game');
    }, { auth: true });

    // Win & exit: every goal is done -> save the 100% clear in the profile, leave the game
    handle(socket, 'win', async () => {
        const game = state.gameOf(me());
        if (!game) return fail('No running game');
        const res = game.win(me());
        if (res.error) return fail(res.error);
        await storage.updateProfile(me(), (profile) => {
            profile.clears = (profile.clears || 0) + 1;
            profile.lastClear = new Date().toISOString();
        });
        lobbies.leave(me());
        io.to('players').emit('lobbies', lobbies.list());   // the lobby list changes for everybody
        push(game);                                          // the others no longer see you on the map
        return { ok: true };
    }, { auth: true });

    handle(socket, 'move', act((game, d) => game.move(me(), d.dir)), { auth: true });
    handle(socket, 'swing', act((game) => game.swing(me())), { auth: true });
    handle(socket, 'run', act((game) => game.run(me())), { auth: true });
    handle(socket, 'interact', act((game) => game.interact(me())), { auth: true });
    handle(socket, 'buy', act((game, d) => game.buy(me(), d.kind, d.index)), { auth: true });
    handle(socket, 'smith', act((game) => game.smith(me())), { auth: true });
    handle(socket, 'use', act((game, d) => game.use(me(), d.index)), { auth: true });
    handle(socket, 'pondReroll', act((game, d) => game.pondReroll(me(), d.source, d.ref)), { auth: true });
    handle(socket, 'pondBoost', act((game) => game.pondBoost(me())), { auth: true });
    handle(socket, 'chamberTrinket', act((game, d) => game.chamberTrinket(me(), d.source, d.ref)), { auth: true });
    handle(socket, 'chamberGold', act((game) => game.chamberGold(me())), { auth: true });
    handle(socket, 'wear', act((game, d) => game.wear(me(), d.index)), { auth: true });
    handle(socket, 'unwield', act((game) => game.unwield(me())), { auth: true });
    handle(socket, 'unwear', act((game, d) => game.unwear(me(), d.slot)), { auth: true });
};