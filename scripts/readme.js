// Rewrites the service table in README.md from src/services/.
import { readFileSync, writeFileSync } from 'node:fs'
import { MOCKS } from '../src/mocks.js'

const file = new URL('../README.md', import.meta.url)
const rows = Object.entries(MOCKS).map(([id, m]) => `| ${m.cloud} | \`${id}\` | ${m.title} | \`${m.image}\` | ${m.license} |`).sort()
const table = ['| Cloud | Mock | Service | Docker image | License |', '|---|---|---|---|---|', ...rows].join('\n')
const readme = readFileSync(file, 'utf8')
writeFileSync(file, readme.replace(/(<!-- mocks -->\n)[^]*?(\n<!-- \/mocks -->)/, (_, open, close) => open + table + close))
