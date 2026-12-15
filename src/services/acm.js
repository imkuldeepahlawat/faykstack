import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { CertificateArn } = await aws('acm', 'request-certificate', '--domain-name', 'example.com')
  assert.equal((await aws('acm', 'describe-certificate', '--certificate-arn', CertificateArn)).Certificate.DomainName, 'example.com')
}

export default {
  cloud: 'aws',
  title: 'Certificate Manager',
  covers: ['acm'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ACM'),
  probe,
}
