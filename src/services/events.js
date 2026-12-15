import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('events', 'put-rule', '--name', 'rule', '--schedule-expression', 'rate(5 minutes)')
  assert.equal((await aws('events', 'describe-rule', '--name', 'rule')).ScheduleExpression, 'rate(5 minutes)')
}

export default {
  cloud: 'aws',
  title: 'EventBridge',
  covers: ['events'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'EVENTBRIDGE'),
  probe,
}
