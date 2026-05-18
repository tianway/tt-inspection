const { ok } = require('./result')
const { listAdminUsers } = require('./data-service')

exports.main = async (event = {}) => {
  const list = await listAdminUsers(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
