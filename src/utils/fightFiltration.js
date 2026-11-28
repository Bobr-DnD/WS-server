// Enemies are now just {enemy: id, position} references on the fight doc -
// no enemy detail (notes, health, etc.) lives here anymore to filter; that
// privacy now happens at the enemy level (see enemyFiltration.js), not here.
// Kept as a passthrough so every existing call site stays unchanged.
export function toPlayerFight(fight) {
    if (!fight) return fight

    return typeof fight.toObject === 'function' ? fight.toObject({ virtuals: true }) : fight
}
