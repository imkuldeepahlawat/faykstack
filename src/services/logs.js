import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const stream = ['--log-group-name', 'group', '--log-stream-name', 'stream']
  await aws('logs', 'create-log-group', '--log-group-name', 'group')
  await aws('logs', 'create-log-stream', ...stream)
  await aws('logs', 'put-log-events', ...stream, '--log-events', `timestamp=${Date.now()},message=hello`)
  assert.equal((await aws('logs', 'get-log-events', ...stream)).events[0].message, 'hello')
}

export default {
  cloud: 'aws',
  title: 'CloudWatch Logs',
  covers: ['logs'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'CLOUDWATCH_LOGS'),
  probe,
}
