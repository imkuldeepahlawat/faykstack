// Every file in services/ is one mock, named after the file.
import { readdirSync } from 'node:fs'

const dir = new URL('./services/', import.meta.url)
const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort()

export const MOCKS = Object.fromEntries(
  await Promise.all(files.map(async (f) => [f.slice(0, -3), (await import(new URL(f, dir))).default])),
)
