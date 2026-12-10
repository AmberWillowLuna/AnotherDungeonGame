// What happens when a player steps on a room.  One entry per character on the map.
//   onEnter(game, player) -> { event, text }   (event is what the client reacts to)
//   forced: true  -> you can't walk away (an encounter starts)
// Most are placeholders: fill them in one by one.
module.exports = {
    ' ': { name: 'Empty room', onEnter: () => ({ event: 'none', text: 'Nothing here.' }) },
    'h': { name: 'Heart of the dungeon', onEnter: () => ({ event: 'none', text: 'The heart of the dungeon beats.' }) },

    'e': {
        name: 'Enemy', forced: true,
        onEnter: (game, player) => game.startEncounter(player, false)
    },
    'b': {
        name: 'Boss', forced: true,
        onEnter: (game, player) => game.startEncounter(player, true)
    },

    // optional rooms: the player can choose to interact (not written yet)
    'm': { name: 'Merchant', onEnter: () => ({ event: 'merchant', text: 'A merchant. (todo)' }) },
    'l': { name: 'Lost camp', onEnter: () => ({ event: 'camp', text: 'A lost camp. (todo)' }) },
    'p': { name: 'Weird pond', onEnter: () => ({ event: 'pond', text: 'A weird pond. (todo)' }) },
    'c': { name: 'Chamber', onEnter: () => ({ event: 'chamber', text: 'A dark chamber. (todo)' }) },
};