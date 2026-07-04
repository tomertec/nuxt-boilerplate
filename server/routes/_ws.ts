let counter = 0
const peers = new Set<any>()

export default defineWebSocketHandler({
  open(peer) {
    peers.add(peer)
    peer.send(JSON.stringify({ type: 'counter', value: counter }))
  },
  message(peer, message) {
    const data = JSON.parse(message.text())
    if (data.type === 'increment') {
      counter++
    }
    else if (data.type === 'decrement') {
      counter = Math.max(0, counter - 1)
    }
    else if (data.type === 'reset') {
      counter = 0
    }
    const payload = JSON.stringify({ type: 'counter', value: counter })
    for (const p of peers) {
      p.send(payload)
    }
  },
  close(peer) {
    peers.delete(peer)
  },
})
