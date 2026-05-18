const DEFAULT_SYSTEM_SETTINGS = [
  {
    key: '开店最少照片数',
    value: '1 张',
    desc: '控制开店提交流程里至少要上传几张首照。'
  },
  {
    key: '重复门店半径',
    value: '50 米',
    desc: '用来拦截同名且位置过近的重复门店。'
  },
  {
    key: '地图默认中心点',
    value: '广州天河',
    desc: '用于首次打开地图时的默认视角。'
  },
  {
    key: '地图默认缩放级别',
    value: '11',
    desc: '控制地图初始展示范围。'
  }
]

function findSettingValue(settings, key, fallback = '') {
  const matched = (settings || []).find((item) => item.key === key)
  return matched ? String(matched.value || '').trim() : fallback
}

function extractNumber(text, fallback) {
  const matched = String(text || '').match(/(\d+(?:\.\d+)?)/)
  return matched ? Number(matched[1]) : fallback
}

function normalizeSystemSettings(settings = DEFAULT_SYSTEM_SETTINGS) {
  return {
    raw: settings,
    minPhotoCount: extractNumber(findSettingValue(settings, '开店最少照片数', '1 张'), 1),
    duplicateRadiusMeters: extractNumber(findSettingValue(settings, '重复门店半径', '50 米'), 50),
    mapDefaultCenter: findSettingValue(settings, '地图默认中心点', '广州天河'),
    mapDefaultZoom: extractNumber(findSettingValue(settings, '地图默认缩放级别', '11'), 11)
  }
}

module.exports = {
  DEFAULT_SYSTEM_SETTINGS,
  normalizeSystemSettings
}
