const fs = require('fs')
const path = require('path')

const serverRoot = path.join(__dirname, '..')
const sourceCloudfunctions = path.join(serverRoot, 'cloudfunctions')
const sourceShared = path.join(serverRoot, 'shared')
const targetRoot = path.join(serverRoot, 'dist-cloudfunctions')

function copyDir(source, target) {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      copyDir(sourcePath, targetPath)
    } else {
      fs.copyFileSync(sourcePath, targetPath)
    }
  }
}

function rewriteSharedRequires(functionDir) {
  const indexPath = path.join(functionDir, 'index.js')
  if (!fs.existsSync(indexPath)) return
  const source = fs.readFileSync(indexPath, 'utf8')
  const next = source
    .replace(/require\('\.\.\/\.\.\/shared\//g, "require('./shared/")
    .replace(/require\("\.\.\/\.\.\/shared\//g, 'require("./shared/')
  fs.writeFileSync(indexPath, next, 'utf8')
}

fs.rmSync(targetRoot, { recursive: true, force: true })
fs.mkdirSync(targetRoot, { recursive: true })

for (const entry of fs.readdirSync(sourceCloudfunctions, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const sourceFunction = path.join(sourceCloudfunctions, entry.name)
  const targetFunction = path.join(targetRoot, entry.name)
  copyDir(sourceFunction, targetFunction)
  copyDir(sourceShared, path.join(targetFunction, 'shared'))
  rewriteSharedRequires(targetFunction)
}

console.log('Cloudfunctions deploy bundle ready:')
console.log(targetRoot)
console.log('')
console.log('Use this as cloudfunctionRoot. Each function folder contains its own shared/ copy.')
