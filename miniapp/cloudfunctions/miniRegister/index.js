const { ok, fail } = require('./result')
const { registerMini } = require('./data-service')

exports.main = async (event = {}) => {
  const result = await registerMini(event)

  if (result.error) {
    return fail('REGISTER_FAILED', result.error)
  }

  return ok(result, '注册成功')
}
