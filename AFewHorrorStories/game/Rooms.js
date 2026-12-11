// What happens when a player steps on a room.  One entry per character on the map.
//   onEnter(game, player)    -> { event, text }   (automatic, when you walk in)
//   onInteract(game, player) -> { event, text } or { error }   (when you press Interact)
//   forced: true -> a fight starts
module.exports = {
    ' ': { name: 'Empty room', onEnter: () => ({ event: 'none', text: 'Nothing here.' }) },

    'h': {
        name: 'Heart of the dungeon',
        onEnter: () => ({ event: 'heart', text: 'The heart of the dungeon beats. You could awaken it... (Interact)' }),
        verb: 'Awaken the heart',
        onInteract: (game, player) => game.activateHeart(player)
    },

    'e': { name: 'Enemy room', forced: true, onEnter: (game, player) => game.roomEnemy(player, false) },
    'b': { name: 'Boss room', forced: true, onEnter: (game, player) => game.roomEnemy(player, true) },

    'm': { name: 'Merchant', onEnter: () => ({ event: 'merchant', text: 'A merchant greets you.' }) },

    'l': {
        name: 'Lost camp', onEnter: (game, player) => game.roomCamp(player),
        verb: 'Make camp', onInteract: (game, player) => game.makeCamp(player)
    },

    // not written yet
    'p': { name: 'Weird pond', onEnter: () => ({ event: 'pond', text: 'A weird pond. (todo)' }) },
    'c': { name: 'Chamber', onEnter: () => ({ event: 'chamber', text: 'A dark chamber. (todo)' }) },
};