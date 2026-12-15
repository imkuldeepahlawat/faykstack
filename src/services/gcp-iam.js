import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const accounts = '/v1/projects/faykstack/serviceAccounts'
  const { email } = await api('POST', accounts, { accountId: 'robot-account', serviceAccount: { displayName: 'hello' } })
  assert.equal((await api('GET', `${accounts}/${email}`)).displayName, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'IAM',
  covers: ['iam'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_IAM: `${url}/` }),
  probe,
}
