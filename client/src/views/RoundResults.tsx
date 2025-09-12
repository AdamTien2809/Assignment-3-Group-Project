import { motion, AnimatePresence } from 'framer-motion'
import { socketStore } from '../store/socket'
import { readLocal, useGameState } from '../store/useGameState'

export default function RoundResults() {
  const state = useGameState()!
  const local = readLocal()
  const me = state.players.find(p => p.id === local.playerId)
  const isHost = me?.isHost

  const rows = state.players.map(p => ({
    id: p.id,
    emoji: p.emoji,
    name: p.name,
    round: state.game.lastRoundScores?.[p.id] || 0,
    total: state.game.scoreboard[p.id] || 0
  })).sort((a, b) => b.round - a.round) // Sort by round score

  const next = () => socketStore.emit('nextRound')

  const getGameTitle = () => {
    switch (state.game.activeMiniGame) {
      case 'trivia': return '🧠 Trivia Quiz Complete!'
      case 'mash': return '⚡ Button Mash Race Complete!'
      case 'reaction': return '⚡ Reaction Time Test Complete!'
      case 'typing': return '⌨️ Typing Speed Test Complete!'
      default: return '🎮 Round Complete!'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-4">
            {getGameTitle()}
          </h1>
          <p className="text-xl text-slate-600 font-medium">
            Round {state.game.roundIndex + 1} of 4 • Here are the results! 🎉
          </p>
        </motion.div>

        {/* Results Card */}
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="space-y-6">
            {/* Round Scores */}
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">🏆</span>
                Round Scores
              </h2>
              
              <div className="space-y-4">
                <AnimatePresence>
                  {rows.map((player, index) => (
                    <motion.div
                      key={player.id}
                      className={`player-card ${index === 0 ? 'player-card-host' : ''}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl">{player.emoji}</div>
                          <div>
                            <div className="font-bold text-lg">{player.name}</div>
                            <div className="text-sm text-slate-500">
                              Total: <span className="font-semibold text-green-600">{player.total}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="score-display text-3xl">
                            +{player.round}
                          </div>
                          {index === 0 && (
                            <div className="text-sm font-bold text-yellow-600 mt-1">
                              🥇 Round Winner!
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Progress */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">Game Progress</h3>
                <span className="text-sm text-slate-500">
                  {state.game.roundIndex + 1}/4 rounds completed
                </span>
              </div>
              <div className="progress-bar">
                <motion.div 
                  className="progress-fill"
                  initial={{ width: '0%' }}
                  animate={{ width: `${((state.game.roundIndex + 1) / 4) * 100}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
            </div>

            {/* Next Round Button */}
            {isHost && (
              <motion.div 
                className="text-center pt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
              >
                <motion.button 
                  className="btn text-lg py-4 px-8"
                  onClick={next}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="mr-2">🚀</span>
                  Continue to Next Round
                </motion.button>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Player Status */}
        <motion.div 
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {state.players.map((player, index) => (
              <motion.div
                key={player.id}
                className="player-card text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.5 }}
              >
                <div className="text-3xl mb-2">{player.emoji}</div>
                <div className="font-semibold text-sm">{player.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Total: <span className="font-bold text-green-600">{player.totalScore}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}


