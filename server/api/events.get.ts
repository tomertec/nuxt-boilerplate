export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Content-Type', 'text/event-stream')
  setResponseHeader(event, 'Cache-Control', 'no-cache')
  setResponseHeader(event, 'Connection', 'keep-alive')

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      let count = 0
      const interval = setInterval(() => {
        count++
        const data = JSON.stringify({
          id: count,
          message: `Server event #${count}`,
          timestamp: new Date().toISOString(),
        })
        controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        if (count >= 100) {
          clearInterval(interval)
          controller.close()
        }
      }, 2000)

      event.node.req.on('close', () => {
        clearInterval(interval)
        try { controller.close() }
        catch { /* stream already closed */ }
      })
    },
  })

  return new Response(stream)
})
