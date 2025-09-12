import { io, Socket } from 'socket.io-client'

type StateListener = (state: any) => void

class SocketStore {
  socket: Socket
  listeners: Set<StateListener> = new Set()

  constructor() {
    this.socket = io('/', { autoConnect: true })
    this.socket.on('state', (state) => {
      this.listeners.forEach((cb) => cb(state))
    })
  }

  onState(cb: StateListener) {
    this.listeners.add(cb)
    return () => this.listeners.delete(cb)
  }

  emit(event: string, payload?: any, cb?: any) {
    this.socket.emit(event, payload, cb)
  }
}

export const socketStore = new SocketStore()


