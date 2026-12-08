#!/usr/bin/env bash
# Profiles the machine (Linux, macOS) and proposes a parallel test budget per
# builder session. Same formula as machine-profile.ps1; it is documented in
# loop/cost-and-speed.md ("Machine profile and parallel budget").
#
#   tools/machine-profile.sh [--builders N] [--judges M] [--json]
set -euo pipefail

builders=1; judges=0; json=0
while [ $# -gt 0 ]; do
  case "$1" in
    --builders) builders="$2"; shift 2 ;;
    --judges) judges="$2"; shift 2 ;;
    --json) json=1; shift ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done

os_name="$(uname -s)"
if [ "$os_name" = "Darwin" ]; then
  physical="$(sysctl -n hw.physicalcpu)"
  logical="$(sysctl -n hw.logicalcpu)"
  ram_total_gb="$(awk "BEGIN{printf \"%.1f\", $(sysctl -n hw.memsize)/1073741824}")"
  pagesize="$(sysctl -n hw.pagesize)"
  free_pages="$(vm_stat | awk '/Pages free|Pages inactive|Pages speculative/ {gsub("\\.",""); s+=$NF} END{print s}')"
  ram_free_gb="$(awk "BEGIN{printf \"%.1f\", $free_pages*$pagesize/1073741824}")"
  cpu_name="$(sysctl -n machdep.cpu.brand_string)"
  os_desc="macOS $(sw_vers -productVersion)"
else
  physical="$(lscpu -p=CORE,SOCKET 2>/dev/null | grep -v '^#' | sort -u | wc -l)"
  [ "$physical" -gt 0 ] || physical="$(nproc)"
  logical="$(nproc)"
  ram_total_gb="$(awk '/MemTotal/ {printf "%.1f", $2/1048576}' /proc/meminfo)"
  ram_free_gb="$(awk '/MemAvailable/ {printf "%.1f", $2/1048576}' /proc/meminfo)"
  cpu_name="$(awk -F: '/model name/ {gsub(/^ +/, "", $2); print $2; exit}' /proc/cpuinfo)"
  os_desc="$(. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME" || uname -sr)"
fi
disk_free_gb="$(df -Pk . | awk 'NR==2 {printf "%.1f", $4/1048576}')"

# Reserves (see cost-and-speed.md): OS + orchestrator + editor keep 2 logical
# cores and 4 GB; each judge browser 2 cores and 3 GB; each builder's local
# stack 1.5 GB.
cores_avail=$(( logical - 2 - 2 * judges )); [ "$cores_avail" -ge 1 ] || cores_avail=1
ram_avail="$(awk "BEGIN{v=$ram_free_gb-4-3*$judges-1.5*$builders; if (v<1) v=1; printf \"%.1f\", v}")"
cores_per=$(( cores_avail / builders )); [ "$cores_per" -ge 1 ] || cores_per=1
ram_per="$(awk "BEGIN{printf \"%.1f\", $ram_avail/$builders}")"

clamp() { awk "BEGIN{v=int($1); if (v<$2) v=$2; if (v>$3) v=$3; print v}"; }
min() { awk "BEGIN{print ($1<$2)?$1:$2}"; }

gradle_forks="$(clamp "$(min "$cores_per/2" "$ram_per/1.5")" 1 8)"
junit_parallelism="$(clamp "$cores_per" 1 16)"
vitest_workers="$(clamp "$cores_per-1" 1 16)"
playwright_workers="$(clamp "$(min "$cores_per/2" "$ram_per/1.0")" 1 4)"
measured_at="$(date +%Y-%m-%dT%H:%M:%S)"

if [ "$json" = 1 ]; then
  cat <<EOF
{"measured_at":"$measured_at","os":"$os_desc","cpu":"$cpu_name","cores_physical":$physical,"cores_logical":$logical,"ram_total_gb":$ram_total_gb,"ram_free_gb":$ram_free_gb,"disk_free_gb":$disk_free_gb,"builders":$builders,"judges":$judges,"per_builder":{"cores":$cores_per,"ram_gb":$ram_per,"gradle_max_parallel_forks":$gradle_forks,"junit_parallelism":$junit_parallelism,"vitest_max_workers":$vitest_workers,"playwright_workers":$playwright_workers}}
EOF
  exit 0
fi

cat <<EOF
## Machine ($measured_at)
- $os_desc - $cpu_name
- $physical physical cores, $logical logical - RAM $ram_total_gb GB total, $ram_free_gb GB free - disk $disk_free_gb GB free
- Concurrent: $builders builder(s), $judges judge(s)

Budget per builder: $cores_per cores, $ram_per GB
| tool | setting | value |
| --- | --- | --- |
| Gradle | maxParallelForks / org.gradle.workers.max | $gradle_forks |
| JUnit 5 | junit.jupiter.execution.parallel.config.fixed.parallelism | $junit_parallelism |
| Vitest | maxWorkers | $vitest_workers |
| Playwright | workers | $playwright_workers |
EOF
