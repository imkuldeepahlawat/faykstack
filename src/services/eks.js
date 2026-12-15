import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('eks', 'create-cluster', '--name', 'cluster', '--role-arn', 'arn:aws:iam::123456789012:role/role', '--resources-vpc-config', 'subnetIds=subnet-1,subnet-2')
  assert.equal((await aws('eks', 'describe-cluster', '--name', 'cluster')).cluster.name, 'cluster')
}

export default {
  cloud: 'aws',
  title: 'EKS management API',
  covers: ['eks'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'EKS'),
  probe,
}
