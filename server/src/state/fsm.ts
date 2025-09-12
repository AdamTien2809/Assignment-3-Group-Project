import type { Server, Socket } from "socket.io";
import { RoomState } from "./types.js";
import { startGameForRoom, advanceRound } from "./roomManager.js";
import { startTrivia } from "../games/trivia.js";
import { startMash } from "../games/mash.js";
import { startReaction } from "../games/reaction.js";
import { startTyping } from "../games/typing.js";

export function broadcastState(io: Server, room: RoomState) {
  io.to(room.code).emit("state", room);
}

export function beginRound(io: Server, room: RoomState, demoMode: boolean) {
  const endRound = (roundScores: Record<string, number>) => {
    // accumulate scores
    for (const [pid, pts] of Object.entries(roundScores)) {
      room.game.scoreboard[pid] = (room.game.scoreboard[pid] || 0) + pts;
      const player = room.players.find((p) => p.id === pid);
      if (player) player.score = room.game.scoreboard[pid];
    }
    room.game.lastRoundScores = roundScores;
    room.game.phase = "ROUND_RESULTS";
    broadcastState(io, room);
  };

  switch (room.game.activeMiniGame) {
    case "trivia": {
      startTrivia(io, room, demoMode, endRound);
      break;
    }
    case "mash": {
      startMash(io, room, demoMode, endRound);
      break;
    }
    case "reaction": {
      startReaction(io, room, demoMode, endRound);
      break;
    }
    case "typing": {
      startTyping(io, room, demoMode, endRound);
      break;
    }
  }

  broadcastState(io, room);
}

export function startGame(io: Server, room: RoomState, demoMode: boolean) {
  startGameForRoom(room);
  beginRound(io, room, demoMode);
}

export function nextRound(io: Server, room: RoomState, demoMode: boolean) {
  advanceRound(room);
  if (room.game.phase === "FINAL") {
    broadcastState(io, room);
  } else {
    beginRound(io, room, demoMode);
  }
}


