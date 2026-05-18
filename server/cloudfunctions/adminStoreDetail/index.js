const { ok, fail } = require('../../shared/result')
const { getAdminStoreDetail } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const storeId = String(event.storeId || '').trim()
  if (!storeId) {
    return fail('INVALID_STORE_ID', '门店编号不正确')
  }

  const detail = await getAdminStoreDetail(storeId)
  if (!detail) {
    return fail('STORE_NOT_FOUND', '门店不存在')
  }

  return ok(detail)
}
