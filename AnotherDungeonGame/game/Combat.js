const rules = require('./rules');

const d6 = (rng = Math.random) => 1 + Math.floor(rng() * 6);

// What the player's roll adds up to: weapon + dice + all bonuses.
function attackFor(player, enemy, roll, ctx = {}) {
    const weaponPower = player.weapon ? player.weapon.power : 0;
    return weaponPower + roll
        + player.bonus('bonus_power')
        + (ctx.camped ? rules.CAMP_POWER_BONUS : 0)          // rested after making camp
        + (ctx.extraPower || 0)                              // chamber: +power for this fight
        + (ctx.weaponBoost || 0)                             // weird pond: boosted weapon
        + player.bonus('bonus_against_' + enemy.kind);   // diadem, moon necklace, spellbook...
}

// What the player has to BEAT.
function neededFor(player, enemy, ctx) {
    const d = enemy.def;
    let needed = d.power;
    if (ctx.enraged) needed += rules.ENRAGED_POWER_BONUS;
    if (player.battleBravery < (d.scare ?? 0)) needed += d.scareBonus ?? 0;   // you are scared of it
    const type = player.weapon && player.weapon.type;
    if (type && type === enemy.weakTo) needed -= d.weakBonus ?? 0;           // right weapon for the job
    return needed;
}

// One round. Changes NOTHING - it only says what happened.
//   outcome: 'hit' (attack > needed) | 'draw' (equal) | 'miss'
//   by default a draw hurts the player too - the Helmet changes that (done in Game.js)
function resolve(player, enemy, ctx, rng = Math.random, roll = d6(rng)) {
    const attack = attackFor(player, enemy, roll, ctx);
    const needed = neededFor(player, enemy, ctx);
    const outcome = attack > needed ? 'hit' : attack === needed ? 'draw' : 'miss';
    return { roll, attack, needed, outcome };
}

// Running away: the same roll, and you get away if roll (+ bonus_escape) is above 3.
function run(player, enemy, ctx, rng = Math.random) {
    const roll = d6(rng);
    const r = resolve(player, enemy, ctx, rng, roll);
    r.escaped = roll + player.bonus('bonus_escape') > rules.ESCAPE_ABOVE;
    return r;
}

module.exports = { d6, attackFor, neededFor, resolve, run };