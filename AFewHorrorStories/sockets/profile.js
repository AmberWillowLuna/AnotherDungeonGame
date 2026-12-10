const storage = require('../storage');
const catalog = require('../catalog');
const { handle, fail } = require('./handle');

module.exports = function registerProfile(io, socket) {
  const me = () => socket.data.username;

  handle(socket, 'getProfile', async () => ({
    ok: true,
    profile: await storage.loadProfile(me()),
    catalog,
  }), { auth: true });

  // { type: 'item' | 'perk', id: 'potion', qty: 3 }
  handle(socket, 'buy', async ({ type, id, qty }) => {
    const list = type === 'item' ? catalog.items : type === 'perk' ? catalog.perks : null;
    if (!list || typeof id !== 'string' || !Object.hasOwn(list, id)) return fail('Unknown product');

    const amount = type === 'item' ? (qty === undefined ? 1 : qty) : 1;
    if (!Number.isInteger(amount) || amount < 1 || amount > 99) return fail('Bad amount');
    const price = list[id].price * amount; // the price comes from the SERVER, never from the browser

    const { profile, error } = await storage.updateProfile(me(), (p) => {
      if (type === 'perk' && p.perks.includes(id)) return 'You already own this perk';
      if (p.money < price) return 'Not enough money';
      p.money -= price;
      if (type === 'item') p.items[id] = (p.items[id] || 0) + amount;
      else p.perks.push(id);
    });
    return error ? fail(error) : { ok: true, profile };
  }, { auth: true });

  // switch an owned perk on / off
  handle(socket, 'togglePerk', async ({ id }) => {
    const { profile, error } = await storage.updateProfile(me(), (p) => {
      if (!p.perks.includes(id)) return 'You do not own this perk';
      const i = p.activePerks.indexOf(id);
      if (i >= 0) {
        p.activePerks.splice(i, 1);
      } else {
        if (p.activePerks.length >= catalog.MAX_ACTIVE_PERKS) return `Only ${catalog.MAX_ACTIVE_PERKS} perks can be active`;
        p.activePerks.push(id);
      }
    });
    return error ? fail(error) : { ok: true, profile };
  }, { auth: true });
};
