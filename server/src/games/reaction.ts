import type { Server, Socket } from "socket.io";
import { now, secondsFromNow } from "../utils/time.js";
import { RoomState } from "../state/types.js";

export function startReaction(
  io: Server,
  room: RoomState,
  demoMode: boolean,
  onEnd: (scores: Record<string, number>) => void
) {
  const readyAt = secondsFromNow(1);
  const minDelay = demoMode ? 1.5 : 2;
  const maxDelay = demoMode ? 3 : 5;
  const triggerDelay = minDelay + Math.random() * (maxDelay - minDelay);
  const triggerAt = secondsFromNow(triggerDelay + 1); // +1s for ready countdown
  const maxTime = demoMode ? 8 : 12; // Total game time
  const gameEndsAt = secondsFromNow(maxTime);

  const clicks = new Map<string, { clickedAt: number; dq: boolean }>();

  io.to(room.code).emit("reaction:start", { 
    readyAt, 
    triggerAt,
    maxTime,
    gameEndsAt 
  });

  // Send timer updates
  const timerInterval = setInterval(() => {
    const timeLeft = Math.max(0, gameEndsAt - now());
    io.to(room.code).emit("reaction:timer", { timeLeft });
  }, 1000);

  const onClick = (socket: Socket, payload: { clickedAt: number }) => {
    const pid = socket.data.playerId as string | undefined;
    if (!pid) return;
    if (clicks.has(pid)) return; // first click only
    const clickedAt = payload.clickedAt || now();
    const dq = clickedAt < triggerAt;
    clicks.set(pid, { clickedAt, dq });
  };

  const endCheck = setInterval(() => {
    if (now() >= gameEndsAt) {
      clearInterval(endCheck);
      clearInterval(timerInterval);
      
      // Calculate time-based scores (500-1000 points, randomized but biased by speed)
      const perPlayer: Record<string, number> = {};
      
      for (const p of room.players) {
        const clickData = clicks.get(p.id);
        if (!clickData || clickData.dq) {
          // Disqualified or didn't click = lower randomized range
          const score = Math.floor(500 + Math.random() * 100); // 500-600
          perPlayer[p.id] = score;
        } else {
          // Score based on reaction time (faster = more points)
          const reactionTime = clickData.clickedAt - triggerAt;
          const maxReactionTime = 2000; // 2 seconds max
          const efficiency = Math.max(0, 1 - (reactionTime / maxReactionTime));
          // Randomized score window increases with efficiency
          const minScore = Math.max(500, Math.min(1000, 500 + Math.round(efficiency * 300))); // 500..800
          const maxScore = Math.max(minScore, Math.min(1000, 700 + Math.round(efficiency * 300))); // 700..1000
          const score = Math.floor(minScore + Math.random() * (maxScore - minScore + 1));
          perPlayer[p.id] = score;
        }
      }
      
      onEnd(perPlayer);
    }
  }, 200);

  return { onClick };
}


