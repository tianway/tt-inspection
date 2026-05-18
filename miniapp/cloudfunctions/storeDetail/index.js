const { ok, fail } = require('./result')
const { getStoreDetail } = require('./data-service')

exports.main = async (event = {}) => {
  const store = await getStoreDetail(event)
  if (!store) {
    return fail('STORE_NOT_FOUND', '门店不存在或无权查看')
  }
  return ok(store)
}
