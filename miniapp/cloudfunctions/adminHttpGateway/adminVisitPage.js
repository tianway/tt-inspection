const { ok } = require('./result')
const { listAdminVisits } = require('./data-service')

exports.main = async (event = {}) => {
  const list = await listAdminVisits(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
