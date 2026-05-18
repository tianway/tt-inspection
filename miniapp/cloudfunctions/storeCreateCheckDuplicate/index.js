const { ok } = require('./result')
const { checkDuplicateStore } = require('./data-service')

exports.main = async (event = {}) => {
  return ok(await checkDuplicateStore(event))
}
