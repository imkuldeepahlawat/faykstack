import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('ecs', 'create-cluster', '--cluster-name', 'cluster')
  assert.equal((await aws('ecs', 'describe-clusters', '--clusters', 'cluster')).clusters[0].status, 'ACTIVE')
}

export default {
  cloud: 'aws',
  title: 'ECS management API',
  covers: ['ecs'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ECS'),
  probe,
}
