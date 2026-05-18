const { ok } = require('../../shared/result')
const { getDashboardOverview } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  return ok(await getDashboardOverview(event))
}
