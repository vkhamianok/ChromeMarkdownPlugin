# Packs the extension into dist/markdown-viewer-<version>.zip for the Chrome Web Store.
# Only runtime files go in; docs, samples, store assets and .reg files stay out.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$version = (Get-Content manifest.json -Raw | ConvertFrom-Json).version
$include = @("manifest.json", "LICENSE", "THIRD_PARTY_NOTICES.md", "src", "vendor", "icons")
$zip = "dist/markdown-viewer-$version.zip"

New-Item -ItemType Directory -Force dist | Out-Null
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path $include -DestinationPath $zip
Write-Host "Built $zip ($([math]::Round((Get-Item $zip).Length / 1MB, 2)) MB)"
