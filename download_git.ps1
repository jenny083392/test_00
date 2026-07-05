$mingitDir = ".\.mingit"
if (!(Test-Path $mingitDir)) {
    New-Item -ItemType Directory -Path $mingitDir -Force | Out-Null
}

$zipPath = "$mingitDir\mingit.zip"
$extractPath = $mingitDir

Write-Output "Downloading MinGit..."
$webClient = New-Object System.Net.WebClient
$webClient.DownloadFile("https://github.com/git-for-windows/git/releases/download/v2.45.1.windows.1/MinGit-2.45.1-64-bit.zip", $zipPath)

Write-Output "Extracting MinGit..."
Expand-Archive -Path $zipPath -DestinationPath $extractPath -Force

Write-Output "Cleaning up zip file..."
Remove-Item $zipPath -Force

Write-Output "MinGit installation complete!"
