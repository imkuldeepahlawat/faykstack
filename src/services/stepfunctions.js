import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const definition = JSON.stringify({ StartAt: 'P', States: { P: { Type: 'Pass', Result: 'hello', End: true } } })
  const { stateMachineArn } = await aws('stepfunctions', 'create-state-machine', '--name', 'm', '--definition', definition, '--role-arn', 'arn:aws:iam::123456789012:role/r')
  const { executionArn } = await aws('stepfunctions', 'start-execution', '--state-machine-arn', stateMachineArn)
  let result
  for (let i = 0; i < 20; i++) {
    result = await aws('stepfunctions', 'describe-execution', '--execution-arn', executionArn)
    if (result.status !== 'RUNNING') break
    await new Promise((r) => setTimeout(r, 500))
  }
  assert.equal(result.status, 'SUCCEEDED')
  assert.equal(result.output, '"hello"')
}

export default {
  cloud: 'aws',
  title: 'Step Functions',
  covers: ['stepfunctions'],
  image: 'amazon/aws-stepfunctions-local:latest',
  license: 'Proprietary',
  port: 8083,
  env: (url) => awsEnv(url, 'SFN'),
  probe,
}
