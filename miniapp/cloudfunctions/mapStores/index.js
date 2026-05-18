const { ok } = require('./result')
const { listMapStores } = require('./data-service')

exports.main = async (event = {}) => {
  return ok(await listMapStores(event))
}
