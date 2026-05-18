const { ok, fail } = require('./result')
const { saveAdminStore } = require('./data-service')

exports.main = async (event = {}) => {
  const result = await saveAdminStore({
    id: event.id,
    name: event.name,
    contactName: event.contactName,
    phone: event.phone,
    address: event.address,
    status: event.status
  })

  if (result.error) {
    return fail('STORE_SAVE_FAILED', result.error)
  }

  return ok(result, '门店保存成功')
}
