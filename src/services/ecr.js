import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('ecr', 'create-repository', '--repository-name', 'repo')
  assert.equal((await aws('ecr', 'describe-repositories')).repositories[0].repositoryName, 'repo')
}

export default {
  cloud: 'aws',
  title: 'ECR management API',
  covers: ['ecr'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ECR'),
  probe,
}
