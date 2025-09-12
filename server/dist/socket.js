import { createRoom, joinRoom, leaveRoom, getRoom, resetRoomToLobby } from "./state/roomManager.js";
import { broadcastState, nextRound, startGame } from "./state/fsm.js";
export function registerSocketHandlers(io) {
    io.on("connection", (socket) => {
        socket.data = socket.data || {};
        socket.on("createRoom", ({ name, emoji, demoMode }, cb) => {
            const { room, player } = createRoom(name, emoji);
            socket.join(room.code);
            socket.data.roomCode = room.code;
            socket.data.playerId = player.id;
            socket.data.demoMode = !!demoMode;
            room.game.scoreboard[player.id] = 0;
            broadcastState(io, room);
            cb?.({ roomCode: room.code, playerId: player.id });
        });
        socket.on("joinRoom", ({ roomCode, name, emoji, playerId, demoMode }, cb) => {
            const room = getRoom(roomCode);
            if (!room)
                return cb?.({ error: "ROOM_NOT_FOUND" });
            // Rejoin support
            const rejoinPlayer = playerId && room.players.find((p) => p.id === playerId);
            if (rejoinPlayer) {
                socket.join(room.code);
                socket.data.roomCode = room.code;
                socket.data.playerId = rejoinPlayer.id;
                socket.data.demoMode = !!demoMode;
                broadcastState(io, room);
                return cb?.({ playerId: rejoinPlayer.id });
            }
            const joined = joinRoom(roomCode, name, emoji);
            if (!joined)
                return cb?.({ error: "ROOM_NOT_FOUND" });
            socket.join(roomCode);
            socket.data.roomCode = roomCode;
            socket.data.playerId = joined.player.id;
            socket.data.demoMode = !!demoMode;
            broadcastState(io, joined.room);
            cb?.({ playerId: joined.player.id });
        });
        socket.on("leaveRoom", () => {
            const code = socket.data.roomCode;
            const pid = socket.data.playerId;
            if (!code || !pid)
                return;
            const updated = leaveRoom(code, pid);
            if (updated)
                broadcastState(io, updated);
        });
        socket.on("startGame", () => {
            const code = socket.data.roomCode;
            const pid = socket.data.playerId;
            const demoMode = !!socket.data.demoMode;
            if (!code || !pid)
                return;
            const room = getRoom(code);
            if (!room)
                return;
            if (room.hostId !== pid)
                return;
            startGame(io, room, demoMode);
        });
        socket.on("nextRound", () => {
            const code = socket.data.roomCode;
            const pid = socket.data.playerId;
            const demoMode = !!socket.data.demoMode;
            if (!code || !pid)
                return;
            const room = getRoom(code);
            if (!room)
                return;
            if (room.hostId !== pid)
                return;
            nextRound(io, room, demoMode);
        });
        socket.on("playAgain", () => {
            const code = socket.data.roomCode;
            const pid = socket.data.playerId;
            if (!code || !pid)
                return;
            const room = getRoom(code);
            if (!room)
                return;
            if (room.hostId !== pid)
                return;
            resetRoomToLobby(room);
            broadcastState(io, room);
        });
        socket.on("disconnect", () => {
            const code = socket.data.roomCode;
            const pid = socket.data.playerId;
            if (!code || !pid)
                return;
            const updated = leaveRoom(code, pid);
            if (updated)
                broadcastState(io, updated);
        });
    });
}
