import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ConfettiProps {
  active: boolean
  duration?: number
}

export default function Confetti({ active, duration = 3000 }: ConfettiProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; color: string; rotation: number }>>([])

  useEffect(() => {
    if (active) {
      const colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899']
      const newParticles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -50,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360
      }))
      
      setParticles(newParticles)
      
      const timer = setTimeout(() => {
        setParticles([])
      }, duration)
      
      return () => clearTimeout(timer)
    }
  }, [active, duration])

  return (
    <AnimatePresence>
      {active && (
        <div className="confetti-container">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute w-3 h-3 rounded-sm"
              style={{
                backgroundColor: particle.color,
                left: particle.x,
                top: particle.y,
              }}
              initial={{ 
                y: -50, 
                rotate: 0,
                scale: 0
              }}
              animate={{ 
                y: window.innerHeight + 100,
                rotate: particle.rotation + 720,
                scale: [0, 1, 1, 0],
                x: particle.x + (Math.random() - 0.5) * 200
              }}
              transition={{
                duration: 3,
                ease: "easeOut",
                times: [0, 0.1, 0.9, 1]
              }}
              exit={{ opacity: 0 }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}
