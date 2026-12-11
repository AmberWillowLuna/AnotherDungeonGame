const { MAP_SIZE, ROOM_COUNTS } = require('./defs');

class GameMap {
    constructor(rng = Math.random) {
        this.size = MAP_SIZE;
        this.grid = GameMap.generate(this.size, rng);   // grid[y][x] = one character
        this.center = Math.floor(this.size / 2);   // where every player starts (always an empty room)
    }

    static generate(size, rng) {
        const total = Object.values(ROOM_COUNTS).reduce((a, b) => a + b, 0);
        if (total !== size * size) throw new Error(`ROOM_COUNTS add up to ${total}, map needs ${size * size}`);

        // a flat list with the right number of every room, shuffled (Fisher-Yates)
        const rooms = [];
        for (const [ch, count] of Object.entries(ROOM_COUNTS)) for (let i = 0; i < count; i++) rooms.push(ch);
        for (let i = rooms.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [rooms[i], rooms[j]] = [rooms[j], rooms[i]];
        }
        const grid = [];
        for (let y = 0; y < size; y++) grid.push(rooms.slice(y * size, (y + 1) * size));

        // the starting room (the middle) is always an empty room: swap it with a random empty one
        const c = Math.floor(size / 2);
        if (grid[c][c] !== ' ') {
            const empties = [];
            for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (grid[y][x] === ' ') empties.push([x, y]);
            const [ex, ey] = empties[Math.floor(rng() * empties.length)];
            grid[ey][ex] = grid[c][c];
            grid[c][c] = ' ';
        }
        return grid;
    }

    inBounds(x, y) { return x >= 0 && y >= 0 && x < this.size && y < this.size; }
    at(x, y) { return this.grid[y][x]; }
    set(x, y, ch) { this.grid[y][x] = ch; }

    // What ONE player may see: tiles they visited, '?' for the rest.
    // (visited = Set of "x,y" strings)
    viewFor(visited) {
        return this.grid.map((row, y) => row.map((ch, x) => (visited.has(x + ',' + y) ? ch : '?')).join(''));
    }
}
module.exports = GameMap;