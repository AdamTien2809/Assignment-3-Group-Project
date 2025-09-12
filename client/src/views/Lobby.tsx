import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { socketStore } from '../store/socket'
import { useGameState, persistLocal, readLocal } from '../store/useGameState'

const EMOJIS = ['😀','😎','😂','🤖','🐱','🐼','🦊','🐸','🎮','🎯','🚀','⭐','🔥','💎','🌈','🎪']

export default function Lobby() {
  const state = useGameState()
  const saved = readLocal()
  const [name, setName] = useState(saved.name || '')
  const [emoji, setEmoji] = useState(saved.emoji || '😀')
  const [roomCodeInput, setRoomCodeInput] = useState(saved.roomCode || '')
  const [demoMode, setDemoMode] = useState(saved.demoMode)

  useEffect(() => { localStorage.setItem('mpg:demo', demoMode ? '1' : '0') }, [demoMode])

  const me = useMemo(() => state?.players.find(p => p.id === saved.playerId), [state, saved.playerId])
  const isHost = me?.isHost

  const createRoom = () => {
    socketStore.emit('createRoom', { name, emoji, demoMode }, (res: any) => {
      if (res?.roomCode && res?.playerId) {
        persistLocal(name, emoji, res.roomCode, res.playerId)
      }
    })
  }

  const joinRoom = () => {
    const roomCode = roomCodeInput.trim().toUpperCase()
    socketStore.emit('joinRoom', { roomCode, name, emoji, demoMode }, (res: any) => {
      if (res?.playerId) {
        persistLocal(name, emoji, roomCode, res.playerId)
      }
    })
  }

  const startGame = () => socketStore.emit('startGame')

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <motion.div
              className="text-6xl"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🎮
            </motion.div>
            <h1 className="text-5xl font-black bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Mini Party Game
            </h1>
            <motion.div
              className="text-6xl"
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🎯
            </motion.div>
          </div>
          <p className="text-xl text-slate-600 font-medium">
            Join friends for epic mini-game battles! 🚀
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Player Setup */}
          <motion.div 
            className="card"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <span className="text-3xl">👤</span>
              Player Setup
            </h2>
            
            <div className="space-y-6">
              {/* Name Input */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Your Name
                </label>
                <input 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="input" 
                  placeholder="Enter your name..." 
                  maxLength={20}
                />
              </div>

              {/* Emoji Selection */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Choose Your Avatar
                </label>
                <div className="grid grid-cols-8 gap-3">
                  {EMOJIS.map(e => (
                    <motion.button 
                      key={e} 
                      className={`p-3 rounded-xl border-2 transition-all duration-200 ${
                        emoji === e 
                          ? 'border-purple-500 bg-purple-50 scale-110' 
                          : 'border-slate-200 hover:border-purple-300 hover:bg-purple-50'
                      }`} 
                      onClick={() => setEmoji(e)} 
                      aria-label={`Pick emoji ${e}`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className="text-2xl">{e}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Demo Mode Toggle */}
              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl border border-orange-200">
                <input 
                  type="checkbox" 
                  checked={demoMode} 
                  onChange={e => setDemoMode(e.target.checked)}
                  className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                />
                <div>
                  <span className="font-semibold text-orange-800">Demo Mode</span>
                  <p className="text-sm text-orange-600">Shorter timers for quick testing</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Room Management */}
          <motion.div 
            className="card"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <span className="text-3xl">🏠</span>
              Room Management
            </h2>
            
            <div className="space-y-6">
              {/* Create Room */}
              <div>
                <motion.button 
                  className="btn w-full text-lg py-4"
                  onClick={createRoom} 
                  disabled={!name.trim()}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="mr-2">✨</span>
                  Create New Room
                </motion.button>
              </div>

              {/* Join Room */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Join Existing Room
                </label>
                <div className="flex gap-3">
                  <input 
                    value={roomCodeInput} 
                    onChange={e => setRoomCodeInput(e.target.value.toUpperCase())} 
                    maxLength={4} 
                    className="input text-center text-2xl font-bold tracking-widest" 
                    placeholder="CODE" 
                  />
                  <motion.button 
                    className="btn-secondary px-6"
                    onClick={joinRoom} 
                    disabled={!name.trim() || roomCodeInput.length !== 4}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Join
                  </motion.button>
                </div>
              </div>

              {/* Current Room */}
              {state && (
                <motion.div 
                  className="mt-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-800">
                      Room <span className="text-purple-600 font-mono text-xl">{state.code}</span>
                    </h3>
                    <div className="text-sm text-slate-500">
                      {state.players.length}/4 players
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <AnimatePresence>
                      {state.players.map((p, index) => (
                        <motion.div
                          key={p.id}
                          className={`player-card ${p.isHost ? 'player-card-host' : ''}`}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-3xl">{p.emoji}</span>
                              <span className="font-semibold text-lg">{p.name}</span>
                            </div>
                            {p.isHost && (
                              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                👑 Host
                              </span>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  
                  {isHost && (
                    <motion.button 
                      className="btn w-full text-lg py-4"
                      onClick={startGame} 
                      disabled={(state.players?.length || 0) < 2}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="mr-2">🚀</span>
                      Start Game ({state.players.length}/4)
                    </motion.button>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}


