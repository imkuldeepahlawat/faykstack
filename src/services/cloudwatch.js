import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('cloudwatch', 'put-metric-alarm', '--alarm-name', 'alarm', '--namespace', 'app', '--metric-name', 'errors', '--threshold', '7', '--comparison-operator', 'GreaterThanThreshold', '--evaluation-periods', '1', '--period', '60', '--statistic', 'Sum')
  assert.equal((await aws('cloudwatch', 'describe-alarms', '--alarm-names', 'alarm')).MetricAlarms[0].Threshold, 7)
}

export default {
  cloud: 'aws',
  title: 'CloudWatch',
  covers: ['cloudwatch'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'CLOUDWATCH'),
  probe,
}
