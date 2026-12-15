import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { HostedZone } = await aws('route53', 'create-hosted-zone', '--name', 'example.com', '--caller-reference', 'r')
  assert.equal((await aws('route53', 'get-hosted-zone', '--id', HostedZone.Id)).HostedZone.Name, 'example.com.')
}

export default {
  cloud: 'aws',
  title: 'Route 53',
  covers: ['route53'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ROUTE_53'),
  probe,
}
