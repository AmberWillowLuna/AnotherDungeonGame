// Readable text for trinket bonuses.  key -> [text, kind]
//   'num'  : shows "+2 text"
//   'neg'  : a number that SUBTRACTS, shows "-3 text"
//   'flag' : shows just the text
const LABELS = {
    bonus_power: ['power', 'num'],
    bonus_max_hp: ['max HP', 'num'],
    bonus_max_hp_negate: ['max HP', 'neg'],
    bonus_bravery: ['bravery', 'num'],
    battle_bravery: ['bravery in battle', 'num'],
    bonus_escape: ['to escape roll', 'num'],
    bonus_gold: ['gold per kill', 'num'],
    bonus_against_humanoid: ['vs humanoid', 'num'],
    bonus_against_shelly: ['vs shelly', 'num'],
    bonus_against_slimey: ['vs slimey', 'num'],
    bonus_against_undead: ['vs undead', 'num'],
    stealth_pass: ['better stealth in cleared rooms', 'flag'],
    draw_not_deal_dmg: ['a draw does not hurt you', 'flag'],
    first_hit_no_dmg: ['first hit of each fight is blocked', 'flag'],
    death_door: ['better chance to survive death', 'flag'],
    reduce_weapon_break_chance: ['weapons break less often', 'flag'],
};

// bonuses = { bonus_power: 2, death_door: true, ... }  ->  ['+2 power', 'better chance to survive death']
function describeBonuses(bonuses) {
    const out = [];
    for (const [key, value] of Object.entries(bonuses)) {
        if (!value) continue;
        const [text, kind] = LABELS[key] || [key.replace(/_/g, ' '), typeof value === 'number' ? 'num' : 'flag'];
        if (kind === 'flag') out.push(text);
        else if (kind === 'neg') out.push(`-${value} ${text}`);
        else out.push(`${value > 0 ? '+' : ''}${value} ${text}`);
    }
    return out;
}

module.exports = { LABELS, describeBonuses };