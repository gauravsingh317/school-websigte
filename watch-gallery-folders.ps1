$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$refreshScript = Join-Path $root "refresh-gallery-manifests.ps1"
$allowedExtensions = @(".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif")
$foldersToWatch = @("campus", "classes", "playground", "imagees of function")
$watchers = @()
$registrations = @()

& powershell -ExecutionPolicy Bypass -File $refreshScript

$refreshAction = {
  $pathsToCheck = @()

  if ($Event.SourceEventArgs.PSObject.Properties.Name -contains "FullPath") {
    $pathsToCheck += $Event.SourceEventArgs.FullPath
  }

  if ($Event.SourceEventArgs.PSObject.Properties.Name -contains "OldFullPath") {
    $pathsToCheck += $Event.SourceEventArgs.OldFullPath
  }

  $hasImagePath = $pathsToCheck |
    Where-Object { $_ } |
    ForEach-Object { [System.IO.Path]::GetExtension($_).ToLowerInvariant() } |
    Where-Object { $using:allowedExtensions -contains $_ } |
    Select-Object -First 1

  if (-not $hasImagePath) {
    return
  }

  Start-Sleep -Milliseconds 500
  & powershell -ExecutionPolicy Bypass -File $using:refreshScript | Out-Null

  $folderName = Split-Path -Leaf (Split-Path -Parent $Event.SourceEventArgs.FullPath)
  Write-Host ("Gallery updated after {0} in {1}: {2}" -f $Event.SourceEventArgs.ChangeType, $folderName, $Event.SourceEventArgs.Name)
}

foreach ($folder in $foldersToWatch) {
  $folderPath = Join-Path $root $folder

  if (-not (Test-Path -LiteralPath $folderPath)) {
    Write-Warning ("Skipped missing folder: {0}" -f $folderPath)
    continue
  }

  $watcher = New-Object System.IO.FileSystemWatcher
  $watcher.Path = $folderPath
  $watcher.Filter = "*.*"
  $watcher.IncludeSubdirectories = $false
  $watcher.NotifyFilter = [System.IO.NotifyFilters]'FileName, LastWrite, CreationTime, Size'
  $watcher.EnableRaisingEvents = $true
  $watchers += $watcher

  foreach ($eventName in @("Created", "Changed", "Deleted", "Renamed")) {
    $registrations += Register-ObjectEvent -InputObject $watcher -EventName $eventName -Action $refreshAction
  }
}

Write-Host "Watching campus, classes, playground, and functions folders for photo changes."
Write-Host "Keep this window open. When you add or remove images, the website gallery lists refresh automatically."

try {
  while ($true) {
    Wait-Event -Timeout 1 | Out-Null
  }
}
finally {
  foreach ($registration in $registrations) {
    Unregister-Event -SourceIdentifier $registration.Name -ErrorAction SilentlyContinue
  }

  foreach ($watcher in $watchers) {
    $watcher.Dispose()
  }
}
