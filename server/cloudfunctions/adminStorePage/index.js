const { ok } = require('../../shared/result')
const { listAdminStores } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const list = await listAdminStores(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
