$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$outputFile = Join-Path $root "gallery-manifests.js"
$allowedExtensions = @(".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif")
$galleryFolders = [ordered]@{
  campus = "campus"
  classes = "classes"
  playground = "playground"
  functions = "functionpic"
}

$manifest = [ordered]@{}

foreach ($gallery in $galleryFolders.GetEnumerator()) {
  $folderName = $gallery.Value
  $folderPath = Join-Path $root $folderName

  if (-not (Test-Path -LiteralPath $folderPath)) {
    $manifest[$gallery.Key] = @()
    continue
  }

  $images = Get-ChildItem -LiteralPath $folderPath -File |
    Where-Object { $allowedExtensions -contains $_.Extension.ToLowerInvariant() } |
    Sort-Object Name |
    ForEach-Object { "{0}/{1}" -f $folderName, $_.Name }

  $manifest[$gallery.Key] = @($images)
}

$json = $manifest | ConvertTo-Json -Depth 4
$lines = @(
  "window.schoolGalleryData = $json;"
  ""
)

Set-Content -LiteralPath $outputFile -Value $lines -Encoding UTF8

Write-Host "Updated school gallery manifest:"
foreach ($gallery in $galleryFolders.Keys) {
  $count = @($manifest[$gallery]).Count
  Write-Host ("- {0}: {1} image(s)" -f $gallery, $count)
}
