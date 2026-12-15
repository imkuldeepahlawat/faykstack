import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const { rows } = await rest(url)('POST', '/bigquery/v2/projects/faykstack/queries', { query: 'SELECT 40 + 2 AS n', useLegacySql: false })
  assert.equal(rows[0].f[0].v, '42')
}

export default {
  cloud: 'gcp',
  title: 'BigQuery',
  covers: ['bigquery'],
  image: 'ghcr.io/goccy/bigquery-emulator:latest',
  license: 'MIT',
  port: 9050,
  command: ['--project=faykstack'],
  env: (url) => ({ BIGQUERY_EMULATOR_HOST: url }),
  probe,
}
