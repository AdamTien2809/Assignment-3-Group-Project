import { useEffect, useState } from 'react'
import { socketStore } from './socket'

export type Player = { id: string; name: string; emoji: string; isHost: boolean; score: number }
export type GamePhase = "LOBBY" | "ROUND_ACTIVE" | "ROUND_RESULTS" | "FINAL"
export type MiniGameKey = "trivia" | "mash" | "reaction" | "typing"
export type GameState = { phase: GamePhase; roundIndex: number; orderOfMiniGames: MiniGameKey[]; scoreboard: Record<string, number>; activeMiniGame?: MiniGameKey }
export type RoomState = { code: string; players: Player[]; hostId: string; game: GameState }

export function useGameState() {
  const [state, setState] = useState<RoomState | null>(null)

  useEffect(() => {
    const off = socketStore.onState((s) => setState(s))
    return off
  }, [])

  return state
}

export function persistLocal(name: string, emoji: string, roomCode?: string, playerId?: string) {
  localStorage.setItem('mpg:name', name)
  localStorage.setItem('mpg:emoji', emoji)
  if (roomCode) localStorage.setItem('mpg:roomCode', roomCode)
  if (playerId) localStorage.setItem('mpg:playerId', playerId)
}

export function readLocal() {
  return {
    name: localStorage.getItem('mpg:name') || '',
    emoji: localStorage.getItem('mpg:emoji') || '😀',
    roomCode: localStorage.getItem('mpg:roomCode') || '',
    playerId: localStorage.getItem('mpg:playerId') || '',
    demoMode: localStorage.getItem('mpg:demo') === '1'
  }
}


