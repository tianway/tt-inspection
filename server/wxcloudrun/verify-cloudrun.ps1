param(
  [Parameter(Mandatory = $true)]
  [string]$BaseUrl
)

$ErrorActionPreference = 'Stop'
$base = $BaseUrl.TrimEnd('/')

Write-Host "Checking health: $base/health"
Invoke-RestMethod -Method Get -Uri "$base/health" | ConvertTo-Json -Depth 10

Write-Host "Checking admin login: $base/api/admin/login"
Invoke-RestMethod -Method Post -Uri "$base/api/admin/login" `
  -ContentType 'application/json' `
  -Body '{"account":"admin","password":"123456"}' | ConvertTo-Json -Depth 10
