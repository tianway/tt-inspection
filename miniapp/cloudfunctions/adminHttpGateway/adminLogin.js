const { ok, fail } = require('./result')
const { loginAdmin } = require('./data-service')

exports.main = async (event = {}) => {
  const result = await loginAdmin(event)
  if (result.error) {
    return fail('INVALID_LOGIN', result.error)
  }

  return ok(result, '登录成功')
}
