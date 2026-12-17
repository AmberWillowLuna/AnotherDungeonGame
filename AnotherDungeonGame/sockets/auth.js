const storage = require('../storage');
const sessions = require('../sessions');
const presence = require('../presence');
const { handle, fail } = require('./handle');

module.exports = function registerAuth(io, socket) {
    handle(socket, 'register', async ({ username, password }) => {
        if (typeof username !== 'string' || !storage.NAME_RULE.test(username)) {
            return fail('Name: 3-16 letters, digits or _ (must start with a letter)');
        }
        if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
            return fail('Password: 6-100 characters');
        }
        const created = await storage.createAccount(username, password);
        if (!created) return fail('That name is taken');

        return logIn(storage.keyOf(username));
    });

    handle(socket, 'login', async ({ username, password }) => {
        if (typeof username !== 'string' || typeof password !== 'string' || !storage.NAME_RULE.test(username)) {
            return fail('Wrong name or password');
        }
        const ok = await storage.checkPassword(username, password);
        if (!ok) return fail('Wrong name or password'); // same text: do not reveal which part was wrong

        return logIn(storage.keyOf(username));
    });

    handle(socket, 'logout', async () => {
        presence.leave(io, socket.data.username);   // logging out = leaving the lobby / game
        sessions.remove(socket.data.token);
        socket.data.username = undefined;
        return { ok: true };
    }, { auth: true });

    // the browser keeps this token and sends it again on every page
    function logIn(key) {
        const token = sessions.create(key);
        socket.data.username = key;
        socket.data.token = token;
        return { ok: true, token };
    }
};