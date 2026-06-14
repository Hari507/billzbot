<#
Starts MySQL (if available and stopped), then launches the server and client dev servers in the current console.
Finally it opens the frontend URL in Chrome.
Usage:
  .\run-all.ps1
#>

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$serverDir = Join-Path $root "server"
$clientDir = Join-Path $root "client"
$mysqlPort = 3306
$startTimeoutSeconds = 30

function Write-Info {
  $message = $args -join ' '
  Write-Host "[run-all] $message" -ForegroundColor Cyan
}

function Test-MySqlPort {
  try {
    $result = Test-NetConnection -ComputerName '127.0.0.1' -Port $mysqlPort -WarningAction SilentlyContinue
    return $result.TcpTestSucceeded
  } catch {
    try {
      $tcp = [System.Net.Sockets.TcpClient]::new()
      $async = $tcp.BeginConnect('127.0.0.1', $mysqlPort, $null, $null)
      if ($async.AsyncWaitHandle.WaitOne(500)) {
        $tcp.EndConnect($async)
        $tcp.Close()
        return $true
      }
      return $false
    } catch {
      return $false
    }
  }
}

function Start-MySqlService {
  $serviceNames = @('MySQL*', 'MySQL80', 'MySQL57', 'MySQL56', 'MySQL55', 'MariaDB*')
  $services = Get-Service -Name $serviceNames -ErrorAction SilentlyContinue | Sort-Object Name
  if (-not $services) {
    return $false
  }

  $started = $false
  foreach ($service in $services) {
    if ($service.Status -ne 'Running') {
      Write-Info "Starting MySQL service '$($service.Name)'..."
      try {
        Start-Service -Name $service.Name -ErrorAction Stop
        $started = $true
      } catch {
        Write-Host "[run-all] Failed to start service '$($service.Name)': $_" -ForegroundColor Yellow
      }
    }
  }

  if ($started) {
    $deadline = [DateTime]::UtcNow.AddSeconds($startTimeoutSeconds)
    while ([DateTime]::UtcNow -lt $deadline) {
      if (Test-MySqlPort) {
        return $true
      }
      Start-Sleep -Seconds 1
    }
    return $false
  }

  return $true
}

Write-Info "Checking MySQL on localhost:$mysqlPort..."
if (Test-MySqlPort) {
  Write-Info "MySQL is already running."
} else {
  if (Start-MySqlService) {
    Write-Info "MySQL service started successfully."
  } else {
    Write-Host "[run-all] Warning: MySQL does not appear to be running and no auto-start service was successful." -ForegroundColor Yellow
    Write-Host "[run-all] If MySQL is installed but not running, start it manually or install a service named MySQL/MariaDB." -ForegroundColor Yellow
  }
}

function Start-DevJob($path, $name) {
  if (-not (Test-Path $path)) {
    Write-Host "[run-all] Path does not exist: $path" -ForegroundColor Red
    return $null
  }

  Write-Info "Starting $name in a background job..."
  return Start-Job -Name $name -ScriptBlock {
    param($workDir)
    Set-Location -Path $workDir
    npm run dev
  } -ArgumentList $path
}

$serverJob = Start-DevJob -path $serverDir -name 'ServerDev'
$clientJob = Start-DevJob -path $clientDir -name 'ClientDev'

if (-not $serverJob -or -not $clientJob) {
  Write-Host "[run-all] Error: Failed to start server or client jobs." -ForegroundColor Red
  exit 1
}

$frontendPort = 1420
$frontendUrl = "http://localhost:$frontendPort"

function Test-Port($port) {
  try {
    $result = Test-NetConnection -ComputerName '127.0.0.1' -Port $port -WarningAction SilentlyContinue
    return $result.TcpTestSucceeded
  } catch {
    try {
      $tcp = [System.Net.Sockets.TcpClient]::new()
      $async = $tcp.BeginConnect('127.0.0.1', $port, $null, $null)
      if ($async.AsyncWaitHandle.WaitOne(500)) {
        $tcp.EndConnect($async)
        $tcp.Close()
        return $true
      }
      return $false
    } catch {
      return $false
    }
  }
}

function Wait-ForPort($port, $timeoutSeconds) {
  $deadline = [DateTime]::UtcNow.AddSeconds($timeoutSeconds)
  while ([DateTime]::UtcNow -lt $deadline) {
    if (Test-Port $port) {
      return $true
    }
    Start-Sleep -Seconds 1
  }
  return $false
}

Write-Info "Waiting for frontend on localhost:$frontendPort..."
if (Wait-ForPort $frontendPort 30) {
  Write-Info "Frontend is up. Opening Chrome: $frontendUrl"
} else {
  Write-Info "Frontend did not become available within 30 seconds. Opening Chrome anyway: $frontendUrl"
}

try {
  Start-Process -FilePath "chrome.exe" -ArgumentList $frontendUrl -ErrorAction Stop
} catch {
  Write-Info "Chrome not available; opening default browser instead."
  Start-Process -FilePath $frontendUrl
}

Write-Info "Server and frontend jobs have been started."
Write-Info "Use Get-Job -Name ServerDev,ClientDev to inspect jobs in this window."
Write-Info "Stop them with: Stop-Job -Name ServerDev,ClientDev; Remove-Job -Name ServerDev,ClientDev"
