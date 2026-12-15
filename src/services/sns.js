import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { TopicArn } = await aws('sns', 'create-topic', '--name', 'topic')
  assert.deepEqual((await aws('sns', 'list-topics')).Topics, [{ TopicArn }])
  assert.ok((await aws('sns', 'publish', '--topic-arn', TopicArn, '--message', 'hello')).MessageId)
}

export default {
  cloud: 'aws',
  title: 'SNS',
  covers: ['sns'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'SNS'),
  probe,
}
