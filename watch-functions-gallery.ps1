$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$watchScript = Join-Path $root "watch-gallery-folders.ps1"

& powershell -ExecutionPolicy Bypass -File $watchScript
