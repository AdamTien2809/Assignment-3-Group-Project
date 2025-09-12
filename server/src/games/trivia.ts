import type { Server, Socket } from "socket.io";
import triviaBank from "../data/trivia.json" with { type: "json" };
import { now, secondsFromNow } from "../utils/time.js";
import { RoomState } from "../state/types.js";

type TriviaQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
};

type TriviaRound = {
  question: TriviaQuestion;
  startedAt: number;
  answerDeadline: number;
  answers: Map<string, { optionIndex: number; timeMs: number }>;
  demoMode: boolean;
};

export function startTrivia(io: Server, room: RoomState, demoMode: boolean, onEnd: (scores: Record<string, number>) => void) {
  const q = (triviaBank as TriviaQuestion[])[Math.floor(Math.random() * triviaBank.length)];
  const duration = demoMode ? 8 : 15;
  const round: TriviaRound = {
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
    duration
  });

  // Send timer updates
  const timerInterval = setInterval(() => {
    const timeLeft = Math.max(0, round.answerDeadline - now());
    io.to(room.code).emit("trivia:timer", { timeLeft });
  }, 1000);

  const interval = setInterval(() => {
    if (now() >= round.answerDeadline || round.answers.size >= room.players.length) {
      clearInterval(interval);
      clearInterval(timerInterval);
      
      // Calculate time-based scores (500-1000 points, randomized but biased by speed and correctness)
      const perPlayer: Record<string, number> = {};
      const totalTime = round.answerDeadline - round.startedAt;
      
      for (const p of room.players) {
        const answer = round.answers.get(p.id);
        if (!answer) {
          // No answer = lower randomized range
          const score = Math.floor(500 + Math.random() * 100); // 500-600
          perPlayer[p.id] = score;
        } else if (answer.optionIndex === q.correctIndex) {
          // Correct answer - score based on speed
          const timeTaken = answer.timeMs - round.startedAt;
          const efficiency = Math.max(0, 1 - (timeTaken / totalTime));
          const minScore = Math.max(500, Math.min(1000, 500 + Math.round(efficiency * 300))); // 500..800
          const maxScore = Math.max(minScore, Math.min(1000, 700 + Math.round(efficiency * 300))); // 700..1000
          const score = Math.floor(minScore + Math.random() * (maxScore - minScore + 1));
          perPlayer[p.id] = score;
        } else {
          // Wrong answer = lower randomized range
          const score = Math.floor(500 + Math.random() * 100); // 500-600
          perPlayer[p.id] = score;
        }
      }
      
      onEnd(perPlayer);
    }
  }, 200);

  // Handle socket events directly
  io.on('connection', (socket) => {
    socket.on('trivia:answer', (payload: { optionIndex: number; timeMs: number }) => {
      const playerId = socket.data.playerId as string | undefined;
      if (!playerId) return;
      if (round.answers.has(playerId)) return; // first answer only
      round.answers.set(playerId, { optionIndex: payload.optionIndex, timeMs: payload.timeMs });
    });
  });
}


