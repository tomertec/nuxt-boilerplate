import { readFile, writeFile, mkdir } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const dataDir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'data')

export async function readDb<T>(file: string): Promise<T> {
  const path = join(dataDir, file)
  try {
    const raw = await readFile(path, 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    return [] as unknown as T
  }
}

export async function writeDb<T>(file: string, data: T): Promise<void> {
  const path = join(dataDir, file)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, JSON.stringify(data, null, 2), 'utf-8')
}
