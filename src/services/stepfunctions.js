import assert from 'node:assert/strict'
import { awsCli, awsEnv, rest } from '../clients.js'

// Moto records executions without running them unless told to.
const setup = (url) => rest(url)('POST', '/moto-api/config', { stepfunctions: { execute_state_machine: true } })

async function probe(url) {
  const aws = awsCli(url)
  const definition = JSON.stringify({ StartAt: 'P', States: { P: { Type: 'Pass', Result: { v: 'hello' }, End: true } } })
  const { stateMachineArn } = await aws('stepfunctions', 'create-state-machine', '--name', 'm', '--definition', definition, '--role-arn', 'arn:aws:iam::123456789012:role/r')
  const { executionArn } = await aws('stepfunctions', 'start-execution', '--state-machine-arn', stateMachineArn)
  let result
  for (let i = 0; i < 20; i++) {
    result = await aws('stepfunctions', 'describe-execution', '--execution-arn', executionArn)
    if (result.status !== 'RUNNING') break
    await new Promise((r) => setTimeout(r, 500))
  }
  assert.equal(result.status, 'SUCCEEDED')
  // Moto returns a plain string result without its JSON quotes, unlike AWS. Objects match.
  assert.deepEqual(JSON.parse(result.output), { v: 'hello' })
}

export default {
  cloud: 'aws',
  title: 'Step Functions',
  covers: ['stepfunctions'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  setup,
  env: (url) => awsEnv(url, 'SFN'),
  probe,
}
