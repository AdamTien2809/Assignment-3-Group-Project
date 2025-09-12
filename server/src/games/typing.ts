import type { Server, Socket } from "socket.io";
import sentences from "../data/typingSentences.json" with { type: "json" };
import { now, secondsFromNow } from "../utils/time.js";
import { RoomState } from "../state/types.js";

type TypingSubmission = { timeMs: number; accuracyPct: number };

export function startTyping(
  io: Server,
  room: RoomState,
  demoMode: boolean,
  onEnd: (scores: Record<string, number>) => void
) {
  // Build a paragraph (3-5 sentences) so fast typers take ~1 minute
  const pool = sentences as string[];
  const numSentences = Math.max(3, Math.min(5, Math.floor(Math.random() * 3) + 3));
  const picks: string[] = [];
  for (let i = 0; i < numSentences; i++) {
    picks.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  const sentence = picks.join(" ");
  const startedAt = now();
  const maxTime = demoMode ? 30000 : 60000; // 60s normal, 30s demo
  const deadline = startedAt + maxTime;
  const submissions = new Map<string, TypingSubmission>();

  io.to(room.code).emit("typing:start", { 
    sentence, 
    startedAt,
    maxTime,
    deadline 
  });

  // Send timer updates
  const timerInterval = setInterval(() => {
    const timeLeft = Math.max(0, deadline - now());
    io.to(room.code).emit("typing:timer", { timeLeft });
  }, 1000);

  const onComplete = (socket: Socket, payload: TypingSubmission) => {
    const pid = socket.data.playerId as string | undefined;
    if (!pid) return;
    if (submissions.has(pid)) return;
    const clampedTime = Math.max(0, Math.min(maxTime, payload.timeMs));
    const clampedAcc = Math.max(0, Math.min(100, payload.accuracyPct));
    submissions.set(pid, { timeMs: clampedTime, accuracyPct: clampedAcc });
  };

  const interval = setInterval(() => {
    if (now() >= deadline || submissions.size >= room.players.length) {
      clearInterval(interval);
      clearInterval(timerInterval);
      
      // Calculate time-based scores (500-1000 points, randomized but biased by speed & accuracy)
      const perPlayer: Record<string, number> = {};
      
      for (const p of room.players) {
        const submission = submissions.get(p.id);
        if (!submission) {
          // Didn't complete = lower randomized range
          const score = Math.floor(500 + Math.random() * 100); // 500-600
          perPlayer[p.id] = score;
        } else {
          // Score based on speed and accuracy
          const speedFactor = Math.max(0, 1 - (submission.timeMs / maxTime)); // 0-1
          const accuracyFactor = submission.accuracyPct / 100; // 0-1
          const combinedEfficiency = speedFactor * accuracyFactor;
          const minScore = Math.max(500, Math.min(1000, 500 + Math.round(combinedEfficiency * 300))); // 500..800
          const maxScore = Math.max(minScore, Math.min(1000, 700 + Math.round(combinedEfficiency * 300))); // 700..1000
          const score = Math.floor(minScore + Math.random() * (maxScore - minScore + 1));
          perPlayer[p.id] = score;
        }
      }
      
      onEnd(perPlayer);
    }
  }, 200);

  return { onComplete };
}


