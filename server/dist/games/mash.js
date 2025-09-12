import { secondsFromNow, now } from "../utils/time.js";
export function startMash(io, room, demoMode, onEnd) {
    const duration = demoMode ? 7 : 10;
    const endsAt = secondsFromNow(duration);
    const counts = new Map();
    const lastTick = new Map();
    io.to(room.code).emit("mash:start", { endsAt });
    const updateInterval = setInterval(() => {
        const countsByPlayer = {};
        for (const p of room.players)
            countsByPlayer[p.id] = counts.get(p.id) || 0;
        io.to(room.code).emit("mash:update", { countsByPlayer });
    }, 300);
    const endCheck = setInterval(() => {
        if (now() >= endsAt) {
            clearInterval(endCheck);
            clearInterval(updateInterval);
            const tally = Array.from(counts.entries());
            tally.sort((a, b) => b[1] - a[1]);
            const perPlayer = {};
            for (const p of room.players)
                perPlayer[p.id] = 0;
            if (tally[0])
                perPlayer[tally[0][0]] += 10;
            if (tally[1])
                perPlayer[tally[1][0]] += 6;
            tally.slice(2).forEach(([pid]) => (perPlayer[pid] += 3));
            onEnd(perPlayer);
        }
    }, 150);
    const onIncrement = (socket) => {
        const pid = socket.data.playerId;
        if (!pid)
            return;
        const t = now();
        const last = lastTick.get(pid) || 0;
        if (t - last < 50)
            return; // throttle ~20/sec
        lastTick.set(pid, t);
        counts.set(pid, (counts.get(pid) || 0) + 1);
    };
    return { onIncrement };
}
