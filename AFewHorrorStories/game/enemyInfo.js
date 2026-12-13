// What the page shows about the enemy you are fighting, worked out for THIS player (their weapon, bravery, ...).
// `power` is the number you have to beat: the "ultimate summary". It always comes from combat.neededFor(),
// so the page can never disagree with the real fight. The rest only explains where the number comes from.
const combat = require('./combat');
const rules = require('./rules');

function enemyInfo(player, enemy, ctx) {
  const d = enemy.def;
  const weaponType = player.weapon && player.weapon.type;
  const scare = d.scare ?? 0;
  return {
    power: combat.neededFor(player, enemy, ctx),            // everything added up
    basePower: d.power,
    enragedBonus: ctx.enraged ? rules.ENRAGED_POWER_BONUS : 0,

    scare,                                                  // you are scared while your bravery is below this...
    scareBonus: d.scareBonus ?? 0,                          // ...and then the enemy gets this much extra power
    yourBravery: player.battleBravery,
    scared: player.battleBravery < scare,

    kind: enemy.kind,                                       // humanoid / shelly / slimey / undead
    weakTo: enemy.weakTo,                                   // weapon type it is weak to (or null)
    weakBonus: d.weakBonus ?? 0,                            // power it loses against that weapon type
    weakApplies: !!weaponType && weaponType === enemy.weakTo,   // is your CURRENT weapon the right type?

    damage: enemy.damage,
    cat: enemy.cat,
  };
}

module.exports = { enemyInfo };
