import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('elasticache', 'create-cache-cluster', '--cache-cluster-id', 'cache', '--engine', 'redis', '--cache-node-type', 'cache.t3.micro', '--num-cache-nodes', '1')
  assert.equal((await aws('elasticache', 'describe-cache-clusters', '--cache-cluster-id', 'cache')).CacheClusters[0].Engine, 'redis')
}

export default {
  cloud: 'aws',
  title: 'ElastiCache management API',
  covers: ['elasticache'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ELASTICACHE'),
  probe,
}
