const { ok } = require('../../shared/result')
const { listStores } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const list = await listStores(event)
  return ok(list)
}
