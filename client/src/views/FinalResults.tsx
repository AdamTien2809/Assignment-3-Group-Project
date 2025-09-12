import { motion, AnimatePresence } from 'framer-motion'
import { socketStore } from '../store/socket'
import { readLocal, useGameState } from '../store/useGameState'

export default function FinalResults() {
  const state = useGameState()!
  const local = readLocal()
  const me = state.players.find(p => p.id === local.playerId)
  const isHost = me?.isHost

  const leaderboard = [...state.players].sort((a, b) => b.totalScore - a.totalScore)
  const winner = leaderboard[0]

  const playAgain = () => socketStore.emit('playAgain')

  const exit = () => {
    localStorage.removeItem('mpg:roomCode')
    window.location.reload()
  }

  const getRankEmoji = (index: number) => {
    switch (index) {
      case 0: return '🥇'
      case 1: return '🥈'
      case 2: return '🥉'
      default: return '🏅'
    }
  }

  const getRankColor = (index: number) => {
    switch (index) {
      case 0: return 'from-yellow-400 to-orange-500'
      case 1: return 'from-gray-300 to-gray-400'
      case 2: return 'from-orange-400 to-red-500'
      default: return 'from-slate-300 to-slate-400'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="text-8xl mb-6"
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 2
            }}
          >
            🎉
          </motion.div>
          
          <h1 className="text-5xl font-black bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 bg-clip-text text-transparent mb-4">
            Game Complete!
          </h1>
          
          {winner && (
            <motion.div 
              className="text-2xl font-bold text-slate-700"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <span className="text-4xl mr-3">👑</span>
              <span className="text-3xl mr-2">{winner.emoji}</span>
              <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                {winner.name}
              </span>
              <span className="ml-3">wins with {winner.totalScore} points!</span>
            </motion.div>
          )}
        </motion.div>

        {/* Leaderboard */}
        <motion.div 
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-slate-800 mb-8 text-center flex items-center justify-center gap-3">
            <span className="text-4xl">🏆</span>
            Final Leaderboard
          </h2>
          
          <div className="space-y-6">
            <AnimatePresence>
              {leaderboard.map((player, index) => (
                <motion.div
                  key={player.id}
                  className={`player-card ${index === 0 ? 'player-card-host' : ''}`}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.2 + 0.5 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="text-6xl">{getRankEmoji(index)}</div>
                      <div className="text-5xl">{player.emoji}</div>
                      <div>
                        <div className="font-bold text-2xl">{player.name}</div>
                        <div className="text-sm text-slate-500">
                          {index === 0 ? 'Champion!' : 
                           index === 1 ? 'Runner-up!' : 
                           index === 2 ? 'Third place!' : 
                           'Great effort!'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-4xl font-black bg-gradient-to-r ${getRankColor(index)} bg-clip-text text-transparent`}>
                        {player.totalScore}
                      </div>
                      <div className="text-sm text-slate-500 mt-1">
                        Total Points
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isHost && (
              <motion.button 
                className="btn text-lg py-4 px-8"
                onClick={playAgain}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="mr-2">🔄</span>
                Play Again
              </motion.button>
            )}
            <motion.button 
              className="btn-secondary text-lg py-4 px-8"
              onClick={exit}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="mr-2">🚪</span>
              Exit Game
            </motion.button>
          </div>
        </motion.div>

        {/* Game Summary */}
        <motion.div 
          className="mt-12 card-glass p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4 text-center">Game Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">{state.players.length}</div>
              <div className="text-sm text-slate-600">Players</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">4</div>
              <div className="text-sm text-slate-600">Mini-Games</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{winner?.totalScore || 0}</div>
              <div className="text-sm text-slate-600">Highest Score</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">🏆</div>
              <div className="text-sm text-slate-600">Winner</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}


