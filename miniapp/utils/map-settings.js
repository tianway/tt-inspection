const { normalizeSystemSettings } = require('../constants/system-settings')

const MAP_CENTER_PRESETS = {
  广州: { latitude: 23.12911, longitude: 113.264385 },
  广州天河: { latitude: 23.132441, longitude: 113.324862 },
  广州白云: { latitude: 23.173812, longitude: 113.288451 },
  广州番禺: { latitude: 22.938653, longitude: 113.377119 }
}

const FALLBACK_CENTER = MAP_CENTER_PRESETS['广州天河']
const MIN_SCALE = 5
const MAX_SCALE = 18

function resolveMapCenter(centerText = '') {
  const text = String(centerText || '').trim()
  if (MAP_CENTER_PRESETS[text]) {
    return MAP_CENTER_PRESETS[text]
  }

  const matchedKey = Object.keys(MAP_CENTER_PRESETS).find((key) => text.includes(key))
  return matchedKey ? MAP_CENTER_PRESETS[matchedKey] : FALLBACK_CENTER
}

function normalizeMapViewSettings(settings = []) {
  const rules = normalizeSystemSettings(settings)
  const center = resolveMapCenter(rules.mapDefaultCenter)
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Number(rules.mapDefaultZoom || 11)))

  return {
    center,
    scale,
    centerText: rules.mapDefaultCenter,
    minPhotoCount: rules.minPhotoCount,
    duplicateRadiusMeters: rules.duplicateRadiusMeters
  }
}

module.exports = {
  FALLBACK_CENTER,
  normalizeMapViewSettings,
  resolveMapCenter
}
