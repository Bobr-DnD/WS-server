import Enemy from '../schemas/enemy.schema.js';
import { populateEnemy } from '../utils/entityPopulator.js';
import { sortByTwoFields, sortPerksByTwoFields } from '../utils/filtration.js';
import { DatabaseError } from '../utils/errors.js';
import { computeDiff } from '../utils/diff.js';

export const updateEnemy = async (enemyId, patch) => {
    const previous = await Enemy.findById(enemyId).lean()

    const enemy = await populateEnemy(
        Enemy.findByIdAndUpdate(enemyId, patch, { new: true, runValidators: true })
    ).exec();

    if (!enemy) throw new DatabaseError('Enemy not found')

    sortFields(enemy)

    const diff = computeDiff(previous, patch)

    return { enemy, diff }
}

export const getEnemy = async (enemyId) => {
    const enemy = await populateEnemy(
        Enemy.findById(enemyId)
    ).exec();

    if (!enemy) throw new DatabaseError('Enemy not found')

    sortFields(enemy)

    return enemy
}


function sortFields(enemy) {
    sortPerksByTwoFields(enemy.perks, 'name', 'name')
    sortByTwoFields(enemy.entities, 'type', 'name')
}
