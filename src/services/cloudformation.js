import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const template = JSON.stringify({ Resources: { Queue: { Type: 'AWS::SQS::Queue', Properties: { QueueName: 'from-stack' } } } })
  await aws('cloudformation', 'create-stack', '--stack-name', 'stack', '--template-body', template)
  assert.equal((await aws('cloudformation', 'describe-stacks', '--stack-name', 'stack')).Stacks[0].StackStatus, 'CREATE_COMPLETE')
  assert.match((await aws('sqs', 'list-queues')).QueueUrls[0], /from-stack$/)
}

export default {
  cloud: 'aws',
  title: 'CloudFormation',
  covers: ['cloudformation'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'CLOUDFORMATION'),
  probe,
}
