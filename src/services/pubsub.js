import assert from 'node:assert/strict'
import { gcloudEmulator, rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const project = '/v1/projects/faykstack'
  await api('PUT', `${project}/topics/topic`, {})
  await api('PUT', `${project}/subscriptions/sub`, { topic: 'projects/faykstack/topics/topic' })
  await api('POST', `${project}/topics/topic:publish`, { messages: [{ data: Buffer.from('hello').toString('base64') }] })
  const { receivedMessages } = await api('POST', `${project}/subscriptions/sub:pull`, { maxMessages: 1 })
  assert.equal(Buffer.from(receivedMessages[0].message.data, 'base64').toString(), 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Pub/Sub',
  covers: ['pubsub'],
  image: 'gcr.io/google.com/cloudsdktool/google-cloud-cli:emulators',
  license: 'Proprietary',
  port: 8085,
  command: gcloudEmulator('pubsub', 8085),
  env: (url) => ({ PUBSUB_EMULATOR_HOST: new URL(url).host }),
  probe,
}
