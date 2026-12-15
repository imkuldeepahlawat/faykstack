import assert from 'node:assert/strict'
import { gcloudEmulator, rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const docs = '/v1/projects/faykstack/databases/(default)/documents/c'
  await api('POST', `${docs}?documentId=d`, { fields: { v: { stringValue: 'hello' } } })
  assert.equal((await api('GET', `${docs}/d`)).fields.v.stringValue, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Firestore',
  covers: ['firestore'],
  image: 'gcr.io/google.com/cloudsdktool/google-cloud-cli:emulators',
  license: 'Proprietary',
  port: 8086,
  command: gcloudEmulator('firestore', 8086),
  env: (url) => ({ FIRESTORE_EMULATOR_HOST: new URL(url).host }),
  probe,
}
