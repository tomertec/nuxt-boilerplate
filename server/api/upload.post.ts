import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { fileURLToPath } from 'url'

const uploadsDir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'uploads')

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No file provided' })
  }

  await mkdir(uploadsDir, { recursive: true })

  const results = []
  for (const file of formData) {
    if (!file.filename) continue
    const safeName = `${Date.now()}-${file.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    const filePath = join(uploadsDir, safeName)
    await writeFile(filePath, file.data)
    results.push({
      name: file.filename,
      storedAs: safeName,
      size: file.data.length,
      type: file.type || 'application/octet-stream',
    })
  }

  return { uploaded: results }
})
