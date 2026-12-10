const d6 = (rng = Math.random) => 1 + Math.floor(rng() * 6);

// One swing. Does NOT change anything - it only says what happened.
// weapon power + d6 > enemy power  ->  the enemy takes damage, otherwise the player does.
function swing(weapon, enemy, rng = Math.random) {
    const roll = d6(rng);
    const attack = weapon.power + roll;
    const needed = enemy.powerAgainst(weapon.type);
    return { roll, attack, needed, hit: attack > needed };
}

module.exports = { d6, swing };