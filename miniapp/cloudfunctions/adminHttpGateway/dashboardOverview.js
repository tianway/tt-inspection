const { ok } = require('./result')
const { getDashboardOverview } = require('./data-service')

exports.main = async (event = {}) => {
  return ok(await getDashboardOverview(event))
}
