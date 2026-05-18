const { ok } = require('../../shared/result')
const { checkDuplicateStore } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  return ok(await checkDuplicateStore(event))
}
