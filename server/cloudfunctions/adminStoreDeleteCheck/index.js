const { ok, fail } = require('../../shared/result')
const { checkAdminStoreDeleteRisk } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await checkAdminStoreDeleteRisk(event.id || event.storeId)

  if (result.error) {
    return fail('STORE_DELETE_CHECK_FAILED', result.error)
  }

  return ok(result)
}
