interface SSEEvent {
  id: number
  message: string
  timestamp: string
}

export function useSSE(url: string) {
  const events = ref<SSEEvent[]>([])
  const connected = ref(false)
  let source: EventSource | null = null

  function connect() {
    if (import.meta.server) return
    source = new EventSource(url)
    source.onopen = () => { connected.value = true }
    source.onmessage = (e) => {
      const data = JSON.parse(e.data) as SSEEvent
      events.value.unshift(data)
      if (events.value.length > 50) events.value.pop()
    }
    source.onerror = () => { connected.value = false }
  }

  function disconnect() {
    source?.close()
    connected.value = false
  }

  return { events, connected, connect, disconnect }
}
