import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { socketStore } from './store/socket'
import { useGameState, readLocal } from './store/useGameState'
import Lobby from './views/Lobby'
import MiniGameFrame from './views/MiniGameFrame'
import RoundResults from './views/RoundResults'
import FinalResults from './views/FinalResults'
import Confetti from './components/Confetti'

export default function App() {
  const state = useGameState()
  const local = readLocal()
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    // Silent rejoin if we have saved identifiers
    if (local.roomCode && local.playerId) {
      socketStore.emit('joinRoom', { roomCode: local.roomCode, name: local.name, emoji: local.emoji, playerId: local.playerId, demoMode: local.demoMode })
    }
  }, [])

  // Show confetti for game completion
  useEffect(() => {
    if (state?.game.phase === 'FINAL') {
      setShowConfetti(true)
      const timer = setTimeout(() => setShowConfetti(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [state?.game.phase])

  const renderContent = () => {
    if (!state || state.game.phase === 'LOBBY') {
      return <Lobby />
    }

    if (state.game.phase === 'ROUND_ACTIVE') {
      return <MiniGameFrame />
    }

    if (state.game.phase === 'ROUND_RESULTS') {
      return <RoundResults />
    }

    return <FinalResults />
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Demo Mode Ribbon */}
      {local.demoMode && (
        <motion.div 
          className="demo-ribbon"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          🎮 DEMO MODE
        </motion.div>
      )}
      
      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {renderContent()}
      </motion.div>
      
      {/* Confetti */}
      <Confetti active={showConfetti} />
    </div>
  )
}


