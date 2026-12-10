// Small helper so every handler is short and safe:
//   handle(socket, 'eventName', async (data) => ({ ok: true, ... }), { auth: true });
// - the browser asks with an "ack":  socket.emit('eventName', data, (answer) => {...})
// - what your function RETURNS is the answer
// - auth: true -> only logged-in sockets are allowed in
// - an error inside your function can not crash the server
const fail = (error) => ({ ok: false, error });

function handle(socket, event, fn, { auth = false } = {}) {
  socket.on(event, async (data, reply) => {
    if (typeof data === 'function') { reply = data; data = {}; } // emit('x', callback)
    if (typeof reply !== 'function') reply = () => {};            // browser did not wait for an answer
    try {
      if (auth && !socket.data.username) return reply(fail('notLoggedIn'));
      reply(await fn(data && typeof data === 'object' ? data : {}));
    } catch (err) {
      console.error(`[${event}]`, err);
      reply(fail('Server error'));
    }
  });
}

module.exports = { handle, fail };
