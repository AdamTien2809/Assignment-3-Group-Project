import { now, secondsFromNow } from "../utils/time.js";
export function startReaction(io, room, demoMode, onEnd) {
    const readyAt = secondsFromNow(1);
    const minDelay = demoMode ? 1.5 : 2;
    const maxDelay = demoMode ? 3 : 5;
    const triggerDelay = minDelay + Math.random() * (maxDelay - minDelay);
    const triggerAt = secondsFromNow(triggerDelay + 1); // +1s for ready countdown
    const clicks = new Map();
    io.to(room.code).emit("react:start", { readyAt, triggerAt });
    const onClick = (socket, payload) => {
        const pid = socket.data.playerId;
        if (!pid)
            return;
        if (clicks.has(pid))
            return; // first click only
        const clickedAt = payload.clickedAt || now();
        const dq = clickedAt < triggerAt;
        clicks.set(pid, { clickedAt, dq });
    };
    const endCheck = setInterval(() => {
        if (now() >= triggerAt + 3000) {
            clearInterval(endCheck);
            const results = Array.from(clicks.entries())
                .filter(([, v]) => !v.dq && v.clickedAt >= triggerAt)
                .map(([pid, v]) => ({ pid, rt: v.clickedAt - triggerAt }));
            results.sort((a, b) => a.rt - b.rt);
            const perPlayer = {};
            for (const p of room.players)
                perPlayer[p.id] = 0;
            if (results[0])
                perPlayer[results[0].pid] += 10;
            if (results[1])
                perPlayer[results[1].pid] += 7;
            if (results[2])
                perPlayer[results[2].pid] += 5;
            results.slice(3).forEach((r) => (perPlayer[r.pid] += 3));
            onEnd(perPlayer);
        }
    }, 200);
    return { onClick };
}
