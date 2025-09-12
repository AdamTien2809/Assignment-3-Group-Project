export type Player = {
  id: string;
  name: string;
  emoji: string;
  isHost: boolean;
  score: number;
};

export type GamePhase = "LOBBY" | "ROUND_ACTIVE" | "ROUND_RESULTS" | "FINAL";
export type MiniGameKey = "trivia" | "mash" | "reaction" | "typing";

export type GameState = {
  phase: GamePhase;
  roundIndex: number;
  orderOfMiniGames: MiniGameKey[];
  scoreboard: Record<string, number>;
  activeMiniGame?: MiniGameKey;
  lastRoundScores?: Record<string, number>;
};

export type RoomState = {
  code: string;
  players: Player[];
  hostId: string;
  game: GameState;
};

export type SocketMeta = {
  roomCode?: string;
  playerId?: string;
};


