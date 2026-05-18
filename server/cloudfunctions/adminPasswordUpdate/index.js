const { ok, fail } = require('../../shared/result')
const { updateAdminPassword } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await updateAdminPassword(event)

  if (result.error) {
    return fail('ADMIN_PASSWORD_UPDATE_FAILED', result.error)
  }

  return ok(result, '密码已更新')
}
