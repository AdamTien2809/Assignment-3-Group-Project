import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { readLocal, useGameState } from '../store/useGameState'
import Trivia from '../minigames/Trivia'
import Mash from '../minigames/Mash'
import Reaction from '../minigames/Reaction'
import Typing from '../minigames/Typing'

export default function MiniGameFrame() {
  const state = useGameState()!
  const active = state.game.activeMiniGame
  const local = readLocal()
  const [timeLeft, setTimeLeft] = useState<number | null>(null)

  // Listen for timer updates from server
  useEffect(() => {
    const handleTimer = (data: { timeLeft: number }) => {
      setTimeLeft(data.timeLeft)
    }

    // Set up listeners for all game timers
    const socket = (window as any).socket
    if (socket) {
      socket.on(`${active}:timer`, handleTimer)
      
      return () => {
        socket.off(`${active}:timer`, handleTimer)
      }
    }
  }, [active])

  const getGameTitle = () => {
    switch (active) {
      case 'trivia': return '🧠 Trivia Quiz'
      case 'mash': return '⚡ Button Mash Race'
      case 'reaction': return '⚡ Reaction Time Test'
      case 'typing': return '⌨️ Typing Speed Test'
      default: return '🎮 Mini Game'
    }
  }

  const getGameDescription = () => {
    switch (active) {
      case 'trivia': return 'Answer questions correctly and quickly!'
      case 'mash': return 'Click as fast as you can!'
      case 'reaction': return 'Click when the screen turns green!'
      case 'typing': return 'Type the text as fast and accurately as possible!'
      default: return 'Complete the challenge!'
    }
  }

  const view = active === 'trivia' ? <Trivia/>
    : active === 'mash' ? <Mash/>
    : active === 'reaction' ? <Reaction/>
    : <Typing/>

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="card-glass px-4 py-2">
              <span className="text-sm font-semibold text-slate-600">
                Room <span className="font-mono text-purple-600">{state.code}</span>
              </span>
            </div>
            <div className="card-glass px-4 py-2">
              <span className="text-sm font-semibold text-slate-600">
                Round <span className="text-purple-600">{state.game.roundIndex + 1}</span>/4
              </span>
            </div>
          </div>
          
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            {getGameTitle()}
          </h1>
          <p className="text-lg text-slate-600 font-medium">
            {getGameDescription()}
          </p>
        </motion.div>

        {/* Timer Display */}
        {timeLeft !== null && (
          <motion.div 
            className="text-center mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className={`timer ${timeLeft <= 5 ? 'timer-warning' : ''}`}>
              {timeLeft}s
            </div>
            <div className="progress-bar mt-4">
              <motion.div 
                className="progress-fill"
                initial={{ width: '100%' }}
                animate={{ width: `${(timeLeft / (local.demoMode ? 30 : 60)) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        )}

        {/* Game Content */}
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {view}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Player List */}
        <motion.div 
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {state.players.map((player, index) => (
              <motion.div
                key={player.id}
                className="player-card text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="text-3xl mb-2">{player.emoji}</div>
                <div className="font-semibold text-sm">{player.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Score: <span className="font-bold text-green-600">{player.totalScore}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}


