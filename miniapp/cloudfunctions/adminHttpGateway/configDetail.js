const { ok } = require('./result')
const { getSystemConfigs } = require('./data-service')

exports.main = async () => {
  return ok(await getSystemConfigs())
}
