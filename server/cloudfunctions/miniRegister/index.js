const { ok, fail } = require('../../shared/result')
const { registerMini } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const result = await registerMini(event)

  if (result.error) {
    return fail('REGISTER_FAILED', result.error)
  }

  return ok(result, '注册成功')
}
