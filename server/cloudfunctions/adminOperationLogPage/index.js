const { ok } = require('../../shared/result')
const { listAdminOperationLogs } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const list = await listAdminOperationLogs(event.keyword)

  return ok({
    records: list,
    total: list.length
  })
}
