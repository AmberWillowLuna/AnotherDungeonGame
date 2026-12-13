// What happens when a player steps on a room.  One entry per character on the map.
//   onEnter(game, player)    -> { event, text }   (automatic, when you walk in)
//   onInteract(game, player) -> { event, text } or { error }   (when you press Interact)
//   forced: true -> a fight starts
// Pictures (relative to public/assets/). img(game, x, y, player) says which picture a room shows.
// Enemy and merchant rooms have a few variants; which one a room gets is decided by its position, so it never changes.
const ENEMY_ROOMS = ['rooms/enemy0.png', 'rooms/enemy1.png', 'rooms/enemy2.png', 'rooms/enemy3.png'];
const MERCHANT_ROOMS = ['rooms/merchant0.png', 'rooms/merchant1.png', 'rooms/merchant2.png', 'rooms/merchant3.png'];
const variant = (list, x, y) => list[(x * 31 + y * 17) % list.length];
const EMPTY = 'rooms/empty.png';

module.exports = {
  ' ': { name: 'Empty room', img: () => EMPTY, onEnter: () => ({ event: 'none', text: 'Nothing here.' }) },

  'h': { name: 'Heart of the dungeon', img: (game) => (game.enraged ? 'rooms/heart_active.png' : 'rooms/heart.png'),
         onEnter: () => ({ event: 'heart', text: 'The heart of the dungeon beats. You could awaken it... (Interact)' }),
         verb: 'Awaken the heart',
         onInteract: (game, player) => game.activateHeart(player) },

  // an enemy room ALWAYS keeps its enemy-room picture (even when cleared), so players know which roads to avoid
  'e': { name: 'Enemy room', forced: true,
         img: (game, x, y) => variant(ENEMY_ROOMS, x, y), onEnter: (game, player) => game.roomEnemy(player, false) },
  // a boss room shows its boss (the enraged one shows the normal boss room)
  'b': { name: 'Boss room',  forced: true,
         img: (game, x, y) => { const boss = game.enemies.get(x + ',' + y); return boss ? `rooms/${boss.defId.replace(/^enraged_/, '')}.png` : EMPTY; }, onEnter: (game, player) => game.roomEnemy(player, true) },

  'm': { name: 'Merchant', img: (game, x, y) => variant(MERCHANT_ROOMS, x, y),   onEnter: () => ({ event: 'merchant', text: 'A merchant greets you.' }) },

  'l': { name: 'Lost camp', img: (game, x, y, p) => (p && p.campFires.has(x + ',' + y) ? 'rooms/lost_camp_on.png' : 'rooms/lost_camp.png'),
          onEnter: (game, player) => game.roomCamp(player),
         verb: 'Make camp',   onInteract: (game, player) => game.makeCamp(player) },

  // pond and chamber have no Interact button: the page shows their options (see Game.viewFor -> panel)
  'p': { name: 'Weird pond', img: () => 'rooms/soul_pond.png', onEnter: () => ({ event: 'pond',    text: 'Tiny glowing souls drift in the water of a weird pond.' }) },
  'c': { name: 'Chamber', img: () => 'rooms/chamber.png',    onEnter: () => ({ event: 'chamber', text: 'A dark chamber. In the middle: a deep pit.' }) },
};
