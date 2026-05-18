$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$envId = 'cloudbase-d7ggzkclr1e1e935d'
$serviceName = 'tt-admin-gateway'
$port = '8080'

Write-Host "Deploying CloudBase Run service..."
Write-Host "Root: $root"
Write-Host "Env: $envId"
Write-Host "Service: $serviceName"
Write-Host "Port: $port"
Write-Host ""
Write-Host "Before deploying, confirm CloudBase Run / 云托管 is enabled in this environment."
Write-Host "If CreateCloudRunServer reports 云托管资源未开通, open CloudBase console and enable 云托管 first."
Write-Host ""

try {
  npx -y -p @cloudbase/cli tcb `
    -e $envId `
    cloudrun deploy `
    --serviceName $serviceName `
    --port $port `
    --source $root `
    --installDependency false `
    --force
} catch {
  $message = $_.Exception.Message
  if ($message -like '*云托管资源未开通*' -or $message -like '*CreateCloudRunServer*') {
    Write-Host ""
    Write-Host "CloudBase Run resource is not enabled for environment $envId." -ForegroundColor Yellow
    Write-Host "Fix in console: CloudBase -> select environment -> 云托管 / CloudBase Run -> 开通 -> then rerun this script." -ForegroundColor Yellow
  }
  throw
}
