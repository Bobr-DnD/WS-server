// Enemies have no "owning player" the way a Character does, so every player
// in the room gets the same filtered copy: notes stay admin-only always,
// and health is hidden entirely whenever the admin has it marked hidden.
export function toPlayerEnemy(enemy) {
    if (!enemy) return enemy

    const plain = typeof enemy.toObject === 'function' ? enemy.toObject({ virtuals: true }) : enemy
    const { notes, ...rest } = plain

    return {
        ...rest,
        health: plain.healthVisible === false ? [] : plain.health
    }
}
