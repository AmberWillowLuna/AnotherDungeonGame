const storage = require('../storage');
const { handle } = require('./handle');

module.exports = function registerProfile(io, socket) {
  const me = () => socket.data.username;

  handle(socket, 'getProfile', async () => ({
    ok: true,
    profile: await storage.loadProfile(me()),
  }), { auth: true });
};
