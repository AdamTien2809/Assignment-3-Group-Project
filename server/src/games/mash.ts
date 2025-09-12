import type { Server, Socket } from "socket.io";
import { secondsFromNow, now } from "../utils/time.js";
import { RoomState } from "../state/types.js";

export function startMash(
  io: Server,
  room: RoomState,
  demoMode: boolean,
  onEnd: (scores: Record<string, number>) => void
) {
  const duration = demoMode ? 7 : 10;
  const endsAt = secondsFromNow(duration);
  const counts = new Map<string, number>();
  const lastTick = new Map<string, number>();
  const startTime = now();

  io.to(room.code).emit("mash:start", { 
    endsAt, 
    duration,
    startTime 
  });

  // Send timer updates every second
  const timerInterval = setInterval(() => {
    const timeLeft = Math.max(0, endsAt - now());
    io.to(room.code).emit("mash:timer", { timeLeft });
  }, 1000);

  const updateInterval = setInterval(() => {
    const countsByPlayer: Record<string, number> = {};
    for (const p of room.players) countsByPlayer[p.id] = counts.get(p.id) || 0;
    io.to(room.code).emit("mash:update", { countsByPlayer });
  }, 300);

  const endCheck = setInterval(() => {
    if (now() >= endsAt) {
      clearInterval(endCheck);
      clearInterval(updateInterval);
      clearInterval(timerInterval);
      
      // Calculate time-based scores (500-1000 points, randomized but biased by speed)
      const perPlayer: Record<string, number> = {};
      const totalTime = endsAt - startTime;
      
      for (const p of room.players) {
        const playerCount = counts.get(p.id) || 0;
        const maxPossibleClicks = Math.floor(totalTime / 50); // ~20 clicks per second max
        const efficiency = Math.min(1, playerCount / Math.max(1, maxPossibleClicks));

        // Randomized score window increases with efficiency
        const minScore = Math.max(500, Math.min(1000, 500 + Math.round(efficiency * 300))); // 500..800
        const maxScore = Math.max(minScore, Math.min(1000, 700 + Math.round(efficiency * 300))); // 700..1000
        const score = Math.floor(minScore + Math.random() * (maxScore - minScore + 1));
        perPlayer[p.id] = score;
      }
      
      onEnd(perPlayer);
    }
  }, 150);

  const onIncrement = (socket: Socket) => {
    const pid = socket.data.playerId as string | undefined;
    if (!pid) return;
    const t = now();
    const last = lastTick.get(pid) || 0;
    if (t - last < 50) return; // throttle ~20/sec
    lastTick.set(pid, t);
    counts.set(pid, (counts.get(pid) || 0) + 1);
  };

  return { onIncrement };
}


