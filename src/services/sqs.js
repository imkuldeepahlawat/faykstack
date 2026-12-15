import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('sqs', 'create-queue', '--queue-name', 'q')
  const queue = `${url}/000000000000/q`
  await aws('sqs', 'send-message', '--queue-url', queue, '--message-body', 'hello')
  const { Messages } = await aws('sqs', 'receive-message', '--queue-url', queue)
  assert.equal(Messages[0].Body, 'hello')
}

export default {
  cloud: 'aws',
  title: 'SQS',
  covers: ['sqs'],
  image: 'softwaremill/elasticmq-native:latest',
  license: 'Apache-2.0',
  port: 9324,
  env: (url) => awsEnv(url, 'SQS'),
  probe,
}
