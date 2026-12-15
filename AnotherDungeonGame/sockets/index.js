// The ONE place with io.on('connection'). Each feature has its own file.
const sessions = require('../sessions');
const registerAuth = require('./auth');
const registerProfile = require('./profile');
const registerLobby = require('./lobby');
const registerGame = require('./game');

module.exports = function registerSockets(io) {
    // Runs for EVERY new connection, i.e. on every page load.
    // The page sends its token, we find out who it is.
    io.use((socket, next) => {
        const token = socket.handshake.auth && socket.handshake.auth.token;
        const username = typeof token === 'string' ? sessions.get(token) : undefined;
        if (username) {
            socket.data.username = username;
            socket.data.token = token;
        }
        next(); // not logged in = guest: allowed, but can only register / log in
    });

    io.on('connection', (socket) => {
        if (socket.data.username) {
            socket.join('players');                      // everybody logged in
            socket.join('user:' + socket.data.username); // all tabs of this one user
        }
        registerAuth(io, socket);
        registerProfile(io, socket);
        registerLobby(io, socket);
        registerGame(io, socket);
        // new feature = new file here + one line
    });
};