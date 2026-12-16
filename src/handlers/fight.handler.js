import { socketErrorHandler } from '../config/socketErrorHandler.js';
import { roomManager } from '../core/rooms/room.manager.js';
import { toPlayerFight } from '../utils/fightFiltration.js';
import { logAction } from '../utils/wsLogger.js';
import { AuthError } from '../utils/errors.js';
import * as fightService from '../service/fight.service.js';

const registerFightHandler = (io, socket) => {

    function getMember(sessionId) {
        const room = roomManager.get(sessionId);
        return { room, member: room?.members.get(socket.id) };
    }

    function broadcastFight(room, fight) {
        if (!room || !fight) return;
        const playerPayload = toPlayerFight(fight);

        room.members.forEach((value, key) => {
            io.to(key).emit('fight:updateNotify', value.role === 'admin' ? fight : playerPayload);
        });
    }

    socket.on('fight:join', async ({ sessionId, fightId } = {}, callback) => {
        try {
            const { room, member } = getMember(sessionId);
            if (!member) {
                if (typeof callback === 'function') callback({ ok: false });
                return;
            }

            let fight = (fightId && member.role === 'admin')
                ? await fightService.getFight(fightId)
                : await fightService.getActiveFight(sessionId);

            if (fight && member.userId) {
                const result = await fightService.ensureParticipant(fight.id, member.userId);
                fight = result.fight;

                if (result.added) broadcastFight(room, fight);
            }

            socket.emit('fight:join', fight ? (member.role === 'admin' ? fight : toPlayerFight(fight)) : null);
            if (typeof callback === 'function') callback({ ok: true });
        } catch (error) {
            socketErrorHandler(socket, error);
            if (typeof callback === 'function') callback({ ok: false });
        }
    });

    socket.on('fight:move', async ({ sessionId, fightId, targetType, targetId, tileId }, callback) => {
        try {
            const { room, member } = getMember(sessionId);
            if (!member) throw new AuthError('Not a member of this session');

            const isAdmin = member.role === 'admin';
            const isOwnCharacter = targetType === 'character' && member.userId === targetId;

            if (!isAdmin && !isOwnCharacter) throw new AuthError('Not authorized to move this token');

            const fight = await fightService.moveToken({ fightId, targetType, targetId, tileId });
            broadcastFight(room, fight);

            logAction(socket, {
                event: 'fight:move',
                sessionId,
                characterId: targetType === 'character' ? targetId : null,
                role: member.role,
                message: targetType === 'enemy' ? 'Ворога переміщено на карті' : 'Персонажа переміщено на карті'
            });

            if (typeof callback === 'function') callback({ ok: true });
        } catch (error) {
            socketErrorHandler(socket, error);
            if (typeof callback === 'function') callback({ ok: false });
        }
    });

    socket.on('fight:setStatus', async ({ sessionId, fightId, targetType, targetId, statusName, delta }, callback) => {
        try {
            const { room, member } = getMember(sessionId);
            if (!member) throw new AuthError('Not a member of this session');

            const isAdmin = member.role === 'admin';
            const isOwnCharacter = targetType === 'character' && member.userId === targetId;

            if (!isAdmin && !isOwnCharacter) throw new AuthError('Not authorized to set this token\'s status');

            const fight = await fightService.adjustTokenStatus({ fightId, targetType, targetId, statusName, delta });
            broadcastFight(room, fight);

            logAction(socket, {
                event: 'fight:setStatus',
                sessionId,
                characterId: targetType === 'character' ? targetId : null,
                role: member.role,
                message: `${targetType === 'enemy' ? 'Статус ворога' : 'Статус персонажа'}: ${statusName} (${delta > 0 ? '+1' : '-1'})`
            });

            if (typeof callback === 'function') callback({ ok: true });
        } catch (error) {
            socketErrorHandler(socket, error);
            if (typeof callback === 'function') callback({ ok: false });
        }
    });

    socket.on('fight:adminUpdate', async ({ sessionId, fightId, ops }, callback) => {
        try {
            const { room, member } = getMember(sessionId);
            if (member?.role !== 'admin') throw new AuthError('Admin access required');

            const fight = await fightService.adminUpdateFight(fightId, ops);
            broadcastFight(room, fight);

            if (typeof callback === 'function') callback({ ok: true });
        } catch (error) {
            socketErrorHandler(socket, error);
            if (typeof callback === 'function') callback({ ok: false });
        }
    });

    socket.on('fight:setActive', async ({ sessionId, fightId }) => {
        try {
            const { room, member } = getMember(sessionId);
            if (member?.role !== 'admin') throw new AuthError('Admin access required');

            const fight = await fightService.setActiveFight({ sessionId, fightId });
            io.to(sessionId).emit('fight:setActiveNotify', { id: fight.id, name: fight.name });
            broadcastFight(room, fight);
        } catch (error) {
            socketErrorHandler(socket, error);
        }
    });

    socket.on('fight:deactivate', async ({ sessionId, fightId }) => {
        try {
            const { member } = getMember(sessionId);
            if (member?.role !== 'admin') throw new AuthError('Admin access required');

            await fightService.deactivateFight(fightId);
            io.to(sessionId).emit('fight:setActiveNotify', null);
        } catch (error) {
            socketErrorHandler(socket, error);
        }
    });
}

export default registerFightHandler;
