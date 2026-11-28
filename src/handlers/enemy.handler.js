import { socketErrorHandler } from '../config/socketErrorHandler.js';
import { getEnemy, updateEnemy } from '../service/enemy.service.js';
import { toPlayerEnemy } from '../utils/enemyFiltration.js';
import { roomManager } from '../core/rooms/room.manager.js';
import { logDataChange } from '../utils/wsLogger.js';
import { applyPatchOps } from '../utils/patchHelper.js';
import { AuthError } from '../utils/errors.js';

const registerEnemyHandler = (io, socket) => {

    // Unlike character:updateData, there's no "own character" branch here -
    // enemies have no owning player, editing one is always an admin action.
    socket.on('enemy:updateData', async ({ id, ops, message }) => {
        try {
            const enemy_ = await getEnemy(id)
            const room = roomManager.get(enemy_.session.toString())
            const member = room?.members.get(socket.id)

            if (member?.role !== 'admin') {
                throw new AuthError('Not authorized to update this enemy')
            }

            const patch = applyPatchOps(ops)
            const { enemy, diff } = await updateEnemy(id, patch)

            logDataChange(socket, {
                event: 'enemy:updateData',
                sessionId: enemy.session.toString(),
                characterId: null,
                diff,
                message: typeof message === 'string' ? message.slice(0, 500) : null
            })

            if (room) {
                room.members.forEach((value, key) => {
                    io.to(key).emit('enemy:updateDataNotify', value.role === 'admin' ? enemy : toPlayerEnemy(enemy))
                })
            }
        }
        catch (error) {
            socketErrorHandler(socket, error);
        }
    });
}

export default registerEnemyHandler;
