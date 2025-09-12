import sentences from "../data/typingSentences.json" assert { type: "json" };
import { now } from "../utils/time.js";
export function startTyping(io, room, demoMode, onEnd) {
    const sentence = sentences[Math.floor(Math.random() * sentences.length)];
    const startedAt = now();
    const maxTime = demoMode ? 15000 : 25000;
    const deadline = startedAt + maxTime;
    const submissions = new Map();
    io.to(room.code).emit("typing:start", { sentence, startedAt });
    const onComplete = (socket, payload) => {
        const pid = socket.data.playerId;
        if (!pid)
            return;
        if (submissions.has(pid))
            return;
        const clampedTime = Math.max(0, Math.min(maxTime, payload.timeMs));
        const clampedAcc = Math.max(0, Math.min(100, payload.accuracyPct));
        submissions.set(pid, { timeMs: clampedTime, accuracyPct: clampedAcc });
    };
    const interval = setInterval(() => {
        if (now() >= deadline || submissions.size >= room.players.length) {
            clearInterval(interval);
            const perPlayer = {};
            for (const p of room.players)
                perPlayer[p.id] = 0;
            const entries = Array.from(submissions.entries());
            if (entries.length > 0) {
                entries.sort((a, b) => a[1].timeMs - b[1].timeMs);
                const fastestPid = entries[0][0];
                // Perfect & fastest bonus
                const fastestAcc = entries[0][1].accuracyPct;
                if (fastestAcc === 100)
                    perPlayer[fastestPid] += 10;
                // Others: scale by accuracy * speed → 3-9 points
                for (const [pid, sub] of entries) {
                    const speedFactor = 1 - sub.timeMs / maxTime; // 0..1
                    const accFactor = sub.accuracyPct / 100; // 0..1
                    const scaled = Math.round(3 + 6 * Math.max(0, speedFactor * accFactor));
                    perPlayer[pid] = Math.max(perPlayer[pid], scaled);
                }
            }
            onEnd(perPlayer);
        }
    }, 200);
    return { onComplete };
}
