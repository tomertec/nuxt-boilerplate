import { readdir, stat } from 'fs/promises'
import { join } from 'path'
import { fileURLToPath } from 'url'

const uploadsDir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data', 'uploads')

export default defineEventHandler(async () => {
  try {
    const files = await readdir(uploadsDir)
    const results = await Promise.all(
      files.map(async (name: string) => {
        const info = await stat(join(uploadsDir, name))
        return { name, size: info.size, uploadedAt: info.mtime.toISOString() }
      }),
    )
    return results.sort((a: { uploadedAt: string }, b: { uploadedAt: string }) => b.uploadedAt.localeCompare(a.uploadedAt))
  }
  catch {
    return []
  }
})
