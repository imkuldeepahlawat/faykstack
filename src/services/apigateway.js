import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { id } = await aws('apigateway', 'create-rest-api', '--name', 'api')
  assert.equal((await aws('apigateway', 'get-rest-api', '--rest-api-id', id)).name, 'api')
}

export default {
  cloud: 'aws',
  title: 'API Gateway management API',
  covers: ['apigateway'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'API_GATEWAY'),
  probe,
}
