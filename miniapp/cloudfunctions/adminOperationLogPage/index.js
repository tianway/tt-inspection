const { ok } = require('./result')
const { listAdminOperationLogs } = require('./data-service')

exports.main = async (event = {}) => {
  const list = await listAdminOperationLogs(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
