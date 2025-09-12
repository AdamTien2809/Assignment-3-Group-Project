import { useEffect, useMemo, useState } from 'react'
import { socketStore } from '../store/socket'

export default function Trivia() {
  const [question, setQuestion] = useState<string>('')
  const [options, setOptions] = useState<string[]>([])
  const [deadline, setDeadline] = useState<number>(0)
  const [startedAt, setStartedAt] = useState<number>(0)
  const [answered, setAnswered] = useState(false)

  useEffect(() => {
    const onStart = (payload: any) => {
      setQuestion(payload.question)
      setOptions(payload.options)
      setStartedAt(payload.startedAt)
      setDeadline(payload.answerDeadline)
      setAnswered(false)
    }
    socketStore.socket.on('trivia:start', onStart)
    return () => { socketStore.socket.off('trivia:start', onStart) }
  }, [])

  const remaining = Math.max(0, deadline - Date.now())
  const seconds = Math.ceil(remaining/1000)

  const answer = (idx: number) => {
    if (answered) return
    setAnswered(true)
    const timeMs = Date.now() - startedAt
    socketStore.emit('trivia:answer', { optionIndex: idx, timeMs })
  }

  return (
    <div>
      <h3 className="text-xl font-bold mb-2">Trivia Time</h3>
      <div className="text-sm mb-4">Answer before time runs out! ⏳ {seconds}s</div>
      <div className="text-lg font-semibold mb-3">{question}</div>
      <div className="grid gap-2">
        {options.map((opt, i) => (
          <button key={i} onClick={()=>answer(i)} disabled={answered} className="btn-secondary text-left">{opt}</button>
        ))}
      </div>
    </div>
  )
}


