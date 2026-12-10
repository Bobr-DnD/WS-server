import Fight from '../schemas/fight.schema.js'
import { getCharacter } from './character.service.js'
import { DatabaseError } from '../utils/errors.js'
import { getCenterTileId } from '../utils/tileGraph.js'
import { applyPatchOps } from '../utils/patchHelper.js'

export const getFight = async (fightId) => {
    const fight = await Fight.findById(fightId)
    if (!fight) throw new DatabaseError('Fight not found')
    return fight
}

export const getActiveFight = async (sessionId) => {
    return Fight.findOne({ session: sessionId, isActive: true })
}

function findParticipant(fight, characterId) {
    return fight.participants.find(p => p.character.toString() === characterId)
}

export const ensureParticipant = async (fightId, characterId) => {
    const fight = await getFight(fightId)

    if (findParticipant(fight, characterId)) return { fight, added: false }

    await getCharacter(characterId)

    fight.participants.push({
        character: characterId,
        position: { tileId: getCenterTileId(fight.overlay) }
    })

    await fight.save()
    return { fight, added: true }
}

export const moveToken = async ({ fightId, targetType, targetId, tileId }) => {
    const fight = await getFight(fightId)

    if (targetType === 'enemy') {
        const enemy = fight.enemies.id(targetId)
        if (!enemy) throw new DatabaseError('Enemy not found')

        enemy.position.tileId = tileId
    } else {
        const participant = findParticipant(fight, targetId)
        if (!participant) throw new DatabaseError('Participant not found in this fight')

        participant.position.tileId = tileId
    }

    await fight.save()
    return fight
}

export const adjustTokenStatus = async ({ fightId, targetType, targetId, statusName, delta }) => {
    const fight = await getFight(fightId)

    const target = targetType === 'enemy'
        ? fight.enemies.id(targetId)
        : findParticipant(fight, targetId)
    if (!target) throw new DatabaseError(targetType === 'enemy' ? 'Enemy not found' : 'Participant not found in this fight')

    if (delta > 0) {
        target.statuses.push(statusName)
    } else {
        const index = target.statuses.indexOf(statusName)
        if (index !== -1) target.statuses.splice(index, 1)
    }

    await fight.save()
    return fight
}

export const setActiveFight = async ({ sessionId, fightId }) => {
    await Fight.updateMany({ session: sessionId, _id: { $ne: fightId } }, { isActive: false })

    const fight = await Fight.findByIdAndUpdate(fightId, { isActive: true }, { new: true })
    if (!fight) throw new DatabaseError('Fight not found')

    return fight
}

export const deactivateFight = async (fightId) => {
    const fight = await Fight.findByIdAndUpdate(fightId, { isActive: false }, { new: true })
    if (!fight) throw new DatabaseError('Fight not found')

    return fight
}

export const adminUpdateFight = async (fightId, ops) => {
    const patch = applyPatchOps(ops)

    const fight = await Fight.findByIdAndUpdate(fightId, patch, { new: true, runValidators: true })
    if (!fight) throw new DatabaseError('Fight not found')

    return fight
}
