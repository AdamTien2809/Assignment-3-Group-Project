import triviaBank from "../data/trivia.json" assert { type: "json" };
import { now, secondsFromNow } from "../utils/time.js";
export function startTrivia(io, room, demoMode, onEnd) {
    const q = triviaBank[Math.floor(Math.random() * triviaBank.length)];
    const duration = demoMode ? 8 : 15;
    const round = {
        question: q,
        startedAt: now(),
        answerDeadline: secondsFromNow(duration),
        answers: new Map(),
        demoMode,
    };
    io.to(room.code).emit("trivia:start", {
        question: q.question,
        options: q.options,
        startedAt: round.startedAt,
        answerDeadline: round.answerDeadline,
    });
    const interval = setInterval(() => {
        if (now() >= round.answerDeadline || round.answers.size >= room.players.length) {
            clearInterval(interval);
            const correctPlayers = Array.from(round.answers.entries()).filter(([, a]) => a.optionIndex === q.correctIndex);
            correctPlayers.sort((a, b) => a[1].timeMs - b[1].timeMs);
            const perPlayer = {};
            for (const p of room.players)
                perPlayer[p.id] = 0;
            correctPlayers.forEach(([pid]) => (perPlayer[pid] += 10));
            if (correctPlayers.length > 0)
                perPlayer[correctPlayers[0][0]] += 5; // fastest bonus
            onEnd(perPlayer);
        }
    }, 200);
    const onAnswer = (socket, payload) => {
        const playerId = socket.data.playerId;
        if (!playerId)
            return;
        if (round.answers.has(playerId))
            return; // first answer only
        round.answers.set(playerId, { optionIndex: payload.optionIndex, timeMs: payload.timeMs });
    };
    const ns = io.of("/");
    ns.adapter.on("leave-room", () => { });
    io.in(room.code).on("trivia:answer", () => { });
    // Return a handler to wire per-socket in socket.ts
    return { onAnswer };
}
