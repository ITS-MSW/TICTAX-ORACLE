param(
  [switch]$SkipBrowser,
  [int]$Port = 3000
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Find-Node {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $portable = Join-Path $Root ".tools\node\node.exe"
  if (Test-Path $portable) { return $portable }
  throw "Node.js introuvable. Relancez setup.bat."
}

$node = Find-Node
$nodeDir = Split-Path $node
$env:Path = "$nodeDir;" + $env:Path
$env:ORACLE_CONNECT = if ($env:ORACLE_CONNECT) { $env:ORACLE_CONNECT } else { "127.0.0.1:1521/XEPDB1" }

if (-not (Test-Path (Join-Path $Root "node_modules"))) {
  throw "Dependances absentes. Relancez setup.bat."
}

$url = "http://127.0.0.1:$Port"
Write-Host "Demarrage de TIC-TAX sur $url"
if (-not $SkipBrowser) {
  Start-Process $url
}

& npm run dev -- --hostname 127.0.0.1 --port $Port
