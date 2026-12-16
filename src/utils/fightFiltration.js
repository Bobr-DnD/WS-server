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
