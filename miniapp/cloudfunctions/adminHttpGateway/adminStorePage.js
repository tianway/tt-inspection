const { ok } = require('./result')
const { listAdminStores } = require('./data-service')

exports.main = async (event = {}) => {
  const list = await listAdminStores(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
