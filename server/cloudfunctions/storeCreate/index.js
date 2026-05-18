const { ok, fail } = require('../../shared/result')
const { createStore } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await createStore(event)
  if (result.error) {
    return fail(result.errorCode || 'STORE_CREATE_FAILED', result.error, result.duplicateStore || null)
  }
  return ok(result, '开店提交成功')
}
