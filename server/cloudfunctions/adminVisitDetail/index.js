const { ok, fail } = require('../../shared/result')
const { getVisitRecordById } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const visitId = String(event.visitId || '').trim()
  if (!visitId) {
    return fail('INVALID_VISIT_ID', '巡店记录编号不正确')
  }

  const detail = await getVisitRecordById(visitId)
  if (!detail) {
    return fail('VISIT_NOT_FOUND', '巡店记录不存在')
  }

  return ok(detail)
}
