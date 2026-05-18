param(
  [Parameter(Mandatory = $true)]
  [string]$ApiBaseUrl
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$env:VITE_API_BASE_URL = $ApiBaseUrl.TrimEnd('/')
$env:VITE_USE_MOCK_SERVICES = 'false'

Write-Host "Building admin-web with API: $env:VITE_API_BASE_URL"
npm.cmd --prefix $projectRoot run build
