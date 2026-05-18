function formatDate(date) {
  if (!date) return ''
  const current = new Date(date)
  const year = current.getFullYear()
  const month = `${current.getMonth() + 1}`.padStart(2, '0')
  const day = `${current.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function noop() {}

module.exports = {
  formatDate,
  noop
}
