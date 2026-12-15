import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(`${url}/devstoreaccount1-keyvault`, { authorization: 'Bearer test' })
  await api('PUT', '/secrets/secret?api-version=7.4', { value: 'hello' })
  assert.equal((await api('GET', '/secrets/secret?api-version=7.4')).value, 'hello')
}

export default {
  cloud: 'azure',
  title: 'Key Vault',
  covers: ['keyvault'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_KEYVAULT_URL: `${url}/devstoreaccount1-keyvault` }),
  probe,
}
