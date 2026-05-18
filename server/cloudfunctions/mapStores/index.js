const { ok } = require('../../shared/result')
const { listMapStores } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  return ok(await listMapStores(event))
}
