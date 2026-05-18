const { ok } = require('../../shared/result')
const { listAdminVisits } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const list = await listAdminVisits(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
