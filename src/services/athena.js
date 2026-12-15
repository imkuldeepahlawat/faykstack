import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('athena', 'create-work-group', '--name', 'group', '--description', 'hello')
  assert.equal((await aws('athena', 'get-work-group', '--work-group', 'group')).WorkGroup.Description, 'hello')
}

export default {
  cloud: 'aws',
  title: 'Athena management API',
  covers: ['athena'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ATHENA'),
  probe,
}
