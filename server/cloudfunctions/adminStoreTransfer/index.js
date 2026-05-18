const { ok, fail } = require('../../shared/result')
const { transferStores } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await transferStores({
    storeIds: Array.isArray(event.storeIds) ? event.storeIds : [],
    fromUserId: event.fromUserId,
    targetUserId: event.targetUserId,
    operatedBy: event.operatedBy,
    reason: event.reason
  })

  if (result.error) {
    return fail('TRANSFER_FAILED', result.error)
  }

  return ok(result, '门店移交成功')
}
