function ok(data = null, message = 'ok') {
  return {
    success: true,
    code: 'OK',
    message,
    data
  }
}

function fail(code = 'ERROR', message = '请求失败', data = null) {
  return {
    success: false,
    code,
    message,
    data
  }
}

module.exports = {
  ok,
  fail
}
