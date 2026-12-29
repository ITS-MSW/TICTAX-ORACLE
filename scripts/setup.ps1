param(
  [string]$SysPassword = $env:TICTAX_SYS_PASSWORD,
  [string]$OracleZip = $env:TICTAX_ORACLE_ZIP,
  [switch]$NonInteractive,
  [switch]$SkipBrowser,
  [switch]$SkipSql
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$DefaultSysPassword = "TicTax_Sys#2026"
$OracleUrl = "https://download.oracle.com/otn-pub/otn_software/db-express/OracleXE213_Win64.zip"
$NodeVersion = "v22.14.0"
$NodeUrl = "https://nodejs.org/dist/$NodeVersion/node-$NodeVersion-win-x64.zip"

function Write-Step($msg) { Write-Host ""; Write-Host "=== $msg ===" }

function Test-Admin {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  $p = New-Object Security.Principal.WindowsPrincipal($id)
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Find-SqlPlus {
  $candidates = @()
  if ($env:ORACLE_HOME) {
    $candidates += (Join-Path $env:ORACLE_HOME "bin\sqlplus.exe")
  }
  $svc = Get-CimInstance Win32_Service -Filter "Name='OracleServiceXE'" -ErrorAction SilentlyContinue
  if ($svc -and $svc.PathName) {
    $exe = ($svc.PathName -replace '^"', '' -replace '".*$', '' -replace ' .*$', '')
    $home = Split-Path (Split-Path $exe)
    $candidates += (Join-Path $home "bin\sqlplus.exe")
  }
  foreach ($base in @("C:\app", "C:\OracleXE", "C:\oraclexe")) {
    if (Test-Path $base) {
      $found = Get-ChildItem $base -Recurse -Filter sqlplus.exe -ErrorAction SilentlyContinue |
        Select-Object -First 1
      if ($found) { $candidates += $found.FullName }
    }
  }
  $inPath = Get-Command sqlplus -ErrorAction SilentlyContinue
  if ($inPath) { $candidates += $inPath.Source }
  foreach ($c in $candidates) {
    if ($c -and (Test-Path $c)) { return $c }
  }
  return $null
}

function Wait-Port($port, $seconds) {
  for ($i = 0; $i -lt $seconds; $i++) {
    try {
      $client = New-Object System.Net.Sockets.TcpClient
      $client.Connect("127.0.0.1", $port)
      $client.Close()
      return
    } catch {
      Start-Sleep -Seconds 1
    }
  }
  throw "Le port $port ne repond pas. Oracle n'est peut-etre pas demarre."
}

function Install-OracleXe {
  Write-Step "Installation d'Oracle 21c XE"
  if (-not (Test-Admin)) {
    throw "L'installation d'Oracle XE demande un terminal Administrateur. Relancez setup.bat en tant qu'administrateur, ou installez Oracle XE avant."
  }

  $zip = $OracleZip
  if (-not $zip) {
    $local = Join-Path $Root "OracleXE213_Win64.zip"
    if (Test-Path $local) { $zip = $local }
  }
  if (-not $zip) {
    $zip = Join-Path $env:TEMP "OracleXE213_Win64.zip"
    Write-Host "Telechargement de $OracleUrl"
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $OracleUrl -OutFile $zip -Headers @{ Cookie = "oraclelicense=accept-securebackup-cookie" }
  }
  if (-not (Test-Path $zip)) { throw "Archive Oracle introuvable : $zip" }

  $extract = Join-Path $env:TEMP "tictax-oracle-xe"
  if (Test-Path $extract) { Remove-Item $extract -Recurse -Force }
  Expand-Archive -Path $zip -DestinationPath $extract -Force
  $setup = Get-ChildItem $extract -Recurse -Filter setup.exe | Select-Object -First 1
  if (-not $setup) { throw "setup.exe introuvable dans l'archive Oracle." }
  $setupDir = $setup.Directory.FullName

  if (-not $SysPassword) { $script:SysPassword = $DefaultSysPassword }
  $installDir = "C:\app\$env:USERNAME\product\21.0.0\"
  $rsp = Join-Path $setupDir "XEInstall.rsp"
  @"
INSTALLDIR=$installDir
PASSWORD=$SysPassword
LISTENER_PORT=1521
EMEXPRESS_PORT=5500
CHAR_SET=AL32UTF8
DB_DOMAIN=
"@ | Set-Content -Path $rsp -Encoding ASCII

  $log = Join-Path $Root "setup-oracle.log"
  Write-Host "Installation silencieuse en cours..."
  $args = "/s /v`"RSP_FILE=$rsp`" /v`"/L*v $log`" /v`"/qn`""
  $p = Start-Process -FilePath $setup.FullName -ArgumentList $args -Wait -PassThru
  if ($p.ExitCode -ne 0) {
    throw "L'installation Oracle a echoue (code $($p.ExitCode)). Voir $log"
  }
}

function Ensure-Oracle {
  Write-Step "Recherche d'Oracle XE"
  $sqlplus = Find-SqlPlus
  if (-not $sqlplus) {
    Install-OracleXe
    $sqlplus = Find-SqlPlus
  }
  if (-not $sqlplus) { throw "sqlplus.exe introuvable apres installation." }

  foreach ($name in @("OracleServiceXE", "OracleXETNSListener", "OracleOraDB21Home1TNSListener")) {
    $svc = Get-Service -Name $name -ErrorAction SilentlyContinue
    if ($svc -and $svc.Status -ne "Running") {
      Start-Service $name
    }
  }
  Wait-Port 1521 90
  Write-Host "sqlplus : $sqlplus"
  return $sqlplus
}

function Invoke-SqlScripts($sqlplus) {
  Write-Step "Creation du schema TIC-TAX"
  if (-not $SysPassword) {
    if ($NonInteractive) {
      throw "Mot de passe SYS manquant. Passez -SysPassword ou la variable TICTAX_SYS_PASSWORD."
    }
    $secure = Read-Host "Mot de passe SYS" -AsSecureString
    $script:SysPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
      [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    )
  }

  $scripts = Join-Path $Root "database\scripts"
  $env:NLS_LANG = "FRENCH_FRANCE.AL32UTF8"
  Push-Location $scripts
  try {
    & $sqlplus -S /nolog "@00_run_all.sql" $SysPassword
  } finally {
    Pop-Location
  }
}

function Ensure-Node {
  Write-Step "Node.js"
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) {
    Write-Host "Node trouve : $($cmd.Source)"
    return
  }
  $portableDir = Join-Path $Root ".tools\node"
  $portable = Join-Path $portableDir "node.exe"
  if (-not (Test-Path $portable)) {
    $zip = Join-Path $env:TEMP "node-$NodeVersion-win-x64.zip"
    Write-Host "Telechargement de Node.js portable"
    Invoke-WebRequest -Uri $NodeUrl -OutFile $zip
    $tmp = Join-Path $env:TEMP "tictax-node"
    if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
    Expand-Archive $zip $tmp -Force
    $inner = Get-ChildItem $tmp | Select-Object -First 1
    New-Item -ItemType Directory -Force -Path (Join-Path $Root ".tools") | Out-Null
    if (Test-Path $portableDir) { Remove-Item $portableDir -Recurse -Force }
    Move-Item $inner.FullName $portableDir
  }
  $env:Path = "$portableDir;" + $env:Path
  Write-Host "Node portable : $portable"
}

Write-Step "TIC-TAX : installation locale"
$sqlplus = Ensure-Oracle
if (-not $SkipSql) { Invoke-SqlScripts $sqlplus }
Ensure-Node
Write-Step "Dependances npm"
npm install
Write-Step "Demarrage"
& (Join-Path $PSScriptRoot "start.ps1") -SkipBrowser:$SkipBrowser
