// Enemies are embedded full copies on the fight doc - notes stay admin-only
// always, and health is hidden entirely whenever that particular copy has
// been marked hidden (healthVisible can diverge per copy, same as every
// other field, once it's been added to a fight).
export function toPlayerFight(fight) {
    if (!fight) return fight

    const plain = typeof fight.toObject === 'function' ? fight.toObject({ virtuals: true }) : fight

    return {
        ...plain,
        enemies: (plain.enemies || []).map(({ notes, ...rest }) => ({
            ...rest,
            health: rest.healthVisible === false ? [] : rest.health
        }))
    }
}
