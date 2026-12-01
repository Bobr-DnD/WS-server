import { socketErrorHandler } from '../config/socketErrorHandler.js';
import { getSession, getSessionCharactersIds, getSessionName, updateSession } from '../service/session.service.js';
import { roomManager } from '../core/rooms/room.manager.js';
import { getCharacterName } from '../service/character.service.js';
import fastifyInstance from '../core/fastify.instance.js';
import { logAction, logDataChange } from '../utils/wsLogger.js';
import { applyPatchOps } from '../utils/patchHelper.js';
import { AuthError, ValidationError } from '../utils/errors.js';

const registerSessionHandler = (io, socket) => {
    const fastify = fastifyInstance.server;

    // `callback` is an optional socket.io ack - the connect involves an await
    // (getSessionCharactersIds) before the member's userId is actually set,
    // so a caller that immediately depends on that userId being set (e.g.
    // the fight page joining right after connecting the character) needs a
    // way to know the connect has actually landed, not just been sent.
    //
    // Neither early-return below emits a visible 'error' toast - a fresh
    // page load racing session:join (room membership not registered yet) is
    // an expected, self-healing startup condition the caller retries via the
    // ack, not a real problem worth alarming the user about on every attempt.
    socket.on('session:connectCharacter', async (sessionId, characterId, callback) => {
        const session = roomManager.get(sessionId);
        if (!session) {
            if (typeof callback === 'function') callback({ ok: false });
            return;
        }

        if (!session.hasMember(socket.id)) {
            if (typeof callback === 'function') callback({ ok: false });
            return;
        }

        try {
            const characters = await getSessionCharactersIds(sessionId);
            const sessionCharacterIds = characters.map(String);
            let connected = false;

            if (sessionCharacterIds.includes(characterId)) {
                const session = roomManager.connectCharacterToMember(socket.id, sessionId, characterId);
                if (session) {
                    connected = true;
                    io.to(sessionId).emit('session:update', {
                        room: session.toJSON()
                    });

                    const characterName = characterId
                        ? await getCharacterName(characterId)
                        : null;

                    const sessionName = await getSessionName(sessionId);
                    fastify.log.info(`User pick character ${characterName ? `(${characterName})` : 'unknown character'} in session (${sessionName}) (socketId: ${socket.id}, sessionId: ${sessionId}, characterId: ${characterId})`);
                }
            }

            if (typeof callback === 'function') callback({ ok: connected });
        } catch (error) {
            socketErrorHandler(socket, error);
            if (typeof callback === 'function') callback({ ok: false });
        }
    });

    socket.on('session:disconnectCharacter', async (sessionId) => {
        const session = roomManager.get(sessionId);
        if (!session) {
            socket.emit('error', { message: `Session with id ${sessionId} not found` });
            return;
        }

        if (!session.hasMember(socket.id)) {
            socket.emit('error', { message: `User with id ${socket.id} is not in session ${sessionId}` });
            return;
        }

        try {
            const characterId = roomManager.getCharacterBySocketId(socket.id, sessionId);
            const session = roomManager.disconnectCharacterFromMember(socket.id, sessionId);
            if (session) {
                io.to(sessionId).emit('session:update', {
                    room: session.toJSON()
                });
            }

            const characterName = characterId
                ? await getCharacterName(characterId)
                : null;

            const sessionName = await getSessionName(sessionId);
            fastify.log.info(`User unpick character ${characterName ? `(${characterName})` : 'unknown character'} in session (${sessionName}) (socketId: ${socket.id}, sessionId: ${sessionId}, characterId: ${characterId})`);

            logAction(socket, {
                event: 'session:disconnectCharacter',
                sessionId,
                characterId,
                message: 'Персонаж вийшов'
            })
        } catch (error) {
            socketErrorHandler(socket, error);
        }
    });

    socket.on('session:updateDataNotify', async (sessionId) => {
        try {
            const session = await getSession(sessionId)
            io.to(sessionId).emit('session:updateDataNotify', session)
        }
        catch (error) {
            socketErrorHandler(socket, error);
        }
    })

    // Shared, session-wide custom fields - unlike every other session field,
    // any member can edit one (not just admins), so it's tightly scoped to
    // only ever touch /sharedFields rather than reusing the generic
    // session:updateDataNotify/admin-only REST update path. Creating or
    // removing a field is admin-only though (done via the session editor) -
    // a non-admin's write is only honored if it touches the same set of
    // field ids that already exist, so it can change values but never add
    // or delete an entry, even if something other than the UI emits this.
    socket.on('session:updateSharedFields', async ({ sessionId, ops, message } = {}) => {
        try {
            const room = roomManager.get(sessionId);
            const member = room?.members.get(socket.id);
            if (!room || !member) {
                throw new AuthError('Not a member of this session');
            }

            if (!Array.isArray(ops) || ops.some(op => op?.path !== '/sharedFields')) {
                throw new ValidationError('Only /sharedFields may be updated here');
            }

            const patch = applyPatchOps(ops);

            if (member.role !== 'admin') {
                const current = await getSession(sessionId);
                const currentIds = new Set(current.sharedFields.map(f => f.id));
                const incomingIds = new Set((patch.sharedFields ?? []).map(f => f.id));
                const sameFieldSet = currentIds.size === incomingIds.size && [...currentIds].every(id => incomingIds.has(id));
                if (!sameFieldSet) {
                    throw new AuthError('Only admin can add or remove shared fields');
                }
            }

            const session = await updateSession({ id: sessionId, sharedFields: patch.sharedFields });

            logDataChange(socket, {
                event: 'session:updateSharedFields',
                sessionId,
                characterId: null,
                diff: null,
                message: typeof message === 'string' ? message.slice(0, 500) : null
            });

            io.to(sessionId).emit('session:updateDataNotify', session);
        } catch (error) {
            socketErrorHandler(socket, error);
        }
    });

};

export default registerSessionHandler;
