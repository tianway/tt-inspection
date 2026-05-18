const fs = require('fs')
const path = require('path')

const serverRoot = path.join(__dirname, '..')
const gatewaySource = path.join(serverRoot, 'cloudfunctions', 'adminHttpGateway')
const cloudfunctionsSource = path.join(serverRoot, 'cloudfunctions')
const sharedSource = path.join(serverRoot, 'shared')
const targetRoot = path.join(serverRoot, 'dist-admin-http-gateway')
const nestedTarget = path.join(targetRoot, 'cloudfunctions')

const nestedFunctions = [
  'adminLogin',
  'adminPasswordUpdate',
  'dashboardOverview',
  'adminUserPage',
  'adminUserSave',
  'adminStorePage',
  'adminStoreDetail',
  'adminStoreSave',
  'adminStoreDeleteCheck',
  'adminStoreStatus',
  'adminStoreTransfer',
  'adminVisitPage',
  'adminVisitDetail',
  'adminOperationLogPage',
  'configDetail',
  'configUpdate'
]

function copyDir(source, target) {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      copyDir(sourcePath, targetPath)
      continue
    }
    fs.copyFileSync(sourcePath, targetPath)
  }
}

fs.rmSync(targetRoot, { recursive: true, force: true })
fs.mkdirSync(targetRoot, { recursive: true })

copyDir(gatewaySource, targetRoot)
copyDir(sharedSource, path.join(targetRoot, 'shared'))

for (const functionName of nestedFunctions) {
  copyDir(
    path.join(cloudfunctionsSource, functionName),
    path.join(nestedTarget, functionName)
  )
}

console.log('Admin HTTP gateway deploy bundle ready:')
console.log(targetRoot)
