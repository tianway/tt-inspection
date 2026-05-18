const { ok, fail } = require('../../shared/result')
const { createVisit } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await createVisit(event)
  if (result.error) {
    return fail(result.errorCode || 'VISIT_CREATE_FAILED', result.error)
  }
  return ok(result, '巡店提交成功')
}
