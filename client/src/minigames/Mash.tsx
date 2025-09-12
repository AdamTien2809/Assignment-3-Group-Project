import { useEffect, useState } from 'react'
import { socketStore } from '../store/socket'

export default function Mash() {
  const [endsAt, setEndsAt] = useState<number>(0)
  const [counts, setCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    const onStart = (p: any) => setEndsAt(p.endsAt)
    const onUpdate = (p: any) => setCounts(p.countsByPlayer)
    socketStore.socket.on('mash:start', onStart)
    socketStore.socket.on('mash:update', onUpdate)
    return () => {
      socketStore.socket.off('mash:start', onStart)
      socketStore.socket.off('mash:update', onUpdate)
    }
  }, [])

  const remaining = Math.max(0, endsAt - Date.now())
  const seconds = Math.ceil(remaining/1000)

  const mash = () => {
    socketStore.emit('mash:increment')
  }

  return (
    <div className="text-center space-y-3">
      <div className="text-sm">Mash the button! {seconds}s</div>
      <button className="btn text-2xl" onClick={mash} aria-label="Mash button">Mash!</button>
    </div>
  )
}


