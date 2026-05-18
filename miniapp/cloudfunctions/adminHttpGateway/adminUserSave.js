const { ok, fail } = require('./result')
const { saveAdminUser } = require('./data-service')

exports.main = async (event = {}) => {
  const result = await saveAdminUser(event)

  if (result.error) {
    return fail('USER_SAVE_FAILED', result.error)
  }

  return ok(result, result.created ? '员工已新增' : '员工已更新')
}
