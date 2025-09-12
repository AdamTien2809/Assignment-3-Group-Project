import { useEffect, useState } from 'react'
import { socketStore } from '../store/socket'

export default function Reaction() {
  const [readyAt, setReadyAt] = useState(0)
  const [triggerAt, setTriggerAt] = useState(0)
  const [status, setStatus] = useState<'wait'|'ready'|'go'>('wait')

  useEffect(() => {
    const onStart = (p: any) => {
      setReadyAt(p.readyAt); setTriggerAt(p.triggerAt); setStatus('wait')
    }
    socketStore.socket.on('react:start', onStart)
    return () => { socketStore.socket.off('react:start', onStart) }
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now()
      if (now >= triggerAt) setStatus('go')
      else if (now >= readyAt) setStatus('ready')
      else setStatus('wait')
    }, 50)
    return () => clearInterval(t)
  }, [readyAt, triggerAt])

  const click = () => {
    socketStore.emit('react:click', { clickedAt: Date.now() })
  }

  return (
    <div className="text-center space-y-3">
      <div className="text-sm">Wait for green, then click!</div>
      <button className={`btn text-xl ${status==='go'?'bg-green-600 hover:bg-green-500':''}`} onClick={click} aria-label="Reaction click">
        {status==='go' ? 'CLICK!' : status==='ready' ? 'Ready...' : 'Wait...'}
      </button>
    </div>
  )
}


