const { ok, fail } = require('../../shared/result')
const { updateSystemConfigs } = require('../../shared/data-service')

exports.main = async (event = {}) => {
  const { settings } = event
  if (!Array.isArray(settings)) {
    return fail('INVALID_SETTINGS', '设置项格式不正确')
  }

  const normalized = settings.map((item) => ({
    key: String(item.key || '').trim(),
    value: String(item.value || '').trim(),
    desc: String(item.desc || '').trim()
  }))

  if (normalized.some((item) => !item.key || !item.value)) {
    return fail('INVALID_SETTINGS', '设置项名称和值不能为空')
  }

  const savedSettings = await updateSystemConfigs(normalized)

  return ok({
    updatedCount: savedSettings.length,
    settings: savedSettings
  }, '系统设置已保存')
}
