const { ok } = require('./result')
const { listStores } = require('./data-service')

exports.main = async (event = {}) => {
  const list = await listStores(event)
  return ok(list)
}
