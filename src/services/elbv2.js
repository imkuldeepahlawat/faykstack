import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { Vpc } = await aws('ec2', 'create-vpc', '--cidr-block', '10.9.0.0/16')
  await aws('elbv2', 'create-target-group', '--name', 'targets', '--protocol', 'HTTP', '--port', '8080', '--vpc-id', Vpc.VpcId)
  assert.equal((await aws('elbv2', 'describe-target-groups', '--names', 'targets')).TargetGroups[0].Port, 8080)
}

export default {
  cloud: 'aws',
  title: 'Elastic Load Balancing management API',
  covers: ['elbv2'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'ELASTIC_LOAD_BALANCING_V2'),
  probe,
}
