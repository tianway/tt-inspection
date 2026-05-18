const { ok, fail } = require('../../shared/result')
const { updateAdminStoreStatus } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await updateAdminStoreStatus({
    id: event.id,
    status: event.status,
    operatedBy: event.operatedBy,
    reason: event.reason
  })

  if (result.error) {
    return fail('STORE_STATUS_FAILED', result.error)
  }

  return ok(result, '门店状态更新成功')
}
