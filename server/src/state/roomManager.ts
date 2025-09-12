import { generateId, generateRoomCode } from "../utils/id.js";
import { Player, RoomState, MiniGameKey, GameState } from "./types.js";

export const rooms = new Map<string, RoomState>();
const emptySince = new Map<string, number>();

export function createRoom(hostName: string, emoji: string): { room: RoomState; player: Player } {
  let code: string;
  do {
    code = generateRoomCode();
  } while (rooms.has(code));

  const host: Player = {
    id: generateId("player"),
    name: hostName || "Host",
    emoji: emoji || "😀",
    isHost: true,
    score: 0,
  };

  const game: GameState = {
    phase: "LOBBY",
    roundIndex: 0,
    orderOfMiniGames: [],
    scoreboard: {},
  };

  const room: RoomState = {
    code,
    players: [host],
    hostId: host.id,
    game,
  };

  rooms.set(code, room);
  return { room, player: host };
}

export function joinRoom(code: string, name: string, emoji: string): { room: RoomState; player: Player } | null {
  const room = rooms.get(code);
  if (!room) return null;
  const player: Player = {
    id: generateId("player"),
    name: name || "Player",
    emoji: emoji || "😀",
    isHost: false,
    score: 0,
  };
  room.players.push(player);
  room.game.scoreboard[player.id] = 0;
  return { room, player };
}

export function leaveRoom(code: string, playerId: string): RoomState | null {
  const room = rooms.get(code);
  if (!room) return null;
  room.players = room.players.filter((p) => p.id !== playerId);
  delete room.game.scoreboard[playerId];

  if (room.players.length === 0) {
    emptySince.set(code, Date.now());
    return null;
  } else {
    emptySince.delete(code);
  }

  if (room.hostId === playerId) {
    const newHost = room.players[0];
    if (newHost) {
      newHost.isHost = true;
      room.hostId = newHost.id;
    }
  }
  return room;
}

export function getRoom(code: string): RoomState | undefined {
  return rooms.get(code);
}

export function resetRoomToLobby(room: RoomState) {
  room.game = {
    phase: "LOBBY",
    roundIndex: 0,
    orderOfMiniGames: [],
    scoreboard: Object.fromEntries(room.players.map((p) => [p.id, 0])),
  };
  room.players.forEach((p) => (p.score = 0));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function startGameForRoom(room: RoomState) {
  const order: MiniGameKey[] = shuffle(["trivia", "mash", "reaction", "typing"]);
  room.game.orderOfMiniGames = order;
  room.game.roundIndex = 0;
  room.game.activeMiniGame = order[0];
  room.game.phase = "ROUND_ACTIVE";
}

export function advanceRound(room: RoomState) {
  const nextIndex = room.game.roundIndex + 1;
  if (nextIndex >= room.game.orderOfMiniGames.length) {
    room.game.phase = "FINAL";
    room.game.activeMiniGame = undefined;
  } else {
    room.game.roundIndex = nextIndex;
    room.game.activeMiniGame = room.game.orderOfMiniGames[nextIndex];
    room.game.phase = "ROUND_ACTIVE";
  }
}

export function cleanupEmptyRooms(maxEmptyMs: number) {
  const now = Date.now();
  for (const [code, since] of emptySince.entries()) {
    if (now - since >= maxEmptyMs) {
      rooms.delete(code);
      emptySince.delete(code);
    }
  }
}


