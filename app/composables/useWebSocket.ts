export function useWebSocket() {
  const counter = ref(0)
  const connected = ref(false)
  let ws: WebSocket | null = null

  function connect() {
    if (import.meta.server) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    ws = new WebSocket(`${protocol}//${window.location.host}/_ws`)

    ws.onopen = () => { connected.value = true }
    ws.onclose = () => { connected.value = false }
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'counter') {
        counter.value = data.value
      }
    }
  }

  function send(type: 'increment' | 'decrement' | 'reset') {
    ws?.send(JSON.stringify({ type }))
  }

  function disconnect() {
    ws?.close()
  }

  return { counter, connected, connect, send, disconnect }
}
