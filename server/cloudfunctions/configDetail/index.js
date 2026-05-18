const { ok } = require('../../shared/result')
const { getSystemConfigs } = require('../../shared/data-service')

exports.main = async () => {
  return ok(await getSystemConfigs())
}
