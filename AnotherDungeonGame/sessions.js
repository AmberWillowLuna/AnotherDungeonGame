// Who is logged in. token -> username.
// Memory only: restarting the server logs everybody out (their data is safe in data/).
const crypto = require('crypto');

const sessions = new Map();

function create(username) {
  const token = crypto.randomBytes(32).toString('hex'); // impossible to guess
  sessions.set(token, username);
  return token;
}

const get = (token) => sessions.get(token);
const remove = (token) => sessions.delete(token);

module.exports = { create, get, remove };
