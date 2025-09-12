import { startGameForRoom, advanceRound } from "./roomManager.js";
import { startTrivia } from "../games/trivia.js";
import { startMash } from "../games/mash.js";
import { startReaction } from "../games/reaction.js";
import { startTyping } from "../games/typing.js";
export function broadcastState(io, room) {
    io.to(room.code).emit("state", room);
}
export function beginRound(io, room, demoMode) {
    const endRound = (roundScores) => {
        // accumulate scores
        for (const [pid, pts] of Object.entries(roundScores)) {
            room.game.scoreboard[pid] = (room.game.scoreboard[pid] || 0) + pts;
            const player = room.players.find((p) => p.id === pid);
            if (player)
                player.score = room.game.scoreboard[pid];
        }
        room.game.lastRoundScores = roundScores;
        room.game.phase = "ROUND_RESULTS";
        broadcastState(io, room);
    };
    switch (room.game.activeMiniGame) {
        case "trivia": {
            const { onAnswer } = startTrivia(io, room, demoMode, endRound);
            io.in(room.code).fetchSockets().then((sockets) => {
                sockets.forEach((s) => {
                    s.removeAllListeners("trivia:answer");
                    s.on("trivia:answer", (payload) => onAnswer(s, payload));
                });
            });
            break;
        }
        case "mash": {
            const { onIncrement } = startMash(io, room, demoMode, endRound);
            io.in(room.code).fetchSockets().then((sockets) => {
                sockets.forEach((s) => {
                    s.removeAllListeners("mash:increment");
                    s.on("mash:increment", () => onIncrement(s));
                });
            });
            break;
        }
        case "reaction": {
            const { onClick } = startReaction(io, room, demoMode, endRound);
            io.in(room.code).fetchSockets().then((sockets) => {
                sockets.forEach((s) => {
                    s.removeAllListeners("react:click");
                    s.on("react:click", (payload) => onClick(s, payload));
                });
            });
            break;
        }
        case "typing": {
            const { onComplete } = startTyping(io, room, demoMode, endRound);
            io.in(room.code).fetchSockets().then((sockets) => {
                sockets.forEach((s) => {
                    s.removeAllListeners("typing:complete");
                    s.on("typing:complete", (payload) => onComplete(s, payload));
                });
            });
            break;
        }
    }
    broadcastState(io, room);
}
export function startGame(io, room, demoMode) {
    startGameForRoom(room);
    beginRound(io, room, demoMode);
}
export function nextRound(io, room, demoMode) {
    advanceRound(room);
    if (room.game.phase === "FINAL") {
        broadcastState(io, room);
    }
    else {
        beginRound(io, room, demoMode);
    }
}
