const { ok } = require('../../shared/result')
const { listAdminUsers } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const list = await listAdminUsers(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
