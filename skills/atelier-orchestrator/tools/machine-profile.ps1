<#
.SYNOPSIS
  Profiles the machine and proposes a parallel test budget per builder session.

.DESCRIPTION
  Run once by the orchestrator at intake (and again if the owner starts heavy
  work on the machine). Prints a Markdown block for STATE.md and, with -Json,
  the raw numbers. The formula is documented in loop/cost-and-speed.md
  ("Machine profile and parallel budget"); change it there first.

.PARAMETER Builders
  Owner sessions that will run gates at the same time (1-3).
.PARAMETER Judges
  Judge sessions with a browser open at the same time (0-2).
.PARAMETER Json
  Print JSON instead of Markdown.

.EXAMPLE
  pwsh tools/machine-profile.ps1 -Builders 3 -Judges 2
#>
param(
  [ValidateRange(1, 8)] [int] $Builders = 1,
  [ValidateRange(0, 4)] [int] $Judges = 0,
  [switch] $Json
)

$ErrorActionPreference = 'Stop'

$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$os = Get-CimInstance Win32_OperatingSystem
$drive = (Get-Location).Drive
if (-not $drive) { $drive = Get-PSDrive -Name $env:SystemDrive.TrimEnd(':') }

$physical = [int]($cpu.NumberOfCores)
$logical = [int]($cpu.NumberOfLogicalProcessors)
$ramTotalGb = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
$ramFreeGb = [math]::Round($os.FreePhysicalMemory / 1MB, 1)
$diskFreeGb = [math]::Round($drive.Free / 1GB, 1)

# Reserves (see cost-and-speed.md): the OS, the orchestrator and the editor
# keep 2 logical cores and 4 GB; each judge browser takes 2 cores and 3 GB;
# each builder's local stack (database, backend, web dev server) takes 1.5 GB.
$coresAvail = [math]::Max(1, $logical - 2 - 2 * $Judges)
$ramAvail = [math]::Max(1.0, [math]::Min($ramFreeGb, $ramTotalGb - 4) - 3 * $Judges - 1.5 * $Builders)

$coresPer = [math]::Max(1, [math]::Floor($coresAvail / $Builders))
$ramPer = [math]::Round($ramAvail / $Builders, 1)

function Clamp([double] $v, [int] $lo, [int] $hi) { [int][math]::Max($lo, [math]::Min($hi, [math]::Floor($v))) }

# Within one builder the gates run one after another, so each tool may use
# the whole per-builder budget. A JVM test fork weighs 1-1.5 GB, a Playwright
# worker 0.5-1 GB plus its browser; Vitest threads are cheap.
$gradleForks = Clamp ([math]::Min($coresPer / 2, $ramPer / 1.5)) 1 8
$junitParallelism = Clamp $coresPer 1 16
$vitestWorkers = Clamp ([math]::Max(1, $coresPer - 1)) 1 16
$playwrightWorkers = Clamp ([math]::Min($coresPer / 2, $ramPer / 1.0)) 1 4

$profile = [ordered]@{
  measured_at        = (Get-Date).ToString('s')
  os                 = "$($os.Caption) $($os.Version)"
  cpu                = $cpu.Name.Trim()
  cores_physical     = $physical
  cores_logical      = $logical
  ram_total_gb       = $ramTotalGb
  ram_free_gb        = $ramFreeGb
  disk_free_gb       = $diskFreeGb
  builders           = $Builders
  judges             = $Judges
  per_builder        = [ordered]@{
    cores              = $coresPer
    ram_gb             = $ramPer
    gradle_max_parallel_forks = $gradleForks
    junit_parallelism  = $junitParallelism
    vitest_max_workers = $vitestWorkers
    playwright_workers = $playwrightWorkers
  }
}

if ($Json) { $profile | ConvertTo-Json -Depth 4; exit 0 }

@"
## Machine ($($profile.measured_at))
- $($profile.os) - $($profile.cpu)
- $physical physical cores, $logical logical - RAM $ramTotalGb GB total, $ramFreeGb GB free - disk $diskFreeGb GB free
- Concurrent: $Builders builder(s), $Judges judge(s)

Budget per builder: $coresPer cores, $ramPer GB
| tool | setting | value |
| --- | --- | --- |
| Gradle | maxParallelForks / org.gradle.workers.max | $gradleForks |
| JUnit Jupiter (5, 6) | junit.jupiter.execution.parallel.config.fixed.parallelism | $junitParallelism |
| Vitest | maxWorkers | $vitestWorkers |
| Playwright | workers | $playwrightWorkers |
"@

if ($coresAvail -lt 2 * $Builders -or $ramAvail -lt 2 * $Builders) {
  ''
  "Warning: $Builders builder(s) and $Judges judge(s) leave under 2 cores or 2 GB per builder."
  'Tests will not run in parallel. Run fewer sessions at once, or queue the judges.'
}
