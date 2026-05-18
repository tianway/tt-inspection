const { ok, fail } = require('../../shared/result')
const { loginMini } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  if (!event.account || !event.password) {
    return fail('INVALID_LOGIN', '账号和密码不能为空')
  }

  const result = await loginMini(event)
  if (result.error) {
    return fail('INVALID_LOGIN', result.error)
  }

  return ok(result)
}
