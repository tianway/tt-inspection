const { ok, fail } = require('./result')
const { createStore } = require('./data-service')

exports.main = async (event = {}) => {
  const result = await createStore(event)
  if (result.error) {
    return fail(result.errorCode || 'STORE_CREATE_FAILED', result.error, result.duplicateStore || null)
  }
  return ok(result, '开店提交成功')
}
