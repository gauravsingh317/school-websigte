$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$refreshScript = Join-Path $root "refresh-gallery-manifests.ps1"

& powershell -ExecutionPolicy Bypass -File $refreshScript
