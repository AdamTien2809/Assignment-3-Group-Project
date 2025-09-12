import { useEffect, useMemo, useState } from 'react'
import { socketStore } from '../store/socket'

export default function Typing() {
  const [sentence, setSentence] = useState('')
  const [startedAt, setStartedAt] = useState(0)
  const [value, setValue] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onStart = (p: any) => { setSentence(p.sentence); setStartedAt(p.startedAt); setValue(''); setDone(false) }
    socketStore.socket.on('typing:start', onStart)
    return () => { socketStore.socket.off('typing:start', onStart) }
  }, [])

  const accuracyPct = useMemo(() => {
    const len = Math.max(sentence.length, 1)
    let correct = 0
    for (let i=0;i<Math.min(value.length, sentence.length);i++) if (value[i]===sentence[i]) correct++
    return Math.round((correct / len) * 100)
  }, [value, sentence])

  const submit = () => {
    if (done) return
    setDone(true)
    const timeMs = Date.now() - startedAt
    socketStore.emit('typing:complete', { timeMs, accuracyPct })
  }

  return (
    <div>
      <div className="text-sm mb-2">Type the sentence accurately and fast, then press Submit.</div>
      <div className="p-3 rounded-xl bg-slate-100 mb-3">{sentence}</div>
      <textarea className="w-full border rounded-xl p-3" rows={3} value={value} onChange={e=>setValue(e.target.value)} />
      <div className="flex items-center justify-between mt-2">
        <div>Accuracy: <span className="font-semibold">{accuracyPct}%</span></div>
        <button className="btn" onClick={submit} disabled={done}>Submit</button>
      </div>
    </div>
  )
}


