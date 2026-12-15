import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const account = `${url}/devstoreaccount1-cosmos`
  const version = { authorization: 'test', 'x-ms-version': '2018-12-31' }
  const api = rest(account, version)
  const items = rest(account, { ...version, 'x-ms-documentdb-partitionkey': '["p"]' })
  await api('POST', '/dbs', { id: 'database' })
  await api('POST', '/dbs/database/colls', { id: 'items', partitionKey: { paths: ['/pk'], kind: 'Hash' } })
  await items('POST', '/dbs/database/colls/items/docs', { id: 'r', pk: 'p', v: 'hello' })
  assert.equal((await items('GET', '/dbs/database/colls/items/docs/r')).v, 'hello')
}

export default {
  cloud: 'azure',
  title: 'Cosmos DB (NoSQL)',
  covers: ['cosmos-db'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_COSMOS_ENDPOINT: `${url}/devstoreaccount1-cosmos` }),
  probe,
}
