const fs = require('fs')
const path = require('path')
const childProcess = require('child_process')
const os = require('os')

const serverRoot = path.join(__dirname, '..')
const prepareScript = path.join(__dirname, 'prepare-cloudfunctions-deploy.js')
const prepareAdminGatewayScript = path.join(__dirname, 'prepare-admin-http-gateway-deploy.js')
const distRoot = path.join(serverRoot, 'dist-cloudfunctions')
const adminGatewayDistRoot = path.join(serverRoot, 'dist-admin-http-gateway')
const defaultMiniappRoot = path.join(os.homedir(), 'WeChatProjects', 'miniapp')
const miniappRoot = path.resolve(process.argv[2] || process.env.MINIAPP_ROOT || defaultMiniappRoot)
const targetRoot = path.join(miniappRoot, 'cloudfunctions')
const adminGatewayFunctions = [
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

function copyFile(source, target) {
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.copyFileSync(source, target)
}

function copyDir(source, target) {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      copyDir(sourcePath, targetPath)
    } else {
      copyFile(sourcePath, targetPath)
    }
  }
}

function copyFlatFunction(sourceFunction, targetFunction) {
  fs.mkdirSync(targetFunction, { recursive: true })

  for (const entry of fs.readdirSync(sourceFunction, { withFileTypes: true })) {
    const sourcePath = path.join(sourceFunction, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      if (entry.name === 'shared') {
        for (const sharedEntry of fs.readdirSync(sourcePath, { withFileTypes: true })) {
          if (sharedEntry.isFile()) {
            copyFile(path.join(sourcePath, sharedEntry.name), path.join(targetFunction, sharedEntry.name))
          }
        }
      }
      continue
    }
    copyFile(sourcePath, path.join(targetFunction, entry.name))
  }

  const indexPath = path.join(targetFunction, 'index.js')
  if (fs.existsSync(indexPath)) {
    const source = fs.readFileSync(indexPath, 'utf8')
    const next = source
      .replace(/require\('\.\/shared\//g, "require('./")
      .replace(/require\("\.\/shared\//g, 'require("./')
    fs.writeFileSync(indexPath, next, 'utf8')
  }
}

function copyFlatAdminGateway(targetFunction) {
  fs.mkdirSync(targetFunction, { recursive: true })

  copyFile(path.join(adminGatewayDistRoot, 'package.json'), path.join(targetFunction, 'package.json'))

  const gatewayIndex = fs.readFileSync(path.join(adminGatewayDistRoot, 'index.js'), 'utf8')
  const flatGatewayIndex = adminGatewayFunctions.reduce((source, functionName) => {
    const pattern = new RegExp(`require\\('\\./cloudfunctions/${functionName}/index\\.js'\\)`, 'g')
    return source.replace(pattern, `require('./${functionName}.js')`)
  }, gatewayIndex)
  fs.writeFileSync(path.join(targetFunction, 'index.js'), flatGatewayIndex, 'utf8')

  for (const sharedEntry of fs.readdirSync(path.join(adminGatewayDistRoot, 'shared'), { withFileTypes: true })) {
    if (sharedEntry.isFile()) {
      copyFile(
        path.join(adminGatewayDistRoot, 'shared', sharedEntry.name),
        path.join(targetFunction, sharedEntry.name)
      )
    }
  }

  for (const functionName of adminGatewayFunctions) {
    const sourcePath = path.join(adminGatewayDistRoot, 'cloudfunctions', functionName, 'index.js')
    const source = fs.readFileSync(sourcePath, 'utf8')
    const next = source
      .replace(/require\('\.\.\/\.\.\/shared\//g, "require('./")
      .replace(/require\("\.\.\/\.\.\/shared\//g, 'require("./')
    fs.writeFileSync(path.join(targetFunction, `${functionName}.js`), next, 'utf8')
  }
}

if (!fs.existsSync(miniappRoot)) {
  throw new Error(`Miniapp root not found: ${miniappRoot}`)
}

childProcess.execFileSync(process.execPath, [prepareScript], { stdio: 'inherit' })
childProcess.execFileSync(process.execPath, [prepareAdminGatewayScript], { stdio: 'inherit' })

fs.rmSync(targetRoot, { recursive: true, force: true })
fs.mkdirSync(targetRoot, { recursive: true })

for (const entry of fs.readdirSync(distRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  if (entry.name === 'adminHttpGateway') {
    copyFlatAdminGateway(path.join(targetRoot, entry.name))
  } else {
    copyFlatFunction(path.join(distRoot, entry.name), path.join(targetRoot, entry.name))
  }
}

console.log('')
console.log('Miniapp cloudfunctions ready:')
console.log(targetRoot)
console.log('')
console.log('Use project.config.json cloudfunctionRoot: cloudfunctions/')
